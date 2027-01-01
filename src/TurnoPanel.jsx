// ============================================================
// TURNO DE URGENCIA (pantallas)
// Lista del turno, pacientes que van a pabellón y entrega de turno. Los datos y
// los textos están en turno.js. `vista` vive en HospitalPanel, para que el botón
// «atrás» del teléfono vuelva a la lista: null, { tipo: "form" | "entrega" | "guardada" }.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { uroToast, uroConfirm } from "./ui";
import { listarPacientes } from "./pacientes";
import { listarMiembros } from "./equipos";
import { actualizarCirugia } from "./cirugias";
import { guardarCirugia, guardarPaciente } from "./acciones";
import { mismoPaciente } from "./cateteres";
import { claveEspecialidad } from "./multiespecialidad";
import { guardarSnapshot, leerSnapshot } from "./offlineCache";
import { irA } from "./navegacion";
import {
  CONDUCTAS, PRIORIDADES, PREPARACION, fechaLocal, sumarDias, fechaHora, fechaCorta, turnoSugerido, conCirugia, porConducta, ordenar,
  faltaEnEntrega, faltaPreparacion, datosPabellon, bloquesEntrega, textoEntrega,
  listarTurno, cirugiasDelTurno, agregarAlTurno, cambiarEnTurno, cambiarUltimo, borrarDelTurno,
  listarEntregas, guardarEntrega, recibirEntrega, borrarEntrega,
} from "./turno";

const caja = { background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: 10, padding: "12px 14px", marginBottom: 10 };
const campo = { width: "100%", padding: "10px 12px", fontSize: "var(--fs-2)", borderRadius: 8, border: "1px solid var(--borde)", background: "var(--superficie)", color: "var(--texto)", boxSizing: "border-box", marginBottom: 10, fontFamily: "inherit" };
const rotulo = { fontSize: "var(--fs-1)", fontWeight: 500, color: "var(--texto-sec)", marginBottom: 4, display: "block" };
const chico = { fontSize: "var(--fs-0)", color: "var(--texto-sec)", lineHeight: 1.5 };
const boton = { padding: "9px 12px", fontSize: "var(--fs-1)", fontWeight: 600, borderRadius: 8, border: "0.5px solid var(--borde)", background: "var(--superficie)", color: "var(--texto)", cursor: "pointer" };
const principal = { ...boton, border: "none", background: "var(--primario)", color: "var(--texto-inv)" };
const enlace = { background: "none", border: "none", color: "var(--primario)", fontSize: "var(--fs-1)", fontWeight: 600, cursor: "pointer", padding: "6px 0" };
const dos = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 };
const tituloGrupo = { fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto-sec)", margin: "16px 0 8px" };
const leerLocal = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
const guardarLocal = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* sin almacenamiento */ } };
const SIN_TABLA = "El turno aún no está activado en la base de datos.";
const avisarError = (r) => uroToast(r.sinTabla ? SIN_TABLA : "No se pudo guardar: " + r.error, "error");

function Campo({ nombre, children }) { return <label style={{ display: "block" }}><span style={rotulo}>{nombre}</span>{children}</label>; }
function Volver({ onClick, a = "al turno" }) { return <button onClick={onClick} style={{ ...enlace, color: "var(--texto-sec)", fontWeight: 400, marginBottom: 8 }}>← Volver {a}</button>; }

function Opciones({ nombre, opciones, valor, onCambio }) {
  return (
    <div role="radiogroup" aria-label={nombre} style={{ marginBottom: 12 }}>
      <span style={rotulo}>{nombre}</span>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {opciones.map(([id, texto]) => (
          <button key={id} type="button" role="radio" aria-checked={valor === id} onClick={() => onCambio(id)}
            style={{ ...boton, fontWeight: valor === id ? 700 : 400, background: valor === id ? "var(--primario)" : "var(--superficie)", color: valor === id ? "var(--texto-inv)" : "var(--texto)" }}>{texto}</button>
        ))}
      </div>
    </div>
  );
}

function Casilla({ marcada, texto, onClick, disabled }) {
  return (
    <button type="button" role="checkbox" aria-checked={marcada} disabled={disabled} onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", textAlign: "left", background: "none", border: "none", padding: "7px 0", cursor: disabled ? "default" : "pointer", color: marcada ? "var(--texto-ter)" : "var(--texto)", fontSize: "var(--fs-2)" }}>
      <span aria-hidden="true" style={{ width: 19, height: 19, borderRadius: 5, flexShrink: 0, border: "1px solid " + (marcada ? "var(--exito)" : "var(--borde)"), background: marcada ? "var(--exito)" : "transparent", color: "var(--texto-inv)", fontSize: 13, lineHeight: "18px", textAlign: "center" }}>{marcada ? "✓" : ""}</span>
      <span style={{ textDecoration: marcada ? "line-through" : "none" }}>{texto}</span>
    </button>
  );
}

// ─── Agregar o editar ───
const VACIO = { iniciales: "", edad: "", rut: "", ficha_clinica: "", ubicacion: "", diagnostico: "", antecedentes: "", prioridad: "urgente", conducta: "evaluacion", plan: "", vigilar: "", procedimiento: "", lateralidad: "", fecha_pabellon: "", hora_pabellon: "", pabellon: "", cirujano: "", paciente_id: null };
const TEXTOS = ["iniciales", "rut", "ficha_clinica", "ubicacion", "diagnostico", "antecedentes", "plan", "vigilar", "procedimiento", "lateralidad", "fecha_pabellon", "hora_pabellon", "pabellon", "cirujano"];

