// ============================================================
// Marca de las notificaciones de este sitio. La lee /push/sw.js.
// UroSearch: la cara de Uros como ícono y su silueta como badge.
// En las demás marcas, este archivo lo reemplaza marcas/<marca>/push/marca.js.
// Los íconos deben ser los mismos que `push` en src/marca.js.
// ============================================================
self.MARCA_PUSH = {
  nombre: "UroSearch",
  asistente: "Uros",
  reemplazarTextos: false,   // los textos que manda el servidor van tal cual
  iconos: ["/uros/cabeza-192.png", "/uros/cabeza.png", "/uros/cabeza-192.webp", "/uros/cabeza.webp", "/icons/icon-192.png"],
  badges: ["/uros/cabeza-badge-72.png", "/icons/badge-72.png", "/uros/cabeza-72.png", "/uros/cabeza.png"],
};
