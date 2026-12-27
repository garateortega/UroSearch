// ============================================================
// CATÉTERES — lista con semáforo y resumen del caso
// ============================================================
import { useState, useEffect, useMemo, useCallback } from "react";
import { uroToast, uroConfirm } from "./ui";
import { guardarSnapshot, leerSnapshot } from "./offlineCache";
import {
  TIPOS_CATETER, LADOS_CATETER, CON_LADO, DIAS_AL_DIA, DIAS_MAXIMO, DIAS_AVISO,
  hoyISO, sumarDias, diasEntre, fechaCL, nombreCateter, estadoCateter, mismoPaciente,
  listarCateteres, activosEnMemoria, crearCateter, actualizarCateter, eliminarCateter, cerrarCateter, obtenerCateter,
  buscarEnLogbook, cirugiasDelPaciente,
} from "./cateteres";
import { mirarApertura, tomarApertura, aperturaPara } from "./navegacion";
import { puedeEditarRegistro } from "./multiespecialidad";
import { EtiquetaEspecialidad } from "./GruposMultiespecialidad";

const NIVEL = {
  verde: { etiqueta: "Al día",      color: "var(--exito)",   fondo: "var(--exito-bg)" },
  ambar: { etiqueta: "Por retirar", color: "var(--alerta)",  fondo: "var(--alerta-bg)" },
  rojo:  { etiqueta: "Vencido",     color: "var(--peligro)", fondo: "var(--peligro-bg)" },
};
const CIERRE = { retirado: "Retirado", recambio: "Recambiado", otro: "Cerrado" };
const sinTildes = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Catéter con sus dos rizos. Mismo trazo que el resto de los íconos del submenú.
export function IcoCateter({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M8.2 6.2a2.6 2.6 0 1 0-2.6-2.6M8.2 6.2C12 6.6 12 10 12 12s0 5.4 3.8 5.8M15.8 17.8a2.6 2.6 0 1 1 2.6 2.6" transform="translate(0 .6)" />
    </svg>
  );
}

function textoPlazo(c, e) {
  if (c.fecha_prevista) {
    if (e.faltan < 0) return `Debía retirarse el ${fechaCL(c.fecha_prevista)}`;
    if (e.faltan === 0) return "Se retira hoy";
    return `Retirar el ${fechaCL(c.fecha_prevista)}`;
  }
  return "";
}

