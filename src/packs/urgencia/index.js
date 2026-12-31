// Pack de medicina de urgencia: logbook, contenido de la Biblioteca (con la
// calculadora de dosis e infusiones) y preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Dolor torácico con HEART de 4: ¿qué hago?",
  "Infarto con hemodinamia a más de 2 horas: ¿trombólisis?",
  "ACV de 3 horas: ¿tenecteplasa o alteplasa?",
  "Politraumatizado hipotenso: primeros 10 minutos",
  "Estado epiléptico que no cede con lorazepam",
  "Anafilaxia que no responde a dos dosis de adrenalina",
  "Intoxicación por paracetamol: ¿cuándo dar acetilcisteína?",
  "Secuencia rápida en paciente en shock",
  "Agitación severa: ¿qué fármaco y cuánto?",
  "Taquicardia de complejo ancho estable: manejo",
  "Quemado de 30 %: ¿cuánto volumen?",
  "Golpe en la cabeza con anticoagulante: ¿TC?",
];

export default {
  id: "urgencia",
  nombre: "Medicina de Urgencia",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Medicina de Urgencia", de: " de medicina de urgencia", especialista: "médico especialista en medicina de urgencia",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre politraumatizado»",
  },
};