function Formulario({ paciente: actual, conducta, currentUser, contexto, desdeEntrega, onListo, onVolver }) {
  const [paciente] = useState(actual);   // como estaba al abrir: la lista se refresca mientras se escribe
  const [f, setF] = useState(() => {
    const base = { ...VACIO, fecha_pabellon: fechaLocal() };
    if (!paciente) return base;
    for (const k of Object.keys(VACIO)) if (paciente[k] != null && paciente[k] !== "") base[k] = k === "edad" ? String(paciente[k]) : paciente[k];
    return conducta ? { ...base, conducta } : base;
  });
  const [aTabla, setATabla] = useState(true);
  const [mas, setMas] = useState(false);
  const [hospitalizados, setHospitalizados] = useState(null);   // null = sin abrir
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const cir = paciente?.cirugia;
  const aPabellon = f.conducta === "pabellon";

  const abrirHospitalizados = async () => {
    const r = await listarPacientes(currentUser.id, contexto);
    if (!r.ok) return uroToast("No se pudo cargar la lista de pacientes.", "error");
    setHospitalizados(r.pacientes.filter((p) => p.estado === "activo").sort((a, b) => a.iniciales.localeCompare(b.iniciales, "es")));
  };
  const elegir = (id) => {
    const p = hospitalizados.find((x) => String(x.id) === id);
    if (!p) return;
    setF((x) => ({
      ...x, paciente_id: p.id, iniciales: p.iniciales || "", edad: p.edad != null ? String(p.edad) : "", rut: p.rut || "", ficha_clinica: p.ficha_clinica || "",
      ubicacion: [p.servicio, p.cama && `cama ${p.cama}`].filter(Boolean).join(" "), diagnostico: p.diagnostico || "", plan: p.plan_manejo || "",
      antecedentes: [p.alergias && `Alergias: ${p.alergias}`, p.antecedentes].filter((t) => typeof t === "string" && t).join(". "),
    }));
  };

  const guardar = async () => {
    if (guardando) return;
    setError("");
    if (!f.iniciales.trim()) return setError("Ingresa el nombre o las iniciales.");
    if (aPabellon && !f.procedimiento.trim()) return setError("Ingresa la cirugía.");
    if (aPabellon && !f.fecha_pabellon) return setError("Ingresa el día de la cirugía.");
    setGuardando(true);
    const datos = { edad: f.edad ? parseInt(f.edad, 10) : null, prioridad: f.prioridad, conducta: f.conducta, paciente_id: f.paciente_id ? String(f.paciente_id) : null };
    for (const k of TEXTOS) datos[k] = f[k].trim() || null;
    datos.iniciales = datos.iniciales.toUpperCase();
    if (!aPabellon && !datos.procedimiento) datos.fecha_pabellon = null;
    // Solo lo que cambió: así no se pisa lo que otra persona editó mientras tanto.
    const cambios = paciente ? Object.fromEntries(Object.entries(datos).filter(([k, v]) => (paciente[k] ?? null) !== v)) : datos;
    const r = paciente ? await cambiarEnTurno(paciente.id, cambios) : await agregarAlTurno(datos, currentUser.id, contexto);
    if (!r.ok) { setGuardando(false); return setError(r.sinTabla ? SIN_TABLA : r.error); }

    let aviso = "✓ Guardado";
    if (cir) {
      const c = {};
      for (const [k, v] of [["procedimiento", datos.procedimiento], ["lateralidad", datos.lateralidad], ["fecha", datos.fecha_pabellon], ["pabellon", datos.pabellon], ["cirujano", datos.cirujano]]) if ((cir[k] ?? null) !== v) c[k] = v;
      if (datos.hora_pabellon && (cir.hora || "").slice(0, 5) !== datos.hora_pabellon) c.hora = datos.hora_pabellon;
      if (!c.procedimiento) delete c.procedimiento;
      if (!c.fecha) delete c.fecha;
      if (Object.keys(c).length) { const rc = await actualizarCirugia(cir.id, c); if (!rc.ok) aviso = "Se guardó en el turno, pero no se pudo cambiar la tabla quirúrgica: " + rc.error; }
    } else if (aPabellon && aTabla) {
      const s = (k) => datos[k] || "";
      const rc = await guardarCirugia({ fecha: datos.fecha_pabellon, hora: s("hora_pabellon") || new Date().toTimeString().slice(0, 5), iniciales: datos.iniciales, ficha_clinica: s("ficha_clinica"), rut: s("rut"), edad: f.edad, procedimiento: datos.procedimiento, lateralidad: s("lateralidad"), cirujano: s("cirujano"), pabellon: s("pabellon"), observaciones: [datos.diagnostico, "Urgencia"].filter(Boolean).join(". ") }, { userId: currentUser.id, contexto });
      const enlazada = rc.ok && await cambiarEnTurno(r.paciente.id, { cirugia_id: String(rc.cirugia.id) });
      aviso = enlazada?.ok ? "✓ Guardado, y agregado a la tabla quirúrgica" : "Se guardó en el turno, pero no quedó en la tabla quirúrgica: " + (rc.error || enlazada.error);
    }
    setGuardando(false);
    uroToast(aviso);
    onListo();
  };

  return (
    <div>
      <Volver onClick={onVolver} a={desdeEntrega ? "a la entrega" : undefined} />
      <div style={{ fontSize: 18, fontWeight: 700, color: "var(--texto)", marginBottom: 12 }}>{paciente ? "Editar paciente" : "Agregar al turno"}</div>
      {!paciente && (hospitalizados === null
        ? <button onClick={abrirHospitalizados} style={{ ...enlace, marginBottom: 8 }}>📋 Traer datos de un paciente ya hospitalizado</button>
        : <Campo nombre="Paciente hospitalizado"><select value={f.paciente_id || ""} onChange={(e) => elegir(e.target.value)} style={campo}>
          <option value="">{hospitalizados.length ? "Elige uno…" : "No hay pacientes en esta lista"}</option>
          {hospitalizados.map((p) => <option key={p.id} value={p.id}>{[p.iniciales, p.servicio, p.cama && `cama ${p.cama}`].filter(Boolean).join(" · ")}</option>)}
        </select></Campo>)}
      <Campo nombre="Nombre o iniciales"><input value={f.iniciales} maxLength={100} onChange={(e) => set("iniciales", e.target.value)} style={campo} /></Campo>
      <div style={dos}>
        <Campo nombre="Edad"><input type="number" inputMode="numeric" min="0" max="120" value={f.edad} onChange={(e) => set("edad", e.target.value)} style={campo} /></Campo>
        <Campo nombre="Ubicación"><input value={f.ubicacion} onChange={(e) => set("ubicacion", e.target.value)} placeholder="Box 3, reanimador…" style={campo} /></Campo>
      </div>
      <Campo nombre="Diagnóstico"><input value={f.diagnostico} onChange={(e) => set("diagnostico", e.target.value)} placeholder="Apendicitis aguda" style={campo} /></Campo>
      <Opciones nombre="Prioridad" opciones={PRIORIDADES} valor={f.prioridad} onCambio={(v) => set("prioridad", v)} />
      <Opciones nombre="Conducta" opciones={CONDUCTAS} valor={f.conducta} onCambio={(v) => set("conducta", v)} />
      {(aPabellon || cir) && (
        <div style={{ ...caja, background: "var(--fondo-suave)" }}>
          <Campo nombre="Cirugía"><input value={f.procedimiento} onChange={(e) => set("procedimiento", e.target.value)} placeholder="Apendicectomía laparoscópica" style={campo} /></Campo>
          <div style={dos}>
            <Campo nombre="Lado"><select value={f.lateralidad} onChange={(e) => set("lateralidad", e.target.value)} style={campo}><option value="">No corresponde</option><option>Derecha</option><option>Izquierda</option><option>Bilateral</option></select></Campo>
            <Campo nombre="Pabellón"><input value={f.pabellon} maxLength={20} onChange={(e) => set("pabellon", e.target.value)} style={campo} /></Campo>
            <Campo nombre="Día"><input type="date" value={f.fecha_pabellon} onChange={(e) => set("fecha_pabellon", e.target.value)} style={campo} /></Campo>
            <Campo nombre="Hora"><input type="time" value={f.hora_pabellon} onChange={(e) => set("hora_pabellon", e.target.value)} style={campo} /></Campo>
          </div>
          <Campo nombre="Cirujano/a"><input value={f.cirujano} onChange={(e) => set("cirujano", e.target.value)} style={campo} /></Campo>
          {cir ? <div style={chico}>Está en la tabla quirúrgica: lo que cambies aquí cambia allá.</div>
            : <Casilla marcada={aTabla} texto="Agregar también a la tabla quirúrgica" onClick={() => setATabla(!aTabla)} />}
        </div>
      )}
      <Campo nombre="Alergias, anticoagulantes y antecedentes"><textarea rows={2} value={f.antecedentes} onChange={(e) => set("antecedentes", e.target.value)} style={{ ...campo, resize: "vertical" }} /></Campo>
      <Campo nombre="Plan"><textarea rows={3} value={f.plan} onChange={(e) => set("plan", e.target.value)} style={{ ...campo, resize: "vertical" }} /></Campo>
      <Campo nombre="A qué estar atento, y qué hacer si pasa"><textarea rows={2} value={f.vigilar} onChange={(e) => set("vigilar", e.target.value)} placeholder="Si presenta fiebre o más dolor, reevaluar y avisar al jefe de turno" style={{ ...campo, resize: "vertical" }} /></Campo>
      {mas || f.rut || f.ficha_clinica ? (
        <div style={dos}>
          <Campo nombre="RUT"><input value={f.rut} maxLength={15} onChange={(e) => set("rut", e.target.value)} style={campo} /></Campo>
          <Campo nombre="Ficha clínica"><input value={f.ficha_clinica} maxLength={30} onChange={(e) => set("ficha_clinica", e.target.value)} style={campo} /></Campo>
        </div>
      ) : <button onClick={() => setMas(true)} style={enlace}>＋ RUT y ficha clínica</button>}
      {error && <div role="alert" style={{ fontSize: "var(--fs-1)", color: "var(--peligro)", background: "var(--peligro-bg)", padding: "8px 10px", borderRadius: 6, margin: "6px 0" }}>{error}</div>}
      <button onClick={guardar} disabled={guardando} style={{ ...principal, width: "100%", padding: 12, marginTop: 8, opacity: guardando ? 0.6 : 1 }}>{guardando ? "Guardando…" : "Guardar"}</button>
    </div>
  );
}

