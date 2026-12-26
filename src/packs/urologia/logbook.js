// ============================================================
// PACK DE UROLOGÍA — LOGBOOK
// Todo lo del logbook que es propio de la urología. LogbookPanel.jsx
// no nombra la especialidad: lee este objeto. El pack de otra
// especialidad exporta un objeto con la misma forma (ver el final).
// ============================================================

import { ROLES_QUIRURGICOS, ROL_PRINCIPAL_QUIRURGICO, ROLES_AYUDANTE_QUIRURGICOS, LUGARES_QUIRURGICOS, FILTRO_LUGARES_QUIRURGICOS, MOMENTOS_QUIRURGICOS, TERMINOS_QUIRURGICOS, FORMULARIO_QUIRURGICO } from "../comun";

// ─── Categorías del registro ───
const CATEGORIAS = ["Endourología", "Laparoscopía", "Cirugía abierta", "Cistoscopía", "Biopsia prostática", "Uretra / genital", "Procedimiento de box", "Otro"];
// Categoría que se propone al elegir el lugar "box".
const CATEGORIA_BOX = "Procedimiento de box";

// Procedimientos que típicamente se hacen en box. Se ofrecen como atajo al
// elegir ese lugar; el campo sigue siendo texto libre.
const PROCEDIMIENTOS_BOX = [
  "Cistostomía",
  "Cambio de cistostomía",
  "Cistoscopía diagnóstica",
  "Cistografía",
  "Uretrocistografía retrógrada",
  "Uretrocistografía miccional",
  "Biopsia prostática transrectal",
  "Biopsia prostática transperineal",
  "Instilación intravesical",
  "Cateterismo uretral dificultoso",
  "Retiro de catéter JJ",
  "Dilatación uretral",
];

// ─── Agrupación de procedimientos ───
// Junta las variantes de una misma intervención (técnicas, lateralidad, siglas)
// bajo una sola familia, para que las métricas no queden fragmentadas.
// Las expresiones se prueban sobre el nombre SIN tildes y en minúsculas.
// Si un nombre no calza con ninguna, el panel lo normaliza por su cuenta.
const C = "\\s*(?:de\\s+|del\\s+|la\\s+|los\\s+)?"; // conectores opcionales: "RTU de prostata"

