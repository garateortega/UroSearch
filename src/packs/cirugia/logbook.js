// ============================================================
// PACK DE CIRUGÍA GENERAL — LOGBOOK
// Categorías y familias traídas del SurgicSearch anterior, corregidas y
// ampliadas. Primera versión, para que un cirujano la revise.
// ============================================================
import { ROLES_QUIRURGICOS, ROL_PRINCIPAL_QUIRURGICO, ROLES_AYUDANTE_QUIRURGICOS, LUGARES_QUIRURGICOS, FILTRO_LUGARES_QUIRURGICOS, MOMENTOS_QUIRURGICOS, TERMINOS_QUIRURGICOS, FORMULARIO_QUIRURGICO, instruccionesExtraccion } from "../comun";

const CATEGORIA_BOX = "Procedimiento de box";
const CATEGORIAS = ["Abdomen abierto", "Laparoscopía", "Pared abdominal", "Proctología", "Endoscopía", "Partes blandas", "Cuello / mama", CATEGORIA_BOX, "Otro"];

// ─── Agrupación de procedimientos ───
// Se prueban en orden sobre el nombre SIN tildes y en minúsculas: gana la
// primera que calce, así que lo específico va antes que lo general.
// Un `true` al final indica que el lado SÍ separa (el panel lo quita en el resto).
const FAMILIAS = [
  // ── VÍA BILIAR / VESÍCULA ──
  [/colecistectomia|\bvlc\b|colelap/,                                                 "Colecistectomía"],
  [/\bcpre\b|colangiopancreatografia/,                                                "CPRE"],
  [/coledocotomia|coledocolitotomia|exploracion\s*(de\s*)?(la\s*)?via\s*biliar|derivacion\s*bilio?|derivacion\s*biliar|hepaticoyeyuno|coledocoduodeno/, "Cirugía de vía biliar"],
  [/colangiografia/,                                                                  "Colangiografía intraoperatoria"],

  // ── APÉNDICE ──
  [/apendicectomia|apendicetomia|apendilap/,                                          "Apendicectomía"],

  // ── PARED ABDOMINAL / HERNIAS ──
  [/herni.*inguin|\btapp\b|\btep\b|lichtenstein/,                                     "Hernioplastía inguinal"],
  [/herni.*(crural|femoral)/,                                                         "Hernioplastía crural"],
  [/herni.*umbilical/,                                                                "Hernioplastía umbilical"],
  [/eventroplastia|eventrorrafia|eventracion|herni.*(incisional|ventral)/,            "Eventroplastía / hernia incisional"],
  [/herni.*epigastric|linea\s*alba/,                                                  "Hernioplastía epigástrica"],
  [/funduplicatura|nissen|toupet|herni.*hiatal/,                                      "Cirugía antirreflujo / hernia hiatal"],

  // ── OSTOMÍAS ── (antes que colon: "reversión de Hartmann" es un cierre)
  [/cierre\s*(de\s*)?(la\s*)?(colostomia|ileostomia|ostomia)|reconstitucion\s*(de\s*|del\s*)?transito|(reversion|cierre|reconstitucion).*hartmann/, "Cierre de ostomía / reconstitución de tránsito"],

  // ── COLON Y RECTO ──
  [/(hemicolectomia|colectomia)\s*derecha/,                                           "Hemicolectomía derecha", true],
  [/(hemicolectomia|colectomia)\s*izquierda/,                                         "Hemicolectomía izquierda", true],
  [/hartmann/,                                                                        "Operación de Hartmann"],
  [/sigmoidectomia|colectomia\s*sigmoid/,                                             "Sigmoidectomía"],
  [/reseccion\s*anterior|reseccion\s*ultrabaja|\brar\b/,                              "Resección anterior de recto"],
  [/reseccion\s*abdomino\s*-?\s*perineal|\bmiles\b/,                                  "Resección abdominoperineal"],
  [/colectomia\s*(sub)?total|proctocolectomia/,                                       "Colectomía total"],
  [/colectomia/,                                                                      "Colectomía (otra)"],

  // ── ESTÓMAGO / INTESTINO DELGADO ──
  [/manga\s*gastrica|gastrectomia\s*(vertical|en\s*manga)|sleeve|bypass\s*gastric/,   "Cirugía bariátrica"],
  [/gastrectomia/,                                                                    "Gastrectomía"],
  [/gastroyeyuno|gastroenteroanastomosis|piloroplastia/,                              "Derivación gástrica / piloroplastía"],
  [/enterectomia|reseccion\s*intestinal|reseccion\s*(de\s*)?(intestino\s*)?delgado|enteroanastomosis/, "Resección de intestino delgado"],
  [/adherenciolisis|adhesiolisis|\bbridas\b/,                                         "Adherenciólisis / bridas"],

  // ── HÍGADO / PÁNCREAS / BAZO ──
  [/hepatectomia|reseccion\s*hepatica|metastasectomia\s*hepatica/,                    "Resección hepática"],
  [/hidatid|periquistectomia/,                                                        "Cirugía de hidatidosis"],
  [/whipple|pancreatoduodenectomia|pancreatectomia|necrosectomia\s*pancreatic/,       "Cirugía pancreática"],
  [/esplenectomia/,                                                                   "Esplenectomía"],

  // ── PROCTOLOGÍA ──
  [/hemorroid/,                                                                       "Cirugía de hemorroides"],
  [/fistulotomia|fistulectomia|fistula\s*(peri)?anal|\bseton\b|\bsedal\b/,            "Cirugía de fístula anal"],
  [/esfinterotomia|fisura\s*anal/,                                                    "Esfinterotomía (fisura anal)"],
  [/pilonidal/,                                                                       "Cirugía de quiste pilonidal"],
  [/absceso.*(anal|isquiorrectal)/,                                                   "Drenaje de absceso perianal"],

  // ── CUELLO / MAMA / ENDOCRINO ── ("paratiroidectomía" contiene "tiroidectomía")
  [/paratiroidectomia/,                                                               "Paratiroidectomía"],
  [/tiroidectomia|lobectomia\s*tiroid/,                                               "Tiroidectomía"],
  [/mastectomia\s*parcial|cuadrantectomia|(tumorectomia|nodulectomia)\s*(de\s*)?(la\s*)?mama/, "Cirugía conservadora de mama"],
  [/mastectomia/,                                                                     "Mastectomía"],
  [/biopsia\s*(radioquirurgica|(de\s*)?(la\s*)?mama)/,                                "Biopsia de mama"],
  [/adrenalectomia|suprarrenalectomia/,                                               "Adrenalectomía"],

  // ── TRAUMA / URGENCIA ──
  [/perforacion|ulcera.*perforada|sutura\s*(gastrica|duodenal)|graham|epiploplastia/, "Cirugía de víscera perforada"],
  [/laparotomia\s*explorador|laparostomia|control\s*de\s*danos|packing/,              "Laparotomía exploradora"],
  [/laparoscopia\s*(explorador|diagnostic)/,                                          "Laparoscopía exploradora"],
  [/toracostomia|pleurostomia|tubo\s*pleural|drenaje\s*pleural/,                      "Pleurostomía"],
  [/traqueostomia/,                                                                   "Traqueostomía"],

  // ── OSTOMÍAS / ACCESOS / ENDOSCOPÍA ──
  [/colostomia|ileostomia|confeccion\s*(de\s*)?ostomia/,                              "Confección de ostomía"],
  [/gastrostomia|yeyunostomia|\bpeg\b/,                                               "Gastrostomía / yeyunostomía"],
  [/\bcvc\b|cateter\s*venoso\s*central|port\s*-?\s*a\s*-?\s*cath|reservorio\s*venoso/, "Acceso venoso central"],
  [/colonoscopia|endoscopia|rectosigmoidoscopia/,                                     "Endoscopía digestiva"],

  // ── PARTES BLANDAS / MENOR ──
  [/lipoma/,                                                                          "Exéresis de lipoma"],
  [/quiste\s*(sebaceo|epidermico|epidermoide|dermoide?)/,                             "Exéresis de quiste cutáneo"],
  [/aseo\s*quirurgico|des?bridamiento|necrosectomia|fascitis|fournier/,               "Aseo quirúrgico / desbridamiento"],
  [/absceso|coleccion/,                                                               "Drenaje de absceso"],
  [/safenectomia|varices|escleroterapia|\bevla\b/,                                    "Cirugía de várices"],
  [/biopsia\s*ganglionar|adenopatia|biopsia\s*(de\s*)?(ganglio|piel|partes\s*blandas)/, "Biopsia (ganglio / piel / partes blandas)"],
];

