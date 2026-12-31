// ============================================================
// PACK DE TRAUMATOLOGÍA Y ORTOPEDIA — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste. Conserva los
// ids de rol y lugar del pack general: los registros anteriores se leen igual.
// ============================================================
import { ROLES_QUIRURGICOS, ROL_PRINCIPAL_QUIRURGICO, ROLES_AYUDANTE_QUIRURGICOS, MOMENTOS_QUIRURGICOS, TERMINOS_QUIRURGICOS, FORMULARIO_QUIRURGICO, instruccionesExtraccion } from "../comun";

const CATEGORIA_BOX = "Procedimiento de box";
const CATEGORIAS = ["Osteosíntesis", "Artroplastía", "Artroscopía", "Columna", "Mano y muñeca", "Pie y tobillo", "Trauma infantil", "Infección y aseo quirúrgico", "Tumores", "Reducción y yeso", CATEGORIA_BOX, "Otro"];

// ─── Agrupación de procedimientos ───
// Sobre el nombre SIN tildes y en minúsculas; gana la primera que calce, así que
// lo específico va antes. Aquí el lado nunca separa: una cadera derecha y una
// izquierda suman en la misma fila.
// «OTS», «osteosíntesis», «RAFI», «placa», «clavo»… son la misma cirugía: se
// agrupan por hueso.
const FIJACION = "osteosintesis|\\bots\\b|\\brafi\\b|\\borif\\b|\\bcrpp\\b|fijacion\\s*(interna|percutanea)|\\bplaca|\\bclavo|enclavado|enclavijado|\\bdhs\\b|\\bpfna?\\b|\\btens\\b|\\bagujas?\\b|\\btornillos?\\b|obenque";
const HUESOS = [
  ["supracondil.*(humer|codo|infantil|nin[oa])|(humer|codo|infantil|nin[oa]).*supracondil", "supracondílea de húmero"],
  ["clavicul", "clavícula"],
  ["escapul|glenoid", "escápula"],
  ["humero\\s*(proximal|distal)?|humeral", "húmero"],
  ["olecran", "olécranon"],
  ["cabeza\\s*(de\\s*)?radi|cupula\\s*radial", "cabeza de radio"],
  ["radio\\s*distal|\\bcolles\\b|muneca", "radio distal"],
  ["antebrazo|\\bradio\\b|\\bcubito\\b|\\bulna\\b|monteggia|galeazzi", "antebrazo"],
  ["escafoid", "escafoides"],
  ["metacarp|falange.*mano|dedos?\\s*(de\\s*la\\s*)?mano|boxeador", "mano"],
  ["acetabul|pelvis|sacro\\s*-?\\s*iliac|anillo\\s*pelv", "pelvis y acetábulo"],
  ["cadera|pertrocanter|intertrocanter|subtrocanter|cuello\\s*(del\\s*)?(femoral|femur)|\\bdhs\\b|\\bpfna?\\b", "cadera"],
  ["femur|femoral|diafisis\\s*femor", "fémur"],
  ["rotula|patela", "rótula"],
  ["(platillo|meseta)s?\\s*tibial|tibia\\s*proximal", "platillo tibial"],
  ["pilon", "pilón tibial"],
  ["tobillo|maleol|sindesmosis|peron[eé]\\s*distal", "tobillo"],
  ["tibia|pierna|\\bperone\\b", "tibia"],
  ["calcane", "calcáneo"],
  ["astragal|\\btalo\\b", "astrágalo"],
  ["metatars|lisfranc|mediopie|\\bpie\\b|ortejo", "pie"],
];
const OSTEOSINTESIS = HUESOS.map(([hueso, nombre]) => [new RegExp(`^(?=.*(?:${FIJACION}))(?=.*(?:${hueso}))`), "Osteosíntesis de " + nombre]);

