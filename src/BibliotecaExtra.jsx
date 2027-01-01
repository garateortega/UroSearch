// ============================================================
// EXTRAS DE LA BIBLIOTECA: lista plegable, checklist de crisis, favoritos, enlaces y
// calculadora de infusión. En urosearch.com están apagados (BIBLIOTECA_EXTRA, en favoritos.js).
// ============================================================
import { useEffect, useState } from "react";
import { uroToast, uroConfirm } from "./ui";
import { enlacesDe } from "./packs/enlaces";
import { irA } from "./navegacion";
import { CANTIDADES, dosisDe, leerNumero, calcularInfusion, DOSIS } from "./packs/infusion";

const tarjeta = { background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: 10 };
const chico = { fontSize: "var(--fs-0)", color: "var(--texto-sec)", lineHeight: 1.5 };
const boton = { padding: "8px 12px", fontSize: "var(--fs-1)", borderRadius: 8, border: "0.5px solid var(--borde)", background: "var(--superficie)", color: "var(--texto)", cursor: "pointer" };

// ─── Checklist de crisis ───
// Se guarda en este dispositivo por si la app se recarga a mitad de la crisis. A las
// 2 horas sin uso se borra: los pasos marcados no deben aparecer en otro paciente.
const VIGENCIA = 2 * 60 * 60 * 1000;
const hora = (ms) => new Date(ms).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
function leerMarcas(clave) {
  try {
    const m = JSON.parse(localStorage.getItem(clave)) || {};
    const ts = Object.values(m);
    if (ts.length && Date.now() - Math.max(...ts) < VIGENCIA) return m;
    localStorage.removeItem(clave);
  } catch { /* sin almacenamiento: parte vacío */ }
  return {};
}

