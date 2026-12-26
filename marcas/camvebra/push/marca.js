// ============================================================
// Marca de las notificaciones de Camvebra. Reemplaza public/push/marca.js
// al compilar con VITE_MARCA=camvebra. La lee /push/sw.js.
// Los íconos deben ser los mismos que `push` de camvebra en src/marca.js.
// ============================================================
self.MARCA_PUSH = {
  nombre: "Camvebra",
  asistente: "Camvebra",
  // Los textos que arma el servidor dicen "UroSearch" o "Uros": aquí se
  // cambian por el nombre de esta marca.
  reemplazarTextos: true,
  iconos: ["/icon-192.png"],        // el ícono de Camvebra
  badges: ["/push/badge-96.png"],   // su silueta blanca (barra de estado de Android)
};