const FAMILIAS = [
  // ── LITIASIS ── RIRS (renal) y URS (ureteral) son procedimientos DISTINTOS
  [/nlpc|pcnl|mini\s*perc|nefrolitotomia\s*percut|percutanea/,                       "Nefrolitotomía percutánea (NLPC)"],
  [/rirs|retrograda\s*intrarrenal|ureterorrenoscopia\s*flex|urs\s*flex|nefrolitotomia\s*(endosc|flex|laser)/, "Nefrolitotomía endoscópica (RIRS)"],
  [/ureterolitotomia|ureteroscopia|ureterorrenoscopia|\burs\b|\bursl\b/,             "Ureterolitotomía endoscópica (URS)"],
  [/litotricia\s*extracorp|\bleco\b|\beswl\b/,                                      "Litotricia extracorpórea (LEC)"],
  [/cistolitotomia|cistolitotricia|litotricia\s*vesical|litotripsia\s*vesical/,       "Cistolitotomía"],
  [/pielolitotomia/,                                                                 "Pielolitotomía"],

  // ── ENDOUROLOGÍA / VÍA URINARIA ──
  [/doble\s*j|\bjj\b|pigtail|cateter\s*ureteral/,                                   "Catéter doble J (instalación/cambio/retiro)"],
  [/nefrostomia/,                                                                    "Nefrostomía percutánea"],
  [/(botox|toxina\s*botulinica|onabotulinum)/,                                       "Botox intravesical"],
  [/cistoscopia|uretrocistoscopia/,                                                  "Cistoscopía"],
  [/uretrotomia\s*interna|uretrotomia/,                                              "Uretrotomía interna"],
  [/talla\s*vesical|cistostomia|puncion\s*vesical/,                                  "Cistostomía / talla vesical"],
  [/dilatacion\s*uretral/,                                                           "Dilatación uretral"],

  // ── RESECCIONES TRANSURETRALES ──
  [new RegExp("rtu\\s*-?\\s*v\\b|rtu" + C + "vesic|rtu" + C + "(tumor|lesion)|reseccion\\s*transuretral" + C + "(tumor\\s*)?vesic"), "RTU vesical (RTU-V)"],
  [new RegExp("rtu\\s*-?\\s*p\\b|rtu" + C + "prostat|reseccion\\s*transuretral" + C + "prostat|\\brtup\\b"),                        "RTU prostática (RTU-P)"],
  [/reseccion\s*transuretral/,                                                       "Resección transuretral (otra)"],

  // ── ESCROTO Y TESTÍCULO ── (la lateralidad nunca separa)
  [/eversion.*tunica|tunica\s*vaginal|winkelmann|jaboulay|\blord\b/,                "Eversión de túnica vaginal"],
  [/orqu[ii]?d?ectomia|orquiectomia|orquidectomia/,                                  "Orquiectomía"],
  [/orquidopexia|orquiopexia|criptorquid|descenso\s*testicular/,                     "Orquidopexia"],
  [/hidrocelectomia|hidrocele/,                                                      "Hidrocelectomía"],
  [/varicocelectomia|varicocele/,                                                    "Varicocelectomía"],
  [/espermatocele|epididimectomia|quiste\s*epididim/,                                "Cirugía de epidídimo"],
  [/vasectomia|vasovasostomia/,                                                      "Vasectomía"],
  [/aseo.*(escrotal|escroto|perine|genital)|debridamiento.*(escrotal|perine|genital|fournier)|fournier/, "Aseo quirúrgico escrotal/perineal"],
  [/exploracion\s*escrotal|torsion\s*testicular|detorsion/,                          "Exploración escrotal"],
  [/biopsia\s*testicular|\btese\b|\bmicrotese\b/,                                  "Biopsia testicular"],
  [/protesis\s*testicular/,                                                          "Prótesis testicular"],

  // ── PENE Y URETRA ──
  [/circuncision|postectomia|fimosis|parafimosis/,                                   "Circuncisión"],
  [/frenulo|frenuloplastia/,                                                         "Frenuloplastía"],
  [/meatotomia|meatoplastia/,                                                        "Meatotomía"],
  [/uretroplastia/,                                                                  "Uretroplastía"],
  [/protesis\s*peneana|implante\s*peneano/,                                          "Prótesis peneana"],
  [/priapismo/,                                                                      "Cirugía de priapismo"],

  // ── PRÓSTATA ── PTV (transvesical, por HBP) ≠ radical (oncológica)
  [/\bptv\b|prostatectomia\s*(transvesic|suprapub|simple)|adenomectomia/,           "Adenomectomía prostática (PTV)"],
  [/prostatectomia\s*radical|\bprr\b|prostatectomia\s*(abierta|laparosc|robot|retropub)/, "Prostatectomía radical"],
  [/biopsia\s*prostat|biopsia\s*(transrectal|transperineal)|biopsia\s*por\s*fusion/, "Biopsia prostática"],

  // ── RIÑÓN Y VÍA ALTA ──
  [/nefroureterectomia/,                                                             "Nefroureterectomía"],
  [/nefrectomia\s*parcial|tumorectomia\s*renal/,                                     "Nefrectomía parcial"],
  [/nefrectomia/,                                                                    "Nefrectomía"],
  [/pieloplastia/,                                                                   "Pieloplastía"],
  [/adrenalectomia|suprarrenalectomia/,                                              "Adrenalectomía"],
  [/reimplante\s*ureteral|ureteroneocist/,                                           "Reimplante ureteral"],
  [/anastomosis\s*ureter|ureteroureterostomia/,                                      "Anastomosis ureteral"],

  // ── VEJIGA Y ONCOLOGÍA MAYOR ──
  [/cistectomia/,                                                                    "Cistectomía"],
  [/linfadenectomia|\brplnd\b/,                                                      "Linfadenectomía"],
  [/diverticulectomia\s*vesical|diverticulo\s*vesical/,                              "Diverticulectomía vesical"],
  [/cistoplastia|ampliacion\s*vesical/,                                              "Cistoplastía de ampliación"],

  // ── PISO PÉLVICO / INCONTINENCIA ──
  [/\bsling\b|\btvt\b|\btot\b|cinta\s*suburetral/,                               "Sling suburetral"],
  [/esfinter\s*urinario\s*artificial|\baus\b/,                                      "Esfínter urinario artificial"],

  // ── OTROS ──
  [/hernioplastia|herniorrafia|hernia\s*inguinal/,                                   "Hernioplastía inguinal"],
  [/trasplante\s*renal/,                                                             "Trasplante renal"],
  [/fistula/,                                                                        "Cirugía de fístula"],
  [/biopsia\s*renal/,                                                                "Biopsia renal"],
];

