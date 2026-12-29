// ════════════════════════════════════════════════════════════════
// Tarjeta de una orden a Uros (v3.12.0)
//
// Muestra lo que Uros entendió, con todos los campos editables. Solo al tocar
// Guardar se escribe algo; Descartar no deja rastro.
// ════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useState } from "react";
import { listarMiembros } from "./equipos";
import { cargarSeguimiento } from "./seguimiento";
import { irA } from "./navegacion";
import { simboloDeTexto } from "./simbolos";
import { TIPOS_CATETER, LADOS_CATETER, CON_LADO, nombreCateter } from "./cateteres";
import {
  guardarPendiente, guardarPaciente, validarPaciente, guardarCirugia, guardarCateter,
  elegirSeccion, elegirMiembros, etiquetaPaciente, servicioSinCama, fechaCorta, hoyLocal,
} from "./acciones";

const TITULO = { pendiente: "Nuevo pendiente", paciente: "Hospitalizar", tabla: "Tabla quirúrgica", seguimiento: "Seguimiento", cateter: "Catéter" };
const inp = { width: "100%", padding: "8px 10px", fontSize: 16, fontFamily: "inherit", border: "0.5px solid var(--borde)", borderRadius: 8, background: "var(--superficie)", color: "var(--texto)", outline: "none", boxSizing: "border-box" };
const rotulo = { display: "block", fontSize: "var(--fs-0)", fontWeight: 600, color: "var(--texto-sec)", margin: "10px 0 4px" };
const nota = { fontSize: "var(--fs-0)", color: "var(--texto-ter)", lineHeight: 1.45 };
const aviso = { fontSize: "var(--fs-1)", color: "var(--alerta)", background: "var(--alerta-bg)", borderRadius: 8, padding: "7px 10px", marginTop: 8, lineHeight: 1.4 };
const btn = (primario) => ({ padding: "9px 16px", fontSize: "var(--fs-1)", fontWeight: 700, borderRadius: 8, cursor: "pointer", border: primario ? "none" : "0.5px solid var(--borde)", background: primario ? "var(--primario)" : "var(--superficie)", color: primario ? "var(--texto-inv)" : "var(--texto-sec)" });
const chip = (sel) => ({ padding: "5px 12px", fontSize: "var(--fs-1)", fontWeight: sel ? 700 : 500, borderRadius: 14, cursor: "pointer", border: sel ? "none" : "0.5px solid var(--borde)", background: sel ? "var(--primario)" : "var(--superficie)", color: sel ? "var(--texto-inv)" : "var(--texto-sec)" });
const diaYFecha = (iso) => {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  return `${["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][d.getDay()]} ${fechaCorta(iso)}`;
};

function Campo({ label, id, children }) {
  return <div><label style={rotulo} htmlFor={id}>{label}</label>{children}</div>;
}

// Selector de paciente: primero los que calzan con lo dicho.
function ElegirPaciente({ id, lista, candidatos, value, onChange, ninguno, otro }) {
  const cands = candidatos.map((c) => lista.find((p) => p.id === c)).filter(Boolean);
  const resto = lista.filter((p) => !candidatos.includes(p.id))
    .sort((a, b) => `${a.servicio || ""}`.localeCompare(`${b.servicio || ""}`) || String(a.cama || "").localeCompare(String(b.cama || ""), "es", { numeric: true }));
  return (
    <select id={id} style={inp} value={value} onChange={(e) => onChange(e.target.value)}>
      {value === "__elegir" && <option value="__elegir" disabled>Elige paciente…</option>}
      {ninguno && <option value="">{ninguno}</option>}
      {cands.length > 0 && <optgroup label="Nombrado en tu mensaje">{cands.map((p) => <option key={p.id} value={p.id}>{etiquetaPaciente(p)}</option>)}</optgroup>}
      {resto.length > 0 && <optgroup label="Hospitalizados">{resto.map((p) => <option key={p.id} value={p.id}>{etiquetaPaciente(p)}</option>)}</optgroup>}
      {otro && <option value="__otro">{otro}</option>}
    </select>
  );
}

