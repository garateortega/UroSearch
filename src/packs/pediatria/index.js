// Pack de pediatría: logbook, contenido de la Biblioteca (con la calculadora de
// dosis por peso) y preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Lactante de 20 días con fiebre: ¿qué estudio?",
  "Crisis asmática severa: ¿cuándo dar magnesio?",
  "Bronquiolitis: ¿qué tratamientos no sirven?",
  "Laringitis moderada: manejo en urgencia",
  "Estado epiléptico: fármacos y tiempos",
  "Cetoacidosis: ¿cuándo iniciar la insulina?",
  "Sepsis pediátrica: volumen en la primera hora",
  "Anafilaxia: dosis de adrenalina y observación",
  "Deshidratación moderada: ¿vía oral o endovenosa?",
  "Infección urinaria febril: duración del antibiótico",
  "Neumonía: ¿a quién hospitalizar?",
  "Golpe en la cabeza: ¿necesita TC?",
];

export default {
  id: "pediatria",
  nombre: "Pediatría",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Pediatría", de: " de pediatría", especialista: "médico pediatra",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre crisis asmática»",
  },
};