const boton = { padding: "9px 13px", fontSize: "var(--fs-1)", fontWeight: 600, background: "var(--superficie)", color: "var(--primario)", border: "0.5px solid var(--borde)", borderRadius: 9, cursor: "pointer" };
const botonFuerte = { ...boton, background: "var(--primario)", color: "var(--texto-inv)", border: "none", fontWeight: 700 };
const campo = { width: "100%", padding: "10px 11px", fontSize: 16, background: "var(--superficie)", color: "var(--texto)", border: "0.5px solid var(--borde)", borderRadius: 9, boxSizing: "border-box" };
const rotulo = { display: "block", fontSize: "var(--fs-0)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 4 };
const nota = { fontSize: "var(--fs-0)", color: "var(--texto-sec)", lineHeight: 1.5 };

function Hoja({ titulo, onClose, children, ancho = 520 }) {
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div onClick={onClose} onPointerDown={(e) => e.stopPropagation()} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>
      <div role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.stopPropagation()} style={{ background: "var(--fondo)", border: "0.5px solid var(--borde)", borderRadius: 14, padding: 16, width: "100%", maxWidth: ancho, maxHeight: "88dvh", overflowY: "auto", WebkitOverflowScrolling: "touch", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: "var(--texto)", overflowWrap: "anywhere" }}>{titulo}</div>
          <button type="button" onClick={onClose} aria-label="Cerrar" style={{ background: "none", border: "none", fontSize: 20, color: "var(--texto-ter)", cursor: "pointer", lineHeight: 1 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Agregar o editar ─────────────────────────────────────────────
function FormCateter({ inicial, onGuardar, onClose }) {
  const [d, setD] = useState({ iniciales: "", rut: "", ficha_clinica: "", tipo: "jj", lado: "", fecha_instalacion: hoyISO(), fecha_prevista: "", nota: "", ...Object.fromEntries(Object.entries(inicial || {}).map(([k, v]) => [k, v ?? ""])) });
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const guardar = async () => {
    if (!d.iniciales.trim()) return setError("Escribe el nombre o las iniciales.");
    if (!d.fecha_instalacion) return setError("Falta la fecha en que se instaló.");
    if (diasEntre(d.fecha_instalacion, hoyISO()) < 0) return setError("La fecha de instalación está en el futuro.");
    if (d.fecha_prevista && diasEntre(d.fecha_instalacion, d.fecha_prevista) < 0) return setError("La fecha de retiro es anterior a la instalación.");
    setError(""); setGuardando(true);
    const r = await onGuardar({ ...d, iniciales: d.iniciales.trim(), rut: d.rut.trim(), ficha_clinica: d.ficha_clinica.trim(), nota: d.nota.trim(), lado: CON_LADO.includes(d.tipo) ? d.lado : "" });
    setGuardando(false);
    if (!r.ok) setError(r.error || "No se pudo guardar.");
  };
  return (
    <Hoja titulo={inicial?.id ? "Editar catéter" : "Agregar catéter"} onClose={onClose} ancho={460}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ gridColumn: "1 / -1" }}><label style={rotulo} htmlFor="cat-nombre">Nombre o iniciales</label><input id="cat-nombre" style={campo} value={d.iniciales} maxLength={160} onChange={(e) => set("iniciales", e.target.value)} /></div>
        <div><label style={rotulo} htmlFor="cat-rut">RUT</label><input id="cat-rut" style={campo} value={d.rut} maxLength={15} onChange={(e) => set("rut", e.target.value)} placeholder="12.345.678-9" /></div>
        <div><label style={rotulo} htmlFor="cat-ficha">Ficha clínica</label><input id="cat-ficha" style={campo} value={d.ficha_clinica} maxLength={30} onChange={(e) => set("ficha_clinica", e.target.value)} /></div>
        <div style={CON_LADO.includes(d.tipo) ? undefined : { gridColumn: "1 / -1" }}><label style={rotulo} htmlFor="cat-tipo">Catéter</label><select id="cat-tipo" style={campo} value={d.tipo} onChange={(e) => set("tipo", e.target.value)}>{TIPOS_CATETER.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></div>
        {CON_LADO.includes(d.tipo) && <div><label style={rotulo} htmlFor="cat-lado">Lado</label><select id="cat-lado" style={campo} value={d.lado} onChange={(e) => set("lado", e.target.value)}><option value="">No consta</option>{LADOS_CATETER.map((l) => <option key={l} value={l}>{l}</option>)}</select></div>}
        <div><label style={rotulo} htmlFor="cat-fecha">Instalado el</label><input id="cat-fecha" type="date" max={hoyISO()} style={campo} value={d.fecha_instalacion} onChange={(e) => set("fecha_instalacion", e.target.value)} /></div>
        <div><label style={rotulo} htmlFor="cat-prevista">Retirar el (opcional)</label><input id="cat-prevista" type="date" style={campo} value={d.fecha_prevista} onChange={(e) => set("fecha_prevista", e.target.value)} /></div>
        {d.fecha_instalacion && (
          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <span style={nota}>Desde la instalación:</span>
            {[["2 semanas", 14], ["4 semanas", 28], ["3 meses", 90]].map(([t, n]) => <button key={n} type="button" onClick={() => set("fecha_prevista", sumarDias(d.fecha_instalacion, n))} style={{ ...boton, padding: "5px 10px", fontSize: "var(--fs-0)" }}>{t}</button>)}
          </div>
        )}
        <div style={{ gridColumn: "1 / -1" }}><label style={rotulo} htmlFor="cat-nota">Nota</label><input id="cat-nota" style={campo} value={d.nota} maxLength={300} onChange={(e) => set("nota", e.target.value)} placeholder="Motivo, teléfono, plan…" /></div>
      </div>
      {error && <div role="alert" style={{ marginTop: 10, fontSize: "var(--fs-1)", color: "var(--peligro)" }}>{error}</div>}
      <button type="button" onClick={guardar} disabled={guardando} style={{ ...botonFuerte, width: "100%", padding: 12, marginTop: 14, opacity: guardando ? 0.6 : 1 }}>{guardando ? "Guardando…" : "Guardar"}</button>
    </Hoja>
  );
}

// ─── Cerrar: se retiró o se recambió ──────────────────────────────
function CerrarCateter({ cateter, currentUser, contexto, onListo, onClose }) {
  const [que, setQue] = useState("retirado");
  const [fecha, setFecha] = useState(hoyISO());
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const guardar = async () => {
    if (!fecha && que === "recambio") return setError("Para un recambio hace falta la fecha.");
    if (fecha && (diasEntre(cateter.fecha_instalacion, fecha) < 0 || diasEntre(fecha, hoyISO()) < 0)) return setError("La fecha tiene que estar entre la instalación y hoy.");
    setError(""); setGuardando(true);
    let r;
    if (que === "recambio") {
      // Primero el nuevo: si algo falla, el paciente no queda fuera de la lista.
      const { iniciales, rut, ficha_clinica, tipo, lado, nota: n } = cateter;
      r = await crearCateter({ iniciales, rut, ficha_clinica, tipo, lado, nota: n, fecha_instalacion: fecha }, currentUser.id, contexto);
      if (r.ok) r = await cerrarCateter(cateter.id, "recambio", fecha, currentUser.id);
    } else r = await cerrarCateter(cateter.id, que, fecha, currentUser.id);
    setGuardando(false);
    if (!r.ok) return setError(r.error || "No se pudo guardar.");
    uroToast(que === "recambio" ? "✓ Recambio registrado: el nuevo parte de cero" : que === "otro" ? "✓ Sacado de la lista" : "✓ Retiro registrado");
    onListo();
  };
  return (
    <Hoja titulo={`${nombreCateter(cateter)} de ${cateter.iniciales}`} onClose={onClose} ancho={420}>
      <div role="radiogroup" aria-label="Qué pasó" style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
        {[["retirado", "Se retiró"], ["recambio", "Se recambió por uno nuevo"], ["otro", "Ya no lo controlamos (traslado, fallecimiento)"]].map(([id, t]) => (
          <button key={id} type="button" role="radio" aria-checked={que === id} onClick={() => setQue(id)} style={{ textAlign: "left", padding: "11px 12px", fontSize: "var(--fs-2)", fontWeight: que === id ? 700 : 500, background: que === id ? "var(--fondo-suave)" : "var(--superficie)", color: que === id ? "var(--primario)" : "var(--texto)", border: `1px solid ${que === id ? "var(--primario)" : "var(--borde)"}`, borderRadius: 9, cursor: "pointer" }}>{t}</button>
        ))}
      </div>
      <label style={rotulo} htmlFor="cat-cierre">Fecha</label>
      <input id="cat-cierre" type="date" min={String(cateter.fecha_instalacion).slice(0, 10)} max={hoyISO()} style={campo} value={fecha} onChange={(e) => setFecha(e.target.value)} />
      {que !== "recambio" && <div style={{ ...nota, marginTop: 5 }}>Si no sabes la fecha exacta, déjala vacía.</div>}
      {error && <div role="alert" style={{ marginTop: 10, fontSize: "var(--fs-1)", color: "var(--peligro)" }}>{error}</div>}
      <button type="button" onClick={guardar} disabled={guardando} style={{ ...botonFuerte, width: "100%", padding: 12, marginTop: 14, opacity: guardando ? 0.6 : 1 }}>{guardando ? "Guardando…" : "Guardar"}</button>
    </Hoja>
  );
}

// ─── Resumen del caso ─────────────────────────────────────────────
function DetalleCateter({ cateter, todos, currentUser, contexto, soloLectura, onCambio, onClose }) {
  const [modo, setModo] = useState("ver");           // ver | editar | cerrar
  const [linea, setLinea] = useState(null);
  useEffect(() => {
    let vivo = true;
    (async () => {
      const [cx, arch] = await Promise.all([cirugiasDelPaciente(currentUser.id, cateter), listarCateteres(currentUser.id, contexto, { archivados: true })]);
      if (!vivo) return;
      const suyos = [...todos, ...(arch.ok ? arch.cateteres : [])].filter((c, i, l) => l.findIndex((x) => x.id === c.id) === i && (c.id === cateter.id || mismoPaciente(c, cateter)));
      const ev = [
        ...cx.map((r) => ({ f: r.fecha, o: 1, t: r.procedimiento, s: r.lateralidad && r.lateralidad !== "No aplica" ? r.lateralidad : "", k: "cx" + r.id })),
        ...suyos.map((c) => ({ f: c.fecha_instalacion, o: 2, t: `Instalación: ${nombreCateter(c)}`, k: "i" + c.id, cat: true })),
        ...suyos.filter((c) => c.cierre).map((c) => ({ f: c.fecha_cierre, o: 3, t: `${CIERRE[c.cierre] || "Cerrado"}: ${nombreCateter(c)}`, k: "r" + c.id, cat: true })),
      ].sort((a, b) => String(b.f || "").localeCompare(String(a.f || "")) || b.o - a.o);
      setLinea(ev);
    })();
    return () => { vivo = false; };
  }, [cateter, todos, currentUser.id, contexto]);

  const e = estadoCateter(cateter), n = NIVEL[e.nivel], plazo = textoPlazo(cateter, e);
  if (modo === "editar") return <FormCateter inicial={cateter} onClose={() => setModo("ver")} onGuardar={async (d) => { const r = await actualizarCateter(cateter.id, d); if (r.ok) { uroToast("✓ Guardado"); onCambio(); onClose(); } return r; }} />;
  if (modo === "cerrar") return <CerrarCateter cateter={cateter} currentUser={currentUser} contexto={contexto} onClose={() => setModo("ver")} onListo={() => { onCambio(); onClose(); }} />;
  const borrar = async () => {
    if (!(await uroConfirm(`¿Eliminar este catéter de ${cateter.iniciales}?\n\nÚsalo solo si se agregó por error. Si se retiró, márcalo como retirado para que quede en el historial.`, { peligro: true, confirmar: "Eliminar" }))) return;
    const r = await eliminarCateter(cateter.id);
    if (!r.ok) return uroToast("⚠️ " + r.error);
    uroToast("✓ Eliminado"); onCambio(); onClose();
  };
  return (
    <Hoja titulo={cateter.iniciales} onClose={onClose}>
      <div style={{ ...nota, marginTop: -6, marginBottom: 10 }}>{[cateter.rut && `RUT ${cateter.rut}`, cateter.ficha_clinica && `Ficha ${cateter.ficha_clinica}`].filter(Boolean).join(" · ") || "Sin RUT ni ficha"}</div>
      <div style={{ padding: "11px 13px", background: cateter.cierre ? "var(--fondo-suave)" : n.fondo, borderRadius: 10, marginBottom: 12 }}>
        <div style={{ fontSize: "var(--fs-2)", fontWeight: 700, color: cateter.cierre ? "var(--texto)" : n.color }}>{nombreCateter(cateter)}{cateter.cierre ? ` · ${CIERRE[cateter.cierre] || "Cerrado"}` : ` · ${plural(e.dias, "día", "días")} · ${n.etiqueta}`}</div>
        <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)", marginTop: 3, lineHeight: 1.5 }}>Instalado el {fechaCL(cateter.fecha_instalacion)}{cateter.cierre ? (cateter.fecha_cierre ? `, cerrado el ${fechaCL(cateter.fecha_cierre)}` : ", sin fecha de cierre") : plazo ? `. ${plazo}` : ""}.</div>
        {cateter.nota && <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)", marginTop: 3, overflowWrap: "anywhere" }}>{cateter.nota}</div>}
      </div>
      {!soloLectura && (
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 14 }}>
          {!cateter.cierre && <button type="button" onClick={() => setModo("cerrar")} style={botonFuerte}>Se retiró o recambió</button>}
          {cateter.cierre && <button type="button" onClick={async () => { const r = await actualizarCateter(cateter.id, { cierre: null, fecha_cierre: null, cerrado_por: null }); if (r.ok) { uroToast("✓ Vuelve a la lista de activos"); onCambio(); onClose(); } else uroToast("⚠️ " + r.error); }} style={boton}>Volver a activos</button>}
          <button type="button" onClick={() => setModo("editar")} style={boton}>Editar</button>
          <button type="button" onClick={borrar} style={{ ...boton, color: "var(--peligro)" }}>Eliminar</button>
        </div>
      )}
      <div style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto)", marginBottom: 6 }}>Resumen del caso</div>
      {linea === null ? <div style={nota}>Buscando en tu logbook…</div> : (
        <>
          {linea.map((x) => (
            <div key={x.k} style={{ display: "flex", gap: 12, padding: "8px 0", borderTop: "0.5px solid var(--borde)", fontSize: "var(--fs-1)" }}>
              <span style={{ flexShrink: 0, width: 82, color: "var(--texto-sec)", fontVariantNumeric: "tabular-nums" }}>{fechaCL(x.f) || "Sin fecha"}</span>
              <span style={{ minWidth: 0, color: "var(--texto)", overflowWrap: "anywhere" }}>{x.t}{x.s ? <span style={{ color: "var(--texto-sec)" }}> · {x.s}</span> : null}</span>
            </div>
          ))}
          <div style={{ ...nota, marginTop: 8 }}>Las cirugías salen de tu logbook; las que registraron otros no aparecen aquí.</div>
        </>
      )}
    </Hoja>
  );
}

