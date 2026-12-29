// ============================================================
// SEGUIMIENTO DE PACIENTES — UroSearch
// Secciones con su símbolo (próstata, vejiga, testículo…): cada una define
// cada cuánto se controla, con esquemas que cambian con los años. La app
// calcula el próximo control, lo marca por color y avisa a quien lo pidió.
// Catéteres es una sección más.
// ============================================================
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { uroToast, uroConfirm, AvisoFotoIA } from "./ui";
import { Simbolo, SIMBOLOS } from "./simbolos";
import CateteresPanel, { AvisoCateter } from "./CateteresPanel";
import { listarCateteres, estadoCateter, mismoPaciente } from "./cateteres";
import { puedeEditarRegistro, especialidadesDe, claveDelUsuario } from "./multiespecialidad";
import { esp } from "./packs";
import { EtiquetaEspecialidad } from "./GruposMultiespecialidad";
import { irA, mirarApertura, tomarApertura, aperturaPara } from "./navegacion";
import {
  UNIDADES, PLANTILLAS, hoyISO, fmt, proximoControl, describirIntervalo, estadoControl,
  cargarSeguimiento, guardarSeccion, eliminarSeccion, guardarPacienteSeg, registrarControl, eliminarPacienteSeg,
  leerAvisos, ponerAviso, recibeAvisos, claveCateteres, contarAtrasados, faltaMigracion,
} from "./seguimiento";

export { resumenSeguimientoParaIA } from "./seguimiento";

// ─── Foto → datos (lectura tolerante del JSON de la IA) ──────────
function parseJSONTolerante(texto) {
  let t = (texto || "").replace(/```json|```/g, "").trim();
  const ini = t.indexOf("{");
  if (ini > 0) t = t.slice(ini);
  try { return JSON.parse(t); } catch { /* sigue */ }
  let r = t;
  if ((r.match(/(?<!\\)"/g) || []).length % 2) r += '"';
  r += "}".repeat(Math.max(0, (r.match(/\{/g) || []).length - (r.match(/\}/g) || []).length));
  r = r.replace(/,(\s*[}\]])/g, "$1");
  try { return JSON.parse(r); } catch { /* sigue */ }
  const obj = {}, re = /"(\w+)"\s*:\s*(?:"((?:[^"\\]|\\.)*)"|(-?\d+(?:\.\d+)?)|null|true|false)/g;
  let m;
  while ((m = re.exec(t)) !== null) obj[m[1]] = m[2] !== undefined ? m[2].replace(/\\"/g, '"').replace(/\\n/g, "\n") : m[3] !== undefined ? Number(m[3]) : null;
  if (!Object.keys(obj).length) throw new Error("La respuesta no se pudo interpretar.");
  return obj;
}

async function extraerSeguimiento(imagenesBase64) {
  const instrucciones = `Analiza la(s) foto(s) de este documento clínico${esp().de} y extrae los datos en JSON.
El documento puede ser un CONSENTIMIENTO INFORMADO de ingreso a un protocolo de vigilancia,
un control ambulatorio, una biopsia o un informe de imágenes.
Responde SOLO con un objeto JSON válido, sin markdown, sin backticks, sin texto adicional.
Si un dato no aparece, usa null. NO inventes datos.

Esquema exacto:
{
  "paciente": "nombre completo del paciente tal como aparece o null",
  "ficha_clinica": "número de ficha clínica / FC o null",
  "rut": "RUT del paciente (formato 12.345.678-9) o null",
  "edad": numero o null,
  "sexo": "M" | "F" | null,
  "diagnostico": "diagnóstico principal. Si es cáncer testicular, indica el tipo histológico (seminoma / no seminoma) y la etapa si aparecen. null si no está",
  "ultimo_control": "AAAA-MM-DD. Es la fecha ANCLA desde la que se contará el próximo control. En un consentimiento informado de ingreso usa la FECHA DE INGRESO AL PROTOCOLO o, si no está, la fecha de firma del documento. En un control o examen usa la fecha de ese control. null si no hay ninguna fecha",
  "es_ingreso": true si el documento es el ingreso al protocolo (consentimiento), false si es un control o examen,
  "hallazgos": "resumen de exámenes, marcadores, imágenes, histología o factores de riesgo relevantes, en 1-3 frases. null si no hay",
  "texto_extraido": "resumen del texto legible del documento, MÁXIMO 600 caracteres (no transcribas el documento completo)"
}

Reglas:
- En un consentimiento informado, los datos del paciente suelen estar en el encabezado y la fecha al final, junto a las firmas.
- Transcribe los datos tal cual aparecen; no inventes ni completes lo que no esté.`;
  const content = imagenesBase64.map((b64) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64 } }));
  content.push({ type: "text", text: instrucciones });
  const res = await fetch(import.meta.env.VITE_CHAT_FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
    body: JSON.stringify({ model: "claude-sonnet-5", max_tokens: 3000, system: `Eres un extractor de datos clínicos${esp().de}. Respondes exclusivamente con JSON válido.`, messages: [{ role: "user", content }] }),
  });
  const data = await res.json();
  return parseJSONTolerante(data.content?.find((b) => b.type === "text")?.text || "");
}

// Comprime y suelta la memoria de la foto apenas termina (una foto abierta
// ocupa decenas de MB en el teléfono).
const comprimir = (file, maxLado = 1500, calidad = 0.75) => new Promise((resolve, reject) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const e = Math.min(1, maxLado / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const d = c.toDataURL("image/jpeg", calidad);
    URL.revokeObjectURL(url); img.src = ""; c.width = c.height = 0;
    if (!d || d.length < 100) return reject(new Error("El teléfono se quedó sin memoria al preparar la foto."));
    resolve(d);
  };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer la imagen")); };
  img.src = url;
});

const avisarCambio = () => { _cache.clear(); try { window.dispatchEvent(new Event("uro-seguimiento")); } catch { /* sin ventana */ } };