export default function TarjetaAccion({ accion, onCambio, currentUser, equipos = [], ayudas = {}, soloLectura, avisoSoloLectura, avatar }) {
  const { tipo, contexto } = accion;
  const ctxNombre = contexto && contexto !== "personal" ? (equipos.find((e) => e.id === contexto)?.nombre || "Equipo") : "Mis pacientes";
  const terminar = (cambios) => onCambio({ ...accion, ...cambios });

  let cuerpo;
  if (accion.estado === "hecho") {
    cuerpo = (
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={{ flex: 1, minWidth: 180, fontSize: "var(--fs-2)", color: "var(--texto)", lineHeight: 1.45 }}><span style={{ color: "var(--exito)", fontWeight: 700 }}>✓ </span>{accion.resumen}</span>
        {accion.destino && <button type="button" style={btn(false)} onClick={() => irA(accion.destino)}>Ver</button>}
      </div>
    );
  } else if (accion.estado === "descartado") {
    cuerpo = <div style={{ fontSize: "var(--fs-1)", color: "var(--texto-ter)" }}>Descartado; no guardé nada.</div>;
  } else if (soloLectura) {
    cuerpo = <div style={{ fontSize: "var(--fs-2)", color: "var(--texto)", lineHeight: 1.5 }}>{avisoSoloLectura || "Con cuenta de interno puedo mostrarte la información del servicio, pero no agregar ni cambiar nada."}</div>;
  } else {
    const F = { pendiente: FormPendiente, paciente: FormHospitalizar, tabla: FormTabla, seguimiento: FormSeguimiento, cateter: FormCateterOrden }[tipo];
    cuerpo = F ? <F accion={accion} terminar={terminar} currentUser={currentUser} ayudas={ayudas} /> : null;
  }

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", margin: "4px 0 12px" }} data-orden={tipo}>
      {avatar}
      <div style={{ flex: 1, minWidth: 0, maxWidth: 540, background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: "16px 16px 16px 4px", padding: "12px 14px" }}>
        <div style={{ fontSize: "var(--fs-0)", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--texto-ter)", marginBottom: accion.estado === "borrador" && !soloLectura ? 2 : 6 }}>
          {TITULO[tipo]} · {ctxNombre}
        </div>
        {cuerpo}
      </div>
    </div>
  );
}

function Botones({ guardando, onGuardar, etiqueta, terminar, deshabilitado }) {
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
      <button type="button" style={{ ...btn(true), opacity: guardando || deshabilitado ? 0.6 : 1 }} disabled={guardando || deshabilitado} onClick={onGuardar}>{guardando ? "Guardando…" : etiqueta}</button>
      <button type="button" style={btn(false)} disabled={guardando} onClick={() => terminar({ estado: "descartado" })}>Descartar</button>
    </div>
  );
}
const MensajeError = ({ texto }) => (texto ? <div role="alert" style={{ ...aviso, color: "var(--peligro)", background: "var(--peligro-bg)" }}>{texto}</div> : null);

