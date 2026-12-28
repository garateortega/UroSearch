// Pack de anestesiología: logbook, contenido de la Biblioteca y preguntas
// sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Ayuno preoperatorio: ¿qué tiempos usar?",
  "Análogos de GLP-1 antes de una anestesia",
  "Vía aérea difícil no prevista: planes A a D",
  "Toxicidad por anestésicos locales: manejo",
  "Hipertermia maligna: primeros minutos",
  "Anafilaxia intraoperatoria: ¿cuánta adrenalina?",
  "Neuroaxial en un paciente con anticoagulantes",
  "Cefalea pospunción dural: opciones de manejo",
  "Profilaxis de náuseas y vómitos postoperatorios",
  "Reversión del bloqueo neuromuscular",
  "Hipotensión por raquídea en cesárea",
  "Analgesia multimodal que ahorre opioides",
];

export default {
  id: "anestesia",
  nombre: "Anestesiología",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Anestesiología", de: " de anestesiología", especialista: "médico anestesiólogo",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre hipertermia maligna»",
  },
};
