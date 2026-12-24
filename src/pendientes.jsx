// ════════════════════════════════════════════════════════════════
// PENDIENTES EN LA LISTA DE HOSPITALIZADOS (v3.12.0)
//
// Un bloque «Pendientes» arriba de los servicios junta los pendientes
// generales del servicio y los de cada paciente. En la tarjeta del paciente
// aparece una marca con cuántos tiene abiertos (roja si hay uno de prioridad
// alta o con la fecha vencida).
// ════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listarPendientes } from "./cirugias";
import { tomarApertura, aperturaPara } from "./navegacion";
import { guardarPendiente, cambiarEstadoPendiente, hoyLocal, fechaCorta, etiquetaPaciente } from "./acciones";
import { uroToast } from "./ui";

const sinPrefijo = (t) => String(t || "").replace(/^\[[^\]]*\]\s*/, "");
const prefijo = (t) => (String(t || "").match(/^\[([^\]]*)\]/) || [])[1] || "";
const esUrgente = (p, hoy) => p.prioridad === "alta" || (!!p.fecha_objetivo && p.fecha_objetivo < hoy);

export function IconoPendientes({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4h6v3H9z" />
      <path d="M8.5 12.5l1.6 1.6 3-3M8.5 17.5h7" />
    </svg>
  );
}

// Pendientes abiertos del equipo (o de la lista personal). Los que se marcan
// hechos aquí siguen visibles, tachados, hasta salir de la pantalla: así un
// toque por error se deshace con otro toque.
export function usePendientesServicio(userId, contexto) {
  const [lista, setLista] = useState([]);
  const [cargado, setCargado] = useState(false);
  const recientes = useRef(new Set());
  const cargar = useCallback(async () => {
    if (!userId) return;
    try {
      const r = await listarPendientes(userId, contexto);
      if (r?.ok) setLista((r.pendientes || []).filter((p) => p.estado !== "completado" || recientes.current.has(p.id)));
    } catch { /* sin conexión: queda lo que había */ }
    setCargado(true);
  }, [userId, contexto]);
  useEffect(() => {
    recientes.current = new Set();
    setLista([]); setCargado(false);
    cargar();
    window.addEventListener("uro-pendientes", cargar);
    return () => window.removeEventListener("uro-pendientes", cargar);
  }, [cargar]);
  const porPaciente = useMemo(() => {
    const hoy = hoyLocal();
    const m = {};
    lista.filter((p) => p.paciente_id && p.estado !== "completado").forEach((p) => {
      const x = m[p.paciente_id] || (m[p.paciente_id] = { n: 0, urgente: false });
      x.n++;
      if (esUrgente(p, hoy)) x.urgente = true;
    });
    return m;
  }, [lista]);
  return { lista, setLista, porPaciente, cargado, recientes, recargar: cargar };
}

// Marca en la tarjeta del paciente.
export function MarcaPendientes({ info }) {
  if (!info?.n) return null;
  const txt = `${info.n} pendiente${info.n === 1 ? "" : "s"}${info.urgente ? " (hay uno urgente o vencido)" : ""}`;
  return (
    <span title={txt} aria-label={txt} data-marca-pendientes={info.n}
      style={{ display: "inline-flex", alignItems: "center", gap: 3, marginLeft: 6, padding: "1px 6px", borderRadius: 8, fontSize: "var(--fs-0)", fontWeight: 700, verticalAlign: "2px",
        color: info.urgente ? "var(--peligro)" : "var(--alerta)", background: info.urgente ? "var(--peligro-bg)" : "var(--alerta-bg)" }}>
      <IconoPendientes size={12} />{info.n}
    </span>
  );
}

function Fecha({ p, hoy }) {
  if (!p.fecha_objetivo) return null;
  const f = p.fecha_objetivo;
  if (p.estado !== "completado" && f < hoy) return <span style={{ color: "var(--peligro)", fontWeight: 600 }}>venció el {fechaCorta(f)}</span>;
  return <span style={{ color: f === hoy ? "var(--alerta)" : "inherit", fontWeight: f === hoy ? 600 : 400 }}>{f === hoy ? "para hoy" : `para el ${fechaCorta(f)}`}</span>;
}