// ─── Pasar a Pacientes ───
function Hospitalizar({ p, currentUser, contexto, onListo }) {
  const [abierto, setAbierto] = useState(false);
  const [d, setD] = useState({ servicio: "", cama: "", sexo: "" });
  const [ocupado, setOcupado] = useState(false);
  const guardar = async () => {
    if (!d.servicio.trim() || !d.sexo) return uroToast("Completa el servicio y el sexo.", "error");
    if (!p.diagnostico) return uroToast("Falta el diagnóstico: agrégalo en Editar.", "error");
    setOcupado(true);
    const lista = await listarPacientes(currentUser.id, contexto);
    if (!lista.ok) { setOcupado(false); return uroToast("No se pudo revisar la lista de pacientes. Intenta de nuevo.", "error"); }
    const ya = lista.pacientes.find((x) => x.estado === "activo" && mismoPaciente(x, p));
    if (ya && !(await uroConfirm(`${ya.iniciales} ya está en Pacientes (${ya.servicio || "sin servicio"}). ¿Es la misma persona?\n\nSi confirmas, se enlaza y no se crea otra ficha.`, { confirmar: "Es la misma" }))) { setOcupado(false); return; }
    const r = ya ? { ok: true, paciente: ya } : await guardarPaciente({
      iniciales: p.iniciales, ficha_clinica: p.ficha_clinica || "", rut: p.rut || "", edad: p.edad, sexo: d.sexo, servicio: d.servicio, cama: d.cama,
      diagnostico: p.diagnostico, plan_manejo: p.plan || "", fecha_ingreso: fechaLocal(),
    }, { userId: currentUser.id, contexto });
    const e = r.ok ? await cambiarEnTurno(p.id, { paciente_id: String(r.paciente.id) }) : r;
    setOcupado(false);
    if (!e.ok) return avisarError(e);
    uroToast(ya ? "✓ Enlazado con su ficha" : "✓ Agregado a Pacientes");
    onListo();
  };
  if (!abierto) return <button onClick={() => setAbierto(true)} style={boton}>👥 Agregar a Pacientes</button>;
  return (
    <div style={{ width: "100%", background: "var(--fondo-suave)", borderRadius: 8, padding: 10 }}>
      <Campo nombre="Servicio"><input value={d.servicio} onChange={(e) => setD({ ...d, servicio: e.target.value })} style={campo} /></Campo>
      <div style={dos}>
        <Campo nombre="Cama"><input value={d.cama} onChange={(e) => setD({ ...d, cama: e.target.value })} style={campo} /></Campo>
        <Campo nombre="Sexo"><select value={d.sexo} onChange={(e) => setD({ ...d, sexo: e.target.value })} style={campo}><option value="">Elige…</option><option value="M">Masculino</option><option value="F">Femenino</option></select></Campo>
      </div>
      <button onClick={guardar} disabled={ocupado} style={principal}>{ocupado ? "Guardando…" : "Agregar a Pacientes"}</button>
    </div>
  );
}

