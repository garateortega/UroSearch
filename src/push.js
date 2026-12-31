// ============================================================
// Notificaciones push en el celular (cliente) — nombre e íconos según la marca
// Ubicación: src/push.js
//
// Registra el service worker, pide permiso y guarda la suscripción en
// Supabase. El envío lo hace la edge function "enviar-push", disparada por
// un trigger cuando se inserta una fila en `notificaciones`.
// ============================================================
import { supabase } from "./supabase";
import { uroConfirm, uroToast } from "./ui";
import { MARCA, SITIO, nombreSitio } from "./marca";   // Camvebra · paso 4b: nombre e íconos de cada sitio

const VAPID_PUBLICA = import.meta.env.VITE_VAPID_PUBLIC_KEY;

// ¿El dispositivo/navegador soporta push?
export function pushSoportado() {
  return typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;
}

// En iOS, el push SOLO funciona si la app está instalada en la pantalla de inicio.
export function esIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
export function estaInstalada() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone === true;
}

export function estadoPermiso() {
  if (!pushSoportado()) return "no-soportado";
  return Notification.permission; // "granted" | "denied" | "default"
}

const base64ToUint8 = (base64) => {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};

async function registrarSW() {
  // Carpeta propia → scope /push/, para no chocar con el SW de la PWA.
  return navigator.serviceWorker.register("/push/sw.js", { scope: "/push/" });
}

// Espera a que el service worker quede ACTIVO.
// Ojo: no se puede usar navigator.serviceWorker.ready, porque esa promesa espera
// a un worker que controle la página (scope "/"), y el nuestro vive en "/push/":
// nunca controla la página y la espera no terminaría jamás.
function esperarActivo(reg, ms = 10000) {
  return new Promise((resolve, reject) => {
    if (reg.active) return resolve(reg);
    const sw = reg.installing || reg.waiting;
    if (!sw) return resolve(reg);
    const tope = setTimeout(() => reject(new Error("El service worker tardó demasiado en activarse.")), ms);
    sw.addEventListener("statechange", () => {
      if (sw.state === "activated") { clearTimeout(tope); resolve(reg); }
      if (sw.state === "redundant") { clearTimeout(tope); reject(new Error("El service worker falló al instalarse.")); }
    });
  });
}

// Activa las notificaciones para este usuario en este dispositivo
export async function activarPush(userId) {
  if (!pushSoportado()) return { ok: false, error: "Este navegador no soporta notificaciones push." };
  if (esIOS() && !estaInstalada()) {
    return { ok: false, error: `En iPhone primero debes agregar ${MARCA.nombre} a la pantalla de inicio (Compartir → Agregar a inicio) y abrirla desde ahí.` };
  }
  if (!VAPID_PUBLICA) return { ok: false, error: "Falta configurar VITE_VAPID_PUBLIC_KEY." };

  try {
    const permiso = await Notification.requestPermission();
    if (permiso !== "granted") {
      return { ok: false, error: permiso === "denied"
        ? "Bloqueaste las notificaciones. Habilítalas en los ajustes del navegador para este sitio."
        : "No se concedió el permiso." };
    }

    const reg = await esperarActivo(await registrarSW());

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64ToUint8(VAPID_PUBLICA),
      });
    }

    const json = sub.toJSON();
    const fila = {
      user_id: userId,
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
      user_agent: navigator.userAgent.slice(0, 250),
    };
    let { error } = await supabase.from("push_subscriptions").upsert({ ...fila, sitio: SITIO }, { onConflict: "endpoint" });
    // Falta correr supabase/push-sitio.sql: se guarda como antes.
    if (error && /sitio/.test(error.message || "")) ({ error } = await supabase.from("push_subscriptions").upsert(fila, { onConflict: "endpoint" }));
    if (error) throw error;

    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

