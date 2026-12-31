// Pack de psiquiatría infantil y del adolescente: logbook de atenciones, contenido
// de la Biblioteca y preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Déficit atencional en un niño de 7 años: ¿qué hago primero?",
  "Metilfenidato: dosis inicial y cómo subirlo",
  "¿Qué controlo si usa metilfenidato?",
  "Adolescente con autolesiones: evaluación y plan",
  "Fluoxetina en depresión del adolescente: dosis y control",
  "Irritabilidad en autismo: risperidona o aripiprazol, dosis por peso",
  "Agitación en un niño en urgencia: fármaco y dosis",
  "Anorexia en adolescente: ¿cuándo hospitalizar?",
  "Tics que interfieren: tratamiento",
  "Primer episodio psicótico a los 14 años",
  "Sospecha de abuso sexual: qué hacer y qué no preguntar",
  "Enuresis: ¿alarma o desmopresina?",
];

export default {
  id: "psiquiatria_infantil",
  nombre: "Psiquiatría Infantil y del Adolescente",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Psiquiatría Infantil", de: " de psiquiatría infantil y del adolescente", especialista: "médico especialista en psiquiatría infantil y del adolescente",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre déficit atencional»",
  },
};
