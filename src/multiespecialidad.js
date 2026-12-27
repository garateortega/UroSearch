// ============================================================
// GRUPOS MULTIESPECIALIDAD (reglas)
// En un equipo marcado como multiespecialidad todos ven a los pacientes, pero
// solo los modifica la especialidad a cargo (pacientes.especialidades). El
// bloqueo real está en la base (supabase/grupos-multiespecialidad.sql); esto
// decide qué botones se muestran. En los demás equipos no cambia nada.
// ============================================================
import { MARCA } from "./marca";

const sinTildes = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Misma regla que fn_clave_especialidad() en la base: si cambia una, cambia la otra.
export function claveEspecialidad(texto) {
  const t = sinTildes(texto).replace(/^residente( de| en)?( |$)/, "").trim();
  if (!t || /^(intern[oa]|otr[oa])( |\/|$)/.test(t)) return null;
  if (/^urolog/.test(t)) return "urologia";
  if (["cirugia", "cirujano", "cirujana"].includes(t)) return "cirugia general";
  return t;
}

// Clave → nombre para mostrar ("cirugia general" → "Cirugía General").
export function nombreEspecialidad(clave) {
  const de = MARCA.especialidades.find((e) => !/^residente/i.test(e) && e !== "Cirugía" && claveEspecialidad(e) === clave);
  return de || String(clave || "").replace(/^./, (c) => c.toUpperCase());
}

export const especialidadesDe = (paciente) => (Array.isArray(paciente?.especialidades) ? paciente.especialidades : []);
export const textoEspecialidades = (paciente) => especialidadesDe(paciente).map(nombreEspecialidad).join(" y ");

export function puedeEditarPaciente(paciente, equipo, usuario) {
  if (!paciente?.equipo_id || !equipo?.multiespecialidad) return true;
  if (paciente.medico_id === usuario?.id) return true;
  const aCargo = especialidadesDe(paciente);
  return aCargo.length === 0 || aCargo.includes(claveEspecialidad(usuario?.especialidad));
}
