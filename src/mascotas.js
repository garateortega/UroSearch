// ============================================================
// MASCOTAS POR ESPECIALIDAD (Camvebra y SurgicSearch)
// La clave es el id de identidades.js. Una especialidad sin fila aquí muestra
// su logo. urosearch.com no usa este archivo: Uros vive en public/uros/.
//
// Para agregar una:
//   1. Imágenes .webp en marcas/mascotas/<id>/ (al menos cabeza, hola y pensando; hero y alerta son opcionales).
//   2. Una fila aquí con su nombre y la lista de poses que existen.
//   nombre: cómo se presenta el asistente; va también en ASISTENTES, en
//           supabase/functions/chat-camvebra/index.ts (null = el de la especialidad, "CardioSearch")
//   poses:  nombres de archivo sin ".webp"; null = tiene todas las de Uros
// Las de urología las copia vite-plugin-marca.js desde public/uros/.
// ============================================================
export const MASCOTAS = {
  urologia: { nombre: "Uros", poses: null },
  cirugia: { nombre: "Surgy", poses: ["cabeza", "hola", "pensando", "alerta"] },   // del SurgicSearch anterior
  ginecologia: { nombre: "Giny", poses: ["cabeza", "hola", "instrumento", "pensando"] },
  neurologia: { nombre: "Neury", poses: ["cabeza", "hola", "pensando"] },
  oftalmologia: { nombre: "Ofty", poses: ["cabeza", "hola", "instrumento", "lupa", "pensando"] },
  cardiologia: { nombre: "Cardy", poses: ["cabeza", "hola", "pensando"] },
};

// Pose más parecida cuando la mascota no tiene la que se pide.
const PARECIDAS = {
  explicando: "hero", point: "hero", pizarra: "hero", checklist: "hero", trocar: "hero", lectura: "hero",
  sorprendido: ["alerta", "pensando"], pensativo: "pensando", investigando: "pensando", pabellon_serio: "pensando",
};
export function poseDisponible(expresion, poses) {
  if (!poses || poses.includes(expresion)) return expresion;
  return [].concat(PARECIDAS[expresion] || []).find((p) => poses.includes(p)) || "hola";
}

// Poses para la portada del chat: sin la cabeza suelta ni la de alerta.
export const posesDePortada = (poses) => poses && poses.filter((p) => p !== "cabeza" && p !== "alerta");
