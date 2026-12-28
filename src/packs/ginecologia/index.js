// Pack de ginecología y obstetricia: logbook, contenido de la Biblioteca y
// preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Hemorragia posparto: primeros pasos",
  "Preeclampsia severa: ¿qué antihipertensivo?",
  "Eclampsia: cómo dar el sulfato de magnesio",
  "Distocia de hombros: orden de las maniobras",
  "Embarazo ectópico: ¿quién puede recibir metotrexato?",
  "Rotura prematura de membranas a las 30 semanas",
  "Parto prematuro: corticoides y neuroprotección",
  "Monitoreo fetal categoría II: qué hacer",
  "Enfermedad inflamatoria pélvica: ¿a quién hospitalizar?",
  "Sospecha de torsión anexial con Doppler normal",
  "Profilaxis antibiótica en cesárea",
  "Masa anexial: ¿cuándo derivar a oncología?",
];

export default {
  id: "ginecologia",
  nombre: "Ginecología y Obstetricia",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Ginecología y Obstetricia", de: " de ginecología y obstetricia", especialista: "médico gineco-obstetra",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre hemorragia posparto»",
  },
};