// ─── Estilos ─────────────────────────────────────────────────────
const inp = { width: "100%", padding: "9px 11px", fontSize: 16, fontFamily: "inherit", border: "0.5px solid var(--borde)", borderRadius: 8, background: "var(--superficie)", color: "var(--texto)", outline: "none", boxSizing: "border-box" };
const lbl = { display: "block", fontSize: "var(--fs-0)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 4 };
const btnPrim = { padding: "9px 15px", fontSize: "var(--fs-1)", fontWeight: 700, background: "var(--primario)", color: "var(--texto-inv)", border: "none", borderRadius: 8, cursor: "pointer" };
const btnSec = { padding: "8px 13px", fontSize: "var(--fs-1)", fontWeight: 600, background: "var(--superficie)", color: "var(--primario)", border: "0.5px solid var(--borde)", borderRadius: 8, cursor: "pointer" };
const btnChico = { ...btnSec, padding: "5px 10px", fontSize: "var(--fs-0)" };
const volver = { background: "none", border: "none", color: "var(--texto-sec)", fontSize: "var(--fs-1)", cursor: "pointer", padding: 0, marginBottom: 12 };
const nota = { fontSize: "var(--fs-0)", color: "var(--texto-sec)", lineHeight: 1.5 };
const lista = { border: "0.5px solid var(--borde)", borderRadius: 12, overflow: "hidden", background: "var(--superficie)" };
const campo = (etiqueta, hijo, id) => (<div><label style={lbl} htmlFor={id}>{etiqueta}</label>{hijo}</div>);
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

// ─── Resumen de estados de una lista ─────────────────────────────
function Conteo({ atrasados = 0, proximos = 0, total = 0, palabraAtrasado = "atrasado", palabraProximo = "por vencer", sustantivo = ["paciente", "pacientes"] }) {
  const partes = [];
  if (atrasados) partes.push(<span key="a" style={{ color: "var(--peligro)", fontWeight: 700 }}>{atrasados} {palabraAtrasado}{atrasados === 1 ? "" : "s"}</span>);
  if (proximos) partes.push(<span key="p" style={{ color: "var(--alerta)", fontWeight: 700 }}>{proximos} {palabraProximo}</span>);
  partes.push(<span key="t">{plural(total, ...sustantivo)}</span>);
  return <span style={{ fontSize: "var(--fs-0)", color: "var(--texto-sec)" }}>{partes.reduce((acc, x, i) => (i ? [...acc, " · ", x] : [x]), [])}</span>;
}

// ─── Avisos de una sección, para mí ──────────────────────────────
function BotonAvisos({ activo, disponible, onCambiar }) {
  return (
    <button type="button" aria-pressed={activo} disabled={!disponible} onClick={onCambiar}
      title={disponible ? "Avisos en la campana y en el teléfono cuando un control está por vencer o atrasado" : "Falta correr migracion_v3.11.0.sql"}
      style={{ ...btnSec, display: "inline-flex", alignItems: "center", gap: 6, color: activo ? "var(--primario)" : "var(--texto-sec)", background: activo ? "var(--fondo-suave)" : "var(--superficie)", opacity: disponible ? 1 : 0.5, cursor: disponible ? "pointer" : "default" }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0" />{!activo && <path d="M4 4l16 16" />}</svg>
      {activo ? "Me avisa" : "Sin avisos"}
    </button>
  );
}

// ─── Formulario de sección ───────────────────────────────────────
function FormSeccion({ inicial, esEquipo, onGuardar, onEliminar, onCancelar }) {
  const [f, setF] = useState(() => ({ nombre: "", descripcion: "", intervalo_valor: 3, intervalo_unidad: "meses", aviso_dias: 21, icono: "general", esquema: null, avisos: "equipo", ...inicial }));
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const porEtapas = Array.isArray(f.esquema) && f.esquema.length > 0;
  const setTramo = (i, k, v) => set("esquema", f.esquema.map((t, j) => (j === i ? { ...t, [k]: v } : t)));
  const guardar = async () => {
    if (!f.nombre.trim()) return setError("Ponle un nombre a la sección.");
    if (porEtapas) {
      const e = f.esquema;
      if (e.some((t) => !(parseInt(t.valor) > 0))) return setError("Cada tramo necesita cada cuánto se controla.");
      if (e.slice(0, -1).some((t) => !(parseInt(t.hasta_meses) > 0))) return setError("Solo el último tramo puede quedar sin término.");
      for (let i = 1; i < e.length; i++) if (e[i].hasta_meses !== "" && e[i].hasta_meses != null && parseInt(e[i].hasta_meses) <= parseInt(e[i - 1].hasta_meses)) return setError("Cada tramo debe terminar después del anterior.");
    } else if (!(parseInt(f.intervalo_valor) > 0)) return setError("Indica cada cuánto se controla.");
    setError(""); setGuardando(true);
    const r = await onGuardar(f);
    setGuardando(false);
    if (r?.error) setError(r.error);
  };
  return (
    <div>
      <button type="button" onClick={onCancelar} style={volver}>← Volver</button>
      <div style={{ fontSize: 17, fontWeight: 700, color: "var(--texto)", marginBottom: 12 }}>{f.id ? "Editar sección" : "Nueva sección"}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {campo("Nombre", <input id="sec-nombre" style={inp} value={f.nombre} maxLength={80} onChange={(e) => set("nombre", e.target.value)} placeholder="Vigilancia activa cáncer testicular" />, "sec-nombre")}
        <div>
          <span style={lbl}>Símbolo</span>
          <div role="radiogroup" aria-label="Símbolo" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(78px, 1fr))", gap: 6 }}>
            {SIMBOLOS.filter(([id]) => id !== "cateter").map(([id, nombre]) => {
              const sel = f.icono === id;
              return (
                <button key={id} type="button" role="radio" aria-checked={sel} onClick={() => set("icono", id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "9px 4px", background: sel ? "var(--fondo-suave)" : "var(--superficie)", color: sel ? "var(--primario)" : "var(--texto-sec)", border: `1px solid ${sel ? "var(--primario)" : "var(--borde)"}`, borderRadius: 9, cursor: "pointer", fontSize: "var(--fs-0)", fontWeight: sel ? 700 : 500 }}>
                  <Simbolo id={id} size={24} />{nombre}
                </button>
              );
            })}
          </div>
        </div>
        {campo("Qué se controla", <textarea id="sec-desc" rows={2} style={{ ...inp, resize: "vertical" }} value={f.descripcion || ""} onChange={(e) => set("descripcion", e.target.value)} placeholder="Exámenes de cada control y de dónde sale el esquema" />, "sec-desc")}
        <div>
          <span style={lbl}>Cada cuánto</span>
          <div role="radiogroup" aria-label="Tipo de esquema" style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
            {[[false, "Siempre igual"], [true, "Cambia con el tiempo"]].map(([v, t]) => (
              <button key={t} type="button" role="radio" aria-checked={porEtapas === v} onClick={() => set("esquema", v ? [{ hasta_meses: 24, valor: f.intervalo_valor || 3, unidad: f.intervalo_unidad || "meses" }, { hasta_meses: "", valor: 12, unidad: "meses" }] : null)} style={{ ...btnChico, background: porEtapas === v ? "var(--primario)" : "var(--superficie)", color: porEtapas === v ? "var(--texto-inv)" : "var(--texto-sec)", border: porEtapas === v ? "none" : btnChico.border }}>{t}</button>
            ))}
          </div>
          {!porEtapas ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 8 }}>
              <input aria-label="Cada" type="number" min={1} style={inp} value={f.intervalo_valor} onChange={(e) => set("intervalo_valor", e.target.value)} />
              <select aria-label="Unidad" style={inp} value={f.intervalo_unidad} onChange={(e) => set("intervalo_unidad", e.target.value)}>{UNIDADES.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "grid", gridTemplateColumns: "auto 52px auto 52px minmax(76px, 1fr) auto", gap: 6, alignItems: "center", fontSize: "var(--fs-1)", color: "var(--texto-sec)" }}>
              {f.esquema.map((t, i) => {
                const ultimo = i === f.esquema.length - 1;
                return (
                  <div key={i} style={{ display: "contents" }}>
                    <span>{i ? "Luego, hasta" : "Hasta el mes"}</span>
                    <input aria-label={`Tramo ${i + 1}: hasta el mes`} type="number" min={1} style={{ ...inp, padding: "7px 6px" }} value={t.hasta_meses ?? ""} placeholder={ultimo ? "∞" : ""} onChange={(e) => setTramo(i, "hasta_meses", e.target.value)} />
                    <span>cada</span>
                    <input aria-label={`Tramo ${i + 1}: cada`} type="number" min={1} style={{ ...inp, padding: "7px 6px" }} value={t.valor} onChange={(e) => setTramo(i, "valor", e.target.value)} />
                    <select aria-label={`Tramo ${i + 1}: unidad`} style={{ ...inp, padding: "7px 6px" }} value={t.unidad} onChange={(e) => setTramo(i, "unidad", e.target.value)}>{UNIDADES.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
                    <button type="button" aria-label={`Quitar tramo ${i + 1}`} disabled={f.esquema.length <= 1} onClick={() => set("esquema", f.esquema.filter((_, j) => j !== i))} style={{ background: "none", border: "none", color: "var(--texto-ter)", cursor: "pointer", fontSize: 16, padding: "0 4px" }}>✕</button>
                  </div>
                );
              })}
              </div>
              <button type="button" onClick={() => set("esquema", [...f.esquema, { hasta_meses: "", valor: 12, unidad: "meses" }])} style={{ ...btnChico, alignSelf: "flex-start" }}>+ Agregar tramo</button>
              <div style={nota}>Los meses se cuentan desde el ingreso del paciente al protocolo. El último tramo sin mes sigue para siempre; si tiene mes, ahí termina el seguimiento.</div>
            </div>
          )}
        </div>
        {campo("Marcar «por vencer» con (días de anticipación)", <input id="sec-aviso" type="number" min={0} style={inp} value={f.aviso_dias} onChange={(e) => set("aviso_dias", e.target.value)} />, "sec-aviso")}
        {esEquipo && (
          <div>
            <span style={lbl}>Avisos en la campana y el teléfono</span>
            <div role="radiogroup" aria-label="A quién avisa" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {[["equipo", "A todo el equipo", "Cada uno puede apagarlos para sí."], ["interesados", "Solo a quien los active", "Cada uno los enciende en la sección."]].map(([id, t, d]) => {
                const sel = (f.avisos || "equipo") === id;
                return (
                  <button key={id} type="button" role="radio" aria-checked={sel} onClick={() => set("avisos", id)} style={{ textAlign: "left", padding: "9px 12px", background: sel ? "var(--fondo-suave)" : "var(--superficie)", border: `1px solid ${sel ? "var(--primario)" : "var(--borde)"}`, borderRadius: 9, cursor: "pointer" }}>
                    <span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 700, color: sel ? "var(--primario)" : "var(--texto)" }}>{t}</span>
                    <span style={{ display: "block", ...nota }}>{d}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {error && <div role="alert" style={{ marginTop: 10, fontSize: "var(--fs-1)", color: "var(--peligro)" }}>{error}</div>}
      <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
        <button type="button" onClick={guardar} disabled={guardando} style={{ ...btnPrim, opacity: guardando ? 0.6 : 1 }}>{guardando ? "Guardando…" : "Guardar sección"}</button>
        {f.id && <button type="button" onClick={() => onEliminar(f)} style={{ ...btnSec, color: "var(--peligro)" }}>Eliminar sección</button>}
      </div>
    </div>
  );
}

// Las plantillas actuales son de urología. A las demás especialidades se les
// ofrecen aparte, para no partir mostrando controles que no son suyos. Un pack
// puede traer las propias en contenido.seguimiento.
const plantillasPropias = () => (esp().esUrologia ? PLANTILLAS : esp().contenido?.seguimiento || []);

// ─── Elegir cómo partir una sección ──────────────────────────────
function ElegirPlantilla({ onElegir, onCancelar }) {
  const [otras, setOtras] = useState(false);
  const propias = plantillasPropias(), ajenas = esp().esUrologia ? [] : PLANTILLAS;
  return (
    <div>
      <button type="button" onClick={onCancelar} style={volver}>← Volver</button>
      <div style={{ fontSize: 17, fontWeight: 700, color: "var(--texto)", marginBottom: 4 }}>Nueva sección</div>
      <div style={{ ...nota, marginBottom: 12 }}>{propias.length ? "Parte de una plantilla y ajústala a tu centro, o crea una en blanco." : `Todavía no hay plantillas${esp().de}. Crea una en blanco: eliges cada cuánto se controla y cuándo avisar.`}</div>
      <div style={lista}>
        {[...propias, { nombre: "Sección en blanco", icono: "general", _blanco: true }, ...(otras ? ajenas : [])].map((p, i) => (
          <button key={p.nombre} type="button" onClick={() => onElegir(p._blanco ? null : p)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "12px 14px", background: "none", border: "none", borderTop: i ? "0.5px solid var(--borde)" : "none", cursor: "pointer" }}>
            <span style={{ color: "var(--primario)" }}><Simbolo id={p.icono} size={26} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>{p.nombre}</span>
              {!p._blanco && <span style={{ display: "block", ...nota }}>{describirIntervalo(p)}</span>}
            </span>
            <span aria-hidden="true" style={{ color: "var(--texto-ter)", fontSize: 18 }}>›</span>
          </button>
        ))}
      </div>
      {ajenas.length > 0 && <button type="button" aria-expanded={otras} onClick={() => setOtras(!otras)} style={{ ...btnSec, marginTop: 12 }}>{otras ? "Ocultar las de Urología" : "Ver plantillas de Urología"}</button>}
    </div>
  );
}

// ─── Formulario de paciente ──────────────────────────────────────
function FormPaciente({ inicial, seccion, fotos, aviso, onGuardar, onCancelar }) {
  const [f, setF] = useState(inicial);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  // El próximo se recalcula al cambiar el último control o el ingreso.
  const conFecha = (k, v) => setF((x) => { const n = { ...x, [k]: v }; if (n.ultimo_control) n.proximo_control = proximoControl(seccion, n.fecha_inicio || n.ultimo_control, n.ultimo_control) || ""; return n; });
  const guardar = async () => {
    if (!f.paciente?.trim() && !f.ficha_clinica?.trim()) return setError("Indica al menos el nombre o la ficha clínica.");
    setError(""); setGuardando(true);
    const r = await onGuardar(f);
    setGuardando(false);
    if (r?.error) setError(r.error);
  };
  return (
    <div>
      <button type="button" onClick={onCancelar} style={volver}>← Volver</button>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <span style={{ color: "var(--primario)" }}><Simbolo id={seccion.icono} size={24} /></span>
        <div style={{ fontSize: 17, fontWeight: 700, color: "var(--texto)" }}>{f.id ? f.paciente || "Paciente" : "Agregar paciente"}<span style={{ display: "block", ...nota, fontWeight: 400 }}>{seccion.nombre}</span></div>
      </div>
      {aviso && <div style={{ padding: "9px 12px", marginBottom: 12, fontSize: "var(--fs-1)", background: "var(--fondo-suave)", border: "0.5px solid var(--primario)", borderRadius: 9, color: "var(--texto)" }}>{aviso}</div>}
      {fotos.length > 0 && <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>{fotos.map((d, i) => <img key={i} src={d} alt={`Página ${i + 1}`} style={{ height: 70, borderRadius: 6, border: "0.5px solid var(--borde)" }} />)}</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <div style={{ gridColumn: "1 / -1" }}>{campo("Paciente (nombre completo)", <input id="sp-nombre" style={inp} value={f.paciente || ""} onChange={(e) => set("paciente", e.target.value.slice(0, 120))} />, "sp-nombre")}</div>
        {campo("Ficha clínica", <input id="sp-ficha" style={inp} value={f.ficha_clinica || ""} onChange={(e) => set("ficha_clinica", e.target.value.slice(0, 30))} />, "sp-ficha")}
        {campo("RUT", <input id="sp-rut" style={inp} value={f.rut || ""} onChange={(e) => set("rut", e.target.value.slice(0, 15))} />, "sp-rut")}
        {campo("Edad", <input id="sp-edad" type="number" style={inp} value={f.edad ?? ""} onChange={(e) => set("edad", e.target.value)} />, "sp-edad")}
        {campo("Sexo", <select id="sp-sexo" style={inp} value={f.sexo || ""} onChange={(e) => set("sexo", e.target.value)}><option value="">—</option><option value="M">M</option><option value="F">F</option></select>, "sp-sexo")}
        <div style={{ gridColumn: "1 / -1" }}>{campo("Diagnóstico", <input id="sp-dx" style={inp} value={f.diagnostico || ""} onChange={(e) => set("diagnostico", e.target.value)} />, "sp-dx")}</div>
        {campo("Ingreso al protocolo", <input id="sp-inicio" type="date" style={inp} value={f.fecha_inicio || ""} onChange={(e) => conFecha("fecha_inicio", e.target.value)} />, "sp-inicio")}
        {campo("Último control", <input id="sp-ultimo" type="date" style={inp} value={f.ultimo_control || ""} onChange={(e) => conFecha("ultimo_control", e.target.value)} />, "sp-ultimo")}
        {campo("Próximo control (se calcula solo)", <input id="sp-prox" type="date" style={inp} value={f.proximo_control || ""} onChange={(e) => set("proximo_control", e.target.value)} />, "sp-prox")}
        <div style={{ gridColumn: "1 / -1", ...nota, marginTop: -4 }}>{describirIntervalo(seccion)}. Si el paciente recién ingresa, el último control es la fecha de ingreso.</div>
        <div style={{ gridColumn: "1 / -1" }}>{campo("Hallazgos y exámenes", <textarea id="sp-hall" rows={3} style={{ ...inp, resize: "vertical" }} value={f.hallazgos || ""} onChange={(e) => set("hallazgos", e.target.value)} placeholder="Marcadores, PSA, imágenes…" />, "sp-hall")}</div>
        <div style={{ gridColumn: "1 / -1" }}>{campo("Notas", <textarea id="sp-notas" rows={2} style={{ ...inp, resize: "vertical" }} value={f.notas || ""} onChange={(e) => set("notas", e.target.value)} />, "sp-notas")}</div>
        {campo("Estado", <select id="sp-estado" style={inp} value={f.estado || "activo"} onChange={(e) => set("estado", e.target.value)}><option value="activo">En seguimiento</option><option value="alta">Dado de alta</option><option value="perdido">Perdido de vista</option></select>, "sp-estado")}
      </div>
      {error && <div role="alert" style={{ marginTop: 10, fontSize: "var(--fs-1)", color: "var(--peligro)" }}>{error}</div>}
      <button type="button" onClick={guardar} disabled={guardando} style={{ ...btnPrim, width: "100%", marginTop: 14, padding: 12, opacity: guardando ? 0.6 : 1 }}>{guardando ? "Guardando…" : f.id ? "Guardar" : "Agregar al seguimiento"}</button>
    </div>
  );
}

// ─── Una sección abierta ─────────────────────────────────────────
const GRUPOS = [["atrasado", "Atrasados"], ["proximo", "Por vencer"], ["aldia", "Al día"], ["termino", "Terminaron el esquema"], ["sinfecha", "Sin fecha"]];
function VistaSeccion({ seccion, pacientes, soloLectura, avisoActivo, avisosDisponibles, onAvisos, onVolver, onEditar, onAgregar, onFoto, onEditarPaciente, onControl, onSacar, foco, puedeEditar = () => true, conEtiqueta = false }) {
  const [orden, setOrden] = useState("urgencia");
  const [buscar, setBuscar] = useState("");
  const [verInactivos, setVerInactivos] = useState(false);
  const [menu, setMenu] = useState(false);
  const refFoco = useRef(null);
  useEffect(() => { if (foco) setTimeout(() => refFoco.current?.scrollIntoView?.({ behavior: "smooth", block: "center" }), 120); }, [foco]);

  const q = buscar.trim().toLowerCase();
  const activos = pacientes.filter((p) => p.estado === "activo" && (!q || [p.paciente, p.rut, p.ficha_clinica, p.diagnostico].some((x) => String(x || "").toLowerCase().includes(q))));
  const inactivos = pacientes.filter((p) => p.estado !== "activo");
  const conEstado = activos.map((p) => ({ p, e: estadoControl(p, seccion) }));
  const ordenados = [...conEstado].sort(orden === "urgencia" ? (a, b) => a.e.orden - b.e.orden || (a.e.dias ?? 9e9) - (b.e.dias ?? 9e9)
    : orden === "antiguedad" ? (a, b) => String(a.p.ultimo_control || "9999").localeCompare(String(b.p.ultimo_control || "9999"))
      : (a, b) => String(a.p.paciente || "").localeCompare(String(b.p.paciente || ""), "es"));
  const n = { atrasados: conEstado.filter((x) => x.e.id === "atrasado").length, proximos: conEstado.filter((x) => x.e.id === "proximo").length };

  const fila = ({ p, e }) => { const ver = soloLectura || !puedeEditar(p); return (
    <div key={p.id} ref={String(foco) === String(p.id) ? refFoco : undefined} style={{ padding: "11px 14px", borderTop: "0.5px solid var(--borde)", background: String(foco) === String(p.id) ? "var(--fondo-suave)" : "transparent" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)", overflowWrap: "anywhere" }}>{p.paciente || "Sin nombre"}{p.edad ? <span style={{ fontWeight: 400, color: "var(--texto-sec)" }}>, {p.edad} años</span> : null}</div>
          {conEtiqueta && <EtiquetaEspecialidad paciente={p} soloObserva={!puedeEditar(p)} />}
          {(p.ficha_clinica || p.rut) && <div style={{ fontSize: "var(--fs-0)", color: "var(--texto-ter)", marginTop: 1 }}>{[p.ficha_clinica && `FC ${p.ficha_clinica}`, p.rut].filter(Boolean).join(" · ")}</div>}
          {p.diagnostico && <div style={{ fontSize: "var(--fs-1)", color: "var(--texto-sec)", marginTop: 3, overflowWrap: "anywhere" }}>{p.diagnostico}</div>}
          {p.hallazgos && <div style={{ fontSize: "var(--fs-0)", color: "var(--texto-sec)", marginTop: 4, lineHeight: 1.45, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", whiteSpace: "pre-line" }}>{p.hallazgos}</div>}
        </div>
        <div style={{ flexShrink: 0, textAlign: "right" }}>
          <div style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto)", fontVariantNumeric: "tabular-nums" }}>{p.proximo_control ? fmt(p.proximo_control) : "—"}</div>
          <div style={{ fontSize: "var(--fs-0)", fontWeight: 700, color: e.color }}>{e.label}</div>
          <div style={{ fontSize: "var(--fs-0)", color: "var(--texto-ter)", marginTop: 2 }}>último {fmt(p.ultimo_control)}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
        {!ver && e.id !== "termino" && <button type="button" onClick={() => onControl(p)} style={{ ...btnChico, color: "var(--exito)" }}>✓ Control hoy</button>}
        {!ver && e.id === "termino" && <button type="button" onClick={() => onEditarPaciente({ ...p, estado: "alta" })} style={btnChico}>Dar de alta</button>}
        <button type="button" onClick={() => onEditarPaciente(p)} style={btnChico}>{ver ? "Ver" : "Editar"}</button>
        {!ver && <button type="button" onClick={() => onSacar(p)} style={{ ...btnChico, border: "none", background: "none", color: "var(--texto-ter)" }}>Sacar</button>}
      </div>
    </div>
  ); };

  return (
    <div>
      <button type="button" onClick={onVolver} style={volver}>← Secciones</button>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 10 }}>
        <span style={{ color: "var(--primario)", marginTop: 2 }}><Simbolo id={seccion.icono} size={30} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--texto)", overflowWrap: "anywhere" }}>{seccion.nombre}</div>
          <div style={{ ...nota, marginTop: 2 }}>{describirIntervalo(seccion)}</div>
          {seccion.descripcion && <div style={{ ...nota, color: "var(--texto-ter)", marginTop: 2 }}>{seccion.descripcion}</div>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12, alignItems: "center" }}>
        {!soloLectura && (
          <div style={{ position: "relative" }}>
            <button type="button" aria-expanded={menu} onClick={() => setMenu((v) => !v)} style={btnPrim}>+ Paciente</button>
            {menu && (
              <>
                <div onClick={() => setMenu(false)} style={{ position: "fixed", inset: 0, zIndex: 19 }} />
                <div role="menu" style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, zIndex: 20, background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: 10, padding: 5, minWidth: 210, display: "flex", flexDirection: "column" }}>
                  {[["Tomar foto del documento", () => onFoto("camara")], ["Desde galería o archivo", () => onFoto("galeria")], ["Escribir a mano", onAgregar]].map(([t, fn]) => (
                    <button key={t} type="button" role="menuitem" onClick={() => { setMenu(false); fn(); }} style={{ textAlign: "left", padding: "9px 11px", fontSize: "var(--fs-1)", background: "none", border: "none", color: "var(--texto)", borderRadius: 6, cursor: "pointer" }}>{t}</button>
                  ))}
                  <AvisoFotoIA style={{ maxWidth: 230, padding: "0 10px", margin: "4px 0 6px" }} />
                  <div style={{ ...nota, padding: "4px 11px 6px", color: "var(--texto-ter)" }}>Si la foto es de un paciente que ya está en la sección, se registra como control.</div>
                </div>
              </>
            )}
          </div>
        )}
        <BotonAvisos activo={avisoActivo} disponible={avisosDisponibles} onCambiar={onAvisos} />
        {!soloLectura && puedeEditar(seccion) && <button type="button" onClick={onEditar} style={btnSec}>Editar sección</button>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <Conteo atrasados={n.atrasados} proximos={n.proximos} total={activos.length} />
        <span style={{ flex: 1 }} />
        <div role="radiogroup" aria-label="Ordenar" style={{ display: "flex", gap: 4 }}>
          {[["urgencia", "Urgencia"], ["antiguedad", "Más antiguos"], ["nombre", "A-Z"]].map(([id, t]) => (
            <button key={id} type="button" role="radio" aria-checked={orden === id} onClick={() => setOrden(id)} style={{ padding: "4px 10px", fontSize: "var(--fs-0)", borderRadius: 12, cursor: "pointer", fontWeight: orden === id ? 700 : 500, background: orden === id ? "var(--primario)" : "var(--superficie)", color: orden === id ? "var(--texto-inv)" : "var(--texto-sec)", border: orden === id ? "none" : "0.5px solid var(--borde)" }}>{t}</button>
          ))}
        </div>
      </div>
      {pacientes.length > 8 && <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por nombre, RUT, ficha o diagnóstico" aria-label="Buscar" style={{ ...inp, marginBottom: 10 }} />}
      {activos.length === 0 ? (
        <div style={{ textAlign: "center", padding: "24px 16px", color: "var(--texto-ter)", fontSize: "var(--fs-2)", border: "1px dashed var(--borde)", borderRadius: 12 }}>{q ? "Nada coincide con esa búsqueda." : "Aún no hay pacientes en esta sección."}</div>
      ) : orden === "urgencia" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {GRUPOS.map(([id, titulo]) => {
            const g = ordenados.filter((x) => x.e.id === id);
            if (!g.length) return null;
            return (
              <div key={id} style={lista}>
                <div style={{ padding: "8px 14px", fontSize: "var(--fs-0)", fontWeight: 700, letterSpacing: 0.3, textTransform: "uppercase", color: { atrasado: "var(--peligro)", proximo: "var(--alerta)" }[id] || "var(--texto-sec)" }}>{titulo} · {g.length}</div>
                {g.map(fila)}
              </div>
            );
          })}
        </div>
      ) : <div style={lista}>{ordenados.map(fila)}</div>}
      {inactivos.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <button type="button" onClick={() => setVerInactivos((v) => !v)} style={{ ...btnChico, border: "none", background: "none", color: "var(--texto-sec)" }}>{verInactivos ? "Ocultar" : "Ver"} dados de alta o perdidos ({inactivos.length})</button>
          {verInactivos && <div style={{ ...lista, marginTop: 6 }}>{inactivos.map((p) => (
            <button key={p.id} type="button" onClick={() => onEditarPaciente(p)} style={{ width: "100%", display: "flex", justifyContent: "space-between", gap: 10, textAlign: "left", padding: "10px 14px", background: "none", border: "none", borderTop: "0.5px solid var(--borde)", cursor: "pointer", fontSize: "var(--fs-1)", color: "var(--texto)" }}>
              <span style={{ overflowWrap: "anywhere" }}>{p.paciente || "Sin nombre"}</span><span style={{ flexShrink: 0, color: "var(--texto-ter)" }}>{p.estado === "alta" ? "Alta" : "Perdido"}</span>
            </button>
          ))}</div>}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export default function SeguimientoPanel({ currentUser, contexto = "personal", equipos = [], soloLectura = false }) {
  const [datos, setDatos] = useState({ secciones: [], pacientes: [] });
  const [cats, setCats] = useState(null);                // catéteres activos; null = sin la tabla
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [vista, setVista] = useState({ t: "lista" });    // lista | seccion | cateteres | plantillas | formSeccion
  const [pacForm, setPacForm] = useState(null);          // { inicial, aviso }
  const [fotos, setFotos] = useState([]);
  const [extrayendo, setExtrayendo] = useState(false);
  const [avisos, setAvisos] = useState({ ok: false, mapa: {} });
  const [foco, setFoco] = useState(null);
  const refGaleria = useRef(null), refCamara = useRef(null);
  const esEquipo = contexto && contexto !== "personal";
  // Grupo multiespecialidad: lo de otra especialidad solo se observa.
  const equipoActual = equipos.find((e) => e.id === contexto);
  const puedeEditar = (r) => puedeEditarRegistro(r, equipoActual, currentUser);
  // Y las secciones de la especialidad propia van primero.
  const [verOtras, setVerOtras] = useState(false);
  const miClave = claveDelUsuario(currentUser);
  const esAjena = (s) => !!equipoActual?.multiespecialidad && !!miClave && especialidadesDe(s).length > 0 && !especialidadesDe(s).includes(miClave);
  const propias = datos.secciones.filter((s) => !esAjena(s)), ajenas = datos.secciones.filter(esAjena);
  const nombreLista = esEquipo ? equipos.find((e) => e.id === contexto)?.nombre || "el equipo" : "tu lista personal";

  const cargar = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [d, c, a] = await Promise.all([cargarSeguimiento(currentUser.id, contexto), listarCateteres(currentUser.id, contexto), leerAvisos(currentUser.id)]);
      setDatos(d); setCats(c.ok ? c.cateteres : null); setAvisos(a); setError("");
    } catch (e) { setError(e.message || String(e)); }
    setCargando(false);
  }, [currentUser, contexto]);
  useEffect(() => { setCargando(true); setVista({ t: "lista" }); setPacForm(null); cargar(); }, [cargar]);
  useEffect(() => {
    const h = () => cargar();
    window.addEventListener("uro-cateteres", h);
    return () => window.removeEventListener("uro-cateteres", h);
  }, [cargar]);

  // Desde el submenú de Servicio
  useEffect(() => {
    const h = (e) => { if (e.detail?.tab === "hospital" && e.detail.accion === "seg-protocolo" && !soloLectura) { setPacForm(null); setVista({ t: "plantillas" }); } };
    window.addEventListener("uro-submenu-accion", h);
    return () => window.removeEventListener("uro-submenu-accion", h);
  }, [soloLectura]);

  const seccionSel = vista.t === "seccion" ? datos.secciones.find((s) => s.id === vista.id) : null;

  // Notificación tocada o «+ Seguimiento» desde la ficha (navegacion.js)
  useEffect(() => {
    const abrir = () => {
      if (cargando || !aperturaPara(contexto)) return;
      const sec = mirarApertura("seccion");
      if (!sec) return;
      tomarApertura("seccion");
      setPacForm(null);
      if (sec === "cateteres") { setVista({ t: "cateteres" }); return; }   // el panel de catéteres toma el resto
      const s = datos.secciones.find((x) => String(x.id) === String(sec));
      if (!s) { uroToast("Esa sección ya no existe."); return; }
      setVista({ t: "seccion", id: s.id });
      const item = tomarApertura("item");
      if (item) setFoco(item);
      const nuevo = tomarApertura("nuevoDesde");
      if (nuevo && !soloLectura) abrirPaciente(s, nuevo);
    };
    abrir();
    window.addEventListener("uro-apertura", abrir);
    return () => window.removeEventListener("uro-apertura", abrir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargando, datos, contexto, soloLectura]);

  // ─── Secciones ───
  const guardarSec = async (f) => {
    try {
      const s = await guardarSeccion(f, currentUser.id, contexto);
      // Quien crea una sección «solo a quien los active» queda suscrito.
      if (!f.id && esEquipo && s?.avisos === "interesados") { await ponerAviso(currentUser.id, s.id, true); }
      if (faltaMigracion()) uroToast("Guardada, pero sin símbolo ni esquema: falta correr migracion_v3.11.0.sql.");
      avisarCambio(); await cargar();
      setVista(s?.id ? { t: "seccion", id: s.id } : { t: "lista" });
      return {};
    } catch (e) { return { error: "No se pudo guardar: " + (e.message || e) }; }
  };
  const eliminarSec = async (f) => {
    const n = datos.pacientes.filter((p) => p.protocolo_id === f.id).length;
    if (!(await uroConfirm(`¿Eliminar la sección «${f.nombre}»${n ? ` y sus ${n} pacientes` : ""}?\n\nNo se puede deshacer.`, { peligro: true, confirmar: "Eliminar" }))) return;
    try { await eliminarSeccion(f.id); avisarCambio(); setVista({ t: "lista" }); await cargar(); uroToast("✓ Sección eliminada"); }
    catch (e) { setError("No se pudo eliminar: " + (e.message || e)); }
  };

  // ─── Pacientes ───
  const vacio = (s) => ({ id: null, protocolo_id: s.id, paciente: "", ficha_clinica: "", rut: "", edad: "", sexo: "", diagnostico: "", hallazgos: "", notas: "", fecha_inicio: hoyISO(), ultimo_control: hoyISO(), proximo_control: proximoControl(s, hoyISO(), hoyISO()) || "", estado: "activo", texto_extraido: "" });
  const abrirPaciente = (s, pre = {}) => {
    setFotos([]);
    const base = { ...vacio(s), ...Object.fromEntries(Object.entries(pre).filter(([, v]) => v != null && v !== "")) };
    setPacForm({ inicial: base, seccion: s });
  };
  const guardarPac = async (f) => {
    try {
      await guardarPacienteSeg(f, currentUser.id, contexto);
      if (faltaMigracion()) uroToast("Guardado sin la fecha de ingreso: falta correr migracion_v3.11.0.sql.");
      setPacForm(null); setFotos([]); avisarCambio(); await cargar();
      uroToast(f.id ? "✓ Guardado" : "✓ Agregado al seguimiento");
      return {};
    } catch (e) { return { error: "No se pudo guardar: " + (e.message || e) }; }
  };
  const controlHoy = async (p, s) => {
    try {
      const n = await registrarControl(p, s, hoyISO());
      setDatos((d) => ({ ...d, pacientes: d.pacientes.map((x) => (x.id === p.id ? n : x)) }));
      avisarCambio();
      uroToast(n.proximo_control ? `✓ Control registrado. Próximo: ${fmt(n.proximo_control)}` : "✓ Control registrado. Con este termina el esquema.");
    } catch (e) { setError("No se pudo registrar: " + (e.message || e)); }
  };
  const sacar = async (p) => {
    if (!(await uroConfirm(`¿Sacar a ${p.paciente || "este paciente"} del seguimiento?\n\nSi terminó o se fue a otro centro, mejor edítalo y márcalo como dado de alta o perdido: así queda el registro.`, { peligro: true, confirmar: "Sacar" }))) return;
    try { await eliminarPacienteSeg(p.id); avisarCambio(); await cargar(); }
    catch (e) { setError("No se pudo sacar: " + (e.message || e)); }
  };

  // ─── Foto → paciente nuevo, o control de uno que ya está ───
  const onFotos = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    e.target.value = "";
    const s = seccionSel;
    if (!files.length || !s) return;
    setExtrayendo(true); setError("");
    try {
      const comp = [];
      for (const f of files) comp.push(await comprimir(f));
      setFotos(comp);
      const x = await extraerSeguimiento(comp.map((d) => d.split(",")[1]));
      const leido = { paciente: x.paciente ? String(x.paciente).slice(0, 120) : "", ficha_clinica: x.ficha_clinica ? String(x.ficha_clinica).slice(0, 30) : "", rut: x.rut ? String(x.rut).slice(0, 15) : "" };
      const ya = datos.pacientes.find((p) => p.protocolo_id === s.id && mismoPaciente({ iniciales: p.paciente, rut: p.rut, ficha_clinica: p.ficha_clinica }, { iniciales: leido.paciente, rut: leido.rut, ficha_clinica: leido.ficha_clinica }));
      const fecha = x.ultimo_control || hoyISO();
      if (ya) {
        const hall = x.hallazgos ? `${fmt(fecha)}: ${x.hallazgos}${ya.hallazgos ? `\n${ya.hallazgos}` : ""}`.slice(0, 2000) : ya.hallazgos || "";
        setPacForm({ seccion: s, aviso: `${ya.paciente || "Este paciente"} ya está en la sección: se guardará como un control del ${fmt(fecha)}.`, inicial: { ...ya, edad: ya.edad ?? "", ultimo_control: fecha, proximo_control: proximoControl(s, ya.fecha_inicio || ya.ultimo_control || fecha, fecha) || "", hallazgos: hall } });
      } else {
        const ini = x.es_ingreso === false ? "" : fecha;
        setPacForm({ seccion: s, inicial: { ...vacio(s), ...leido, edad: x.edad ?? "", sexo: x.sexo || "", diagnostico: x.diagnostico || "", hallazgos: x.hallazgos ? `${fmt(fecha)}: ${x.hallazgos}` : "", texto_extraido: x.texto_extraido || "", fecha_inicio: ini, ultimo_control: fecha, proximo_control: proximoControl(s, ini || fecha, fecha) || "" } });
      }
    } catch (err) {
      setError("No se pudo leer el documento. Prueba con una foto más nítida o de una sola página, o escríbelo a mano. (" + (err.message || err) + ")");
    }
    setExtrayendo(false);
  };

  const avisosDe = (clave, modo) => recibeAvisos(avisos.mapa, clave, { contexto, modo });
  const cambiarAviso = async (clave, modo) => {
    const nuevo = !avisosDe(clave, modo);
    setAvisos((a) => ({ ...a, mapa: { ...a.mapa, [clave]: nuevo } }));
    const r = await ponerAviso(currentUser.id, clave, nuevo);
    if (!r.ok) { setAvisos((a) => ({ ...a, mapa: { ...a.mapa, [clave]: !nuevo } })); uroToast("⚠️ No se pudo cambiar: " + r.error); }
    else uroToast(nuevo ? "✓ Te avisará en la campana y el teléfono" : "Ya no te avisará de esta sección");
  };

  if (!currentUser) return null;

  const resumenSec = (s) => {
    const suyos = datos.pacientes.filter((p) => p.protocolo_id === s.id && p.estado === "activo");
    let atrasados = 0, proximos = 0;
    suyos.forEach((p) => { const e = estadoControl(p, s).id; if (e === "atrasado") atrasados++; else if (e === "proximo") proximos++; });
    return { atrasados, proximos, total: suyos.length };
  };
  const resumenCats = () => {
    const l = (cats || []).map((c) => estadoCateter(c).nivel);
    return { atrasados: l.filter((x) => x === "rojo").length, proximos: l.filter((x) => x === "ambar").length, total: l.length };
  };

  const filaSeccion = (clave, icono, nombre, detalle, r, onClick, i, sust) => (
    <button key={clave} type="button" onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "center", gap: 13, textAlign: "left", padding: "13px 14px", background: "none", border: "none", borderTop: i ? "0.5px solid var(--borde)" : "none", cursor: "pointer" }}>
      <span style={{ color: r.atrasados ? "var(--peligro)" : "var(--primario)" }}><Simbolo id={icono} size={28} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 700, color: "var(--texto)", overflowWrap: "anywhere" }}>{nombre}</span>
        <span style={{ display: "block", ...nota, marginTop: 1 }}>{detalle}</span>
        <span style={{ display: "block", marginTop: 3 }}><Conteo {...r} {...sust} /></span>
      </span>
      <span aria-hidden="true" style={{ color: "var(--texto-ter)", fontSize: 20 }}>›</span>
    </button>
  );

  return (
    <div style={{ padding: 16, flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        {error && (
          <div role="alert" style={{ display: "flex", gap: 8, padding: "9px 12px", marginBottom: 10, fontSize: "var(--fs-1)", background: "var(--peligro-bg)", borderRadius: 8, color: "var(--peligro)" }}>
            <span style={{ flex: 1 }}>{error}</span><button type="button" aria-label="Cerrar" onClick={() => setError("")} style={{ background: "none", border: "none", color: "var(--peligro)", cursor: "pointer" }}>✕</button>
          </div>
        )}
        <input ref={refGaleria} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={onFotos} />
        <input ref={refCamara} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={onFotos} />
        {extrayendo && <div role="status" style={{ padding: 14, marginBottom: 12, textAlign: "center", ...nota, fontSize: "var(--fs-2)", border: "0.5px solid var(--borde)", borderRadius: 12 }}>Leyendo el documento…</div>}

        {pacForm ? (
          <FormPaciente key={pacForm.inicial.id || "nuevo"} inicial={pacForm.inicial} seccion={pacForm.seccion} fotos={fotos} aviso={pacForm.aviso} onGuardar={soloLectura || (pacForm.inicial.id && !puedeEditar(pacForm.inicial)) ? async () => ({ error: "Solo puedes ver." }) : guardarPac} onCancelar={() => { setPacForm(null); setFotos([]); }} />
        ) : vista.t === "plantillas" ? (
          <ElegirPlantilla onCancelar={() => setVista({ t: "lista" })} onElegir={(p) => setVista({ t: "formSeccion", f: p ? { ...p } : {} })} />
        ) : vista.t === "formSeccion" ? (
          <FormSeccion inicial={vista.f} esEquipo={esEquipo} onGuardar={guardarSec} onEliminar={eliminarSec} onCancelar={() => setVista(vista.f?.id ? { t: "seccion", id: vista.f.id } : { t: "lista" })} />
        ) : vista.t === "cateteres" ? (
          <CateteresPanel currentUser={currentUser} contexto={contexto} equipos={equipos} soloLectura={soloLectura} embebido
            onVolver={() => setVista({ t: "lista" })}
            avisos={<BotonAvisos activo={avisosDe(claveCateteres(contexto), "equipo")} disponible={avisos.ok} onCambiar={() => cambiarAviso(claveCateteres(contexto), "equipo")} />} />
        ) : seccionSel ? (
          <VistaSeccion seccion={seccionSel} pacientes={datos.pacientes.filter((p) => p.protocolo_id === seccionSel.id)} soloLectura={soloLectura} foco={foco} puedeEditar={puedeEditar} conEtiqueta={!!equipoActual?.multiespecialidad}
            avisoActivo={avisosDe(seccionSel.id, seccionSel.avisos)} avisosDisponibles={avisos.ok} onAvisos={() => cambiarAviso(seccionSel.id, seccionSel.avisos)}
            onVolver={() => { setFoco(null); setVista({ t: "lista" }); }} onEditar={() => setVista({ t: "formSeccion", f: { ...seccionSel } })}
            onAgregar={() => abrirPaciente(seccionSel)} onFoto={(d) => (d === "camara" ? refCamara : refGaleria).current?.click()}
            onEditarPaciente={(p) => { setFotos([]); setPacForm({ seccion: seccionSel, inicial: { ...p, edad: p.edad ?? "" } }); }}
            onControl={(p) => controlHoy(p, seccionSel)} onSacar={sacar} />
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "var(--texto)" }}>Seguimiento</div>
                <div style={nota}>{esEquipo ? `Secciones de ${nombreLista}` : "Tus secciones personales"}</div>
              </div>
              {!soloLectura && <button type="button" onClick={() => setVista({ t: "plantillas" })} style={btnPrim}>+ Nueva sección</button>}
            </div>
            {cargando ? <div style={{ ...nota, textAlign: "center", padding: 20 }}>Cargando…</div> : (
              <>
                <div style={lista}>
                  {cats !== null && filaSeccion("cateteres", "cateter", "Catéteres", "Doble J, nefrostomías, cistostomías y sondas", resumenCats(), () => setVista({ t: "cateteres" }), 0, { palabraAtrasado: "vencido", palabraProximo: "por retirar", sustantivo: ["catéter", "catéteres"] })}
                  {[...propias, ...(verOtras ? ajenas : [])].map((s, i) => filaSeccion(s.id, s.icono || "general", s.nombre, describirIntervalo(s), resumenSec(s), () => setVista({ t: "seccion", id: s.id }), i + (cats !== null ? 1 : 0)))}
                  {cats === null && datos.secciones.length === 0 && <div style={{ padding: 18, textAlign: "center", ...nota, fontSize: "var(--fs-2)" }}>Aún no hay secciones.</div>}
                </div>
                {ajenas.length > 0 && <button type="button" aria-expanded={verOtras} onClick={() => setVerOtras(!verOtras)} style={{ ...btnSec, marginTop: 10 }}>{verOtras ? "Ocultar otras especialidades" : `Otras especialidades (${ajenas.length})`}</button>}
                {datos.secciones.length === 0 && !soloLectura && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ ...nota, marginBottom: 8 }}>Crea una sección por cada grupo de pacientes que controlas.{plantillasPropias().length ? " Puedes partir de una plantilla:" : ""}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {plantillasPropias().slice(0, 4).map((p) => <button key={p.nombre} type="button" onClick={() => setVista({ t: "formSeccion", f: { ...p } })} style={{ ...btnChico, display: "inline-flex", alignItems: "center", gap: 6 }}><Simbolo id={p.icono} size={16} />{p.nombre}</button>)}
                      <button type="button" onClick={() => setVista({ t: "plantillas" })} style={{ ...btnChico, border: "none", background: "none" }}>{plantillasPropias().length ? "Ver todas…" : "Crear una sección"}</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── Para el resto de la app ─────────────────────────────────────
const _cache = new Map();
function cargarEnMemoria(userId, contexto) {
  const k = `${userId}|${contexto}`, v = _cache.get(k);
  if (v && Date.now() - v.en < 60000) return v.p;
  const p = cargarSeguimiento(userId, contexto).catch(() => null);
  _cache.set(k, { en: Date.now(), p });
  return p;
}

// Número de controles atrasados y catéteres vencidos, para el submenú.
export function useAlertasSeguimiento(userId, contexto, usar = true) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!userId || !usar) return;
    let vivo = true;
    const leer = () => contarAtrasados(userId, contexto).then((x) => { if (vivo) setN(x); }, () => {});
    leer();
    window.addEventListener("uro-seguimiento", leer);
    window.addEventListener("uro-cateteres", leer);
    return () => { vivo = false; window.removeEventListener("uro-seguimiento", leer); window.removeEventListener("uro-cateteres", leer); };
  }, [userId, contexto, usar]);
  return n;
}