// ─── Revisar el logbook ───────────────────────────────────────────
function RevisarLogbook({ currentUser, contexto, nombreLista, onCambio, onClose }) {
  const [est, setEst] = useState({ cargando: true });
  const [ocupado, setOcupado] = useState("");
  useEffect(() => {
    let vivo = true;
    buscarEnLogbook(currentUser.id, contexto).then((r) => { if (vivo) setEst(r.ok ? { lista: r.candidatos, total: r.candidatos.length, sinNombre: r.sinNombre } : { error: r.sinTabla ? "Falta correr la migración de catéteres en Supabase." : r.error }); });
    return () => { vivo = false; };
  }, [currentUser.id, contexto]);
  const clave = (c) => c.logbook_id + c.tipo;
  const responder = async (c, resp) => {
    setOcupado(clave(c));
    const r = await crearCateter({ ...c, ...(resp === "sigue" ? {} : { cierre: resp, cerrado_por: currentUser.id }) }, currentUser.id, contexto);
    setOcupado("");
    if (!r.ok) return uroToast("⚠️ " + r.error);
    setEst((x) => ({ ...x, lista: x.lista.filter((y) => clave(y) !== clave(c)) }));
    onCambio();
  };
  return (
    <Hoja titulo="Revisar mi logbook" onClose={onClose} ancho={560}>
      {est.cargando ? <div style={nota}>Leyendo tus cirugías…</div> : est.error ? <div role="alert" style={{ fontSize: "var(--fs-1)", color: "var(--peligro)" }}>{est.error}</div> : (
        <>
          <div style={{ ...nota, fontSize: "var(--fs-1)", marginBottom: 12 }}>
            {est.total === 0 ? "No encontré catéteres sin retiro en tu logbook." : est.lista.length === 0 ? "Listo, los revisaste todos." : `En ${est.lista.length === 1 ? "esta cirugía" : `estas ${est.lista.length} cirugías`} quedó un catéter y no hay retiro registrado. Los que siguen puestos se agregan a ${nombreLista}.`}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {est.lista.map((c) => {
              const dias = diasEntre(c.fecha_instalacion, hoyISO()), oc = ocupado === clave(c);
              return (
                <div key={clave(c)} style={{ border: "0.5px solid var(--borde)", background: "var(--superficie)", borderRadius: 10, padding: "10px 12px", opacity: oc ? 0.5 : 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}><span style={{ overflowWrap: "anywhere" }}>{c.iniciales}</span><span style={{ flexShrink: 0, color: dias > DIAS_MAXIMO ? "var(--peligro)" : "var(--texto-sec)", fontSize: "var(--fs-1)" }}>{plural(dias, "día", "días")}</span></div>
                  <div style={{ fontSize: "var(--fs-1)", color: "var(--texto-sec)", marginTop: 2, overflowWrap: "anywhere" }}>{nombreCateter(c)} · {fechaCL(c.fecha_instalacion)} · {c.procedimiento}</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                    <button type="button" disabled={!!ocupado} onClick={() => responder(c, "sigue")} style={{ ...boton, padding: "7px 11px" }}>Sigue puesto</button>
                    <button type="button" disabled={!!ocupado} onClick={() => responder(c, "retirado")} style={{ ...boton, padding: "7px 11px" }}>Ya se retiró</button>
                    <button type="button" disabled={!!ocupado} onClick={() => responder(c, "descartado")} style={{ ...boton, padding: "7px 11px", color: "var(--texto-sec)" }}>No quedó con catéter</button>
                  </div>
                </div>
              );
            })}
          </div>
          {est.sinNombre > 0 && <div style={{ ...nota, marginTop: 10 }}>{plural(est.sinNombre, "cirugía con catéter no tiene", "cirugías con catéter no tienen")} nombre, RUT ni ficha, así que no se puede{est.sinNombre === 1 ? "" : "n"} seguir.</div>}
        </>
      )}
    </Hoja>
  );
}

// ─── Panel ────────────────────────────────────────────────────────
export default function CateteresPanel({ currentUser, contexto = "personal", equipos = [], soloLectura = false, embebido = false, onVolver, avisos = null }) {
  const [filas, setFilas] = useState(null);
  const [error, setError] = useState("");
  const [sinRed, setSinRed] = useState(false);
  const [archivados, setArchivados] = useState(false);
  const [filtro, setFiltro] = useState("todos");
  const [buscar, setBuscar] = useState("");
  const [modal, setModal] = useState(null);          // { t: "nuevo" | "ver" | "cerrar" | "logbook", c }
  // Grupo multiespecialidad: los catéteres de otra especialidad solo se observan.
  const equipoActual = equipos.find((e) => e.id === contexto);
  const puedeEditar = (c) => puedeEditarRegistro(c, equipoActual, currentUser);
  const nombreLista = contexto !== "personal" ? equipos.find((e) => e.id === contexto)?.nombre || "el equipo" : "tu lista personal";

  const cargar = useCallback(async () => {
    const k = `cateteres:${currentUser.id}:${contexto}`;
    const r = await listarCateteres(currentUser.id, contexto, { archivados });
    setSinRed(false);
    if (r.ok) { setFilas(r.cateteres); setError(""); if (!archivados) { try { await guardarSnapshot(k, r.cateteres); } catch { /* solo copia */ } } return; }
    if (r.sinTabla) { setFilas([]); setError("Falta correr migracion_v3.9.0.sql en Supabase para usar esta sección."); return; }
    let copia = null;
    if (!archivados) { try { copia = await leerSnapshot(k); } catch { /* sin copia */ } }
    if (Array.isArray(copia)) { setFilas(copia); setSinRed(true); setError(""); } else { setFilas([]); setError(r.error || "No se pudo cargar."); }
  }, [currentUser.id, contexto, archivados]);
  useEffect(() => { setFilas(null); cargar(); }, [cargar]);
  useEffect(() => { setFiltro("todos"); setBuscar(""); }, [contexto, archivados]);

  // Notificación tocada: abre ese catéter o los vencidos; desde la ficha del
  // paciente, el formulario ya lleno (navegacion.js).
  useEffect(() => {
    const abrir = async () => {
      if (filas === null || !aperturaPara(contexto)) return;
      if (archivados && (mirarApertura("filtro") || mirarApertura("cateter") || mirarApertura("nuevoDesde"))) { setArchivados(false); return; }
      const f = tomarApertura("filtro"), id = tomarApertura("cateter"), pre = tomarApertura("nuevoDesde");
      if (f) setFiltro(f);
      if (pre && !soloLectura) setModal({ t: "nuevo", c: { iniciales: pre.iniciales || "", rut: pre.rut || "", ficha_clinica: pre.ficha_clinica || "" } });
      if (id) {
        const c = filas.find((x) => String(x.id) === String(id)) || (await obtenerCateter(id));
        if (c) setModal({ t: "ver", c }); else uroToast("Ese catéter ya no está en la lista.");
      }
    };
    abrir();
    window.addEventListener("uro-apertura", abrir);
    return () => window.removeEventListener("uro-apertura", abrir);
  }, [filas, contexto, archivados, soloLectura]);

  const conEstado = useMemo(() => (filas || []).map((c) => ({ c, e: estadoCateter(c) })), [filas]);
  const cuenta = useMemo(() => conEstado.reduce((a, x) => ({ ...a, [x.e.nivel]: a[x.e.nivel] + 1 }), { verde: 0, ambar: 0, rojo: 0 }), [conEstado]);
  const q = sinTildes(buscar).trim(), qn = q.replace(/[^a-z0-9]/g, "");
  const visibles = useMemo(() => {
    const l = conEstado.filter(({ c, e }) => (archivados || filtro === "todos" || e.nivel === filtro) && (!q || sinTildes(c.iniciales).includes(q) || (qn.length >= 3 && [c.rut, c.ficha_clinica].some((x) => String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(qn)))));
    // Dentro de cada grupo, primero el más atrasado respecto de su plazo.
    const atraso = ({ e }) => (e.faltan === null ? e.dias - DIAS_MAXIMO : -e.faltan);
    return archivados ? l : l.sort((a, b) => atraso(b) - atraso(a));
  }, [conEstado, filtro, q, qn, archivados]);
  const total = conEstado.length;

  const lista = { border: "0.5px solid var(--borde)", borderRadius: 12, overflow: "hidden", background: "var(--superficie)" };
  const fila = ({ c, e }) => {
    const n = NIVEL[e.nivel], plazo = textoPlazo(c, e);
    return (
      <div key={c.id} style={{ display: "flex", alignItems: "stretch", borderTop: "0.5px solid var(--borde)" }}>
        <button type="button" onClick={() => setModal({ t: "ver", c })} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "11px 14px", background: "none", border: "none", cursor: "pointer" }}>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)", overflowWrap: "anywhere" }}>{c.iniciales}</span>
            {equipoActual?.multiespecialidad && <EtiquetaEspecialidad paciente={c} soloObserva={!puedeEditar(c)} />}
            <span style={{ display: "block", fontSize: "var(--fs-1)", color: "var(--texto-sec)", marginTop: 2, overflowWrap: "anywhere" }}>{[nombreCateter(c), `desde el ${fechaCL(c.fecha_instalacion)}`, c.nota].filter(Boolean).join(" · ")}</span>
            {!archivados && plazo && <span style={{ display: "block", fontSize: "var(--fs-1)", color: e.nivel === "verde" ? "var(--texto-sec)" : n.color, marginTop: 2 }}>{plazo}</span>}
          </span>
          <span style={{ flexShrink: 0, textAlign: "right" }}>
            {archivados ? (
              <><span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto)" }}>{CIERRE[c.cierre]}</span><span style={{ display: "block", fontSize: "var(--fs-0)", color: "var(--texto-sec)" }}>{fechaCL(c.fecha_cierre) || "sin fecha"}</span></>
            ) : (
              <><span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto)", fontVariantNumeric: "tabular-nums" }}>{plural(e.dias, "día", "días")}</span><span style={{ display: "block", fontSize: "var(--fs-0)", fontWeight: 700, color: n.color }}>{n.etiqueta}</span></>
            )}
          </span>
        </button>
        {!archivados && !soloLectura && puedeEditar(c) && <button type="button" onClick={() => setModal({ t: "cerrar", c })} aria-label={`Registrar retiro de ${c.iniciales}`} style={{ flexShrink: 0, padding: "0 13px", fontSize: "var(--fs-1)", fontWeight: 600, background: "none", color: "var(--primario)", border: "none", borderLeft: "0.5px solid var(--borde)", cursor: "pointer" }}>Se retiró</button>}
      </div>
    );
  };
  const GRUPOS_CAT = [["rojo", "Vencidos"], ["ambar", "Por retirar"], ["verde", "Al día"]];

  return (
    <div style={embebido ? undefined : { flex: 1, overflowY: "auto", padding: "14px 12px 90px", WebkitOverflowScrolling: "touch" }}>
      <div style={embebido ? undefined : { maxWidth: 820, margin: "0 auto" }}>
        {onVolver && <button type="button" onClick={archivados ? () => setArchivados(false) : onVolver} style={{ background: "none", border: "none", color: "var(--texto-sec)", fontSize: "var(--fs-1)", cursor: "pointer", padding: 0, marginBottom: 12 }}>{archivados ? "← Activos" : "← Secciones"}</button>}
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 10 }}>
          <span style={{ color: "var(--primario)", marginTop: 2 }}><IcoCateter size={30} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--texto)" }}>{archivados ? "Catéteres cerrados" : "Catéteres"}</div>
            <div style={{ ...nota, marginTop: 2 }}>Sin fecha de retiro: al día hasta {DIAS_AL_DIA} días, vencido después de {DIAS_MAXIMO}. Con fecha: por retirar {DIAS_AVISO} días antes.</div>
          </div>
        </div>
        {!archivados && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {!soloLectura && <button type="button" onClick={() => setModal({ t: "nuevo" })} style={botonFuerte}>+ Agregar</button>}
            {!soloLectura && <button type="button" onClick={() => setModal({ t: "logbook" })} style={boton}>Revisar logbook</button>}
            {avisos}
            <button type="button" onClick={() => setArchivados(true)} style={boton}>Cerrados</button>
          </div>
        )}

        {error && <div role="alert" style={{ padding: "10px 12px", marginBottom: 12, fontSize: "var(--fs-1)", background: "var(--peligro-bg)", color: "var(--peligro)", borderRadius: 9 }}>{error}</div>}
        {sinRed && <div style={{ padding: "8px 12px", marginBottom: 12, fontSize: "var(--fs-1)", background: "var(--alerta-bg)", color: "var(--alerta)", borderRadius: 9 }}>Sin conexión: se muestra la última lista guardada en este dispositivo.</div>}

        {!archivados && total > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8, fontSize: "var(--fs-0)", color: "var(--texto-sec)" }}>
            <span>
              {cuenta.rojo > 0 && <><span style={{ color: NIVEL.rojo.color, fontWeight: 700 }}>{cuenta.rojo} vencido{cuenta.rojo === 1 ? "" : "s"}</span> · </>}
              {cuenta.ambar > 0 && <><span style={{ color: NIVEL.ambar.color, fontWeight: 700 }}>{cuenta.ambar} por retirar</span> · </>}
              {plural(total, "catéter", "catéteres")}
            </span>
            {filtro !== "todos" && <button type="button" onClick={() => setFiltro("todos")} style={{ ...boton, padding: "3px 9px", fontSize: "var(--fs-0)" }}>Solo {NIVEL[filtro]?.etiqueta.toLowerCase()} · ver todos</button>}
          </div>
        )}

        {total > 5 && <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por nombre, RUT o ficha" aria-label="Buscar" style={{ ...campo, marginBottom: 10 }} />}

        {filas === null ? <div style={{ ...nota, padding: 20, textAlign: "center" }}>Cargando…</div> : visibles.length === 0 ? (
          !error && (
            <div style={{ padding: "26px 16px", textAlign: "center", fontSize: "var(--fs-2)", color: "var(--texto-sec)", lineHeight: 1.55, border: "1px dashed var(--borde)", borderRadius: 12 }}>
              {total > 0 ? "Nada coincide con esa búsqueda." : archivados ? "Todavía no hay catéteres cerrados." : soloLectura ? "No hay catéteres activos." : (
                <>
                  <div style={{ marginBottom: 12 }}>No hay catéteres en {nombreLista}. Si ya tienes cirugías registradas, parte por revisar tu logbook.</div>
                  <button type="button" onClick={() => setModal({ t: "logbook" })} style={botonFuerte}>Revisar logbook</button>
                </>
              )}
            </div>
          )
        ) : archivados ? (
          <div style={lista}>{visibles.map(fila)}</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {GRUPOS_CAT.map(([nivel, titulo]) => {
              const g = visibles.filter((x) => x.e.nivel === nivel);
              if (!g.length) return null;
              return (
                <div key={nivel} style={lista}>
                  <div style={{ padding: "8px 14px", fontSize: "var(--fs-0)", fontWeight: 700, letterSpacing: 0.3, textTransform: "uppercase", color: nivel === "verde" ? "var(--texto-sec)" : NIVEL[nivel].color }}>{titulo} · {g.length}</div>
                  {g.map(fila)}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modal?.t === "nuevo" && <FormCateter inicial={modal.c} onClose={() => setModal(null)} onGuardar={async (d) => { const r = await crearCateter(d, currentUser.id, contexto); if (r.ok) { uroToast("✓ Catéter agregado"); setModal(null); cargar(); } return r; }} />}
      {modal?.t === "ver" && <DetalleCateter cateter={modal.c} todos={filas || []} currentUser={currentUser} contexto={contexto} soloLectura={soloLectura || !puedeEditar(modal.c)} onCambio={cargar} onClose={() => setModal(null)} />}
      {modal?.t === "cerrar" && <CerrarCateter cateter={modal.c} currentUser={currentUser} contexto={contexto} onClose={() => setModal(null)} onListo={() => { setModal(null); cargar(); }} />}
      {modal?.t === "logbook" && <RevisarLogbook currentUser={currentUser} contexto={contexto} nombreLista={nombreLista} onCambio={cargar} onClose={() => setModal(null)} />}
    </div>
  );
}

// ─── Para el resto de la app ──────────────────────────────────────
// Activos del contexto, al día cuando algo cambia. null = sin datos.
function useActivos(userId, contexto, usar = true) {
  const [activos, setActivos] = useState(null);
  useEffect(() => {
    if (!userId || !usar) return;
    let vivo = true;
    const leer = () => activosEnMemoria(userId, contexto).then((r) => { if (vivo) setActivos(r); });
    leer();
    window.addEventListener("uro-cateteres", leer);
    return () => { vivo = false; window.removeEventListener("uro-cateteres", leer); };
  }, [userId, contexto, usar]);
  return activos;
}
// Número de vencidos, para el submenú.
export function useCateteresVencidos(userId, contexto, usar) {
  const a = useActivos(userId, contexto, usar);
  return (a || []).filter((c) => estadoCateter(c).nivel === "rojo").length;
}
// Aviso en la ficha del paciente hospitalizado.
export function AvisoCateter({ paciente, currentUser, contexto, soloLectura }) {
  const activos = useActivos(currentUser?.id, contexto);
  const [ver, setVer] = useState(null);
  const suyos = (activos || []).filter((c) => mismoPaciente(c, paciente));
  if (!suyos.length && !ver) return null;
  return (
    <>
      {suyos.map((c) => {
        const e = estadoCateter(c), n = NIVEL[e.nivel];
        return (
          <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 6, padding: "9px 12px", background: n.fondo, borderRadius: 6 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, fontSize: "var(--fs-2)", color: "var(--texto)" }}>
              <span style={{ color: n.color, display: "flex", flexShrink: 0 }}><IcoCateter size={18} /></span>
              <span><strong>{nombreCateter(c)}</strong> hace {plural(e.dias, "día", "días")} <span style={{ color: n.color, fontWeight: 600 }}>· {n.etiqueta}</span></span>
            </span>
            <button type="button" onClick={() => setVer(c)} style={{ flexShrink: 0, padding: "5px 11px", fontSize: "var(--fs-1)", fontWeight: 600, background: "var(--superficie)", color: "var(--primario)", border: "0.5px solid var(--borde)", borderRadius: 7, cursor: "pointer" }}>Ver</button>
          </div>
        );
      })}
      {ver && <DetalleCateter cateter={ver} todos={activos || []} currentUser={currentUser} contexto={contexto} soloLectura={soloLectura} onCambio={() => {}} onClose={() => setVer(null)} />}
    </>
  );
}