// Bloque «Pendientes» de la lista de hospitalizados.
export function BloquePendientes({ pend, pacientes, currentUser, contexto, soloLectura, onAbrirPaciente, notificar }) {
  const clave = "uro_pendientes_abierto";
  const [abierto, setAbierto] = useState(() => { try { return localStorage.getItem(clave) === "1"; } catch { return false; } });
  const [texto, setTexto] = useState("");
  const [guardando, setGuardando] = useState(false);
  const ref = useRef(null);
  const hoy = hoyLocal();
  const abrir = (v) => { setAbierto(v); try { localStorage.setItem(clave, v ? "1" : "0"); } catch { /* privado */ } };

  // Una notificación de pendiente general abre el bloque.
  useEffect(() => {
    const f = () => {
      if (!aperturaPara(contexto)) return;
      if (tomarApertura("pendientes")) { abrir(true); setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80); }
    };
    f();
    window.addEventListener("uro-apertura", f);
    return () => window.removeEventListener("uro-apertura", f);
  }, [contexto]); // eslint-disable-line react-hooks/exhaustive-deps

  const pacDe = (p) => (p.paciente_id ? pacientes.find((x) => x.id === p.paciente_id) : null);
  const abiertos = pend.lista.filter((p) => p.estado !== "completado");
  const generales = abiertos.filter((p) => !p.paciente_id).length;
  const urgentes = abiertos.filter((p) => esUrgente(p, hoy)).length;
  const orden = useMemo(() => [...pend.lista].sort((a, b) =>
    (a.estado === "completado") - (b.estado === "completado")
    || esUrgente(b, hoy) - esUrgente(a, hoy)
    || (a.fecha_objetivo || "9999").localeCompare(b.fecha_objetivo || "9999")
    || String(a.created_at || "").localeCompare(String(b.created_at || ""))), [pend.lista, hoy]);

  const alternar = async (p) => {
    const nuevo = p.estado === "completado" ? "pendiente" : "completado";
    if (nuevo === "completado") pend.recientes.current.add(p.id); else pend.recientes.current.delete(p.id);
    pend.setLista((prev) => prev.map((x) => (x.id === p.id ? { ...x, estado: nuevo } : x)));
    const r = await cambiarEstadoPendiente(p, nuevo);
    if (!r?.ok) {
      pend.setLista((prev) => prev.map((x) => (x.id === p.id ? p : x)));
      return uroToast(`No se pudo actualizar: ${r?.error || "error"}`);
    }
    if (nuevo === "completado" && Array.isArray(p.encargados)) {
      const pac = pacDe(p);
      p.encargados.filter((id) => id !== currentUser.id).forEach((id) => notificar?.(id, `Pendiente completado: "${sinPrefijo(p.texto).slice(0, 70)}"${pac ? ` — ${pac.iniciales}` : ""}`, "pendiente",
        pac ? { tab: "hospital", sub: "pacientes", contexto, paciente: pac.id } : { tab: "hospital", sub: "pacientes", contexto, pendientes: true }));
    }
  };

  const agregar = async () => {
    const t = texto.trim();
    if (!t) return;
    setGuardando(true);
    const r = await guardarPendiente({ texto: t, prioridad: "normal", fecha_objetivo: "", encargados: [] }, { userId: currentUser.id, contexto, paciente: null });
    setGuardando(false);
    if (!r?.ok) return uroToast(`No se pudo guardar: ${r?.error || "error"}`);
    setTexto("");
  };

  return (
    <div ref={ref} data-bloque="pendientes" style={{ background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: 10, marginBottom: 12 }}>
      <button type="button" onClick={() => abrir(!abierto)} aria-expanded={abierto}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: "none", border: "none", cursor: "pointer", textAlign: "left", color: "var(--texto)" }}>
        <span style={{ color: urgentes ? "var(--peligro)" : abiertos.length ? "var(--alerta)" : "var(--texto-ter)", display: "flex" }}><IconoPendientes size={18} /></span>
        <span style={{ fontSize: "var(--fs-2)", fontWeight: 700 }}>Pendientes</span>
        <span style={{ flex: 1, minWidth: 0, fontSize: "var(--fs-0)", color: "var(--texto-ter)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {!pend.cargado ? "" : abiertos.length === 0 ? "ninguno" : <>
            {abiertos.length}{generales ? ` · ${generales} general${generales === 1 ? "" : "es"}` : ""}
            {urgentes > 0 && <span style={{ color: "var(--peligro)", fontWeight: 700 }}> · {urgentes} urgente{urgentes === 1 ? "" : "s"} o vencido{urgentes === 1 ? "" : "s"}</span>}
          </>}
        </span>
        <span style={{ color: "var(--texto-ter)", fontSize: 12 }}>{abierto ? "▲" : "▼"}</span>
      </button>
      {abierto && (
        <div style={{ padding: "0 12px 12px" }}>
          {orden.length === 0 && <div style={{ fontSize: "var(--fs-1)", color: "var(--texto-ter)", padding: "2px 0 8px" }}>No hay pendientes. Los de cada paciente se agregan en su ficha; los generales, aquí o pidiéndoselos a Uros.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {orden.map((p) => {
              const pac = pacDe(p);
              const hecho = p.estado === "completado";
              const etiqueta = pac ? etiquetaPaciente(pac) : p.paciente_id ? (prefijo(p.texto) || "Paciente") : "";
              return (
                <div key={p.id} data-pendiente={p.id} style={{ display: "flex", gap: 9, alignItems: "flex-start", padding: "8px 10px", background: "var(--fondo-suave)", borderRadius: 6, opacity: hecho ? 0.55 : 1 }}>
                  <button type="button" disabled={soloLectura} onClick={() => alternar(p)} aria-label={hecho ? "Marcar como pendiente" : "Marcar como hecho"} aria-pressed={hecho}
                    style={{ width: 18, height: 18, marginTop: 1, borderRadius: 4, border: "1px solid var(--borde)", background: hecho ? "var(--exito)" : "var(--superficie)", color: "var(--texto-inv)", cursor: soloLectura ? "default" : "pointer", fontSize: 11, padding: 0, flexShrink: 0, lineHeight: 1 }}>{hecho ? "✓" : ""}</button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)", lineHeight: 1.4, textDecoration: hecho ? "line-through" : "none" }}>{sinPrefijo(p.texto)}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 8px", fontSize: "var(--fs-0)", color: "var(--texto-ter)", marginTop: 2 }}>
                      {etiqueta
                        ? (pac ? <button type="button" onClick={() => onAbrirPaciente?.(pac)} style={{ padding: 0, background: "none", border: "none", color: "var(--primario)", fontWeight: 600, fontSize: "inherit", cursor: "pointer", textAlign: "left" }}>{etiqueta}</button>
                          : <span>{etiqueta}</span>)
                        : <span>General</span>}
                      {p.prioridad === "alta" && <span style={{ color: "var(--peligro)", fontWeight: 700 }}>Alta</span>}
                      <Fecha p={p} hoy={hoy} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {!soloLectura && (
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <input aria-label="Nuevo pendiente general" value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") agregar(); }} placeholder="Pendiente general del servicio…"
                style={{ flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 16, fontFamily: "inherit", border: "0.5px solid var(--borde)", borderRadius: 8, background: "var(--superficie)", color: "var(--texto)", outline: "none" }} />
              <button type="button" onClick={agregar} disabled={!texto.trim() || guardando}
                style={{ padding: "8px 14px", fontSize: "var(--fs-1)", fontWeight: 700, borderRadius: 8, border: "none", background: "var(--primario)", color: "var(--texto-inv)", cursor: "pointer", opacity: !texto.trim() || guardando ? 0.6 : 1 }}>Agregar</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
