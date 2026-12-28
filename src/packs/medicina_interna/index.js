// Pack de medicina interna: logbook, contenido de la Biblioteca y preguntas
// sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Sepsis: ¿qué hacer en la primera hora?",
  "Neumonía en sala: esquema antibiótico y duración",
  "Hiperkalemia con cambios en el ECG",
  "Cetoacidosis: ¿cuándo partir la insulina?",
  "Hiponatremia: límites de corrección",
  "Fibrilación auricular: ¿a quién anticoagular?",
  "Falla cardíaca que no responde a furosemida",
  "Embolia pulmonar: ¿a quién trombolizar?",
  "Hemorragia variceal: manejo inicial",
  "Peritonitis bacteriana espontánea: uso de albúmina",
  "EPOC exacerbado: ¿cuándo dar antibiótico?",
  "Lesión renal aguda: enfoque diagnóstico",
];

export default {
  id: "medicina_interna",
  nombre: "Medicina Interna",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Medicina Interna", de: " de medicina interna", especialista: "médico internista",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre hiperkalemia»",
  },
};