// ─── Tarjeta ───
function Tarjeta({ p, abierta, onAbrir, soloLectura, acciones, currentUser, contexto, recargar }) {
  const [nueva, setNueva] = useState("");
  const pendientes = (p.acciones || []).filter((a) => !a.ok).length;
  const faltan = p.conducta === "pabellon" ? faltaPreparacion(p) : [];
  const [, prioridad, color] = PRIORIDADES.find((x) => x[0] === p.prioridad) || PRIORIDADES[1];
  const linea = (nombre, texto) => texto && <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)", lineHeight: 1.5, marginTop: 6, whiteSpace: "pre-wrap" }}><b style={{ color: "var(--texto-sec)" }}>{nombre}:</b> {texto}</div>;
  const agregarAccion = () => { const t = nueva.trim(); if (!t) return; setNueva(""); acciones.lista(p, (l) => [...l.filter((x) => x.t !== t), { t, ok: false }]); };
  return (
    <div style={{ ...caja, borderLeft: `4px solid var(--${color})` }}>
      <button onClick={onAbrir} aria-expanded={abierta} style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--texto)", fontFamily: "inherit" }}>
        <span style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
          <span style={{ fontSize: "var(--fs-3)", fontWeight: 700 }}>{p.iniciales}<span style={{ fontWeight: 400, fontSize: "var(--fs-1)", color: "var(--texto-sec)" }}>{[p.edad != null && ` · ${p.edad} años`, p.ubicacion && ` · ${p.ubicacion}`].filter(Boolean).join("")}</span></span>
          {p.conducta !== "alta" && <span style={{ fontSize: "var(--fs-0)", fontWeight: 700, color: `var(--${color})`, flexShrink: 0 }}>{prioridad}</span>}
        </span>
        <span style={{ display: "block", fontSize: "var(--fs-2)", marginTop: 2 }}>{p.diagnostico || "Sin diagnóstico"}</span>
        {["pabellon", "operado"].includes(p.conducta) && datosPabellon(p) && <span style={{ display: "block", fontSize: "var(--fs-1)", color: "var(--primario)", fontWeight: 600, marginTop: 3 }}>🔪 {datosPabellon(p)}</span>}
        <span style={{ ...chico, display: "block", marginTop: 3 }}>
          {[p.conducta === "pabellon" && (faltan.length ? `Listo ${PREPARACION.length - faltan.length} de ${PREPARACION.length}` : "✓ Listo para pabellón"), p.cirugia?.estado === "suspendida" && "⚠️ Suspendida en la tabla", p.cirugia?.estado === "en_curso" && "En curso", pendientes > 0 && `${pendientes} pendiente${pendientes === 1 ? "" : "s"}`, abierta ? "▴ Cerrar" : "▾ Ver más"].filter(Boolean).join(" · ")}
        </span>
      </button>
      {abierta && (
        <div style={{ borderTop: "0.5px solid var(--borde)", marginTop: 10, paddingTop: 4 }}>
          {linea("Alergias y antecedentes", p.antecedentes)}
          {linea("Plan", p.plan)}
          {linea("Atento a", p.vigilar)}
          {linea("Identificación", [p.rut && `RUT ${p.rut}`, p.ficha_clinica && `Ficha ${p.ficha_clinica}`].filter(Boolean).join(" · "))}
          {p.conducta === "pabellon" && (<>
            <div style={tituloGrupo}>Antes de ir a pabellón</div>
            {PREPARACION.map(([id, n]) => <Casilla key={id} marcada={!!p.preparacion?.[id]} texto={n} disabled={soloLectura} onClick={() => acciones.preparacion(p, id)} />)}
          </>)}
          {((p.acciones || []).length > 0 || !soloLectura) && <div style={tituloGrupo}>Pendientes</div>}
          {(p.acciones || []).map((a, i) => <Casilla key={i + a.t} marcada={a.ok} texto={a.t} disabled={soloLectura} onClick={() => acciones.lista(p, (l) => l.map((x) => (x.t === a.t ? { ...x, ok: !a.ok } : x)))} />)}
          {!soloLectura && (<>
            {(p.acciones || []).some((a) => a.ok) && <button onClick={() => acciones.lista(p, (l) => l.filter((x) => !x.ok))} style={{ ...enlace, fontWeight: 400 }}>Quitar los hechos</button>}
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <input value={nueva} onChange={(e) => setNueva(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") agregarAccion(); }} aria-label="Nuevo pendiente" placeholder="Control de exámenes 22:00" style={{ ...campo, marginBottom: 0 }} />
              <button onClick={agregarAccion} disabled={!nueva.trim()} aria-label="Agregar pendiente" style={{ ...boton, opacity: nueva.trim() ? 1 : 0.5 }}>＋</button>
            </div>
            <label style={{ display: "block", marginTop: 14 }}><span style={rotulo}>Cambiar conducta</span>
              <select value={p.conducta} onChange={(e) => acciones.conducta(p, e.target.value)} style={campo}>{CONDUCTAS.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select>
            </label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => acciones.editar(p)} style={boton}>✏️ Editar</button>
              {p.cirugia && <button onClick={() => irA({ tab: "hospital", sub: "tabla", contexto, cirugia: p.cirugia.id })} style={boton}>📋 Ver en la tabla</button>}
              {["hospitalizado", "operado"].includes(p.conducta) && !p.paciente_id && <Hospitalizar p={p} currentUser={currentUser} contexto={contexto} onListo={recargar} />}
              <button onClick={() => acciones.sacar(p)} style={{ ...boton, color: "var(--peligro)" }}>Sacar del turno</button>
            </div>
          </>)}
        </div>
      )}
    </div>
  );
}

