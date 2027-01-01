// ============================================================
// GRUPOS MULTIESPECIALIDAD (pantallas)
// Interruptor del equipo, especialidades a cargo de un paciente y nota de
// interconsulta. Las reglas están en multiespecialidad.js.
// ============================================================
import { useState } from "react";
import { supabase } from "./supabase";
import OpcionesEspecialidad from "./OpcionesEspecialidad";
import { crearEvolucion, actualizarPaciente } from "./pacientes";
import { claveEspecialidad, nombreEspecialidad, especialidadesDe, textoEspecialidades, ESPECIALIDADES_EXTRA, VARIAS_ESPECIALIDADES } from "./multiespecialidad";

const caja = { background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: 10, padding: 14, marginBottom: 14 };
const ayuda = { fontSize: "var(--fs-0)", color: "var(--texto-ter)", lineHeight: 1.45 };
const boton = { width: "100%", padding: 11, fontSize: "var(--fs-2)", fontWeight: 700, borderRadius: 9, border: "none", background: "var(--primario)", color: "var(--texto-inv)", cursor: "pointer" };

// Dentro del detalle del equipo. Solo el dueño lo cambia.
export function MultiespecialidadEquipo({ equipo, esDueno, onCambio, confirmar, avisar }) {
  const [ocupado, setOcupado] = useState(false);
  const activo = !!equipo.multiespecialidad;
  if (!esDueno && !activo) return null;
  const alternar = async () => {
    const texto = activo
      ? "¿Desactivar el modo multiespecialidad?\n\nTodos los miembros podrán modificar los pacientes y registros del equipo."
      : "¿Activar el modo multiespecialidad?\n\nCada paciente, cirugía, ingreso y seguimiento quedará a cargo de la especialidad de quien lo creó. Las demás especialidades podrán verlos y dejar notas de interconsulta, pero no modificarlos.";
    if (!(await confirmar(texto))) return;
    setOcupado(true);
    const { data, error } = await supabase.from("equipos").update({ multiespecialidad: !activo }).eq("id", equipo.id).select("id");
    setOcupado(false);
    if (error) return avisar(/multiespecialidad/.test(error.message) ? "Falta correr en Supabase el SQL de grupos multiespecialidad." : "No se pudo cambiar: " + error.message);
    if (!data?.length) return avisar("Solo el dueño del equipo puede cambiar esto.");
    onCambio(!activo);
    avisar(activo ? "Modo multiespecialidad desactivado" : "✓ Modo multiespecialidad activado");
  };
  return (
    <div style={caja}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>🤝 Multiespecialidad</div>
        {esDueno ? (
          <button onClick={alternar} disabled={ocupado} role="switch" aria-checked={activo} aria-label="Modo multiespecialidad"
            style={{ width: 46, height: 26, borderRadius: 13, border: "none", cursor: "pointer", background: activo ? "var(--exito)" : "var(--borde)", position: "relative", padding: 0, flexShrink: 0, opacity: ocupado ? 0.6 : 1 }}>
            <span style={{ position: "absolute", top: 3, left: activo ? 23 : 3, width: 20, height: 20, borderRadius: "50%", background: "var(--superficie)", transition: "left 0.2s" }} />
          </button>
        ) : <span style={{ fontSize: "var(--fs-0)", fontWeight: 700, color: "var(--exito)" }}>ACTIVADO</span>}
      </div>
      <div style={{ ...ayuda, marginTop: 6 }}>
        Todos ven a los pacientes, cirugías, ingresos y seguimientos del equipo, pero solo los modifica la especialidad a cargo. Las demás pueden dejar notas de interconsulta.
      </div>
    </div>
  );
}

// Etiqueta en la tarjeta de la lista.
export function EtiquetaEspecialidad({ paciente, soloObserva }) {
  const texto = textoEspecialidades(paciente);
  if (!texto) return null;
  return (
    <div style={{ display: "inline-block", fontSize: "var(--fs-0)", fontWeight: 600, padding: "1px 8px", borderRadius: 8, marginBottom: 3, background: "var(--chip-azul-bg)", color: "var(--chip-azul)" }}>
      {soloObserva ? "👁 " : ""}{texto}
    </div>
  );
}