// Desactiva las notificaciones en este dispositivo
export async function desactivarPush(userId) {
  try {
    const reg = await navigator.serviceWorker.getRegistration("/push/");
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
      await sub.unsubscribe();
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

async function suscripcionLocal() {
  if (!pushSoportado() || Notification.permission !== "granted") return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration("/push/");
    return (await reg?.pushManager.getSubscription()) || null;
  } catch { return null; }
}

// ¿Este dispositivo ya está suscrito? Con userId comprueba además que siga en la
// base: pudo apagarse desde otro sitio. Ante un error se cree lo del dispositivo.
export async function pushActivo(userId) {
  const sub = await suscripcionLocal();
  if (!sub) return false;
  if (!userId) return true;
  try {
    const { data, error } = await supabase.from("push_subscriptions").select("endpoint").eq("user_id", userId).eq("endpoint", sub.endpoint);
    return error ? true : data.length > 0;
  } catch { return true; }
}

// ─── Avisos dobles ──────────────────────────────────────────────
// Los sitios comparten la base: quien activó avisos en dos los recibe dos veces.
// Cada suscripción guarda su sitio y la persona decide si deja uno solo. No se
// apaga nada por cuenta propia: perder un aviso es peor que recibirlo doble.
// Al abrir la app se corrige el sitio de las suscripciones antiguas.
export async function marcarSitioPush(userId) {
  const sub = await suscripcionLocal();
  if (!sub || !userId) return;
  try { await supabase.from("push_subscriptions").update({ sitio: SITIO }).eq("user_id", userId).eq("endpoint", sub.endpoint).neq("sitio", SITIO); } catch { /* se reintenta al volver a abrir */ }
}

// Nombres de los otros sitios donde esta persona recibe avisos. [] si no hay.
export async function avisosEnOtrosSitios(userId) {
  try {
    const { data, error } = await supabase.from("push_subscriptions").select("sitio").eq("user_id", userId).neq("sitio", SITIO);
    return error ? [] : [...new Set(data.map((f) => nombreSitio(f.sitio)))];
  } catch { return []; }
}

export async function dejarAvisosSoloAqui(userId) {
  const { error } = await supabase.from("push_subscriptions").delete().eq("user_id", userId).neq("sitio", SITIO);
  return error ? { ok: false, error: error.message } : { ok: true };
}

// Pregunta al activar. Devuelve true si se apagaron los demás.
export async function ofrecerAvisosSoloAqui(userId) {
  const otros = await avisosEnOtrosSitios(userId);
  if (!otros.length) return false;
  const lista = otros.join(" y ");
  if (!(await uroConfirm(`También recibes avisos de ${lista}, así que cada uno te llegaría dos veces.\n\n¿Dejar solo los de ${nombreSitio()}? Los de ${lista} se apagan en todos tus dispositivos.`, { confirmar: "Dejar solo estos", cancelar: "Recibir ambos" }))) return false;
  const r = await dejarAvisosSoloAqui(userId);
  uroToast(r.ok ? `Listo. Recibirás solo los avisos de ${nombreSitio()}.` : "No se pudo cambiar: " + r.error);
  return r.ok;
}

// ─── Resolución del ícono ───────────────────────────────────────
// El ícono de la notificación NO puede apuntar a un archivo inexistente: si
// falla, Windows/Android muestran su campana genérica y no hay aviso de error.
// Por eso se prueban varios nombres y se usa el primero que exista de verdad.
// Deben ser los MISMOS candidatos que lee /push/sw.js (de /push/marca.js);
// cada marca los define en src/marca.js.
const CANDIDATOS_ICONO = MARCA.push.iconos;
const CANDIDATOS_BADGE = MARCA.push.badges;

async function existe(url) {
  try {
    const r = await fetch(url, { method: "GET", cache: "no-store" });
    // Con SPA fallback, un 404 puede devolver el index.html con estado 200:
    // se exige además que el tipo de contenido sea realmente una imagen.
    return r.ok && (r.headers.get("content-type") || "").startsWith("image/");
  } catch { return false; }
}

async function primeroQueExista(lista) {
  for (const url of lista) { if (await existe(url)) return url; }
  return null;
}

// Diagnóstico: qué archivos de ícono existen realmente en el sitio publicado.
// Útil para saber por qué una notificación sale con la campana genérica.
export async function diagnosticoIconos() {
  const revisar = [...new Set([...CANDIDATOS_ICONO, ...CANDIDATOS_BADGE])];
  const resultados = [];
  for (const url of revisar) resultados.push({ url, existe: await existe(url) });
  const reg = await navigator.serviceWorker.getRegistration("/push/");
  const sub = await reg?.pushManager.getSubscription();
  return {
    iconoElegido: await primeroQueExista(CANDIDATOS_ICONO),
    badgeElegido: await primeroQueExista(CANDIDATOS_BADGE),
    archivos: resultados,
    swRegistrado: !!reg,
    swScope: reg?.scope || null,
    suscrito: !!sub,
  };
}

// Notificación de prueba (local, sin pasar por el servidor)
export async function probarPush() {
  const reg = await navigator.serviceWorker.getRegistration("/push/");
  if (!reg) return { ok: false, error: "Primero activa las notificaciones." };
  const icon = await primeroQueExista(CANDIDATOS_ICONO);
  const badge = await primeroQueExista(CANDIDATOS_BADGE);
  if (!icon) {
    return { ok: false, error: MARCA.mascota && !MARCA.mascotaCarpeta
      ? "No se encontró ninguna imagen de la cara de Uros en el sitio (busqué en /uros/). Sube el archivo a public/uros/ para que la notificación no salga con el ícono genérico."
      : `No se encontró el ícono de ${MARCA.nombre} en el sitio (busqué ${CANDIDATOS_ICONO.join(", ")}).` };
  }
  await reg.showNotification(MARCA.nombre, {
    body: "Las notificaciones están funcionando en este dispositivo.",
    icon,                       // imagen grande: la cara de Uros (UroSearch) o el ícono de la marca
    badge: badge || undefined,  // ícono chico monocromo (silueta de la cara)
    vibrate: [60, 40, 60],
  });
  return { ok: true, icono: icon };
}
