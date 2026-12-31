// ============================================================
// CADA ESPECIALIDAD A SU APP
// Urología tiene urosearch.com y cirugía surgicsearch.com. Al entrar a Camvebra,
// quien es de una de esas especialidades pasa a su sitio con la sesión abierta.
//
// Se activa por sitio, con una variable en Vercel (proyecto camvebra):
//   VITE_SITIO_CIRUGIA=https://surgicsearch-prueba.vercel.app
//   VITE_SITIO_UROLOGIA=https://www.urosearch.com
// Sin la variable no pasa nada. El destino debe tener ya este archivo.
//
// Seguridad:
//   - Solo se envía a las direcciones de DESTINOS, aunque la variable diga otra.
//   - La sesión va en el fragmento (#…), que no llega a ningún servidor, y con nombres
//     propios: así supabase-js no la toma solo y siempre pasa por la revisión de abajo.
//   - El destino solo la acepta si la página anterior era Camvebra. Si no, alguien
//     podría mandar un enlace que abra SU cuenta y recibir ahí datos de pacientes.
//   - Camvebra suelta su copia sin avisar a Supabase: dos sitios con la misma sesión
//     se la cierran entre sí al renovarla.
// ============================================================
import { supabase } from "./supabase";
import { MARCA, SITIO } from "./marca";
import { packIdDeEspecialidad } from "./packs";
import { VARIAS_ESPECIALIDADES } from "./multiespecialidad";

const DESTINOS = {
  urologia: { nombre: "UroSearch", urls: ["https://www.urosearch.com"], elegida: import.meta.env.VITE_SITIO_UROLOGIA },
  cirugia: { nombre: "SurgicSearch", urls: ["https://www.surgicsearch.com", "https://surgicsearch.com", "https://surgicsearch-prueba.vercel.app"], elegida: import.meta.env.VITE_SITIO_CIRUGIA },
};
const ORIGENES = ["https://camvebra.vercel.app", "https://camvebra-git-camvebra-garateortegas-projects.vercel.app", "https://camvebra.cl", "https://www.camvebra.cl"];

const limpia = (u) => String(u || "").trim().replace(/\/+$/, "");
const guardado = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

function destinoPorId(id) {
  const d = DESTINOS[id], url = limpia(d?.elegida);
  return SITIO === "camvebra" && d && d.urls.includes(url) ? { id, nombre: d.nombre, url } : null;
}

// Sitio propio de la persona, o null. Los internos rotan: se quedan en Camvebra.
export function sitioPropio(usuario) {
  if (!VARIAS_ESPECIALIDADES || !usuario?.id || usuario.rol === "interno") return null;
  return destinoPorId(packIdDeEspecialidad(usuario.especialidadPrincipal || usuario.especialidad));
}

// ¿Se le lleva solo, o basta con el botón? Se quedan: quien administra, quien usa más
// de una especialidad, la app instalada y quien ya eligió quedarse.
const claveQuedarse = (usuario) => `cv_quedarse_${usuario.id}`;
export const prefiereQuedarse = (usuario) => guardado(claveQuedarse(usuario)) === "1";
export const quedarse = (usuario) => guardar(claveQuedarse(usuario), "1");
export function vaSolo(usuario, instalada) {
  return usuario.rol !== "admin" && (usuario.especialidades || []).length <= 1 && !instalada && !prefiereQuedarse(usuario);
}

// La próxima vez, la entrada de Camvebra ofrece el enlace directo.
export const ultimoSitio = () => destinoPorId(guardado("cv_ultimo_sitio"));

// Borra la sesión de este navegador sin cerrarla en Supabase.
function soltarSesion() {
  try {
    for (const k of Object.keys(localStorage)) if (/^sb-.*-auth-token/.test(k)) localStorage.removeItem(k);
  } catch { /* sin almacenamiento */ }
}

// ─── Camvebra: entregar la sesión ───
export async function pasarA(destino) {
  if (typeof navigator !== "undefined" && !navigator.onLine) return { ok: false, error: "Sin conexión. Inténtalo cuando vuelva la red." };
  const { data } = await supabase.auth.getSession();
  const s = data?.session;
  if (!s?.access_token || !s?.refresh_token) return { ok: false, error: "No se encontró tu sesión. Vuelve a iniciar sesión." };
  try { await supabase.auth.stopAutoRefresh(); } catch { /* sigue */ }
  soltarSesion();
  guardar("cv_ultimo_sitio", destino.id);
  window.location.replace(`${destino.url}/#${new URLSearchParams({ cv_acceso: s.access_token, cv_renovar: s.refresh_token })}`);
  return { ok: true };
}

// ─── Destino: recibir la sesión ───
// Se lee al cargar el archivo y se borra de la dirección antes de hacer nada más.
export const origenPermitido = (referrer) => { try { return ORIGENES.includes(new URL(referrer).origin); } catch { return false; } };
const recibida = (() => {
  try {
    const p = new URLSearchParams((window.location.hash || "").slice(1));
    if (!p.has("cv_acceso") && !p.has("cv_renovar")) return null;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (!MARCA.packFijo || !origenPermitido(document.referrer)) return null;
    return { access_token: p.get("cv_acceso") || "", refresh_token: p.get("cv_renovar") || "" };
  } catch { return null; }
})();

// La llama main.jsx ANTES de mostrar la app: si había otra cuenta abierta (computador
// compartido), la app no alcanza a cargarla y queda solo la que acaba de entrar. Si algo
// falla se cierra todo: nadie debe terminar en la cuenta de otra persona.
export async function recibirSesion() {
  if (!recibida) return;
  let error = true;
  const tope = new Promise((ok) => setTimeout(() => ok({ error: true }), 10000));
  try { ({ error } = await Promise.race([supabase.auth.setSession(recibida), tope])); } catch { /* se trata como fallo */ }
  if (!error) return;
  soltarSesion();
  try { await Promise.race([supabase.auth.signOut({ scope: "local" }), tope]); } catch { /* verá la entrada */ }
}