// En «Visibilidad y traspaso»: qué especialidades están a cargo.
export function EspecialidadesACargo({ paciente, miembros, currentUser, onListo, avisar, guardarEn, explicacion }) {
  const [sel, setSel] = useState(() => especialidadesDe(paciente));
  const [ocupado, setOcupado] = useState(false);
  const opciones = [...new Set([...especialidadesDe(paciente), ...[...miembros.map((m) => m.perfiles?.especialidad), ...(currentUser?.especialidades || [])].map(claveEspecialidad).filter(Boolean)])].sort();
  const guardar = async () => {
    setOcupado(true);
    const r = await (guardarEn || actualizarPaciente)(paciente.id, { especialidades: sel });
    setOcupado(false);
    if (!r.ok) return avisar("Error: " + r.error);
    avisar("✓ Especialidades a cargo guardadas");
    onListo(r.paciente || r.cirugia);
  };
  return (
    <>
      <div style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto)", marginBottom: 6 }}>🤝 Especialidades a cargo</div>
      <div style={{ ...ayuda, marginBottom: 10 }}>{explicacion || "Las marcadas pueden modificar la ficha. El resto del equipo solo la ve y puede dejar notas de interconsulta."}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {opciones.map((c) => {
          const on = sel.includes(c);
          return (
            <button key={c} type="button" aria-pressed={on} onClick={() => setSel((p) => (on ? p.filter((x) => x !== c) : [...p, c]))}
              style={{ padding: "7px 12px", fontSize: "var(--fs-1)", fontWeight: 600, borderRadius: 18, cursor: "pointer", border: `1px solid ${on ? "var(--primario)" : "var(--borde)"}`, background: on ? "var(--primario)" : "var(--superficie)", color: on ? "var(--texto-inv)" : "var(--texto)" }}>
              {on ? "✓ " : ""}{nombreEspecialidad(c)}
            </button>
          );
        })}
      </div>
      <button onClick={guardar} disabled={ocupado || sel.length === 0} style={{ ...boton, opacity: ocupado || sel.length === 0 ? 0.6 : 1 }}>
        {sel.length === 0 ? "Marca al menos una" : "Guardar especialidades"}
      </button>
      <div style={{ height: 1, background: "var(--borde)", margin: "14px 0" }} />
    </>
  );
}

// En la ficha de un paciente de otra especialidad: aviso y nota firmada.
export function NotaInterconsulta({ paciente, currentUser, puedeEscribir, onGuardada, avisar }) {
  const [abierta, setAbierta] = useState(false);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const mia = claveEspecialidad(currentUser.especialidad);
  const guardar = async () => {
    const t = texto.trim();
    if (!t) return;
    setOcupado(true);
    const firma = `INTERCONSULTA${mia ? ` · ${nombreEspecialidad(mia)}` : ""}`;
    const r = await crearEvolucion(paciente.id, currentUser.id, `${firma}\n\n${t}`, "interconsulta");
    setOcupado(false);
    // El texto se conserva: sin conexión no se pierde lo escrito.
    if (!r.ok) return avisar("No se pudo guardar la nota: " + r.error);
    setTexto(""); setAbierta(false);
    onGuardada(r.evolucion);
  };
  return (
    <div style={{ ...caja, marginBottom: 12, background: "var(--chip-azul-bg)" }}>
      <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)", lineHeight: 1.45 }}>
        👁 <b>Solo observas a este paciente.</b> Está a cargo de {textoEspecialidades(paciente)}.
      </div>
      {puedeEscribir && !abierta && (
        <button onClick={() => setAbierta(true)} style={{ ...boton, marginTop: 10 }}>+ Nota de interconsulta</button>
      )}
      {puedeEscribir && abierta && (
        <>
          <textarea autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} placeholder="Evaluación y sugerencias…" aria-label="Nota de interconsulta"
            style={{ width: "100%", boxSizing: "border-box", marginTop: 10, padding: "9px 11px", fontSize: "var(--fs-2)", fontFamily: "inherit", lineHeight: 1.4, border: "0.5px solid var(--borde)", borderRadius: 8, background: "var(--superficie)", color: "var(--texto)", resize: "vertical" }} />
          <div style={{ ...ayuda, margin: "4px 0 8px" }}>Queda en las evoluciones, firmada por {currentUser.nombre}{mia ? ` (${nombreEspecialidad(mia)})` : ""}.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={guardar} disabled={ocupado || !texto.trim()} style={{ ...boton, flex: 1, opacity: ocupado || !texto.trim() ? 0.6 : 1 }}>{ocupado ? "Guardando…" : "Guardar nota"}</button>
            <button onClick={() => setAbierta(false)} style={{ ...boton, width: "auto", padding: "11px 14px", background: "var(--superficie)", color: "var(--texto-sec)", border: "0.5px solid var(--borde)" }}>Cancelar</button>
          </div>
        </>
      )}
    </div>
  );
}