const FAMILIAS = [
  // ── LO QUE NOMBRA UN HUESO O UN IMPLANTE SIN SER OSTEOSÍNTESIS ──
  [/(retiro|extraccion|remocion).*(osteosintesis|\bots\b|material|placa|clavo|tornillo|aguja|implante|fijador)|\bemo\b/, "Retiro de osteosíntesis"],
  [/fijador\s*externo|fijacion\s*externa|\btutor\s*externo|ilizarov/,                 "Fijador externo"],
  [/fasciotomia/,                                                                     "Fasciotomía"],
  [/amputacion|desarticulacion/,                                                      "Amputación"],

  // ── COLUMNA ── (antes de tornillos y placas)
  [/discectomia|microdiscectomia|hernia\s*(discal|del\s*nucleo)|\bhnp\b/,             "Discectomía"],
  [/artrodesis.*(columna|lumbar|cervical|toracic|vertebral|posterolateral|circunferencial)|\b(tlif|plif|alif|acdf|xlif)\b|tornillos?\s*(trans)?pedicular/, "Artrodesis de columna"],
  [/laminectomia|descompresion.*(lumbar|cervical|medular|canal)|foraminotomia/,       "Descompresión de columna"],
  [/vertebroplastia|cifoplastia/,                                                     "Vertebroplastía / cifoplastía"],
  [/escoliosis/,                                                                      "Cirugía de escoliosis"],

  // ── INFECCIÓN Y HERIDAS ── (antes de prótesis: "aseo de prótesis de cadera"; la revisión gana)
  [/revision.*(artroplastia|protesis|\bptr\b|\bptc\b|\batr\b|\batc\b)|recambio.*(protes|component)/, "Revisión de artroplastía"],
  [/artrotomia|(aseo|lavado|drenaje).*(articul|artritis|artroscop)|artroscop.*(aseo|lavado)/, "Aseo articular"],
  [/aseo\s*(quirurgico)?|desbridamiento|debridamiento|escarectomia/,                  "Aseo quirúrgico"],
  [/colgajo/,                                                                         "Colgajo"],
  [/injerto\s*(de\s*piel|dermo|cutaneo)/,                                             "Injerto de piel"],

  // ── ARTROPLASTÍA ──
  [/hemiartroplastia|(artroplastia|protesis)\s*parcial(?!.*(rodilla|hombro))/,       "Hemiartroplastía"],
  [/(artroplastia|protesis|reemplazo).*cadera|\b(ptc|atc|rtc)\b/,                     "Artroplastía total de cadera"],
  [/(artroplastia|protesis|reemplazo).*rodilla|\b(ptr|atr|rtr)\b/,                    "Artroplastía total de rodilla"],
  [/(artroplastia|protesis|reemplazo).*hombro/,                                       "Artroplastía de hombro"],

  // ── ARTROSCOPÍA Y DEPORTIVA ──
  [/\blca\b|cruzado\s*anterior/,                                                      "Reconstrucción de ligamento cruzado anterior"],
  [/\blcp\b|cruzado\s*posterior|multiligament/,                                       "Reconstrucción multiligamentaria"],
  [/menisc/,                                                                          "Cirugía de menisco"],
  [/manguito|supraespinoso/,                                                          "Reparación de manguito rotador"],
  [/bankart|latarjet|estabilizacion.*hombro|inestabilidad.*hombro/,                   "Estabilización de hombro"],
  [/acromioplastia|descompresion\s*subacromial/,                                      "Acromioplastía"],

  // ── REDUCCIÓN CERRADA ── (sin fijación: si la hay, cae en osteosíntesis)
  [/reduccion.*(hombro|glenohumeral)(?!.*(osteosintesis|\bots\b|placa|clavo))/,       "Reducción de luxación de hombro"],
  [/reduccion.*luxacion.*codo|reduccion.*codo.*luxad/,                                "Reducción de luxación de codo"],
  [/reduccion.*luxacion.*cadera|reduccion.*protesis\s*luxada/,                        "Reducción de luxación de cadera"],

  // ── USAN TORNILLOS O AGUJAS SIN SER OSTEOSÍNTESIS ──
  [/biopsia\s*(osea|de\s*hueso|partes\s*blandas)/,                                    "Biopsia ósea o de partes blandas"],
  [/hallux/,                                                                          "Cirugía de hallux valgus"],
  [/artrodesis/,                                                                      "Artrodesis"],
  [/osteotomia/,                                                                      "Osteotomía"],
  [/epifisi[oó]lisis|epifisiodesis/,                                                  "Cirugía de fisis"],

  // ── OSTEOSÍNTESIS, POR HUESO ──
  ...OSTEOSINTESIS,

  // ── MANO, PIE Y PARTES BLANDAS ──
  [/tunel\s*(carpiano|del\s*carpo)|\bstc\b/,                                          "Liberación de túnel carpiano"],
  [/dedo\s*en\s*(gatillo|resorte)|tenosinovitis\s*estenosante|polea\s*a1/,            "Liberación de dedo en gatillo"],
  [/dupuytren/,                                                                       "Cirugía de Dupuytren"],
  [/quervain/,                                                                        "Liberación de De Quervain"],
  [/^(?!.*tenotomia).*aquil/,                                                         "Reparación de tendón de Aquiles"],
  [/tenorrafia|sutura\s*(de\s*)?tendon/,                                              "Tenorrafia"],
  [/ganglion/,                                                                        "Resección de ganglión"],

  // ── ORTOPEDIA INFANTIL ──
  [/ponseti|pie\s*bot/,                                                               "Tratamiento de pie bot"],
  [/tenotomia/,                                                                       "Tenotomía"],

  // ── TUMORES ──
  [/reseccion.*tumor|curetaje/,                                                       "Resección de tumor"],

  // ── BOX ──
  [/artrocentesis|puncion\s*articular/,                                               "Artrocentesis"],
  [/infiltracion/,                                                                    "Infiltración"],
  [/reduccion.*(yeso|cerrada|ortopedica)|reduccion\s*de\s*(fractura|muneca|radio)/,   "Reducción cerrada e inmovilización"],
  [/traccion/,                                                                        "Tracción"],
  [/yeso|valva|ferula|inmovilizacion/,                                                "Yeso o férula"],
  [/artroscop/,                                                                       "Artroscopía"],
  // Fijación sin hueso reconocible.
  [new RegExp(FIJACION),                                                              "Osteosíntesis, sin especificar hueso"],
];