// ─── Pendiente ───────────────────────────────────────────────────
function FormPendiente({ accion, terminar, currentUser, ayudas }) {
  const { lista, candidatos, nombreDicho, datos, contexto } = accion;
  const esEquipo = contexto && contexto !== "personal";
  const ambiguo = !accion.pacienteId && candidatos.length > 1;
  const sinCalce = !accion.pacienteId && !candidatos.length && !!nombreDicho;
  const [f, setF] = useState(() => ({
    pac: accion.pacienteId || (ambiguo ? "__elegir" : ""),
    texto: sinCalce && datos.texto ? `${nombreDicho}: ${datos.texto}` : datos.texto,
    prioridad: datos.prioridad, fecha_objetivo: datos.fecha_objetivo, encargados: [],
  }));
  const [miembros, setMiembros] = useState([]);
  const [noHallados, setNoHallados] = useState([]);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (!esEquipo) return;
    let vivo = true;
    listarMiembros(contexto).then((r) => {
      if (!vivo || !r?.ok) return;
      const ms = (r.miembros || []).filter((m) => m.perfiles?.id).map((m) => ({ id: m.perfiles.id, nombre: m.perfiles.nombre || "" }));
      setMiembros(ms);
      const ids = elegirMiembros(datos.encargados, ms);
      if (ids.length) setF((x) => ({ ...x, encargados: ids }));
      setNoHallados((datos.encargados || []).filter((n) => !elegirMiembros([n], ms).length));
    });
    return () => { vivo = false; };
  }, [contexto]); // eslint-disable-line react-hooks/exhaustive-deps

  const paciente = lista.find((p) => p.id === f.pac) || null;
  const guardar = async () => {
    if (!f.texto.trim()) return setError("Escribe el pendiente.");
    if (f.pac === "__elegir") return setError("Elige a qué paciente corresponde.");
    setError(""); setGuardando(true);
    const r = await guardarPendiente(f, { userId: currentUser.id, contexto, paciente });
    setGuardando(false);
    if (!r?.ok) return setError(`No se pudo guardar: ${r?.error || "error desconocido"}`);
    const destino = paciente ? { tab: "hospital", sub: "pacientes", contexto, paciente: paciente.id } : { tab: "hospital", sub: "pacientes", contexto, pendientes: true };
    f.encargados.filter((id) => id !== currentUser.id).forEach((id) => {
      ayudas.crearNotificacion?.(id, `Te asignaron un pendiente${paciente ? ` del paciente ${paciente.iniciales}` : ""}: "${f.texto.trim().slice(0, 70)}" — por ${currentUser.nombre}`, "pendiente", destino);
    });
    terminar({ estado: "hecho", destino, resumen: paciente ? `Pendiente agregado a ${paciente.iniciales}: ${f.texto.trim()}` : `Pendiente general agregado: ${f.texto.trim()}` });
  };

  return (
    <div>
      <Campo label="Paciente" id={`${accion.id}-pac`}>
        <ElegirPaciente id={`${accion.id}-pac`} lista={lista} candidatos={candidatos} value={f.pac} onChange={(v) => set("pac", v)} ninguno="Sin paciente · pendiente general del servicio" />
      </Campo>
      {ambiguo && f.pac === "__elegir" && <div style={aviso}>Más de un paciente calza con lo que dijiste.</div>}
      {sinCalce && !f.pac && <div style={aviso}>No encontré a «{nombreDicho}» entre los hospitalizados de {esEquipo ? "este equipo" : "tu lista"}: queda como pendiente general, con su nombre en el texto.</div>}
      <Campo label="Pendiente" id={`${accion.id}-txt`}>
        <textarea id={`${accion.id}-txt`} rows={2} style={{ ...inp, resize: "vertical" }} value={f.texto} onChange={(e) => set("texto", e.target.value)} />
      </Campo>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div>
          <span style={rotulo}>Prioridad</span>
          <div style={{ display: "flex", gap: 5 }}>
            {[["alta", "Alta"], ["normal", "Normal"], ["baja", "Baja"]].map(([v, l]) => <button key={v} type="button" aria-pressed={f.prioridad === v} style={chip(f.prioridad === v)} onClick={() => set("prioridad", v)}>{l}</button>)}
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 140 }}>
          <Campo label="Para el" id={`${accion.id}-fecha`}><input id={`${accion.id}-fecha`} type="date" style={inp} value={f.fecha_objetivo} onChange={(e) => set("fecha_objetivo", e.target.value)} /></Campo>
        </div>
      </div>
      {esEquipo && miembros.length > 0 && (
        <Campo label="Encargados" id={`${accion.id}-enc`}>
          {f.encargados.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 6 }}>
              {f.encargados.map((id) => (
                <button key={id} type="button" style={chip(true)} title="Quitar" onClick={() => set("encargados", f.encargados.filter((x) => x !== id))}>{miembros.find((m) => m.id === id)?.nombre || "—"} ✕</button>
              ))}
            </div>
          )}
          <select id={`${accion.id}-enc`} style={inp} value="" onChange={(e) => e.target.value && set("encargados", [...f.encargados, e.target.value])}>
            <option value="">Agregar encargado…</option>
            {miembros.filter((m) => !f.encargados.includes(m.id)).map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
          </select>
          {noHallados.length > 0 && <div style={{ ...nota, marginTop: 4 }}>No encontré a {noHallados.map((n) => `«${n}»`).join(", ")} en el equipo; elígelo de la lista.</div>}
        </Campo>
      )}
      <MensajeError texto={error} />
      <Botones guardando={guardando} onGuardar={guardar} etiqueta="Guardar pendiente" terminar={terminar} deshabilitado={!f.texto.trim() || f.pac === "__elegir"} />
    </div>
  );
}