// Aviso en un registro de otra especialidad (cirugía, ingreso, catéter…).
export function AvisoSoloObserva({ registro, children }) {
  return (
    <div style={{ padding: "9px 12px", marginBottom: 10, fontSize: "var(--fs-1)", lineHeight: 1.45, background: "var(--chip-azul-bg)", color: "var(--texto)", borderRadius: 8 }}>
      👁 <b>A cargo de {textoEspecialidades(registro)}.</b> {children || "Puedes verlo, pero no modificarlo."}
    </div>
  );
}

// Anestesiología en una cirugía ajena: solo hora y pabellón (el estado tiene sus botones).
export function LogisticaCirugia({ cirugia, onGuardar }) {
  const [hora, setHora] = useState((cirugia.hora || "").slice(0, 5));
  const [pabellon, setPabellon] = useState(cirugia.pabellon || "");
  const [ocupado, setOcupado] = useState(false);
  const igual = hora === (cirugia.hora || "").slice(0, 5) && pabellon.trim() === (cirugia.pabellon || "");
  const campo = { width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: "var(--fs-2)", border: "0.5px solid var(--borde)", borderRadius: 7, background: "var(--superficie)", color: "var(--texto)" };
  const guardar = async () => { setOcupado(true); await onGuardar({ hora, pabellon: pabellon.trim() || null }); setOcupado(false); };
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-end", marginBottom: 10 }}>
      <label style={{ ...ayuda, flex: 1 }}>Hora<input type="time" value={hora} onChange={(e) => setHora(e.target.value)} style={campo} /></label>
      <label style={{ ...ayuda, flex: 1 }}>Pabellón<input value={pabellon} onChange={(e) => setPabellon(e.target.value.slice(0, 20))} style={campo} /></label>
      <button onClick={guardar} disabled={ocupado || igual || !hora} style={{ ...boton, width: "auto", padding: "9px 14px", opacity: ocupado || igual || !hora ? 0.6 : 1 }}>Guardar</button>
    </div>
  );
}

// Ingreso de otra especialidad, en modo lectura.
export function IngresoLectura({ ingreso, onClose }) {
  const d = ingreso.datos || {};
  const texto = d.historia_compuesta || [["Anamnesis", d.anamnesis], ["Mórbidos", d.morbidos], ["Fármacos", d.farmacos], ["Quirúrgicos", d.quirurgicos], ["Alergias", d.alergias], ["Hipótesis", d.hipotesis], ["Plan", d.plan], ["Indicaciones", d.indicaciones]]
    .filter(([, v]) => v).map(([t, v]) => `${t}: ${v}`).join("\n\n");
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 80, padding: 12 }}>
      <div role="dialog" aria-label="Ingreso" onClick={(e) => e.stopPropagation()} style={{ background: "var(--fondo)", borderRadius: 14, width: "100%", maxWidth: 640, maxHeight: "88vh", overflowY: "auto", padding: 16, boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: "var(--fs-3)", fontWeight: 700, color: "var(--texto)" }}>{ingreso.nombre || "(sin nombre)"}</div>
            <div style={ayuda}>{[ingreso.ficha && `Ficha ${ingreso.ficha}`, d.rut, d.edad && `${d.edad} años`].filter(Boolean).join(" · ")}</div>
          </div>
          <button onClick={onClose} aria-label="Cerrar" style={{ background: "none", border: "none", fontSize: 18, color: "var(--texto-sec)", cursor: "pointer" }}>✕</button>
        </div>
        <AvisoSoloObserva registro={ingreso} />
        <div style={{ fontSize: "var(--fs-2)", color: "var(--texto)", lineHeight: 1.5, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{texto || "Este ingreso no tiene historia escrita."}</div>
      </div>
    </div>
  );
}