// En la ficha del hospitalizado: sus catéteres y sus secciones de seguimiento,
// y el botón para incluirlo en una.
export function AvisoSeguimiento({ paciente, currentUser, contexto = "personal", soloLectura }) {
  const [datos, setDatos] = useState(null);
  const [elegir, setElegir] = useState(false);
  const [hayCats, setHayCats] = useState(true);
  useEffect(() => {
    if (!currentUser?.id) return;
    let vivo = true;
    const leer = () => cargarEnMemoria(currentUser.id, contexto).then((d) => { if (vivo) setDatos(d); });
    leer();
    listarCateteres(currentUser.id, contexto).then((r) => { if (vivo) setHayCats(r.ok || !r.sinTabla); });
    window.addEventListener("uro-seguimiento", leer);
    return () => { vivo = false; window.removeEventListener("uro-seguimiento", leer); };
  }, [currentUser?.id, contexto]);
  const ident = { iniciales: paciente.iniciales, rut: paciente.rut, ficha_clinica: paciente.ficha_clinica };
  const suyos = useMemo(() => (datos?.pacientes || []).filter((p) => p.estado === "activo" && mismoPaciente({ iniciales: p.paciente, rut: p.rut, ficha_clinica: p.ficha_clinica }, ident)), [datos, paciente.iniciales, paciente.rut, paciente.ficha_clinica]); // eslint-disable-line react-hooks/exhaustive-deps
  const secciones = datos?.secciones || [];
  const edad = paciente.edad ?? (paciente.fecha_nacimiento ? Math.floor((Date.now() - new Date(paciente.fecha_nacimiento + "T12:00:00")) / 31557600000) : null);
  const pre = { paciente: paciente.iniciales, rut: paciente.rut, ficha_clinica: paciente.ficha_clinica, edad, sexo: /^[MF]$/.test(paciente.sexo || "") ? paciente.sexo : "", diagnostico: paciente.diagnostico };
  const ir = (seccion, extra) => { setElegir(false); irA({ tab: "hospital", sub: "seguimiento", contexto, seccion, ...extra }); };
  return (
    <>
      <AvisoCateter paciente={paciente} currentUser={currentUser} contexto={contexto} soloLectura={soloLectura} />
      {suyos.map((p) => {
        const s = secciones.find((x) => x.id === p.protocolo_id);
        if (!s) return null;
        const e = estadoControl(p, s);
        return (
          <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, padding: "9px 12px", background: e.id === "atrasado" ? "var(--peligro-bg)" : "var(--fondo-suave)", borderRadius: 6 }}>
            <span style={{ color: e.id === "atrasado" ? "var(--peligro)" : "var(--primario)" }}><Simbolo id={s.icono} size={18} /></span>
            <span style={{ flex: 1, minWidth: 0, fontSize: "var(--fs-1)", color: "var(--texto)" }}><strong>{s.nombre}</strong>{p.proximo_control ? <> · próximo control {fmt(p.proximo_control)} <span style={{ color: e.color, fontWeight: 600 }}>({e.label.toLowerCase()})</span></> : null}</span>
            <button type="button" onClick={() => ir(s.id, { item: p.id })} style={{ flexShrink: 0, padding: "5px 11px", fontSize: "var(--fs-1)", fontWeight: 600, background: "var(--superficie)", color: "var(--primario)", border: "0.5px solid var(--borde)", borderRadius: 7, cursor: "pointer" }}>Ver</button>
          </div>
        );
      })}
      {!soloLectura && datos && (
        <div style={{ marginTop: 6 }}>
          <button type="button" onClick={() => setElegir(true)} style={{ padding: "5px 11px", fontSize: "var(--fs-0)", fontWeight: 600, background: "none", color: "var(--primario)", border: "0.5px dashed var(--borde)", borderRadius: 7, cursor: "pointer" }}>+ Seguimiento</button>
        </div>
      )}
      {elegir && (
        <div onClick={() => setElegir(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>
          <div role="dialog" aria-modal="true" aria-label="Agregar a seguimiento" onClick={(e) => e.stopPropagation()} style={{ background: "var(--fondo)", border: "0.5px solid var(--borde)", borderRadius: 14, padding: 16, width: "100%", maxWidth: 440, maxHeight: "80dvh", overflowY: "auto", boxSizing: "border-box" }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: "var(--texto)", marginBottom: 4 }}>Agregar a seguimiento</div>
            <div style={{ ...nota, marginBottom: 12 }}>{paciente.iniciales} queda con sus datos ya llenos; solo revisas y guardas.</div>
            <div style={lista}>
              {hayCats && <button type="button" onClick={() => ir("cateteres", { nuevoDesde: { iniciales: paciente.iniciales, rut: paciente.rut, ficha_clinica: paciente.ficha_clinica } })} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", background: "none", border: "none", textAlign: "left", cursor: "pointer", fontSize: "var(--fs-2)", color: "var(--texto)" }}><span style={{ color: "var(--primario)" }}><Simbolo id="cateter" size={22} /></span>Catéteres</button>}
              {secciones.map((s, i) => {
                const ya = suyos.some((p) => p.protocolo_id === s.id);
                return (
                  <button key={s.id} type="button" disabled={ya} onClick={() => ir(s.id, { nuevoDesde: pre })} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", background: "none", border: "none", borderTop: i || hayCats ? "0.5px solid var(--borde)" : "none", textAlign: "left", cursor: ya ? "default" : "pointer", fontSize: "var(--fs-2)", color: ya ? "var(--texto-ter)" : "var(--texto)" }}>
                    <span style={{ color: ya ? "var(--texto-ter)" : "var(--primario)" }}><Simbolo id={s.icono} size={22} /></span>
                    <span style={{ flex: 1, minWidth: 0 }}>{s.nombre}</span>{ya && <span style={{ fontSize: "var(--fs-0)" }}>ya está</span>}
                  </button>
                );
              })}
              {!secciones.length && !hayCats && <div style={{ padding: 14, ...nota }}>No hay secciones de seguimiento en esta lista.</div>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