export function ChecklistCrisis({ ficha, usuarioId }) {
  const clave = `cv_check_${usuarioId || "x"}_${ficha.id}`;
  const [marcas, setMarcas] = useState(() => leerMarcas(clave));   // paso → hora en que se marcó
  const [ahora, setAhora] = useState(() => Date.now());
  const grupos = [["a", "⚡ Actuar", "var(--peligro)", ficha.actuar], ["d", "🛌 Después", "var(--primario)", ficha.despues]];
  const total = ficha.actuar.length + ficha.despues.length;
  const hechos = Object.keys(marcas).length;
  const inicio = hechos ? Math.min(...Object.values(marcas)) : null;
  useEffect(() => {
    if (!inicio) return;
    const id = setInterval(() => {
      setAhora(Date.now());
      setMarcas((m) => (Date.now() - Math.max(...Object.values(m)) < VIGENCIA ? m : {}));   // ficha olvidada abierta
    }, 15000);
    return () => clearInterval(id);
  }, [inicio]);

  // Sobre el valor más reciente: dos toques casi simultáneos cuentan los dos.
  const guardar = (cambio) => {
    setAhora(Date.now());
    setMarcas((previas) => {
      const m = cambio(previas);
      try { localStorage.setItem(clave, JSON.stringify(m)); } catch { /* sigue en pantalla */ }
      return m;
    });
  };
  const marcar = (k) => { const ms = Date.now(); guardar((m) => { const { [k]: ya, ...resto } = m; return ya ? resto : { ...m, [k]: ms }; }); };
  const reiniciar = async () => { if (await uroConfirm("¿Reiniciar el checklist?\n\nSe borran los pasos marcados y sus horas.")) guardar(() => ({})); };
  const copiar = async () => {
    const pasos = grupos.flatMap(([g, , , items]) => items.map((t, i) => [marcas[g + i], t])).filter(([ms]) => ms).sort((x, y) => x[0] - y[0]);
    const texto = [`${ficha.titulo} · ${new Date(inicio).toLocaleDateString("es-CL")}`, ...pasos.map(([ms, t]) => `${hora(ms)}  ${t}`)].join("\n");
    try { await navigator.clipboard.writeText(texto); uroToast("✓ Pasos copiados con su hora"); } catch { uroToast("No se pudo copiar; toma una captura."); }
  };

  return (
    <div>
      <div style={{ position: "sticky", top: -16, zIndex: 2, background: "var(--superficie)", padding: "10px 0", marginBottom: 6, borderBottom: "0.5px solid var(--borde)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: "var(--fs-1)", color: "var(--texto)" }}>
          <span role="status"><b>{hechos}</b> de {total} pasos</span>
          <span style={{ color: "var(--texto-sec)" }}>{inicio ? `Desde las ${hora(inicio)} · ${Math.max(0, Math.floor((ahora - inicio) / 60000))} min` : "Toca cada paso al hacerlo"}</span>
        </div>
        <div style={{ height: 6, borderRadius: 3, background: "var(--fondo-suave)", marginTop: 6, overflow: "hidden" }}><div style={{ width: `${(hechos / total) * 100}%`, height: "100%", background: "var(--exito)" }} /></div>
      </div>
      {grupos.map(([g, titulo, color, items]) => (
        <div key={g} style={{ marginBottom: 14 }}>
          <div style={{ fontSize: "var(--fs-1)", fontWeight: 600, color, margin: "8px 0", textTransform: "uppercase", letterSpacing: "0.3px" }}>{titulo}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {items.map((texto, i) => {
              const ms = marcas[g + i];
              return (
                <button key={i} type="button" role="checkbox" aria-checked={!!ms} onClick={() => marcar(g + i)}
                  style={{ display: "flex", alignItems: "flex-start", gap: 10, width: "100%", minHeight: 44, textAlign: "left", padding: "10px 11px", borderRadius: 8, cursor: "pointer", background: ms ? "var(--exito-bg)" : "var(--superficie)", border: "0.5px solid " + (ms ? "var(--exito-borde)" : "var(--borde)") }}>
                  <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 5, flexShrink: 0, border: "1px solid " + (ms ? "var(--exito)" : "var(--borde)"), background: ms ? "var(--exito)" : "transparent", color: "var(--texto-inv)", fontSize: "var(--fs-1)", display: "flex", alignItems: "center", justifyContent: "center" }}>{ms ? "✓" : ""}</span>
                  <span style={{ flex: 1, fontSize: "var(--fs-2)", color: "var(--texto)", lineHeight: 1.5 }}>{texto}</span>
                  {ms && <span style={{ ...chico, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{hora(ms)}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {hechos > 0 && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" onClick={copiar} style={boton}>📋 Copiar pasos con hora</button>
        <button type="button" onClick={reiniciar} style={{ ...boton, color: "var(--peligro)" }}>↺ Reiniciar</button>
      </div>}
      <div style={{ ...chico, color: "var(--texto-ter)", marginTop: 10 }}>Los pasos marcados quedan solo en este dispositivo y se borran tras 2 horas sin uso.</div>
    </div>
  );
}

// ─── Favoritos (se guardan con useFavoritos, de favoritos.js) ───
export function Estrella({ fav, id, nombre }) {
  if (!fav.favoritos) return null;
  const si = fav.favoritos.includes(id);
  return (
    <button type="button" aria-pressed={si} aria-label={`${si ? "Quitar de" : "Agregar a"} favoritos: ${nombre}`} title={si ? "Quitar de favoritos" : "Agregar a favoritos"} onClick={(e) => { e.stopPropagation(); fav.alternar(id); }}
      style={{ width: 40, height: 40, margin: "-8px -8px -8px 0", flexShrink: 0, background: "none", border: "none", cursor: "pointer", fontSize: 20, lineHeight: 1, color: si ? "var(--alerta)" : "var(--texto-ter)" }}>{si ? "★" : "☆"}</button>
  );
}

// ─── Lista de fichas por categoría ───
// Cada categoría se pliega. Las de urgencia van primero y en rojo; antes, los favoritos.
const ICONOS = [
  [/urgenci|crisis/i, "🚨"], [/trauma|fractura/i, "🦴"], [/procedimiento|acceso/i, "💉"], [/abdomen/i, "🩻"], [/hepato|digest/i, "🩺"],
  [/pared|hernia/i, "🧵"], [/coloproct/i, "🩺"], [/vía aérea/i, "🌬️"], [/neuroaxial|regional/i, "💉"], [/fármaco/i, "💊"], [/sala|cuidad/i, "🛏️"],
  [/oncolog/i, "🎗️"], [/litiasis/i, "🪨"], [/prevención|etapas/i, "🌱"], [/mental|ánimo|trastorno|neurodesarrollo/i, "🧠"], [/citolog|muestra|técnica|informe|autopsia/i, "🔬"],
];
const esUrgencia = (cat) => /urgenci|crisis/i.test(cat);
export function ListaFichas({ fichas, fav, abiertas, setAbiertas, onAbrir }) {
  const cats = [...new Set(fichas.map((f) => f.categoria))].sort((a, b) => esUrgencia(b) - esUrgencia(a));   // dentro de cada grupo queda el orden del pack
  const favoritas = fichas.filter((f) => fav.favoritos?.includes("f:" + f.id));
  const grupos = [...(favoritas.length ? [["Favoritos", favoritas]] : []), ...cats.map((c) => [c, fichas.filter((f) => f.categoria === c)])];
  const estaAbierta = (c) => abiertas[c] ?? (c === "Favoritos" || c === cats[0]);   // parte con la primera abierta
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {grupos.map(([c, lista]) => {
        const si = estaAbierta(c), roja = esUrgencia(c);
        return (
          <section key={c} style={{ ...tarjeta, overflow: "hidden", flexShrink: 0, borderColor: roja ? "var(--peligro)" : "var(--borde)" }}>
            <button type="button" aria-expanded={si} onClick={() => setAbiertas((a) => ({ ...a, [c]: !si }))}
              style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", minHeight: 52, padding: "10px 14px", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "inherit", background: roja ? "var(--peligro-bg)" : "transparent", color: roja ? "var(--peligro)" : "var(--texto)" }}>
              <span aria-hidden="true" style={{ fontSize: 20, width: 26, textAlign: "center" }}>{c === "Favoritos" ? "⭐" : ICONOS.find(([r]) => r.test(c))?.[1] || "📋"}</span>
              <span style={{ flex: 1, fontSize: "var(--fs-3)", fontWeight: 600 }}>{c}</span>
              <span style={{ fontSize: "var(--fs-1)", color: roja ? "var(--peligro)" : "var(--texto-sec)" }}>{lista.length}</span>
              <span aria-hidden="true" style={{ fontSize: 12, transform: si ? "rotate(180deg)" : "none" }}>▼</span>
            </button>
            {si && lista.map((f) => (
              <div key={f.id} style={{ display: "flex", alignItems: "center", borderTop: "0.5px solid var(--borde)", paddingRight: 14 }}>
                <button type="button" onClick={() => onAbrir(f)} style={{ flex: 1, minWidth: 0, padding: "10px 8px 10px 14px", background: "none", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}>
                  <span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>{f.titulo}</span>
                  <span style={{ ...chico, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.descripcion}</span>
                </button>
                <Estrella fav={fav} id={"f:" + f.id} nombre={f.titulo} />
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

// ─── Buscador de toda la Biblioteca ───
// Fichas, scores, protocolos, videos y enlaces con una sola búsqueda. Con texto,
// los resultados ocupan el lugar de la sección abierta (`children`).
const norm = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Todas las palabras tienen que aparecer. Primero lo que calza en el título.
function puntaje(palabras, titulo, resto) {
  const t = norm(titulo), r = norm(resto);
  if (!palabras.every((p) => t.includes(p) || r.includes(p))) return 0;
  return 1 + palabras.filter((p) => t.includes(p)).length * 2 + (t.startsWith(palabras[0]) ? 1 : 0);
}
export function BuscadorBiblioteca({ packId, fichas, scores, videos, listarProtocolos, puede, children }) {
  const [texto, setTexto] = useState("");
  const [protocolos, setProtocolos] = useState(null);   // se piden con la primera búsqueda
  const palabras = norm(texto).split(/\s+/).filter(Boolean);
  const buscando = palabras.join("").length >= 2;
  useEffect(() => {
    if (!buscando || protocolos) return;
    let vivo = true;
    listarProtocolos().then((r) => { if (vivo) setProtocolos(r?.ok ? r.protocolos : []); }).catch(() => { if (vivo) setProtocolos([]); });
    return () => { vivo = false; };
  }, [buscando, protocolos, listarProtocolos]);

  const { propios, comunes } = enlacesDe(packId);
  const plano = (v) => (Array.isArray(v) ? v.join(" ") : v || "");
  // [título, sección de la app, lista, título del elemento, detalle visible, texto extra que también se busca, destino]
  const grupos = !buscando ? [] : [
    ["📋 Fichas", "cirugias", fichas, (f) => f.titulo, (f) => f.categoria, (f) => f.descripcion, (f) => ({ tecnica: String(f.id) })],
    ["🧮 Scores", "scores", scores, (s) => s.nombre, (s) => s.desc, () => "", (s) => ({ score: s.id })],
    ["📘 Protocolos", "protocolos", protocolos || [], (p) => p.titulo, (p) => p.categoria, (p) => p.archivo_nombre, (p) => ({ protocolo: String(p.id) })],
    ["📚 Videos", "videos", videos || [], (v) => v.titulo, (v) => v.categoria, (v) => [v.descripcion, plano(v.keywords), v.autor].join(" "), (v) => ({ video: String(v.id) })],
    ["🌐 Enlaces", "enlaces", [...propios, ...comunes], (e) => e[0], (e) => e[1], () => "", null],
  ].filter(([, sub]) => sub === "enlaces" || puede(sub)).map(([titulo, sub, lista, nombre, detalle, extra, destino]) => ({
    titulo, sub, destino,
    items: lista.map((x) => ({ x, nombre: nombre(x), detalle: detalle(x), p: puntaje(palabras, nombre(x), `${detalle(x) || ""} ${extra(x) || ""}`) }))
      .filter((i) => i.p).sort((a, b) => b.p - a.p || a.nombre.localeCompare(b.nombre, "es")).slice(0, 12),
  })).filter((g) => g.items.length);

  const fila = { ...tarjeta, display: "block", width: "100%", boxSizing: "border-box", textAlign: "left", padding: "10px 12px", marginBottom: 6, cursor: "pointer", textDecoration: "none", fontFamily: "inherit" };
  return (<>
    <div style={{ padding: "12px 16px 0", position: "relative" }}>
      <input type="text" inputMode="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="🔍 Buscar en toda la Biblioteca" aria-label="Buscar en toda la Biblioteca"
        style={{ width: "100%", boxSizing: "border-box", padding: "10px 40px 10px 12px", fontSize: 16, borderRadius: 10, border: "1px solid var(--borde)", background: "var(--superficie)", color: "var(--texto)", fontFamily: "inherit" }} />
      {texto && <button onClick={() => setTexto("")} aria-label="Borrar búsqueda" style={{ position: "absolute", right: 18, top: 12, width: 40, height: 40, background: "none", border: "none", color: "var(--texto-ter)", fontSize: 16, cursor: "pointer" }}>✕</button>}
    </div>
    {!buscando ? children : (
      <div style={{ padding: 16, flex: 1, overflowY: "auto" }}>
        {grupos.map((g) => (
          <section key={g.sub} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--primario)", marginBottom: 6 }}>{g.titulo}</div>
            {g.items.map(({ x, nombre, detalle }, i) => {
              const dentro = <><span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>{nombre}</span>{detalle && <span style={{ ...chico, display: "block" }}>{detalle}</span>}</>;
              return g.destino
                ? <button key={i} style={fila} onClick={() => { setTexto(""); irA({ tab: "conocimiento", sub: g.sub, ...g.destino(x) }); }}>{dentro}</button>
                : <a key={i} style={fila} href={x[2]} target="_blank" rel="noopener noreferrer">{dentro}</a>;
            })}
          </section>
        ))}
        {!grupos.length && <div role="status" style={{ ...chico, textAlign: "center", padding: "28px 0" }}>{protocolos ? "No hay resultados. Prueba con otra palabra." : "Buscando…"}</div>}
      </div>
    )}
  </>);
}

// ─── Enlaces ───
export function EnlacesPanel({ packId, especialidad }) {
  const { propios, comunes } = enlacesDe(packId);
  return (
    <div style={{ padding: 16, flex: 1, overflowY: "auto" }}>
      <div style={{ ...chico, fontSize: "var(--fs-2)", marginBottom: 14 }}>Sitios de consulta. Se abren fuera de la app: no escribas ahí datos que identifiquen a un paciente.</div>
      {[[especialidad || "Tu especialidad", propios], ["Para todas las especialidades", comunes]].filter(([, l]) => l.length).map(([titulo, l]) => (
        <section key={titulo} style={{ marginBottom: 18 }}>
          <div style={{ fontSize: "var(--fs-2)", fontWeight: 700, color: "var(--primario)", marginBottom: 8 }}>{titulo}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 8 }}>
            {l.map(([nombre, desc, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer" style={{ ...tarjeta, padding: "12px 14px", textDecoration: "none", display: "block" }}>
                <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>{nombre} <span aria-hidden="true" style={{ color: "var(--primario)" }}>↗</span></div>
                <div style={{ ...chico, marginTop: 2 }}>{desc}</div>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// ─── Calculadora de infusión ───
// Coma decimal; bajo 1, tres cifras significativas para no redondear a cero.
const cifra = (v) => {
  const t = v < 1 ? String(Number(v.toPrecision(3))) : String(Number(v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0)));
  return t.replace(".", ",");
};
function Campo({ etiqueta, valor, onChange, error, children }) {
  return (
    <div>
      <label style={{ display: "block" }}>
        <span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 4 }}>{etiqueta}</span>
        <input type="text" inputMode="decimal" autoComplete="off" value={valor} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)}
          style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", fontSize: 16, borderRadius: 8, color: "var(--texto)", background: "var(--superficie)", border: "0.5px solid " + (error ? "var(--peligro)" : "var(--borde)") }} />
      </label>
      {children}
      {error && <div style={{ fontSize: "var(--fs-0)", color: "var(--peligro)", marginTop: 3 }}>{error}</div>}
    </div>
  );
}
const selector = { width: "100%", boxSizing: "border-box", marginTop: 6, padding: "9px 10px", fontSize: 16, borderRadius: 8, border: "0.5px solid var(--borde)", background: "var(--superficie)", color: "var(--texto)" };

export function ScoreInfusion() {
  const [f, setF] = useState({ cantidad: "", uCantidad: "mg", volumen: "", peso: "", valor: "", uDosis: "mcg/kg/min", sentido: "dosis" });
  const poner = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const deDosis = f.sentido === "dosis", porKilo = DOSIS[f.uDosis][2];
  const n = { cantidad: leerNumero(f.cantidad), volumen: leerNumero(f.volumen), valor: leerNumero(f.valor), peso: leerNumero(f.peso) };
  if (n.peso.n && (n.peso.n < 0.4 || n.peso.n > 300)) n.peso = { error: "Revisa el peso: se espera entre 0,4 y 300 kg." };
  const listo = n.cantidad.n && n.volumen.n && n.valor.n && (!porKilo || n.peso.n);
  const r = listo ? calcularInfusion({ cantidad: n.cantidad.n, volumen: n.volumen.n, valor: n.valor.n, peso: n.peso.n, uCantidad: f.uCantidad, uDosis: f.uDosis, sentido: f.sentido }) : null;
  const cambiarCantidad = (u) => setF((p) => ({ ...p, uCantidad: u, uDosis: dosisDe(u).includes(p.uDosis) ? p.uDosis : dosisDe(u)[0] }));
  const unidadDosis = <select aria-label="Unidad de la dosis" value={f.uDosis} onChange={(e) => poner("uDosis")(e.target.value)} style={selector}>{dosisDe(f.uCantidad).map((u) => <option key={u}>{u}</option>)}</select>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div role="group" aria-label="Qué calcular" style={{ display: "flex", gap: 6 }}>
        {[["dosis", "Dosis → mL/h"], ["velocidad", "mL/h → dosis"]].map(([v, t]) => (
          <button key={v} type="button" aria-pressed={f.sentido === v} onClick={() => setF((p) => ({ ...p, sentido: v, valor: p.sentido === v ? p.valor : "" }))}
            style={{ ...boton, flex: 1, fontWeight: 600, background: f.sentido === v ? "var(--primario)" : "var(--superficie)", color: f.sentido === v ? "var(--texto-inv)" : "var(--texto)" }}>{t}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Campo etiqueta="Fármaco en la preparación" valor={f.cantidad} onChange={poner("cantidad")} error={n.cantidad.error}>
          <select aria-label="Unidad del fármaco" value={f.uCantidad} onChange={(e) => cambiarCantidad(e.target.value)} style={selector}>{Object.keys(CANTIDADES).map((u) => <option key={u} value={u}>{u === "U" ? "U (unidades)" : u}</option>)}</select>
        </Campo>
        <Campo etiqueta="Volumen total (mL)" valor={f.volumen} onChange={poner("volumen")} error={n.volumen.error} />
      </div>
      <Campo etiqueta={deDosis ? "Dosis indicada" : "Velocidad de la bomba (mL/h)"} valor={f.valor} onChange={poner("valor")} error={n.valor.error}>{deDosis && unidadDosis}</Campo>
      {!deDosis && <div><span style={{ fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto-sec)" }}>Dosis expresada en</span>{unidadDosis}</div>}
      {porKilo && <Campo etiqueta="Peso (kg)" valor={f.peso} onChange={poner("peso")} error={n.peso.error} />}
      <div role="status" style={{ background: "var(--fondo-suave)", border: "0.5px solid var(--borde)", borderRadius: 10, padding: 14, textAlign: "center" }}>
        {!r ? <div style={{ fontSize: "var(--fs-2)", color: "var(--texto-sec)" }}>Completa los datos para ver el resultado</div> : (<>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--primario)" }}>{deDosis ? `${cifra(r.mLh)} mL/h` : `${cifra(r.dosis)} ${f.uDosis}`}</div>
          <div style={{ ...chico, marginTop: 4 }}>Concentración: {cifra(r.conc)} {f.uCantidad}/mL · la preparación dura {r.horas < 1 ? `${cifra(r.horas * 60)} min` : `${cifra(r.horas)} h`}</div>
          {(r.mLh < 0.5 || r.mLh > 999) && <div style={{ fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--alerta)", marginTop: 6 }}>⚠️ Velocidad poco habitual: revisa unidades y dilución.</div>}
        </>)}
      </div>
      <div style={chico}>Solo convierte unidades: no revisa si la dosis es correcta para el fármaco ni para el paciente. Confirma el cálculo con otra persona antes de programar la bomba.</div>
    </div>
  );
}
