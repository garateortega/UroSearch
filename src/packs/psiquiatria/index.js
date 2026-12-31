// Pack de psiquiatría de adultos: logbook de atenciones, contenido de la
// Biblioteca y preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Primer episodio psicótico: estudio inicial y con qué parto",
  "¿Cuándo pasar a clozapina?",
  "Clozapina con neutrófilos de 1.200: ¿qué hago?",
  "Se le olvidó la clozapina 3 días: ¿cómo la reinicio?",
  "Manía aguda: ¿litio, quetiapina o valproato?",
  "Litemia de 1,8 con temblor grueso: conducta",
  "Titulación de lamotrigina si ya usa valproato",
  "Prueba de lorazepam en catatonia: dosis y cómo se interpreta",
  "¿Cómo distingo síndrome neuroléptico maligno de serotoninérgico?",
  "CIWA-Ar de 16: esquema de benzodiazepinas",
  "Depresión que no responde a 2 antidepresivos",
  "Hospitalización involuntaria: requisitos y plazos",
];

export default {
  id: "psiquiatria",
  nombre: "Psiquiatría",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Psiquiatría", de: " de psiquiatría", especialista: "médico especialista en psiquiatría",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre catatonia»",
  },
};