// En Admin › Cuentas: especialidades adicionales de una cuenta.
export function EspecialidadesExtraAdmin({ usuario, onCambio, confirmar, avisar }) {
  const [ocupado, setOcupado] = useState(false);
  if (!VARIAS_ESPECIALIDADES) return null;
  const extra = Array.isArray(usuario.especialidades_extra) ? usuario.especialidades_extra : [];
  const usadas = [usuario.especialidad, ...extra].map(claveEspecialidad);
  const guardar = async (lista, texto) => {
    if (!(await confirmar(texto))) return;
    setOcupado(true);
    const { data, error } = await supabase.from("perfiles").update({ especialidades_extra: lista.length ? lista : null }).eq("id", usuario.id).select("id");
    setOcupado(false);
    if (error) return avisar(/especialidades_extra/.test(error.message) ? "Falta correr en Supabase el SQL de varias especialidades." : "No se pudo guardar: " + error.message);
    if (!data?.length) return avisar("La base no permitió cambiar esta cuenta.");
    onCambio(lista);
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, alignItems: "center", marginTop: 6 }}>
      {extra.map((e) => (
        <button key={e} disabled={ocupado} aria-label={`Quitar ${e}`} onClick={() => guardar(extra.filter((x) => x !== e), `¿Quitar ${e} a ${usuario.nombre}?`)}
          style={{ padding: "4px 9px", fontSize: "var(--fs-0)", fontWeight: 600, borderRadius: 12, border: "none", background: "var(--chip-azul-bg)", color: "var(--chip-azul)", cursor: "pointer" }}>{e} ✕</button>
      ))}
      <select value="" disabled={ocupado} aria-label={`Agregar otra especialidad a ${usuario.nombre}`} onChange={(ev) => {
        const e = ev.target.value;
        if (e) guardar([...extra, e], `¿Agregar ${e} a ${usuario.nombre}?\n\nPodrá cambiar entre sus especialidades y, en los grupos multiespecialidad, modificar a los pacientes a cargo de ${e}.`);
      }} style={{ padding: "4px 8px", fontSize: "var(--fs-0)", borderRadius: 6, border: "0.5px solid var(--borde)", background: "var(--superficie)", color: "var(--texto-sec)" }}>
        <option value="">+ Otra especialidad</option>
        <OpcionesEspecialidad lista={ESPECIALIDADES_EXTRA.filter((e) => !usadas.includes(claveEspecialidad(e)))} />
      </select>
    </div>
  );
}