// ─── Campos de patología según el procedimiento ───────────────────
// No todos los datos aplican a toda cirugía: el peso de la pieza y la extensión
// solo tienen sentido si se resecó un órgano, y la presencia de músculo en la
// muestra es una pregunta exclusiva de la RTU-V (define si el T es evaluable).
// Mostrar los seis campos siempre obliga a leer y descartar; se muestran solo
// los que corresponden.
const EXTENSION_PROSTATA = ["Órgano-confinada (pT2)", "Extraprostática (pT3a)", "Invade vesículas seminales (pT3b)", "Invade estructuras vecinas (pT4)"];
const EXTENSION_RENAL = ["Limitada al riñón", "Invade grasa perirrenal", "Invade vena renal / VCI", "Invade más allá de Gerota"];
const EXTENSION_VESICAL = ["No músculo-invasor (Ta / T1 / CIS)", "Músculo-invasor (T2+)", "No evaluable"];
const MUSCULO_MUESTRA = [["presente", "Sí, hay músculo detrusor"], ["ausente", "No hay músculo detrusor"], ["no_evaluable", "No evaluable"]];

// Devuelve qué campos mostrar. `t` es el nombre del procedimiento ya
// normalizado por el panel (sin tildes, en minúsculas).
function camposPatologia(t) {
  const esProstatectomia = /prostatectomia|adenomectomia|rtu\s*-?\s*p|rtup|reseccion transuretral de prostata|holep|enucleacion/.test(t);
  const esRtuv = /rtu\s*-?\s*v|rtuv|reseccion transuretral de (vejiga|tumor vesical)|tumor vesical/.test(t);
  const esRenal = /nefrectomia|nefroureterectomia|tumorectomia renal|nefrourectomia/.test(t);
  const esBxProstata = /biopsia\s*prostat/.test(t);
  return {
    isup: esProstatectomia || esBxProstata,
    peso: esProstatectomia || esRenal,          // peso de la pieza operatoria
    extension: esProstatectomia ? EXTENSION_PROSTATA : esRenal ? EXTENSION_RENAL : esRtuv ? EXTENSION_VESICAL : null,
    margenes: esProstatectomia || esRenal,
    musculo: esRtuv,
    etiquetaPeso: esRenal ? "Peso de la pieza (g)" : "Peso de la próstata / tejido resecado (g)",
  };
}

// ─── Heurística: ¿es una cirugía oncológica? ───
// Se prueba sobre procedimiento + intervención + diagnósticos + categoría,
// sin tildes. Un pack sin esta distinción pone null y el panel oculta el filtro.
const REGEX_ONCOLOGICA = /prostatectomia radical|cistectomia|nefrectomia|nefroureterectomia|orquiectomia|penectomia|linfadenectomia|adrenalectomia|rtuv|rtu v|tumor|cancer|neoplasia|oncolog|carcinoma|masa renal|biopsia prostatica/;