// Márgenes y peso, solo donde se informan. La extensión va en texto.
function camposPatologia(t) {
  const tumor = /tumor|sarcoma|neoplasia|reseccion\s*(amplia|oncologic)/.test(t);
  return { isup: false, extension: null, musculo: false, etiquetaPeso: "Peso de la pieza (g)", peso: tumor, margenes: tumor };
}

export default {
  roles: ROLES_QUIRURGICOS,
  rolPrincipal: ROL_PRINCIPAL_QUIRURGICO,
  rolesAyudante: ROLES_AYUDANTE_QUIRURGICOS,
  lugares: [["pabellon", "🔪 Pabellón", "🔪 Pabellón"], ["box", "🏥 Box / urgencia", "🏥 Box"]],
  lugarBox: "box",
  filtroLugares: [["todos", "Pabellón y box"], ["pabellon", "Solo pabellón"], ["box", "Solo box y urgencia"]],
  momentos: MOMENTOS_QUIRURGICOS,
  terminos: TERMINOS_QUIRURGICOS,
  formulario: { ...FORMULARIO_QUIRURGICO, patologia: true, controlImagen: true },
  camposExtra: [
    { id: "hueso", etiqueta: "Hueso o articulación", tipo: "texto" },
    { id: "implante", etiqueta: "Tipo de implante", tipo: "texto" },
    { id: "exposicion", etiqueta: "Grado de exposición", tipo: "opciones", opciones: ["Cerrada", "Gustilo I", "Gustilo II", "Gustilo IIIA", "Gustilo IIIB", "Gustilo IIIC"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  categorias: CATEGORIAS,
  categoriaBox: CATEGORIA_BOX,
  procedimientosBox: ["Reducción de luxación de hombro", "Reducción de fractura y yeso", "Artrocentesis de rodilla", "Infiltración", "Yeso o férula", "Tracción", "Retiro de agujas", "Aseo y sutura de herida"],
  familias: FAMILIAS,
  regexOncologica: /tumor|cancer|neoplasia|oncolog|carcinoma|sarcoma|metasta|malign|mieloma|condrosarcoma/,
  camposPatologia,
  musculoMuestra: [],
  campos: { litiasis: false, prostata: false, isup: false, stoneFree: false },
  cateteres: false,
  ia: {
    instrucciones: instruccionesExtraccion({
      documento: "protocolo operatorio o registro de procedimiento de traumatología y ortopedia",
      ejemplos: "'Osteosíntesis de radio distal', 'Artroplastía total de cadera', 'Aseo quirúrgico', 'Reducción de luxación de hombro'",
      categorias: CATEGORIAS.filter((c) => c !== CATEGORIA_BOX),
      observaciones: "hueso o articulación, tipo de implante, grado de exposición, tiempo de isquemia, muestras enviadas a cultivo o biopsia",
    }),
    sistema: "Eres un extractor de datos clínicos de protocolos operatorios y procedimientos de traumatología y ortopedia. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: "Eres un traumatólogo cercano y de buen humor que mira la casuística de un colega residente. Escribe 2 o 3 frases como máximo, cálidas, simpáticas y motivadoras: cuánto lleva, en qué va más sólido y una sugerencia amable de qué reforzar. Nada de complicaciones ni cifras de riesgo. Máximo un emoji. Básate SOLO en los datos entregados, no inventes cifras. Sin markdown ni viñetas.",
    resumenPedido: "Analiza esta casuística de logbook de traumatología y ortopedia y dame conclusiones:",
  },
  textos: {
    procPlaceholder: "Ej: Osteosíntesis de radio distal",
    procBoxPlaceholder: "Ej: Reducción de luxación de hombro",
    biopsiaPlaceholder: "Ej: osteomielitis crónica / cultivo con S. aureus",
    complementoEjemplo: "",
    controlImagenPlaceholder: "Ej: radiografía, reducción mantenida, sin aflojamiento",
    controlEvolucionPlaceholder: "Ej: herida sana, neurovascular distal conservado",
    evolucionRapidaPlaceholder: "Ej: buena evolución, inicia carga parcial",
    complicacionPlaceholder: "Ej: fractura intraoperatoria, se fijó con cerclaje",
    observacionesEtiqueta: "Observaciones (isquemia, cultivos, injerto…)",
    notaMusculo: "",
  },
};