// ─── Hospitalizar ────────────────────────────────────────────────
function FormHospitalizar({ accion, terminar, currentUser, ayudas }) {
  const { lista, datos, nombreDicho, contexto } = accion;
  const yaEsta = lista.find((p) => p.id === accion.pacienteId) || null;
  const [f, setF] = useState(() => ({
    iniciales: nombreDicho || yaEsta?.iniciales || "", rut: datos.rut || yaEsta?.rut || "", ficha_clinica: yaEsta?.ficha_clinica || "",
    edad: datos.edad || (yaEsta?.edad != null ? String(yaEsta.edad) : ""), sexo: datos.sexo || yaEsta?.sexo || "M",
    servicio: datos.servicio, cama: datos.cama, diagnostico: datos.diagnostico, plan_manejo: datos.plan_manejo, fecha_ingreso: hoyLocal(),
  }));
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const servicios = useMemo(() => [...new Set([...lista.map((p) => p.servicio), ...(ayudas.servicios || [])].filter(Boolean).map((s) => String(s).trim()))], [lista, ayudas.servicios]);
  const sinCama = servicioSinCama(f.servicio);

  const guardar = async () => {
    const e = validarPaciente(f);
    if (e) return setError(e);
    setError(""); setGuardando(true);
    const r = await guardarPaciente(f, { userId: currentUser.id, contexto });
    setGuardando(false);
    if (!r?.ok) return setError(`No se pudo guardar: ${r?.error || "error desconocido"}`);
    ayudas.setPacientes?.((prev) => (prev.length && !prev.some((x) => x.id === r.paciente.id) ? [r.paciente, ...prev] : prev));
    const donde = sinCama || !f.cama.trim() ? f.servicio.trim() : `cama ${f.cama.trim()} de ${f.servicio.trim()}`;
    terminar({ estado: "hecho", destino: { tab: "hospital", sub: "pacientes", contexto, paciente: r.paciente.id }, resumen: `${r.paciente.iniciales} quedó hospitalizado en ${donde}.` });
  };

  return (
    <div>
      {yaEsta && <div style={aviso}>{yaEsta.iniciales} ya está en la lista ({etiquetaPaciente(yaEsta).replace(`${yaEsta.iniciales} · `, "")}). Si es un reingreso, revisa los datos y guarda.</div>}
      <Campo label="Nombre o iniciales" id={`${accion.id}-nom`}><input id={`${accion.id}-nom`} style={inp} value={f.iniciales} onChange={(e) => set("iniciales", e.target.value)} /></Campo>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 70px auto", gap: 8, alignItems: "end" }}>
        <Campo label="RUT" id={`${accion.id}-rut`}><input id={`${accion.id}-rut`} style={inp} value={f.rut} onChange={(e) => set("rut", e.target.value)} /></Campo>
        <Campo label="Edad" id={`${accion.id}-edad`}><input id={`${accion.id}-edad`} type="number" min={0} style={inp} value={f.edad} onChange={(e) => set("edad", e.target.value)} /></Campo>
        <div style={{ display: "flex", gap: 4, paddingBottom: 3 }}>
          {["M", "F"].map((s) => <button key={s} type="button" aria-pressed={f.sexo === s} style={chip(f.sexo === s)} onClick={() => set("sexo", s)}>{s === "M" ? "♂" : "♀"}</button>)}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: sinCama ? "1fr" : "1fr 120px", gap: 8 }}>
        <Campo label="Servicio" id={`${accion.id}-serv`}>
          <input id={`${accion.id}-serv`} list={`${accion.id}-servs`} style={inp} value={f.servicio} onChange={(e) => set("servicio", e.target.value)} />
          <datalist id={`${accion.id}-servs`}>{servicios.map((s) => <option key={s} value={s} />)}</datalist>
        </Campo>
        {!sinCama && <Campo label="Cama (opcional)" id={`${accion.id}-cama`}><input id={`${accion.id}-cama`} style={inp} value={f.cama} onChange={(e) => set("cama", e.target.value)} /></Campo>}
      </div>
      <Campo label="Diagnóstico" id={`${accion.id}-dg`}><input id={`${accion.id}-dg`} style={inp} value={f.diagnostico} onChange={(e) => set("diagnostico", e.target.value)} /></Campo>
      <Campo label="Plan (opcional)" id={`${accion.id}-plan`}><textarea id={`${accion.id}-plan`} rows={2} style={{ ...inp, resize: "vertical" }} value={f.plan_manejo} onChange={(e) => set("plan_manejo", e.target.value)} /></Campo>
      <MensajeError texto={error} />
      <Botones guardando={guardando} onGuardar={guardar} etiqueta="Hospitalizar" terminar={terminar} />
    </div>
  );
}

