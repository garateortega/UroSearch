// Pack de medicina familiar: logbook de atenciones, contenido de la Biblioteca
// y preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Hipertensión recién diagnosticada: ¿parto con uno o dos fármacos?",
  "Diabetes tipo 2 con HbA1c de 9 %: ¿qué agrego a metformina?",
  "¿Cuándo indicar estatina en prevención primaria?",
  "TSH de 7 con T4 libre normal: ¿trato?",
  "Asma leve: ¿por qué no dejar solo salbutamol?",
  "PHQ-9 de 14: conducta inicial y control",
  "Lumbago agudo: señales de alarma y tratamiento",
  "Cistitis en mujer sana: ¿qué antibiótico y cuántos días?",
  "Anticoncepción en mujer con migraña con aura",
  "Quiere dejar de fumar 20 al día: ¿cómo parto?",
  "Adulto mayor con dos caídas este año: ¿qué evalúo?",
  "Control prenatal: exámenes por trimestre",
];

export default {
  id: "familiar",
  nombre: "Medicina Familiar",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Medicina Familiar", de: " de medicina familiar", especialista: "médico especialista en medicina familiar",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre diabetes tipo 2»",
  },
};
