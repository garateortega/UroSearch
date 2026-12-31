// ============================================================
// PACK DE PEDIATRÍA — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste.
// Registra procedimientos al lado de la cama: los roles, los momentos y las
// palabras son los mismos de medicina interna; aquí va solo lo que cambia.
// ============================================================
import { instruccionesExtraccion } from "../comun";
import base from "../medicina_interna/logbook";

const CATEGORIAS = ["Acceso vascular", "Vía aérea", "Punción diagnóstica o terapéutica", "Reanimación", "Neonatología", "Procedimiento", "Otro"];

export default {
  ...base,
  categorias: CATEGORIAS,
  categoriaBox: "Procedimiento",
  procedimientosBox: ["Punción lumbar", "Sondeo vesical", "Vía venosa periférica", "Acceso intraóseo", "Sonda nasogástrica", "Sutura de herida", "Extracción de cuerpo extraño"],
  // Gana la primera que calce: lo específico va antes.
  familias: [
    [/umbilical/,                                                   "Cateterismo umbilical"],
    [/\bpicc?\b|percutaneo|epicutaneo/,                             "Catéter percutáneo (PICC)"],
    [/cateter\s*venoso\s*central|\bcvc\b/,                          "Catéter venoso central"],
    [/linea\s*arterial/,                                            "Línea arterial"],
    [/intraose[oa]|osteoclisis/,                                    "Acceso intraóseo"],
    [/via\s*venosa|\bvvp\b|acceso\s*venoso/,                        "Vía venosa periférica"],
    [/surfactante|\blisa\b|\binsure\b/,                             "Administración de surfactante"],
    [/intubacion|\biot\b/,                                          "Intubación endotraqueal"],
    [/(reanimacion|atencion).*(neonat|recien\s*nacido|\brn\b|parto)/, "Atención del recién nacido"],
    [/reanimacion|\brcp\b/,                                         "Reanimación cardiopulmonar"],
    [/ventilacion.*(bolsa|mascar|presion\s*positiva)/,                       "Ventilación con bolsa y máscara"],
    [/puncion\s*lumbar|\bpl\b/,                                     "Punción lumbar"],
    [/puncion\s*(supra\s*pubica|vesical)/,                          "Punción suprapúbica"],
    [/toracocentesis/,                                              "Toracocentesis"],
    [/(drenaje|tubo)\s*(pleural|toracic|de\s*torax)|pleurostomia|pleurotomia/,  "Drenaje pleural"],
    [/paracentesis/,                                                "Paracentesis"],
    [/exanguino/,                                                   "Exanguinotransfusión"],
    [/gases\s*arteriales|gasometria|puncion\s*arterial/,                       "Gases arteriales"],
    [/medula\s*osea|mielograma/,                                    "Biopsia de médula ósea"],
    [/sonde?o?a?\s*vesical|cateterismo\s*vesical|cateter\s*urinario|foley/, "Sondeo vesical"],
    [/sonda\s*(naso|oro)gastrica|\bs[no]g\b/,                       "Sonda nasogástrica"],
    [/gastrostomia/,                                                "Cambio de gastrostomía"],
    [/sutura/,                                                      "Sutura de herida"],
    [/cuerpo\s*extrano/,                                            "Extracción de cuerpo extraño"],
    [/cardioversion|desfibrilacion/,                                "Cardioversión / desfibrilación"],
    [/sedacion|sedoanalgesia/,                                      "Sedación para procedimiento"],
  ],
  lugares: [["sala", "🛏️ Sala", "🛏️ Sala"], ["uci", "🫀 UCI / intermedio", "🫀 UCI"], ["neonatologia", "👶 Neonatología / partos", "👶 Neo"], ["urgencia", "🚑 Urgencia", "🚑 Urgencia"], ["box", "🏥 Box / policlínico", "🏥 Box"]],
  filtroLugares: [["todos", "Todos los lugares"], ["sala", "Solo sala"], ["uci", "Solo UCI / intermedio"], ["neonatologia", "Solo neonatología"], ["urgencia", "Solo urgencia"], ["box", "Solo box"]],
  camposExtra: [
    { id: "peso_kg", etiqueta: "Peso (kg)", tipo: "numero" },
    { id: "edad_detalle", etiqueta: "Edad en días o meses", tipo: "texto" },
    { id: "intentos", etiqueta: "N° de intentos", tipo: "numero" },
    { id: "ecoguiado", etiqueta: "Guiado por ecografía", tipo: "opciones", opciones: ["Sí", "No"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  ia: {
    ...base.ia,
    instrucciones: instruccionesExtraccion({
      documento: "registro de procedimiento pediátrico o neonatal",
      ejemplos: "'Punción lumbar', 'Intubación endotraqueal', 'Cateterismo umbilical', 'Acceso intraóseo'",
      categorias: CATEGORIAS,
      observaciones: "peso, edad en días o meses, número de intentos, muestras enviadas, complicaciones inmediatas",
    }),
    sistema: "Eres un extractor de datos clínicos de registros de procedimientos pediátricos. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: base.ia.resumenSistema.replace("un internista", "un pediatra"),
    resumenPedido: "Analiza esta casuística de logbook de pediatría y dame conclusiones:",
  },
  textos: {
    ...base.textos,
    procPlaceholder: "Ej: Punción lumbar",
    procBoxPlaceholder: "Ej: Sondeo vesical",
    biopsiaPlaceholder: "Ej: LCR claro, 2 leucocitos, cultivo negativo",
    controlImagenPlaceholder: "Ej: radiografía, punta de catéter en buena posición",
    controlEvolucionPlaceholder: "Ej: sin dolor ni sangrado en el sitio de punción",
    complicacionPlaceholder: "Ej: punción traumática, se repitió en otro espacio",
    observacionesEtiqueta: "Observaciones (muestras, intentos, sedación…)",
  },
};
