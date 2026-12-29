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
  if ((paciente.medico_id ?? paciente.cirujano_id ?? paciente.user_id ?? paciente.creado_por) === usuario?.id) return true;
  const aCargo = especialidadesDe(paciente);
  const mias = [usuario?.especialidad, ...(usuario?.especialidades || [])].map(claveEspecialidad);
  return aCargo.length === 0 || aCargo.some((c) => mias.includes(c));
}

// Cirugías, ingresos, seguimiento, etc. siguen la misma regla que los pacientes
// (supabase/grupos-secciones.sql). Anestesiología coordina toda la tabla.
export const puedeEditarRegistro = puedeEditarPaciente;
export const esAnestesia = (usuario) => [usuario?.especialidad, ...(usuario?.especialidades || [])].some((e) => /^anestesi/.test(claveEspecialidad(e) || ""));

// ─── Una cuenta con más de una especialidad ───
// Solo donde la app cambia según la especialidad (Camvebra). En urosearch.com
// y surgicsearch.com cuenta siempre la principal.
export const VARIAS_ESPECIALIDADES = !!MARCA.identidades && !MARCA.identidadFija && !MARCA.packFijo;

// Las que un admin puede agregar: sin "Interno/a", "Otro", etc.
export const ESPECIALIDADES_EXTRA = MARCA.especialidades.filter((e) => claveEspecialidad(e) && !/^(enfermer|medicina general|residente)/i.test(e));

// Internos: eligen en Servicio la especialidad en que rotan (y la app toma su
// identidad), escriben en los pacientes y queda el historial de lo que hizo
// cada persona. En urosearch.com y surgicsearch.com siguen solo observando.
export const INTERNOS_ESCRIBEN = VARIAS_ESPECIALIDADES;

// Especialidad con que se filtra la Biblioteca. null = no tiene una clara.
export function claveDelUsuario(usuario) {
  if (MARCA.packFijo) return MARCA.packFijo === "cirugia" ? "cirugia general" : MARCA.packFijo;
  const c = claveEspecialidad(usuario?.especialidad);
  return /^(medicina general|enfermeria)$/.test(c || "") ? null : c;
}

// Fila de perfiles → lo que usa la app: `especialidad` es la activa.
export function datosEspecialidad(perfil) {
  const principal = perfil?.especialidad;
  if (!VARIAS_ESPECIALIDADES) return { especialidad: principal };
  // Un interno trabaja con la de su rotación, que puede ser cualquiera.
  if (perfil?.rol === "interno") {
    const e = perfil.especialidad_activa || principal;
    return { especialidad: e, especialidadPrincipal: e, especialidades: [e].filter(Boolean), rotacion: perfil.especialidad_activa || null };
  }
  const especialidades = [...new Set([principal, ...(perfil?.especialidades_extra || [])])].filter(Boolean);
  const activa = perfil?.especialidad_activa;
  return { especialidad: especialidades.includes(activa) ? activa : principal, especialidadPrincipal: principal, especialidades };
}

// ─── Logbook por especialidad ───
// Un registro sin especialidad, o de una que la persona ya no tiene, cuenta en
// la principal: así ninguno queda invisible.
export function especialidadRegistro(registro, usuario) {
  const mias = (usuario?.especialidades || []).map(claveEspecialidad);
  return registro?.especialidad && mias.includes(registro.especialidad) ? registro.especialidad : claveEspecialidad(usuario?.especialidadPrincipal);
}
export const variasEspecialidades = (usuario) => VARIAS_ESPECIALIDADES && (usuario?.especialidades || []).length > 1;

// Con una sola especialidad devuelve la misma lista, sin filtrar.
export function registrosDeLaActiva(registros, usuario) {
  if (!variasEspecialidades(usuario)) return registros;
  const activa = claveEspecialidad(usuario.especialidad);
  return registros.filter((r) => especialidadRegistro(r, usuario) === activa);
}