// En Servicio: el interno elige en qué especialidad está rotando y la app toma
// el nombre, los colores, el chat, la biblioteca y el logbook de esa especialidad.
export function RotacionInterno({ currentUser, confirmar, avisar }) {
  const [abierto, setAbierto] = useState(!currentUser?.rotacion);
  const [ocupado, setOcupado] = useState(false);
  const elegir = async (e) => {
    if (!e || e === currentUser.rotacion) return setAbierto(false);
    if (!(await confirmar(`¿Estás rotando en ${e}?\n\nLa app se recargará con su contenido. Puedes cambiarlo cuando empieces otra rotación.`))) return;
    setOcupado(true);
    const { data, error } = await supabase.from("perfiles").update({ especialidad_activa: e }).eq("id", currentUser.id).select("especialidad_activa").maybeSingle();
    if (error || data?.especialidad_activa !== e) {
      setOcupado(false);
      return avisar("No se pudo guardar tu rotación. Avisa a un administrador: puede faltar correr internos-historial-protocolos.sql en Supabase.");
    }
    window.location.reload();
  };
  if (!abierto) return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderBottom: "0.5px solid var(--borde)", background: "var(--fondo-suave)" }}>
      <span style={{ flex: 1, minWidth: 0, fontSize: "var(--fs-1)", color: "var(--texto)" }}>Rotando en <b>{currentUser.rotacion}</b></span>
      <button type="button" onClick={() => setAbierto(true)} style={{ background: "none", border: "none", padding: "4px 0", color: "var(--primario)", fontSize: "var(--fs-1)", fontWeight: 700, cursor: "pointer" }}>Cambiar</button>
    </div>
  );
  return (
    <div style={{ padding: "12px 16px", borderBottom: "0.5px solid var(--borde)", background: "var(--fondo-suave)" }}>
      <label htmlFor="rotacion-interno" style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 700, color: "var(--texto)", marginBottom: 6 }}>¿En qué especialidad estás rotando?</label>
      <select id="rotacion-interno" disabled={ocupado} value={currentUser.rotacion || ""} onChange={(ev) => elegir(ev.target.value)}
        style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", fontSize: 16, borderRadius: 8, border: "0.5px solid var(--borde)", background: "var(--superficie)", color: "var(--texto)" }}>
        <option value="" disabled>Elige una especialidad…</option>
        <OpcionesEspecialidad lista={ESPECIALIDADES_EXTRA} />
      </select>
      {currentUser.rotacion && <button type="button" onClick={() => setAbierto(false)} style={{ background: "none", border: "none", padding: "8px 0 0", color: "var(--texto-sec)", fontSize: "var(--fs-1)", cursor: "pointer" }}>Cancelar</button>}
    </div>
  );
}

// En el menú del usuario: con qué especialidad trabaja. Sin adicionales no aparece.
export function SelectorEspecialidad({ currentUser, confirmar, avisar }) {
  const [ocupado, setOcupado] = useState(false);
  const lista = currentUser?.especialidades || [];
  if (!VARIAS_ESPECIALIDADES || lista.length < 2) return null;
  const elegir = async (e) => {
    if (e === currentUser.especialidad) return;
    if (!(await confirmar(`¿Cambiar a ${e}?\n\nLa app se recargará con su contenido. Guarda antes lo que estés escribiendo.`))) return;
    setOcupado(true);
    const { data, error } = await supabase.from("perfiles").update({ especialidad_activa: e }).eq("id", currentUser.id).select("especialidad_activa").maybeSingle();
    if (error || data?.especialidad_activa !== e) {
      setOcupado(false);
      return avisar("No se pudo cambiar de especialidad" + (error ? ": " + error.message : ". Pide a un administrador que revise tu cuenta."));
    }
    window.location.reload();   // recarga completa: nombre, colores, chat y logbook parten de cero
  };
  return (
    <div style={{ padding: "8px 14px", borderBottom: "0.5px solid var(--fondo)" }} role="radiogroup" aria-label="Especialidad activa">
      <div style={{ ...ayuda, marginBottom: 5 }}>Trabajar como</div>
      {lista.map((e) => {
        const on = e === currentUser.especialidad;
        return (
          <button key={e} role="radio" aria-checked={on} disabled={ocupado} onClick={() => elegir(e)}
            style={{ display: "block", width: "100%", textAlign: "left", padding: "8px 10px", marginBottom: 4, fontSize: "var(--fs-1)", fontWeight: on ? 700 : 500, borderRadius: 8, cursor: on ? "default" : "pointer", border: `1px solid ${on ? "var(--primario)" : "var(--borde)"}`, background: on ? "var(--fondo-suave)" : "var(--superficie)", color: on ? "var(--primario)" : "var(--texto)" }}>
            {on ? "✓ " : ""}{e}
          </button>
        );
      })}
    </div>
  );
}
