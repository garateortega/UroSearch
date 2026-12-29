// ============================================================
// HISTORIAL DE PACIENTES
// Quién hizo qué y cuándo, en un paciente o en todo el servicio. Las líneas
// las escribe la base (supabase/internos-historial-protocolos.sql); aquí solo
// se leen.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

const POR_PAGINA = 60;
const CAMPOS = {
  iniciales: "nombre", ficha_clinica: "ficha clínica", rut: "RUT", edad: "edad", sexo: "sexo", cama: "cama", servicio: "servicio",
  diagnostico: "diagnóstico", plan_manejo: "plan de manejo", historia: "historia clínica", antecedentes: "antecedentes", alergias: "alergias",
  estado: "estado", estado_clinico: "estado clínico", fecha_ingreso: "fecha de ingreso", fecha_alta: "fecha de alta", operado: "operado",
  cirugias_realizadas: "cirugías", equipo_id: "equipo", medico_id: "médico responsable", encargados: "encargados", restringido_a: "quién lo ve",
  especialidades: "especialidad a cargo", texto: "texto", titulo: "título", tipo: "tipo", fecha_evolucion: "fecha", nombre: "nombre", resultado: "resultado",
  fecha_examen: "fecha", datos_estructurados: "valores", descripcion: "descripción", fecha: "fecha", prioridad: "prioridad", fecha_objetivo: "fecha límite",
};
const COSA = { evolucion: "una evolución", examen: "un examen", imagen: "una imagen", pendiente: "un pendiente" };
const ROL = { admin: "Administrador", urologo: "Especialista", residente: "Residente", interno: "Interno/a", enfermeria: "Enfermería" };
const unir = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}`);

// "Cambió cama y servicio", "Escribió una evolución"…
export function tituloMovimiento({ accion, seccion, cambios = {} }) {
  if (seccion === "ficha") {
    if (accion === "creo") return "Ingresó al paciente";
    const estado = cambios.estado?.[1];
    if (estado === "alta") return "Dio de alta al paciente";
    if (estado === "activo") return "Reactivó al paciente";
    return "Cambió " + unir([...new Set(Object.keys(cambios).map((c) => CAMPOS[c] || c))]);
  }
  const cosa = COSA[seccion] || "un registro";
  if (accion === "creo") return `${seccion === "evolucion" ? "Escribió" : "Agregó"} ${cosa}`;
  if (accion === "elimino") return `Eliminó ${cosa}`;
  if (seccion === "pendiente" && cambios.estado) return cambios.estado[1] === "completado" ? "Completó un pendiente" : "Reabrió un pendiente";
  return `Modificó ${cosa}`;
}

function valor(campo, v, nombres) {
  if (v === null || v === undefined || v === "" || (Array.isArray(v) && !v.length)) return "vacío";
  if (typeof v === "boolean") return v ? "sí" : "no";
  if (campo === "medico_id") return nombres.get(v) || "otra persona";
  if (campo === "encargados" || campo === "restringido_a") return unir(v.map((x) => nombres.get(x) || "otra persona"));
  if (campo === "cirugias_realizadas") return v.map((x) => x?.nombre).filter(Boolean).join(", ");
  if (Array.isArray(v)) return v.join(", ");
  const f = String(v).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return f ? `${f[3]}/${f[2]}/${f[1]}` : String(v);
}

// [{ campo, antes, despues }]. `antes` es null cuando no aporta (al crear).
export function detalleMovimiento({ accion, seccion, cambios = {} }, nombres = new Map()) {
  return Object.entries(cambios)
    .filter(([c]) => !["equipo_id", "datos_estructurados"].includes(c) && !(accion !== "modifico" && ["tipo", "estado", "fecha_evolucion", "fecha"].includes(c)))
    .filter(([c]) => !(seccion === "ficha" && accion === "creo") || ["servicio", "cama", "diagnostico"].includes(c))
    .map(([c, [a, d]]) => ({
      campo: CAMPOS[c] || c,
      antes: accion === "creo" ? null : valor(c, a, nombres),
      despues: accion === "elimino" ? null : valor(c, d, nombres),
    }));
}

const chico = { fontSize: "var(--fs-0)", color: "var(--texto-sec)" };
const sel = { flex: "1 1 160px", minWidth: 0, padding: "8px 10px", fontSize: "var(--fs-1)", border: "0.5px solid var(--borde)", borderRadius: 8, background: "var(--superficie)", color: "var(--texto)" };

function Movimiento({ m, nombres, conPaciente }) {
  const [abierto, setAbierto] = useState(false);
  const detalle = detalleMovimiento(m, nombres);
  const esInterno = m.autor_rol === "interno";
  return (
    <div style={{ padding: "10px 0", borderTop: "0.5px solid var(--borde-suave)" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
        <span style={{ ...chico, flexShrink: 0 }}>{new Date(m.fecha).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}</span>
        <span style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto)" }}>{m.autor_nombre || "Sistema"}</span>
        {ROL[m.autor_rol] && <span style={{ fontSize: "var(--fs-0)", fontWeight: 600, padding: "1px 8px", borderRadius: 10, background: esInterno ? "var(--alerta-bg)" : "var(--fondo-suave)", color: esInterno ? "var(--alerta)" : "var(--texto-sec)" }}>{ROL[m.autor_rol]}</span>}
      </div>
      <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)", marginTop: 2, lineHeight: 1.45 }}>
        {tituloMovimiento(m)}{conPaciente && m.paciente?.iniciales ? <> · <b>{m.paciente.iniciales}</b></> : null}
      </div>
      {detalle.length > 0 && (
        <button type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} style={{ background: "none", border: "none", padding: "4px 0", color: "var(--primario)", fontSize: "var(--fs-0)", fontWeight: 700, cursor: "pointer" }}>{abierto ? "Ocultar detalle" : "Ver detalle"}</button>
      )}
      {abierto && detalle.map((d) => (
        <div key={d.campo} style={{ ...chico, lineHeight: 1.5, margin: "2px 0 6px", padding: "7px 10px", background: "var(--fondo-suave)", borderRadius: 8, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          <b style={{ textTransform: "capitalize" }}>{d.campo}</b>
          {d.antes !== null && <div><span style={{ color: "var(--peligro)" }}>Antes:</span> {d.antes}</div>}
          {d.despues !== null && <div>{d.antes !== null && <span style={{ color: "var(--exito)" }}>Ahora: </span>}{d.despues}</div>}
        </div>
      ))}
    </div>
  );
}

// Con `paciente`, su historial; sin él, el de todo el equipo o el personal.
export default function HistorialPacientes({ paciente = null, contexto = "personal", miembros = [] }) {
  const [filas, setFilas] = useState(null);
  const [hayMas, setHayMas] = useState(false);
  const [error, setError] = useState("");
  const [persona, setPersona] = useState("");
  const nombres = useMemo(() => new Map(miembros.map((m) => [m.perfiles?.id, m.perfiles?.nombre])), [miembros]);
  const pacienteId = paciente?.id || null;

  // `persona`: "" = todos, "interno" = solo internos, o el id de alguien.
  const pedir = useCallback(async (antesDe) => {
    let q = supabase.from("paciente_historial").select("*, paciente:pacientes(iniciales)").order("id", { ascending: false }).limit(POR_PAGINA);
    if (pacienteId) q = q.eq("paciente_id", pacienteId);
    else if (contexto && contexto !== "personal") q = q.eq("equipo_id", contexto);
    else q = q.is("equipo_id", null);
    if (persona === "interno") q = q.eq("autor_rol", "interno");
    else if (persona) q = q.eq("autor_id", persona);
    if (antesDe) q = q.lt("id", antesDe);
    return await q;
  }, [pacienteId, contexto, persona]);

  useEffect(() => {
    let vigente = true;
    setFilas(null); setError("");
    pedir().then(({ data, error: e }) => {
      if (!vigente) return;
      if (e) return setError(/paciente_historial|schema cache|does not exist/i.test(e.message) ? "El historial todavía no está activado. Un administrador debe correr en Supabase internos-historial-protocolos.sql." : "No se pudo cargar el historial: " + e.message);
      setFilas(data || []); setHayMas((data || []).length === POR_PAGINA);
    });
    return () => { vigente = false; };
  }, [pedir]);

  const verMas = async () => {
    const { data, error: e } = await pedir(filas[filas.length - 1].id);
    if (e) return setError("No se pudo cargar más: " + e.message);
    setFilas((p) => [...p, ...data]); setHayMas(data.length === POR_PAGINA);
  };

  // Personas para filtrar: el equipo, más quien ya no está pero dejó registros.
  const [personas, setPersonas] = useState(new Map());
  useEffect(() => {
    setPersonas((p) => {
      const n = new Map(p);
      nombres.forEach((v, k) => { if (k && v) n.set(k, v); });
      (filas || []).forEach((f) => { if (f.autor_id && f.autor_nombre) n.set(f.autor_id, f.autor_nombre); });
      return n;
    });
  }, [filas, nombres]);

  const dias = useMemo(() => {
    const m = new Map();
    (filas || []).forEach((f) => { const d = new Date(f.fecha).toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); m.set(d, [...(m.get(d) || []), f]); });
    return [...m];
  }, [filas]);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <select value={persona} onChange={(e) => setPersona(e.target.value)} aria-label="Filtrar por persona" style={sel}>
          <option value="">Todas las personas</option>
          <option value="interno">Solo internos</option>
          {[...personas].sort((a, b) => a[1].localeCompare(b[1], "es")).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
        </select>
      </div>
      {error && <div role="alert" style={{ fontSize: "var(--fs-1)", color: "var(--peligro)", lineHeight: 1.5, marginBottom: 10 }}>{error}</div>}
      {!filas && !error && <div style={{ ...chico, textAlign: "center", padding: 20 }}>Cargando…</div>}
      {filas?.length === 0 && <div style={{ ...chico, textAlign: "center", padding: 20, lineHeight: 1.5 }}>Sin movimientos registrados. El historial guarda lo que se hace desde que se activó.</div>}
      {dias.map(([dia, lista]) => (
        <div key={dia} style={{ marginBottom: 14 }}>
          <div style={{ fontSize: "var(--fs-0)", fontWeight: 700, color: "var(--texto-sec)", marginBottom: 4 }}>{dia}</div>
          {lista.map((m) => <Movimiento key={m.id} m={m} nombres={nombres} conPaciente={!pacienteId} />)}
        </div>
      ))}
      {hayMas && !error && <button type="button" onClick={verMas} style={{ width: "100%", padding: 10, fontSize: "var(--fs-1)", fontWeight: 600, background: "var(--superficie)", color: "var(--primario)", border: "0.5px solid var(--borde)", borderRadius: 8, cursor: "pointer" }}>Ver anteriores</button>}
    </div>
  );
}