// ─── Entrega: texto, copiar y PDF ───
const ESTILO = {
  titulo: { fontSize: "var(--fs-3)", fontWeight: 700 }, linea: { fontSize: "var(--fs-1)", color: "var(--texto-sec)", whiteSpace: "pre-wrap" },
  grupo: { fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--primario)", marginTop: 14 }, paciente: { fontSize: "var(--fs-2)", fontWeight: 600, marginTop: 8 }, dato: { fontSize: "var(--fs-1)", paddingLeft: 14, whiteSpace: "pre-wrap" },
};
async function pdfEntrega(bloques, nombre) {
  let jsPDF;
  try { jsPDF = (await import("jspdf")).jsPDF; } catch { return uroToast("No se pudo cargar el generador de PDF.", "error"); }
  // La letra del PDF solo tiene caracteres latinos: los demás saldrían como basura.
  const claro = (t) => t.replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/[–—−]/g, "-").replace(/→/g, "->").replace(/[“”]/g, "\"").replace(/[‘’]/g, "'").replace(/•/g, "-").replace(/[^\n\x20-\x7E\xA0-\xFF]/g, "");
  const doc = new jsPDF({ unit: "mm", format: "letter" }), M = 16, ancho = doc.internal.pageSize.getWidth(), alto = doc.internal.pageSize.getHeight();
  const F = { titulo: [14, "bold", 0, 0, 7], linea: [10, "normal", 0, 0, 5], grupo: [10.5, "bold", 0, 4, 5.5], paciente: [10.5, "bold", 0, 2.5, 5], dato: [10, "normal", 5, 0, 4.6] };
  let y = 18;
  bloques.forEach((b, i) => {
    const [letra, peso, sangria, antes, salto] = F[b.tipo];
    doc.setFont("helvetica", peso); doc.setFontSize(letra);
    const lineas = doc.splitTextToSize(claro(b.texto), ancho - 2 * M - sangria);
    y += antes;
    // Un encabezado no queda solo al final de la hoja.
    if (y + salto * (["grupo", "paciente"].includes(b.tipo) && bloques[i + 1] ? 3 : 1) > alto - 16) { doc.addPage(); y = 18; }
    for (const l of lineas) { if (y > alto - 16) { doc.addPage(); y = 18; } doc.text(l, M + sangria, y); y += salto; }
  });
  const hojas = doc.getNumberOfPages();
  doc.setFont("helvetica", "normal"); doc.setFontSize(8);
  for (let n = 1; n <= hojas; n++) { doc.setPage(n); doc.text(`Hoja ${n} de ${hojas}`, ancho - M, alto - 8, { align: "right" }); }
  doc.save(nombre);
}
function VistaEntrega({ datos }) {
  const [conNombres, setConNombres] = useState(false);
  const bloques = bloquesEntrega({ ...datos, conNombres });
  const copiar = async () => { try { await navigator.clipboard.writeText(textoEntrega({ ...datos, conNombres })); uroToast("✓ Entrega copiada"); } catch { uroToast("No se pudo copiar. Usa el PDF.", "error"); } };
  return (<>
    <div style={caja}>{bloques.map((b, i) => <div key={i} style={{ color: "var(--texto)", lineHeight: 1.5, ...ESTILO[b.tipo] }}>{b.texto}</div>)}</div>
    <Casilla marcada={conNombres} texto="Incluir nombre, RUT y ficha" onClick={() => setConNombres(!conNombres)} />
    <div style={{ ...chico, marginBottom: 8 }}>{conNombres ? "Van los datos de los pacientes. No la envíes por chats que no sean del hospital." : "Van solo las iniciales. Revisa que los textos que escribiste no nombren a nadie."}</div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
      <button onClick={copiar} style={boton}>📋 Copiar texto</button>
      <button onClick={() => pdfEntrega(bloques, `entrega_turno_${fechaLocal()}.pdf`)} style={boton}>🖨️ PDF</button>
    </div>
  </>);
}

