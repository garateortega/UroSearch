// ============================================================
// PACK DE MEDICINA DE URGENCIA — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste.
// Los roles, los momentos y las palabras son los de medicina interna; aquí va
// solo lo que cambia.
// ============================================================
import { instruccionesExtraccion } from "../comun";
import base from "../medicina_interna/logbook";

const CATEGORIAS = ["Vía aérea", "Acceso vascular", "Reanimación", "Trauma", "Ecografía en urgencia", "Heridas e inmovilización", "Punción o drenaje", "Otro"];

export default {
  ...base,
  categorias: CATEGORIAS,
  categoriaBox: "Heridas e inmovilización",
  procedimientosBox: ["Sutura de herida", "Drenaje de absceso", "Inmovilización con yeso o férula", "Reducción de luxación", "Extracción de cuerpo extraño", "Taponamiento nasal", "Sondeo vesical"],
  // Gana la primera que calce: lo específico va antes.
  familias: [
    [/cricotir|via\s*aerea\s*quirurgica/,                            "Cricotirotomía"],
    [/intubacion|\biot\b|secuencia\s*rapida/,                        "Intubación orotraqueal"],
    [/mascara\s*laringea|supraglotic/,                               "Dispositivo supraglótico"],
    [/ventilacion\s*(mecanica\s*)?no\s*invasiva|\bvmni\b|\bcpap\b|\bbipap\b/, "Ventilación no invasiva"],
    [/toracotomia/,                                                  "Toracotomía de reanimación"],
    [/pericardiocentesis/,                                           "Pericardiocentesis"],
    [/marcapasos/,                                                   "Marcapasos transitorio"],
    [/cardioversion/,                                                "Cardioversión"],
    [/reanimacion.*(neonat|recien\s*nacido)|atencion.*parto|\bparto\b/, "Atención de parto"],
    [/reanimacion|\brcp\b|desfibrilacion/,                           "Reanimación cardiopulmonar"],
    [/\be?-?fast\b|eco(grafia)?.*trauma/,                            "Ecografía FAST"],
    [/ecocardio|eco(grafia)?\s*(cardiaca|focalizada)/,               "Ecocardiografía focalizada"],
    [/eco(grafia)?.*pulm/,                                           "Ecografía pulmonar"],
    [/descompresion.*(aguja|torax)|toracostomia\s*con\s*aguja/,      "Descompresión con aguja"],
    [/(drenaje|tubo)\s*(pleural|toracic|de\s*torax)|pleurostomia|pleurotomia|toracostomia/, "Drenaje pleural"],
    [/cateter\s*venoso\s*central|\bcvc\b/,                           "Catéter venoso central"],
    [/linea\s*arterial/,                                             "Línea arterial"],
    [/intraose[oa]|osteoclisis/,                                     "Acceso intraóseo"],
    [/via\s*venosa|\bvvp\b|acceso\s*venoso/,                         "Vía venosa periférica"],
    [/toracocentesis/,                                               "Toracocentesis"],
    [/paracentesis/,                                                 "Paracentesis"],
    [/puncion\s*lumbar/,                                             "Punción lumbar"],
    [/artrocentesis/,                                                "Artrocentesis"],
    [/gases\s*arteriales|gasometria|puncion\s*arterial/,             "Gases arteriales"],
    [/sedacion|sedoanalgesia/,                                       "Sedación para procedimiento"],
    [/bloqueo/,                                                      "Bloqueo regional"],
    [/reduccion/,                                                    "Reducción de fractura o luxación"],
    [/yeso|ferula|valva|inmoviliza/,                                 "Inmovilización"],
    [/cantotomia/,                                                   "Cantotomía lateral"],
    [/taponamiento|epistaxis/,                                       "Taponamiento nasal"],
    [/absceso/,                                                      "Drenaje de absceso"],
    [/sutura/,                                                       "Sutura de herida"],
    [/cuerpo\s*extrano/,                                             "Extracción de cuerpo extraño"],
    [/torniquete|control\s*de\s*hemorragia/,                         "Control de hemorragia"],
    [/sonde?o?a?\s*vesical|cateter\s*urinario|foley/,                "Sondeo vesical"],
    [/sonda\s*(naso|oro)gastrica|\bs[no]g\b|lavado\s*gastrico/,      "Sonda gástrica"],
  ],
  lugares: [["urgencia", "🚑 Urgencia", "🚑 Urgencia"], ["reanimador", "🚨 Reanimador", "🚨 Reanimador"], ["prehospitalario", "🚁 Prehospitalario / traslado", "🚁 Prehosp."], ["uci", "🫀 UCI / intermedio", "🫀 UCI"], ["box", "🩹 Box de procedimientos", "🩹 Box"]],
  filtroLugares: [["todos", "Todos los lugares"], ["urgencia", "Solo urgencia"], ["reanimador", "Solo reanimador"], ["prehospitalario", "Solo prehospitalario"], ["uci", "Solo UCI / intermedio"], ["box", "Solo box de procedimientos"]],
  camposExtra: [
    { id: "categorizacion", etiqueta: "Categorización", tipo: "opciones", opciones: ["C1", "C2", "C3", "C4", "C5"] },
    { id: "intentos", etiqueta: "N° de intentos", tipo: "numero" },
    { id: "ecoguiado", etiqueta: "Guiado por ecografía", tipo: "opciones", opciones: ["Sí", "No"] },
    { id: "sedacion", etiqueta: "Sedación usada", tipo: "texto" },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  ia: {
    ...base.ia,
    instrucciones: instruccionesExtraccion({
      documento: "registro de procedimiento de urgencia",
      ejemplos: "'Intubación en secuencia rápida', 'Drenaje pleural derecho', 'Reducción de luxación de hombro izquierdo', 'Ecografía FAST'",
      categorias: CATEGORIAS,
      observaciones: "categorización, número de intentos, sedación usada, complicaciones inmediatas",
    }),
    sistema: "Eres un extractor de datos clínicos de registros de procedimientos de urgencia. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: base.ia.resumenSistema.replace("un internista", "un médico de urgencia"),
    resumenPedido: "Analiza esta casuística de logbook de medicina de urgencia y dame conclusiones:",
  },
  textos: {
    ...base.textos,
    procPlaceholder: "Ej: Intubación en secuencia rápida",
    procBoxPlaceholder: "Ej: Sutura de herida",
    biopsiaPlaceholder: "Ej: líquido articular, recuento celular y cultivo",
    controlImagenPlaceholder: "Ej: radiografía, tubo a 3 cm de la carina",
    controlEvolucionPlaceholder: "Ej: herida limpia, puntos retirados",
    complicacionPlaceholder: "Ej: hipotensión tras la inducción, cedió con volumen",
    observacionesEtiqueta: "Observaciones (intentos, fármacos, hallazgos…)",
  },
};