// ─── Campos de patología ───
// Márgenes solo si se resecó un órgano que suele operarse por cáncer; peso,
// donde se informa la pieza. La extensión (TNM) depende del órgano: va en texto.
function camposPatologia(t) {
  const reseccion = /colectomia|sigmoidectomia|reseccion (anterior|ultrabaja|abdomino)|hartmann|gastrectomia|hepatectomia|reseccion hepatica|whipple|pancreat\w*ectomia|mastectomia|cuadrantectomia|tumorectomia|tiroidectomia|adrenalectomia/.test(t)
    && !/manga|sleeve|(reversion|cierre|reconstitucion).*hartmann/.test(t);
  const peso = /esplenectomia|tiroidectomia|mastectomia|cuadrantectomia|tumorectomia|adrenalectomia|hepatectomia|reseccion hepatica/.test(t);
  return { isup: false, peso, extension: null, margenes: reseccion, musculo: false, etiquetaPeso: "Peso de la pieza (g)" };
}

// ─── Conversión a cirugía abierta ───
// "si" / "no": cirugía laparoscópica con el dato anotado. "falta": laparoscópica
// sin anotar; se informa aparte y no baja la tasa. null: no corresponde. Una
// convertida cuenta aunque se haya guardado como abdomen abierto.
export function estadoConversion(r) {
  const dato = r.extra?.conversion;
  if (dato === "Sí") return "si";
  const t = `${r.procedimiento || ""} ${r.intervencion || ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const laparoscopica = r.categoria === "Laparoscopía" || /laparosc|robotic|\bv?lap\b|colelap|apendilap|\bvlc\b|\btapp\b|\btep\b/.test(t);
  if (!laparoscopica) return null;
  return dato === "No" ? "no" : "falta";
}

export default {
  roles: ROLES_QUIRURGICOS,
  rolPrincipal: ROL_PRINCIPAL_QUIRURGICO,
  rolesAyudante: ROLES_AYUDANTE_QUIRURGICOS,
  lugares: LUGARES_QUIRURGICOS,
  lugarBox: "box",
  filtroLugares: FILTRO_LUGARES_QUIRURGICOS,
  momentos: MOMENTOS_QUIRURGICOS,
  terminos: TERMINOS_QUIRURGICOS,
  formulario: { ...FORMULARIO_QUIRURGICO, patologia: true, controlImagen: true },
  // Venían en el SurgicSearch anterior. Se guardan en la columna `extra`.
  camposExtra: [
    { id: "conversion", etiqueta: "Conversión a cirugía abierta", tipo: "opciones", opciones: ["No", "Sí"] },
    { id: "vcs", etiqueta: "Visión crítica de seguridad (colecistectomía)", tipo: "opciones", opciones: ["Lograda", "No lograda"] },
    { id: "tamano_lesion_mm", etiqueta: "Tamaño de la lesión (mm)", tipo: "numero" },
  ],
  categorias: CATEGORIAS,
  categoriaBox: CATEGORIA_BOX,
  procedimientosBox: ["Curación avanzada", "Drenaje de absceso", "Sutura de herida", "Exéresis de lipoma", "Exéresis de quiste cutáneo", "Biopsia de piel", "Retiro de puntos", "Retiro de drenaje"],
  familias: FAMILIAS,
  // Solo palabras que indican cáncer: colectomía o tiroidectomía también se hacen por causa benigna.
  regexOncologica: /tumor|cancer|neoplasia|oncolog|carcinoma|sarcoma|linfoma|melanoma|metasta|malign|whipple/,
  camposPatologia,
  estadoConversion,
  musculoMuestra: [],
  campos: { litiasis: false, prostata: false, isup: false, stoneFree: false },
  cateteres: false,
  ia: {
    instrucciones: instruccionesExtraccion({
      documento: "protocolo operatorio de cirugía general",
      ejemplos: "'Colecistectomía laparoscópica', 'Apendicectomía', 'Hernioplastía inguinal TAPP'",
      categorias: CATEGORIAS.filter((c) => c !== CATEGORIA_BOX),
      observaciones: "drenajes, sondas, piezas enviadas a biopsia, conversión a cirugía abierta",
    }),
    sistema: "Eres un extractor de datos clínicos de protocolos quirúrgicos de cirugía general. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: "Eres un cirujano cercano y de buen humor que mira la casuística de un colega residente. Escribe 2 o 3 frases como máximo, cálidas, simpáticas y motivadoras: cuánto lleva, en qué va más sólido y una sugerencia amable de qué reforzar. Nada de complicaciones ni cifras de riesgo. Máximo un emoji. Básate SOLO en los datos entregados, no inventes cifras. Sin markdown ni viñetas.",
    resumenPedido: "Analiza esta casuística de logbook de cirugía general y dame conclusiones:",
  },
  textos: {
    procPlaceholder: "Ej: Colecistectomía laparoscópica",
    procBoxPlaceholder: "Ej: Drenaje de absceso",
    biopsiaPlaceholder: "Ej: Colecistitis crónica / Adenocarcinoma de colon",
    complementoEjemplo: "",
    controlImagenPlaceholder: "Ej: TAC a las 4 semanas, sin colecciones",
    controlEvolucionPlaceholder: "Ej: asintomático, herida sana, sin fiebre, tolera régimen",
    evolucionRapidaPlaceholder: "Ej: asintomático, herida sana",
    complicacionPlaceholder: "Ej: sangrado del lecho vesicular, controlado con electrocoagulación",
    observacionesEtiqueta: "Observaciones (drenajes, sondas, biopsias…)",
    notaMusculo: "",
  },
};
