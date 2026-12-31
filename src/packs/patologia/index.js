// Pack de anatomía patológica: logbook de casos, contenido de la Biblioteca y
// preguntas sugeridas del chat.
import logbook from "./logbook";
import contenido from "./contenido";

const PREGUNTAS = [
  "Biopsia rápida: ¿cuándo diferir el diagnóstico?",
  "Pieza de colon: qué muestrear y qué informar",
  "Pérdida de MLH1 y PMS2: ¿qué sigue?",
  "HER2 2+: qué hago y cómo lo informo",
  "Isquemia fría y fijación para receptores de mama",
  "Gleason 4+3 con cribiforme: ¿qué debo informar?",
  "Displasia en una vesícula: ¿cuánto más incluyo?",
  "Metástasis de primario desconocido: panel inicial",
  "Melanoma: cómo medir el Breslow",
  "Sospecha de linfoma: cómo recibir el ganglio",
  "Tiroides: categorías Bethesda 2023",
  "Autopsia con sospecha de tuberculosis: precauciones",
];

export default {
  id: "patologia",
  nombre: "Anatomía Patológica",
  logbook,
  textosApp: {
    esUrologia: false, Nombre: "Anatomía Patológica", de: " de anatomía patológica", especialista: "médico especialista en anatomía patológica",
    preguntas: PREGUNTAS,
    contenido,
    ejemploAbrir: "«abre biopsia rápida»",
  },
};