function PrepararEntrega({ pacientes, currentUser, contexto, esEquipo, miembros, notificar, onVolver, onEditar, onListo }) {
  const claveNov = `cv_turno_nov_${currentUser.id}_${contexto}`;
  const [turno, setTurno] = useState(() => turnoSugerido());
  const [recibe, setRecibe] = useState("");
  const [novedades, setNovedades] = useState(() => leerLocal(claveNov));   // se pueden ir anotando durante el turno
  const [guardando, setGuardando] = useState(false);
  const incompletos = ordenar(pacientes).map((p) => [p, faltaEnEntrega(p)]).filter(([, f]) => f.length);
  const datos = { turno: turno.trim() || turnoSugerido(), autor: currentUser.nombre, recibe: recibe.trim(), novedades, pacientes };

  const guardar = async () => {
    if (guardando) return;
    setGuardando(true);
    const copia = pacientes.map((p) => Object.fromEntries(["id", "creado_en", "iniciales", "edad", "rut", "ficha_clinica", "ubicacion", "diagnostico", "antecedentes", "prioridad", "conducta", "plan", "vigilar", "acciones", "procedimiento", "lateralidad", "fecha_pabellon", "hora_pabellon", "pabellon", "cirujano", "preparacion"].map((k) => [k, p[k] ?? null])));
    const r = await guardarEntrega({ turno: datos.turno, recibe: datos.recibe || null, novedades: novedades.trim() || null, pacientes: copia }, currentUser.id, contexto);
    setGuardando(false);
    if (!r.ok) return avisarError(r);
    guardarLocal(claveNov, "");
    // Sin datos de pacientes: el aviso se ve en la pantalla bloqueada.
    miembros.forEach((m) => notificar(m.id, `Entrega de turno lista (${datos.turno}) — por ${currentUser.nombre}`, "general", { tab: "hospital", sub: "tabla", turno: true, contexto }));
    uroToast(miembros.length ? "✓ Entrega guardada y equipo avisado" : "✓ Entrega guardada");
    const altas = pacientes.filter((p) => p.conducta === "alta");
    if (altas.length && await uroConfirm(`¿Sacar del turno a ${altas.length === 1 ? "la persona dada de alta" : `las ${altas.length} personas dadas de alta`}?\n\nQuedan en la entrega guardada.`, { confirmar: "Sacar del turno", cancelar: "Dejar" })) {
      const rs = await Promise.all(altas.map((p) => cambiarEnTurno(p.id, { cerrado_en: new Date().toISOString() })));
      const mal = rs.find((x) => !x.ok);
      if (mal) avisarError(mal);
    }
    onListo();
  };

  return (
    <div>
      <Volver onClick={onVolver} />
      <div style={{ fontSize: 18, fontWeight: 700, color: "var(--texto)", marginBottom: 12 }}>Preparar entrega</div>
      <Campo nombre="Turno"><input value={turno} onChange={(e) => setTurno(e.target.value)} style={campo} /></Campo>
      <Campo nombre="Quién recibe (opcional)"><input value={recibe} onChange={(e) => setRecibe(e.target.value)} list="turno-miembros" style={campo} /></Campo>
      <datalist id="turno-miembros">{miembros.map((m) => <option key={m.id} value={m.nombre} />)}</datalist>
      <Campo nombre="Novedades del turno"><textarea rows={3} value={novedades} onChange={(e) => { setNovedades(e.target.value); guardarLocal(claveNov, e.target.value); }} placeholder="Camas disponibles, pabellón, equipos, interconsultas por ver…" style={{ ...campo, resize: "vertical" }} /></Campo>
      {incompletos.length > 0 && (
        <div style={{ ...caja, background: "var(--alerta-bg)", borderColor: "var(--alerta)" }}>
          <div style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto)" }}>Conviene completar antes de entregar</div>
          {incompletos.map(([p, f]) => <button key={p.id} onClick={() => onEditar(p)} style={{ ...enlace, display: "block", textAlign: "left" }}>{p.iniciales}: falta {f.join(", ")} ›</button>)}
        </div>
      )}
      <VistaEntrega datos={datos} />
      <button onClick={guardar} disabled={guardando} style={{ ...principal, width: "100%", padding: 12, opacity: guardando ? 0.6 : 1 }}>{guardando ? "Guardando…" : esEquipo ? "Guardar y avisar al equipo" : "Guardar entrega"}</button>
    </div>
  );
}

