// Pack de traumatología y ortopedia: logbook, contenido de la Biblioteca y
// preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Fractura expuesta: antibiótico y tiempos de aseo",
  "Síndrome compartimental: ¿cuándo medir presiones?",
  "Fractura de pelvis inestable: primeros pasos",
  "Luxación de rodilla con pulsos presentes: ¿pido angioTC?",
  "Sospecha de artritis séptica: qué pedir al líquido articular",
  "Cauda equina: ¿en cuánto tiempo la resonancia?",
  "Fractura de cadera en paciente anticoagulado",
  "Fractura de radio distal: ¿yeso o cirugía?",
  "Supracondílea sin pulso y mano rosada",
  "Niño con cojera y fiebre: ¿sinovitis o artritis séptica?",
  "Luxación de hombro: maniobras de reducción",
  "Metástasis ósea: ¿cuándo fijar en forma profiláctica?",
];

export default {
  id: "traumatologia",
  nombre: "Traumatología y Ortopedia",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Traumatología y Ortopedia", de: " de traumatología y ortopedia", especialista: "médico traumatólogo",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre fractura expuesta»",
  },
};