// Datos del paciente elegido para los formularios con nombre libre.
const datosDe = (p) => ({ iniciales: p?.iniciales || "", rut: p?.rut || "", ficha_clinica: p?.ficha_clinica || "", edad: p?.edad != null ? String(p.edad) : "" });
function usarPaciente(accion) {
  const { lista, candidatos, nombreDicho } = accion;
  const p = lista.find((x) => x.id === accion.pacienteId);
  const pac = p ? p.id : candidatos.length > 1 ? "__elegir" : "__otro";
  return { pac, ...(p ? datosDe(p) : { ...datosDe(null), iniciales: nombreDicho }) };
}
function PacienteLibre({ accion, f, setF }) {
  return (
    <>
      <Campo label="Paciente" id={`${accion.id}-pac`}>
        <ElegirPaciente id={`${accion.id}-pac`} lista={accion.lista} candidatos={accion.candidatos} value={f.pac} otro="Otro paciente (escribir nombre)"
          onChange={(v) => setF((x) => ({ ...x, pac: v, ...(v === "__otro" ? { ...datosDe(null), iniciales: accion.nombreDicho } : datosDe(accion.lista.find((p) => p.id === v))) }))} />
      </Campo>
      {f.pac === "__otro" && (
        <Campo label="Nombre o iniciales" id={`${accion.id}-nom`}><input id={`${accion.id}-nom`} style={inp} value={f.iniciales} onChange={(e) => setF((x) => ({ ...x, iniciales: e.target.value }))} /></Campo>
      )}
    </>
  );
}

