// ============================================================
// Service Worker de notificaciones push — nombre e íconos según la marca (/push/marca.js)
// Ubicación: public/push/sw.js (se sirve como /push/sw.js, scope /push/)
//
// Este archivo decide CÓMO se ve la notificación en el celular. El ícono
// grande siempre es la CARA REDONDA de Uros y el badge (ícono chico
// monocromo del status bar) su silueta — sin importar qué mande el
// servidor: si el payload trae icon/badge propios, se ignoran.
//
// v3.10.0 — Al tocar la notificación, la app abre lo que corresponde
// (paciente, cirugía, catéter). La app no está bajo el scope de este SW, así
// que no se la puede "navegar": se le avisa qué notificación se tocó por tres
// vías (mensaje directo, BroadcastChannel y una caché que lee al volver al
// frente) y, si estaba cerrada, se abre con el aviso en la URL.
// ============================================================

// Candidatos de ícono, en orden de preferencia. Se usa el primero que
// exista realmente en el sitio; así el ícono no desaparece si el archivo
// se llama distinto de lo esperado (esa era la causa de que saliera la
// campana genérica de Android en vez de la cara de Uros).
// v2.2.0 — mismo orden que en push.js, para que la notificación de prueba y
// la real usen exactamente el mismo archivo.
// Marca del sitio: nombre e íconos. /push/marca.js lo pone cada sitio
// (public/push/marca.js en UroSearch, marcas/<marca>/push/marca.js en las
// demás). Si no carga, quedan los de UroSearch de siempre.
const MARCA_UROSEARCH = {
  nombre: "UroSearch",
  asistente: "Uros",
  reemplazarTextos: false,
  iconos: [
    "/uros/cabeza-192.png",
    "/uros/cabeza.png",
    "/uros/cabeza-192.webp",
    "/uros/cabeza.webp",
    "/icons/icon-192.png",
  ],
  badges: [
    "/uros/cabeza-badge-72.png",
    "/icons/badge-72.png",
    "/uros/cabeza-72.png",
    "/uros/cabeza.png",
  ],
};
try { importScripts("/push/marca.js"); } catch (e) { /* sin archivo de marca: UroSearch */ }
const MARCA = self.MARCA_PUSH || MARCA_UROSEARCH;
const CANDIDATOS_ICONO = MARCA.iconos;
const CANDIDATOS_BADGE = MARCA.badges;

// Los textos que arma el servidor nombran a UroSearch y a Uros. En otra
// marca se cambian por su nombre; en UroSearch quedan tal cual.
const adaptarTexto = (t) => (!MARCA.reemplazarTextos || !t) ? t
  : String(t).replace(/UroSearch™?/g, MARCA.nombre).replace(/\bUros\b/g, MARCA.asistente);

// Se resuelve una sola vez por ciclo de vida del SW y se recuerda.
let iconoResuelto = null;
let badgeResuelto = null;

async function existe(url) {
  try {
    const r = await fetch(url, { method: "GET", cache: "no-store" });
    if (!r || !r.ok) return false;
    // Clave: con el fallback de SPA, un archivo inexistente responde 200 con
    // el index.html. Solo vale si el contenido es de verdad una imagen.
    const tipo = r.headers.get("content-type") || "";
    return tipo.startsWith("image/");
  } catch { return false; }
}

async function primeroQueExista(lista, cacheado) {
  if (cacheado) return cacheado;
  for (const url of lista) {
    if (await existe(url)) return url;
  }
  return null; // ninguno existe: mejor omitir el icono que apuntar a un HTML
}

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  // El payload lo manda la edge function "enviar-push". Toleramos JSON o texto plano.
  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch { data = { title: MARCA.nombre, body: event.data ? event.data.text() : "" }; }

  const titulo = adaptarTexto(data.title || MARCA.nombre);

  event.waitUntil((async () => {
    iconoResuelto = await primeroQueExista(CANDIDATOS_ICONO, iconoResuelto);
    badgeResuelto = await primeroQueExista(CANDIDATOS_BADGE, badgeResuelto);

    const opciones = {
      body: adaptarTexto(data.body || ""),
      icon: iconoResuelto || undefined, // ← la cara de Uros (si el archivo existe)
      badge: badgeResuelto || undefined, // ← la silueta de Uros
      vibrate: data.vibrate || [60, 40, 60],
      tag: data.tag || undefined, // agrupa/reemplaza notificaciones del mismo tipo
      renotify: !!data.tag,
      data: { url: data.url || "/", id: data.id || null, ...(data.data || {}) },
    };
    await self.registration.showNotification(titulo, opciones);
  })());
});

const CANAL = "uro-aviso";
const CLAVE_CACHE = "/__uro_aviso";

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const d = event.notification.data || {};
  const aviso = {
    texto: event.notification.body || "",
    id: d.id || null,
    tipo: event.notification.tag || null,
    en: Date.now(),
  };
  // Una URL propia del servidor manda; si no, la app con el aviso.
  const propia = d.url && d.url !== "/" ? d.url : null;
  const url = propia || "/?aviso=" + encodeURIComponent(JSON.stringify(aviso));

  event.waitUntil((async () => {
    // Primero se guarda: si la app estaba congelada en segundo plano (iPhone),
    // lo lee al volver al frente aunque se pierda el mensaje.
    try { const c = await caches.open(CANAL); await c.put(CLAVE_CACHE, new Response(JSON.stringify(aviso), { headers: { "content-type": "application/json" } })); } catch { /* sin caché */ }
    const clientes = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const abierto = clientes.find((c) => "focus" in c);
    if (abierto) {
      try { abierto.postMessage({ uroAviso: aviso }); } catch { /* sigue */ }
      try { const bc = new BroadcastChannel(CANAL); bc.postMessage(aviso); bc.close(); } catch { /* sigue */ }
      try { await abierto.focus(); return; } catch { /* sin permiso para enfocar: se abre */ }
    }
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
