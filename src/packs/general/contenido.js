// Biblioteca del pack general: urgencias que puede enfrentar cualquier persona del
// equipo. La ven internos sin rotación elegida, enfermería y las especialidades que
// aún no tienen contenido propio. Son las mismas fichas y scores de medicina de
// urgencia y medicina interna: corregirlas allá las corrige aquí.
import { INFUSION } from "../infusion";
import urgencia from "../urgencia/contenido";
import medicina from "../medicina_interna/contenido";

const FICHAS = ["ur-paro", "ur-anafilaxia", "mi-sepsis", "ur-infarto", "ur-acv", "ur-epileptico", "ur-asma", "mi-ep", "mi-hiperkalemia", "mi-cad", "mi-hda", "ur-agitacion"]
  .map((id) => urgencia.cirugias.find((f) => f.id === id)).filter(Boolean);
const SCORES = ["glasgow", "news2", "indiceshock"]
  .map((id) => [...urgencia.scores, ...medicina.scores].find((s) => s.id === id)).filter(Boolean);

export default {
  scores: [...SCORES, INFUSION], cirugias: FICHAS, categorias: ["Todas", ...new Set(FICHAS.map((f) => f.categoria))], temas: [], adjetivo: "de uso común",
  seccion: { ...urgencia.seccion, cuenta: "fichas de urgencias comunes del adulto" },
};
