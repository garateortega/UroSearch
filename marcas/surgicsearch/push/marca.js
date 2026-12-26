// ============================================================
// Marca de las notificaciones de SurgicSearch. Reemplaza public/push/marca.js
// al compilar con VITE_MARCA=surgicsearch. La lee /push/sw.js.
// Los íconos deben ser los mismos que `push` de surgicsearch en src/marca.js.
// ============================================================
self.MARCA_PUSH = {
  nombre: "SurgicSearch",
  asistente: "SurgicSearch",
  // Los textos que arma el servidor dicen "UroSearch" o "Uros": aquí se
  // cambian por el nombre de esta marca.
  reemplazarTextos: true,
  iconos: ["/icon-192.png"],        // el ícono de SurgicSearch
  badges: ["/push/badge-96.png"],   // su silueta blanca (barra de estado de Android)
};