// ─── Panel ───
export default function TurnoPanel({ currentUser, contexto, equipo, soloLectura, vista, setVista, notificar }) {
  const esEquipo = contexto !== "personal";
  const [filas, setFilas] = useState(null);       // null = cargando
  const [cirugias, setCirugias] = useState([]);
  const [entregas, setEntregas] = useState([]);
  const [miembros, setMiembros] = useState([]);
  const [estado, setEstado] = useState("");       // "" | "sin-tabla" | "sin-red"
  const [abierta, setAbierta] = useState(null);
  const [verTabla, setVerTabla] = useState(false);
  const [verFuera, setVerFuera] = useState(false);
  const userId = currentUser.id;

  const cargar = useCallback(async () => {
    const r = await listarTurno(userId, contexto);
    if (!r.ok) {
      if (r.sinTabla) { setFilas([]); setEstado("sin-tabla"); return; }
      const c = await leerSnapshot(`turno:${userId}:${contexto}`);
      setFilas((x) => x || c?.filas || []); setCirugias((x) => (x.length ? x : c?.cirugias || [])); setEstado("sin-red");
      return;
    }
    const [cs, es] = await Promise.all([cirugiasDelTurno(userId, contexto, r.pacientes.map((p) => p.cirugia_id).filter(Boolean)), listarEntregas(userId, contexto)]);
    setFilas(r.pacientes); setEstado("");
    if (cs) setCirugias(cs);
    if (es.ok) setEntregas(es.entregas);
    guardarSnapshot(`turno:${userId}:${contexto}`, { filas: r.pacientes, cirugias: cs || [] });
  }, [userId, contexto]);

  // Al cambiar de equipo se parte de cero; después se refresca solo, porque
  // varias personas trabajan sobre la misma lista.
  useEffect(() => {
    let vivo = true;
    const actualizar = () => { if (vivo && document.visibilityState === "visible") cargar(); };
    actualizar();
    const t = setInterval(actualizar, 45000);
    document.addEventListener("visibilitychange", actualizar);
    return () => { vivo = false; clearInterval(t); document.removeEventListener("visibilitychange", actualizar); };
  }, [cargar]);
  useEffect(() => {
    if (!esEquipo) return;
    let vivo = true;
    listarMiembros(contexto).then((r) => {
      if (!vivo || !r.ok) return;
      // En un grupo con varias especialidades se avisa solo a la propia.
      const mia = claveEspecialidad(currentUser.especialidad);
      setMiembros(r.miembros.map((m) => m.perfiles).filter((p) => p && p.id !== userId && (!equipo?.multiespecialidad || claveEspecialidad(p.especialidad) === mia)));
    });
    return () => { vivo = false; };
  }, [contexto, esEquipo, equipo?.multiespecialidad, currentUser.especialidad, userId]);

  const todos = useMemo(() => (filas || []).map((p) => conCirugia(p, cirugias)), [filas, cirugias]);
  const pacientes = todos.filter((p) => !p.cerrado_en), fuera = todos.filter((p) => p.cerrado_en);
  const enTurno = new Set((filas || []).map((p) => String(p.cirugia_id)));
  const deTabla = cirugias.filter((c) => c.fecha >= fechaLocal() && c.fecha <= sumarDias(1) && ["programada", "en_curso"].includes(c.estado) && !enTurno.has(String(c.id)));
  const volver = () => { setVista(null); cargar(); };

  const aplicar = async (promesa) => {
    const r = await promesa;
    if (!r.ok) { avisarError(r); cargar(); return false; }
    setFilas((l) => l.map((x) => (x.id === r.paciente.id ? r.paciente : x)));
    return true;
  };
  const acciones = {
    editar: (p) => setVista({ tipo: "form", id: p.id }),
    preparacion: (p, id) => { const v = !p.preparacion?.[id]; aplicar(cambiarUltimo(p.id, "preparacion", (x) => ({ ...x, [id]: v }))); },
    lista: (p, cambiar) => aplicar(cambiarUltimo(p.id, "acciones", (l) => cambiar(l || []))),
    conducta: async (p, c) => {
      if (c === "pabellon" && !p.procedimiento) return setVista({ tipo: "form", id: p.id, conducta: c });
      const enTabla = p.cirugia && ["programada", "en_curso"].includes(p.cirugia.estado);
      if (!(await aplicar(cambiarEnTurno(p.id, { conducta: c })))) return;
      if (!enTabla || c === "pabellon") return;
      if (c === "operado") return uroToast("Recuerda marcarla como completada en la tabla quirúrgica.");
      if (await uroConfirm(`Su cirugía sigue en la tabla quirúrgica (${p.procedimiento}). ¿Marcarla como suspendida?`, { confirmar: "Suspender", cancelar: "Dejarla" })) {
        const r = await actualizarCirugia(p.cirugia.id, { estado: "suspendida" });
        if (!r.ok) uroToast("No se pudo cambiar la tabla: " + r.error, "error");
        cargar();
      }
    },
    sacar: async (p) => {
      const enTabla = p.cirugia && ["programada", "en_curso"].includes(p.cirugia.estado);
      if (!(await uroConfirm(`¿Sacar a ${p.iniciales} del turno?\n\n${enTabla ? "Su cirugía sigue en la tabla quirúrgica. " : ""}Lo puedes devolver durante 24 horas.`, { confirmar: "Sacar del turno" }))) return;
      if (await aplicar(cambiarEnTurno(p.id, { cerrado_en: new Date().toISOString() }))) setAbierta(null);
    },
  };
  const traer = async (c) => {
    const r = await agregarAlTurno({ iniciales: c.iniciales, edad: c.edad, rut: c.rut, ficha_clinica: c.ficha_clinica, conducta: "pabellon", prioridad: "puede_esperar", procedimiento: c.procedimiento, lateralidad: c.lateralidad, fecha_pabellon: c.fecha, hora_pabellon: (c.hora || "").slice(0, 5) || null, pabellon: c.pabellon, cirujano: c.cirujano, cirugia_id: String(c.id) }, userId, contexto);
    if (!r.ok) return avisarError(r);
    setFilas((l) => [...l, r.paciente]);
    uroToast("✓ Agregado al turno. Revisa su prioridad y diagnóstico.");
  };
  const borrar = async (p) => {
    if (!(await uroConfirm(`¿Borrar a ${p.iniciales} del turno? No se puede deshacer.`))) return;
    const r = await borrarDelTurno(p.id);
    if (!r.ok) return avisarError(r);
    setFilas((l) => l.filter((x) => x.id !== p.id));
  };

  const marco = (hijos) => <div style={{ padding: "16px 16px 90px", flex: 1, overflowY: "auto" }}>{hijos}</div>;
  if (filas === null) return marco(<div style={chico}>Cargando el turno…</div>);
  if (estado === "sin-tabla") return marco(<div style={caja}><b>🚨 Turno de urgencia</b><div style={{ ...chico, marginTop: 6 }}>{SIN_TABLA}{currentUser.rol === "admin" ? " Corre supabase/turno-urgencia.sql en Supabase y vuelve a entrar." : " Avísale a un administrador."}</div></div>);

  if (vista?.tipo === "form" && !soloLectura) {
    const p = vista.id ? todos.find((x) => x.id === vista.id) : null;
    const alSalir = () => setVista(vista.desde ? { tipo: vista.desde } : null);
    if (!vista.id || p) return marco(<Formulario key={vista.id || "nuevo"} paciente={p} conducta={vista.conducta} currentUser={currentUser} contexto={contexto} desdeEntrega={!!vista.desde} onListo={() => { cargar(); alSalir(); }} onVolver={alSalir} />);
  }
  if (vista?.tipo === "entrega" && !soloLectura) return marco(<PrepararEntrega pacientes={pacientes} currentUser={currentUser} contexto={contexto} esEquipo={esEquipo} miembros={miembros} notificar={notificar} onVolver={() => setVista(null)} onEditar={(p) => setVista({ tipo: "form", id: p.id, desde: "entrega" })} onListo={volver} />);
  const guardada = vista?.tipo === "guardada" && entregas.find((e) => e.id === vista.id);
  if (guardada) {
    const mia = guardada.autor_id === userId;
    const recibir = async () => { const r = await recibirEntrega(guardada.id); if (!r.ok) { uroToast(r.error, "error"); return cargar(); } setEntregas((l) => l.map((e) => (e.id === r.entrega.id ? r.entrega : e))); notificar(guardada.autor_id, `${currentUser.nombre} recibió tu entrega de turno (${guardada.turno})`, "general", { tab: "hospital", sub: "tabla", turno: true, contexto }); uroToast("✓ Turno recibido"); };
    const eliminar = async () => { if (!(await uroConfirm("¿Eliminar esta entrega? No se puede deshacer."))) return; const r = await borrarEntrega(guardada.id); if (!r.ok) return uroToast(r.error, "error"); volver(); };
    return marco(<>
      <Volver onClick={() => setVista(null)} />
      <div style={{ ...chico, marginBottom: 10 }}>Guardada el {fechaHora(guardada.creado_en)}. {guardada.recibido_en ? `✓ La recibió ${guardada.recibido_nombre || "el equipo"} el ${fechaHora(guardada.recibido_en)}.` : esEquipo ? "Nadie la ha recibido todavía." : ""}</div>
      {esEquipo && !mia && !guardada.recibido_en && !soloLectura && <button onClick={recibir} style={{ ...principal, width: "100%", padding: 12, marginBottom: 12 }}>✓ Recibí el turno</button>}
      <VistaEntrega datos={{ turno: guardada.turno, autor: guardada.autor_nombre, recibe: guardada.recibe, novedades: guardada.novedades, pacientes: guardada.pacientes || [] }} />
      {mia && !guardada.recibido_en && <button onClick={eliminar} style={{ ...boton, color: "var(--peligro)" }}>Eliminar entrega</button>}
    </>);
  }

  const grupos = porConducta(pacientes);
  return marco(<>
    {estado === "sin-red" && <div style={{ ...caja, background: "var(--alerta-bg)", borderColor: "var(--alerta)", fontSize: "var(--fs-1)" }}>No se pudo actualizar. Puede que esta lista no esté al día.</div>}
    <div style={{ ...chico, marginBottom: 10 }}>{esEquipo ? `Turno de ${equipo?.nombre || "tu equipo"}: lo ve y lo edita todo el equipo.` : "Turno personal: solo lo ves tú. Para compartirlo, elige un equipo arriba."}</div>
    {!soloLectura && (
      <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
        <button onClick={() => setVista({ tipo: "form" })} style={{ ...principal, flex: 1, padding: 11 }}>＋ Agregar paciente</button>
        <button onClick={() => setVista({ tipo: "entrega" })} disabled={!pacientes.length} style={{ ...boton, flex: 1, padding: 11, opacity: pacientes.length ? 1 : 0.5 }}>🔁 Preparar entrega</button>
      </div>
    )}
    {!pacientes.length && <div style={{ ...chico, textAlign: "center", padding: "32px 10px" }}>No hay pacientes en el turno.</div>}
    {grupos.map((g) => (
      <section key={g.id}>
        <div style={tituloGrupo}>{g.etiqueta} ({g.pacientes.length})</div>
        {g.pacientes.map((p) => <Tarjeta key={p.id} p={p} abierta={abierta === p.id} onAbrir={() => setAbierta(abierta === p.id ? null : p.id)} soloLectura={soloLectura} acciones={acciones} currentUser={currentUser} contexto={contexto} recargar={cargar} />)}
      </section>
    ))}
    {deTabla.length > 0 && (<>
      <button onClick={() => setVerTabla(!verTabla)} aria-expanded={verTabla} style={{ ...enlace, display: "block", marginTop: 12 }}>{verTabla ? "▾" : "▸"} Tabla quirúrgica de hoy y mañana ({deTabla.length})</button>
      {verTabla && deTabla.map((c) => (
        <div key={c.id} style={{ ...caja, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <div style={{ minWidth: 0 }}><div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>{c.iniciales}</div><div style={chico}>{[c.procedimiento, `${c.fecha === fechaLocal() ? "hoy" : fechaCorta(c.fecha)} ${(c.hora || "").slice(0, 5)}`].join(" · ")}</div></div>
          {!soloLectura && <button onClick={() => traer(c)} style={{ ...boton, flexShrink: 0 }}>＋ Al turno</button>}
        </div>
      ))}
    </>)}
    {entregas.length > 0 && (<>
      <div style={tituloGrupo}>Entregas guardadas</div>
      {entregas.map((e) => (
        <button key={e.id} onClick={() => setVista({ tipo: "guardada", id: e.id })} style={{ ...caja, display: "block", width: "100%", textAlign: "left", cursor: "pointer", fontFamily: "inherit" }}>
          <span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>{e.turno}</span>
          <span style={chico}>{[e.autor_nombre, `${(e.pacientes || []).length} pacientes`, e.recibido_en ? `✓ recibida por ${e.recibido_nombre || "el equipo"}` : esEquipo ? "sin recibir" : ""].filter(Boolean).join(" · ")}</span>
        </button>
      ))}
    </>)}
    {fuera.length > 0 && (<>
      <button onClick={() => setVerFuera(!verFuera)} aria-expanded={verFuera} style={{ ...enlace, display: "block", color: "var(--texto-sec)" }}>{verFuera ? "▾" : "▸"} Salieron del turno en las últimas 24 horas ({fuera.length})</button>
      {verFuera && fuera.map((p) => (
        <div key={p.id} style={{ ...caja, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)" }}>{[p.iniciales, p.diagnostico].filter(Boolean).join(" · ")}</div>
          {!soloLectura && <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            <button onClick={() => aplicar(cambiarEnTurno(p.id, { cerrado_en: null }))} style={boton}>↩ Devolver</button>
            {p.creado_por === userId && <button onClick={() => borrar(p)} aria-label={`Borrar a ${p.iniciales}`} style={{ ...boton, color: "var(--peligro)" }}>🗑</button>}
          </div>}
        </div>
      ))}
    </>)}
  </>);
}