// ─── Tabla quirúrgica ────────────────────────────────────────────
function FormTabla({ accion, terminar, currentUser, ayudas }) {
  const { datos, contexto } = accion;
  const [f, setF] = useState(() => ({ ...usarPaciente(accion), procedimiento: datos.procedimiento, lateralidad: datos.lateralidad, fecha: datos.fecha, hora: datos.hora || "08:00", pabellon: datos.pabellon || "5", observaciones: datos.observaciones, cirujano: currentUser.nombre || "" }));
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const guardar = async () => {
    if (f.pac === "__elegir") return setError("Elige el paciente.");
    if (!f.iniciales.trim()) return setError("Falta el nombre o las iniciales.");
    if (!f.procedimiento.trim()) return setError("Falta el procedimiento.");
    if (!f.fecha) return setError("Falta la fecha.");
    setError(""); setGuardando(true);
    const r = await guardarCirugia(f, { userId: currentUser.id, contexto });
    setGuardando(false);
    if (!r?.ok) return setError(`No se pudo guardar: ${r?.error || "error desconocido"}`);
    ayudas.setTablaCirugias?.((prev) => (prev.length ? [...prev, r.cirugia].sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`)) : prev));
    terminar({ estado: "hecho", destino: { tab: "hospital", sub: "tabla", contexto, cirugia: r.cirugia.id }, resumen: `${r.cirugia.iniciales} en la tabla del ${diaYFecha(f.fecha)} a las ${f.hora}: ${f.procedimiento.trim()}${f.lateralidad ? ` ${f.lateralidad.toLowerCase()}` : ""}.` });
  };

  return (
    <div>
      <PacienteLibre accion={accion} f={f} setF={setF} />
      <Campo label="Procedimiento" id={`${accion.id}-proc`}><input id={`${accion.id}-proc`} style={inp} value={f.procedimiento} onChange={(e) => set("procedimiento", e.target.value)} /></Campo>
      <span style={rotulo}>Lado</span>
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
        {[["", "No aplica"], ["Derecha", "Derecha"], ["Izquierda", "Izquierda"], ["Bilateral", "Bilateral"]].map(([v, l]) => <button key={l} type="button" aria-pressed={f.lateralidad === v} style={chip(f.lateralidad === v)} onClick={() => set("lateralidad", v)}>{l}</button>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 100px 70px", gap: 8 }}>
        <Campo label="Fecha" id={`${accion.id}-fecha`}><input id={`${accion.id}-fecha`} type="date" style={inp} value={f.fecha} onChange={(e) => set("fecha", e.target.value)} /></Campo>
        <Campo label="Hora" id={`${accion.id}-hora`}><input id={`${accion.id}-hora`} type="time" style={inp} value={f.hora} onChange={(e) => set("hora", e.target.value)} /></Campo>
        <Campo label="Pabellón" id={`${accion.id}-pab`}><input id={`${accion.id}-pab`} style={inp} value={f.pabellon} onChange={(e) => set("pabellon", e.target.value)} /></Campo>
      </div>
      {f.fecha && <div style={{ ...nota, marginTop: 4 }}>{diaYFecha(f.fecha)}</div>}
      <Campo label="Observaciones (opcional)" id={`${accion.id}-obs`}><input id={`${accion.id}-obs`} style={inp} value={f.observaciones} onChange={(e) => set("observaciones", e.target.value)} /></Campo>
      <MensajeError texto={error} />
      <Botones guardando={guardando} onGuardar={guardar} etiqueta="Agregar a la tabla" terminar={terminar} />
    </div>
  );
}

// ─── Seguimiento: abre el formulario de la sección ya lleno ──────
function FormSeguimiento({ accion, terminar, currentUser }) {
  const { lista, datos, contexto } = accion;
  const [f, setF] = useState(() => usarPaciente(accion));
  const [secciones, setSecciones] = useState(null);
  const [sec, setSec] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let vivo = true;
    cargarSeguimiento(currentUser.id, contexto).then((d) => {
      if (!vivo) return;
      setSecciones(d.secciones || []);
      const elegida = simboloDeTexto(datos.seccion) === "cateter" ? "cateteres" : elegirSeccion(datos.seccion, d.secciones || [])?.id;
      if (elegida) setSec(String(elegida));
    }).catch(() => vivo && setSecciones([]));
    return () => { vivo = false; };
  }, [contexto]); // eslint-disable-line react-hooks/exhaustive-deps

  const abrir = () => {
    if (f.pac === "__elegir") return setError("Elige el paciente.");
    if (!f.iniciales.trim()) return setError("Falta el nombre o las iniciales.");
    if (!sec) return setError("Elige la sección.");
    const p = lista.find((x) => x.id === f.pac);
    const nombreSec = sec === "cateteres" ? "Catéteres" : secciones.find((s) => String(s.id) === sec)?.nombre;
    const nuevoDesde = sec === "cateteres"
      ? { iniciales: f.iniciales.trim(), rut: f.rut, ficha_clinica: f.ficha_clinica }
      : { paciente: f.iniciales.trim(), rut: f.rut, ficha_clinica: f.ficha_clinica, edad: f.edad, sexo: /^[MF]$/.test(p?.sexo || "") ? p.sexo : "", diagnostico: datos.diagnostico || p?.diagnostico || "" };
    const destino = { tab: "hospital", sub: "seguimiento", contexto, seccion: sec, nuevoDesde };
    terminar({ estado: "hecho", destino: { tab: "hospital", sub: "seguimiento", contexto, seccion: sec }, resumen: `Abrí «${nombreSec}» con los datos de ${f.iniciales.trim()}; revisa y guarda allí.` });
    irA(destino);
  };

  return (
    <div>
      <PacienteLibre accion={accion} f={f} setF={setF} />
      <Campo label="Sección" id={`${accion.id}-sec`}>
        <select id={`${accion.id}-sec`} style={inp} value={sec} onChange={(e) => setSec(e.target.value)} disabled={!secciones}>
          <option value="">{secciones ? "Elige la sección…" : "Cargando…"}</option>
          <option value="cateteres">Catéteres (doble J, nefrostomías…)</option>
          {(secciones || []).map((s) => <option key={s.id} value={String(s.id)}>{s.nombre}</option>)}
        </select>
      </Campo>
      {datos.seccion && secciones && !sec && <div style={{ ...nota, marginTop: 4 }}>No hay una sección que calce con «{datos.seccion}». Puedes crearla en Seguimiento.</div>}
      <div style={{ ...nota, marginTop: 8 }}>Se abre el formulario de la sección con los datos ya llenos; ahí revisas la fecha de ingreso y guardas.</div>
      <MensajeError texto={error} />
      <Botones guardando={false} onGuardar={abrir} etiqueta="Abrir con los datos" terminar={terminar} deshabilitado={!sec} />
    </div>
  );
}

// ─── Catéter ─────────────────────────────────────────────────────
function FormCateterOrden({ accion, terminar, currentUser }) {
  const { datos, contexto } = accion;
  const [f, setF] = useState(() => ({ ...usarPaciente(accion), ...datos }));
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const guardar = async () => {
    if (f.pac === "__elegir") return setError("Elige el paciente.");
    if (!f.iniciales.trim()) return setError("Falta el nombre o las iniciales.");
    if (!f.fecha_instalacion) return setError("Falta la fecha en que se instaló.");
    if (f.fecha_instalacion > hoyLocal()) return setError("La fecha de instalación está en el futuro.");
    if (f.fecha_prevista && f.fecha_prevista < f.fecha_instalacion) return setError("La fecha de retiro es anterior a la instalación.");
    setError(""); setGuardando(true);
    const r = await guardarCateter(f, { userId: currentUser.id, contexto });
    setGuardando(false);
    if (!r?.ok) return setError(r?.sinTabla ? "Falta correr migracion_v3.9.0.sql en Supabase." : `No se pudo guardar: ${r?.error || "error desconocido"}`);
    terminar({ estado: "hecho", destino: { tab: "hospital", sub: "seguimiento", contexto, seccion: "cateteres", cateter: r.cateter.id }, resumen: `${nombreCateter(r.cateter)} de ${r.cateter.iniciales} registrado, instalado el ${fechaCorta(f.fecha_instalacion)}${f.fecha_prevista ? `; retiro el ${fechaCorta(f.fecha_prevista)}` : ""}.` });
  };

  return (
    <div>
      <PacienteLibre accion={accion} f={f} setF={setF} />
      <div style={{ display: "grid", gridTemplateColumns: CON_LADO.includes(f.tipo) ? "1fr 1fr" : "1fr", gap: 8 }}>
        <Campo label="Catéter" id={`${accion.id}-tipo`}>
          <select id={`${accion.id}-tipo`} style={inp} value={f.tipo} onChange={(e) => set("tipo", e.target.value)}>{TIPOS_CATETER.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
        </Campo>
        {CON_LADO.includes(f.tipo) && (
          <Campo label="Lado" id={`${accion.id}-lado`}>
            <select id={`${accion.id}-lado`} style={inp} value={f.lado} onChange={(e) => set("lado", e.target.value)}><option value="">—</option>{LADOS_CATETER.map((l) => <option key={l} value={l}>{l}</option>)}</select>
          </Campo>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <Campo label="Instalado el" id={`${accion.id}-inst`}><input id={`${accion.id}-inst`} type="date" style={inp} value={f.fecha_instalacion} onChange={(e) => set("fecha_instalacion", e.target.value)} /></Campo>
        <Campo label="Retiro previsto" id={`${accion.id}-ret`}><input id={`${accion.id}-ret`} type="date" style={inp} value={f.fecha_prevista} onChange={(e) => set("fecha_prevista", e.target.value)} /></Campo>
      </div>
      <Campo label="Nota (opcional)" id={`${accion.id}-nota`}><input id={`${accion.id}-nota`} style={inp} value={f.nota} onChange={(e) => set("nota", e.target.value)} /></Campo>
      <MensajeError texto={error} />
      <Botones guardando={guardando} onGuardar={guardar} etiqueta="Registrar catéter" terminar={terminar} />
    </div>
  );
}

// ─── «Abre…» (v3.13.0) ───────────────────────────────────────────
// Lo abierto, las opciones si hay varias, o qué hacer si no hay nada.
const HECHO = {
  protocolos: (r) => `«${r.titulo}» quedó arriba en Protocolos; toca Abrir para ver el archivo.`,
  videos: (r) => `Reproduciendo «${r.titulo}».`,
  cirugias: (r) => `Abrí «${r.titulo}» en Biblioteca › ${r.seccion || "Cirugías"}.`,
  scores: (r) => `Abrí la calculadora ${r.titulo}.`,
  paciente: (r) => `Abrí la ficha de ${r.titulo}.`,
  seguimiento: (r) => `Abrí «${r.titulo}» en Seguimiento.`,
};
export function TarjetaApertura({ accion, onCambio, onAbrir, onPreguntar, avatar }) {
  const { estado, elegido, resultados = [], textoConsulta, seccion } = accion;
  const abrir = (r) => { onCambio({ ...accion, estado: "abierto", elegido: r }); onAbrir(r); };
  const fila = (r) => (
    <button key={`${r.sub}-${r.id}`} type="button" onClick={() => abrir(r)} data-resultado={r.id}
      style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", padding: "9px 11px", background: "var(--fondo-suave)", border: "none", borderRadius: 8, cursor: "pointer", color: "var(--texto)" }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.titulo}</span>
        <span style={{ display: "block", fontSize: "var(--fs-0)", color: "var(--texto-ter)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{unirPartesTexto(r.seccion, r.detalle)}</span>
      </span>
      <span style={{ color: "var(--primario)", fontSize: 16 }}>›</span>
    </button>
  );
  let cuerpo;
  if (estado === "abierto" && elegido) {
    const otros = resultados.filter((r) => !(r.id === elegido.id && r.sub === elegido.sub)).slice(0, 3);
    cuerpo = (
      <>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ flex: 1, minWidth: 180, fontSize: "var(--fs-2)", color: "var(--texto)", lineHeight: 1.45 }}>
            <span style={{ color: "var(--exito)", fontWeight: 700 }}>✓ </span>{accion.soloSeccion ? `Abrí ${elegido.titulo}.` : (HECHO[elegido.sub] || ((r) => `Abrí «${r.titulo}».`))(elegido)}
          </span>
          <button type="button" style={btn(false)} onClick={() => onAbrir(elegido)}>Abrir de nuevo</button>
        </div>
        {otros.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <div style={{ ...nota, marginBottom: 5 }}>¿No era ese? También encontré:</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{otros.map(fila)}</div>
          </div>
        )}
      </>
    );
  } else if (estado === "elegir") {
    cuerpo = (
      <>
        <div style={{ fontSize: "var(--fs-2)", color: "var(--texto)", marginBottom: 8 }}>Encontré {resultados.length} {textoConsulta ? <>con «{textoConsulta}»</> : null}{seccion ? ` en ${seccion}` : ""}. ¿Cuál abro?</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{resultados.map(fila)}</div>
      </>
    );
  } else if (estado === "sinAcceso") {
    cuerpo = <div style={{ fontSize: "var(--fs-2)", color: "var(--texto)", lineHeight: 1.5 }}>{seccion || "Esa sección"} no está disponible con tu cuenta o tu configuración.</div>;
  } else {
    cuerpo = (
      <>
        <div style={{ fontSize: "var(--fs-2)", color: "var(--texto)", lineHeight: 1.5 }}>No encontré {textoConsulta ? <>«{textoConsulta}»</> : "eso"}{seccion ? ` en ${seccion}` : ""}.</div>
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          {accion.destinoSeccion && <button type="button" style={btn(false)} onClick={() => onAbrir({ destino: accion.destinoSeccion, sub: "", titulo: seccion })}>Ir a {seccion}</button>}
          <button type="button" style={btn(true)} onClick={() => onPreguntar(accion.texto)}>Pregúntale a Uros</button>
        </div>
      </>
    );
  }
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", margin: "4px 0 12px" }} data-orden="abrir" data-estado={estado}>
      {avatar}
      <div style={{ flex: 1, minWidth: 0, maxWidth: 540, background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: "16px 16px 16px 4px", padding: "12px 14px" }}>
        {cuerpo}
      </div>
    </div>
  );
}
const unirPartesTexto = (...xs) => xs.filter(Boolean).join(" · ");
