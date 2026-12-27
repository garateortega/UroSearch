// ============================================================
// GRUPOS MULTIESPECIALIDAD (pantallas)
// Interruptor del equipo, especialidades a cargo de un paciente y nota de
// interconsulta. Las reglas están en multiespecialidad.js.
// ============================================================
import { useState } from "react";
import { supabase } from "./supabase";
import { crearEvolucion, actualizarPaciente } from "./pacientes";
import { claveEspecialidad, nombreEspecialidad, especialidadesDe, textoEspecialidades } from "./multiespecialidad";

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
      ? "¿Desactivar el modo multiespecialidad?\n\nTodos los miembros podrán modificar a todos los pacientes del equipo."
      : "¿Activar el modo multiespecialidad?\n\nCada paciente quedará a cargo de la especialidad de quien lo creó. Las demás especialidades podrán verlo y dejar notas de interconsulta, pero no modificarlo.";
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
        Todos ven a los pacientes del equipo, pero solo los modifica la especialidad a cargo. Las demás pueden dejar notas de interconsulta.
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
export function EspecialidadesACargo({ paciente, miembros, onListo, avisar }) {
  const [sel, setSel] = useState(() => especialidadesDe(paciente));
  const [ocupado, setOcupado] = useState(false);
  const opciones = [...new Set([...especialidadesDe(paciente), ...miembros.map((m) => claveEspecialidad(m.perfiles?.especialidad)).filter(Boolean)])].sort();
  const guardar = async () => {
    setOcupado(true);
    const r = await actualizarPaciente(paciente.id, { especialidades: sel });
    setOcupado(false);
    if (!r.ok) return avisar("Error: " + r.error);
    avisar("✓ Especialidades a cargo guardadas");
    onListo(r.paciente);
  };
  return (
    <>
      <div style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--texto)", marginBottom: 6 }}>🤝 Especialidades a cargo</div>
      <div style={{ ...ayuda, marginBottom: 10 }}>Las marcadas pueden modificar la ficha. El resto del equipo solo la ve y puede dejar notas de interconsulta.</div>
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
