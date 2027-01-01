// Pack de cirugía general (SurgicSearch y cirujanos en Camvebra): logbook,
// textos y preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

// Se muestran al azar en la portada del chat, junto a las de servicio.
const PREGUNTAS = [
  "Apendicitis aguda: ¿cuándo pedir imágenes?",
  "Colecistitis aguda: ¿cuándo operar?",
  "Pasos de la visión crítica de seguridad",
  "Manejo de la obstrucción intestinal por bridas",
  "Estudio de la coledocolitiasis según riesgo",
  "Pancreatitis aguda: manejo de las primeras 24 horas",
  "Diverticulitis complicada: opciones de manejo",
  "Hernia inguinal: ¿abierta o laparoscópica?",
  "¿Cuándo hacer cirugía de control de daños?",
  "Sospecha de filtración anastomótica: qué hacer",
  "Profilaxis antibiótica en cirugía abdominal",
  "Nódulo tiroideo: ¿cuándo puncionar?",
  "Escala de Clavien-Dindo: resumen",
];

export default {
  id: "cirugia",
  nombre: "Cirugía",
  logbook,
  turno: true,   // sección «Turno» en Servicio (src/turno.js)
  // En surgicsearch.com vale para todos, aunque el perfil diga otra especialidad.
  textosApp: {
    esUrologia: false, Nombre: "Cirugía", de: " de cirugía", especialista: "médico cirujano",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre el protocolo de apendicitis»",
  },
};