// ─── Inteligencia artificial ───
// Lectura de la foto del protocolo operatorio.
const INSTRUCCIONES_EXTRACCION = `Analiza la(s) foto(s) de este protocolo operatorio de urología y extrae los datos en JSON.
Responde SOLO con un objeto JSON válido, sin markdown, sin backticks, sin texto adicional.
Si un dato no aparece en el documento, usa null. NO inventes datos.

Esquema exacto:
{
  "fecha": "YYYY-MM-DD o null",
  "iniciales": "NOMBRE COMPLETO del paciente tal como aparece en el protocolo (ej: 'Juan Pérez Mora'). Si solo hay iniciales, deja las iniciales. null si no aparece",
  "ficha_clinica": "número de ficha clínica / FC / N° de ficha o null",
  "rut": "RUT del paciente (formato 12.345.678-9) o null",
  "edad": numero o null,
  "sexo": "M" | "F" | null,
  "diagnostico_pre": "diagnóstico preoperatorio o null",
  "diagnostico_post": "diagnóstico postoperatorio o null",
  "procedimiento": "nombre de la cirugía realizada, estandarizado (ej: 'Ureterolitectomía endoscópica', 'RTU próstata', 'Nefrectomía radical laparoscópica') o null",
  "categoria": una de ["Endourología","Laparoscopía","Cirugía abierta","Cistoscopía","Biopsia prostática","Uretra / genital","Otro"],
  "lateralidad": "Derecha" | "Izquierda" | "Bilateral" | null,
  "cirujano": "nombre del cirujano principal o null",
  "ayudantes": "nombres de ayudantes separados por coma o null",
  "anestesia": "tipo de anestesia o null",
  "hora_inicio": "HH:MM o null",
  "hora_termino": "HH:MM o null",
  "duracion_min": numero de minutos (calculado de las horas si existen) o null,
  "sangrado_ml": numero o null,
  "hallazgos": "hallazgos operatorios resumidos o null",
  "tecnica": "resumen breve de la técnica/descripción operatoria (máx 3 frases) o null",
  "complicacion": true | false,
  "detalles_complicacion": "descripción de complicación intraoperatoria o null",
  "observaciones": "otras observaciones relevantes (drenajes, catéter JJ, sonda, biopsias enviadas) o null"
}
IMPORTANTE: transcribe los datos tal cual aparecen en el documento; no inventes ni completes datos que no estén.`;
const SISTEMA_EXTRACCION = "Eres un extractor de datos clínicos de protocolos quirúrgicos de urología. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.";
// Resumen de la casuística en Métricas.
const SISTEMA_RESUMEN = "Eres un urólogo cercano y de buen humor que mira la casuística de un colega residente. Escribe 2 o 3 frases como máximo, cálidas, simpáticas y motivadoras: cuánto lleva, en qué va más sólido y una sugerencia amable de qué reforzar. Nada de complicaciones ni cifras de riesgo. Máximo un emoji. Básate SOLO en los datos entregados, no inventes cifras. Sin markdown ni viñetas.";
const PEDIDO_RESUMEN = "Analiza esta casuística de logbook de urología y dame conclusiones:";

export default {
  // Roles, lugares, momentos de complicación y palabras: los quirúrgicos de siempre.
  roles: ROLES_QUIRURGICOS,
  rolPrincipal: ROL_PRINCIPAL_QUIRURGICO,
  rolesAyudante: ROLES_AYUDANTE_QUIRURGICOS,
  lugares: LUGARES_QUIRURGICOS,
  lugarBox: "box",
  filtroLugares: FILTRO_LUGARES_QUIRURGICOS,
  momentos: MOMENTOS_QUIRURGICOS,
  terminos: TERMINOS_QUIRURGICOS,
  formulario: { ...FORMULARIO_QUIRURGICO, patologia: true, controlImagen: true },
  // Campos propios del pack (se guardan en la columna `extra`). Urología no usa.
  camposExtra: [],
  categorias: CATEGORIAS,
  categoriaBox: CATEGORIA_BOX,
  procedimientosBox: PROCEDIMIENTOS_BOX,
  familias: FAMILIAS,
  regexOncologica: REGEX_ONCOLOGICA,
  camposPatologia,
  musculoMuestra: MUSCULO_MUESTRA,
  // Campos del formulario que solo tienen sentido en urología.
  campos: { litiasis: true, prostata: true, isup: true, stoneFree: true },
  // Al guardar, propone registrar el catéter (JJ, sonda) que dejó la cirugía.
  cateteres: true,
  ia: {
    instrucciones: INSTRUCCIONES_EXTRACCION,
    sistema: SISTEMA_EXTRACCION,
    resumenSistema: SISTEMA_RESUMEN,
    resumenPedido: PEDIDO_RESUMEN,
  },
  // Ejemplos y etiquetas que se muestran en el formulario.
  textos: {
    procPlaceholder: "Ej: Ureterolitectomía endoscópica láser",
    procBoxPlaceholder: "Ej: Cambio de cistostomía",
    biopsiaPlaceholder: "Ej: Adenocarcinoma acinar",
    complementoEjemplo: "stone free",
    controlImagenPlaceholder: "Ej: UroTAC a las 6 semanas, sin litiasis residual",
    controlEvolucionPlaceholder: "Ej: asintomático, herida sana, buen chorro miccional, sin fiebre; retiro de sonda sin incidentes",
    evolucionRapidaPlaceholder: "Ej: asintomático, retiro de JJ a las 3 semanas",
    complicacionPlaceholder: "Ej: perforación vesical pequeña, se dejó Foley 5 días",
    observacionesEtiqueta: "Observaciones (JJ, sonda, drenajes, biopsias…)",
    notaMusculo: "Sin músculo en la pieza el T no es evaluable y suele indicarse re-RTU.",
  },
};
