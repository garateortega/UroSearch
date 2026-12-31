// ============================================================
// PACK GENERAL — LOGBOOK (Camvebra)
// Lo usan las especialidades que todavía no tienen pack propio
// (psiquiatría infantil, anatomía patológica, radiología…). Misma forma que
// packs/urologia/logbook.js, sin nada específico de una especialidad.
// ============================================================

import { ROLES_QUIRURGICOS, ROL_PRINCIPAL_QUIRURGICO, ROLES_AYUDANTE_QUIRURGICOS, LUGARES_QUIRURGICOS, FILTRO_LUGARES_QUIRURGICOS, MOMENTOS_QUIRURGICOS, TERMINOS_QUIRURGICOS, FORMULARIO_QUIRURGICO } from "../comun";

// ─── Categorías del registro ───
const CATEGORIAS = ["Cirugía abierta", "Laparoscopía", "Endoscopía", "Procedimiento", "Procedimiento de box", "Otro"];
// Categoría que se propone al elegir el lugar "box".
const CATEGORIA_BOX = "Procedimiento de box";

// Procedimientos que típicamente se hacen en box. Se ofrecen como atajo al
// elegir ese lugar; el campo sigue siendo texto libre.
const PROCEDIMIENTOS_BOX = [
  "Curación avanzada",
  "Drenaje de absceso",
  "Sutura de herida",
  "Biopsia",
  "Retiro de puntos",
  "Infiltración",
  "Instalación de sonda",
];

// ─── Agrupación de procedimientos ───
// Solo intervenciones comunes a varias especialidades. Lo que no calce con
// ninguna, el panel lo normaliza por su cuenta (quita lateralidad, vía de
// abordaje y conectores), así que igual queda agrupado por nombre.
// Las expresiones se prueban sobre el nombre SIN tildes y en minúsculas.
const FAMILIAS = [
  [/colecistectomia/,                                                      "Colecistectomía"],
  [/apendicectomia|apendicetomia/,                                         "Apendicectomía"],
  [/hernioplastia|herniorrafia|hernia\s*(inguinal|umbilical|incisional|crural|epigastrica)/, "Hernioplastía"],
  [/laparotomia\s*exploradora/,                                            "Laparotomía exploradora"],
  [/laparoscopia\s*(exploradora|diagnostica)/,                             "Laparoscopía exploradora"],
  [/aseo\s*quirurgico/,                                                    "Aseo quirúrgico"],
  [/drenaje.*absceso|absceso.*drenaje/,                                    "Drenaje de absceso"],
  [/cesarea/,                                                              "Cesárea"],
  [/histerectomia/,                                                        "Histerectomía"],
  [/legrado|raspado\s*uterino/,                                            "Legrado uterino"],
  [/cateter\s*venoso\s*central|\bcvc\b/,                                   "Catéter venoso central"],
  [/intubacion/,                                                           "Intubación orotraqueal"],
  [/traqueostomia/,                                                        "Traqueostomía"],
  [/paracentesis/,                                                         "Paracentesis"],
  [/toracocentesis/,                                                       "Toracocentesis"],
  [/puncion\s*lumbar/,                                                     "Punción lumbar"],
];

// ─── Campos de patología ───
// Sin campos propios: el resultado de la biopsia (texto libre) y el control
// post-operatorio los muestra el panel siempre.
function camposPatologia() {
  return { isup: false, peso: false, extension: null, margenes: false, musculo: false, etiquetaPeso: "Peso de la pieza (g)" };
}

// ─── Heurística: ¿es una cirugía oncológica? ───
// Solo palabras que indican cáncer en cualquier especialidad.
const REGEX_ONCOLOGICA = /tumor|cancer|neoplasia|oncolog|carcinoma|sarcoma|linfoma|melanoma|metasta|malign/;

// ─── Inteligencia artificial ───
// Lectura de la foto del protocolo. Mismo esquema que el pack de urología,
// para que el panel reciba siempre los mismos campos.
const INSTRUCCIONES_EXTRACCION = `Analiza la(s) foto(s) de este protocolo operatorio o registro de procedimiento y extrae los datos en JSON.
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
  "procedimiento": "nombre del procedimiento realizado, estandarizado (ej: 'Colecistectomía laparoscópica', 'Cesárea segmentaria', 'Instalación de catéter venoso central') o null",
  "categoria": una de ${JSON.stringify(CATEGORIAS.filter((c) => c !== CATEGORIA_BOX))},
  "lateralidad": "Derecha" | "Izquierda" | "Bilateral" | null,
  "cirujano": "nombre del cirujano principal o de quien realizó el procedimiento, o null",
  "ayudantes": "nombres de ayudantes separados por coma o null",
  "anestesia": "tipo de anestesia o null",
  "hora_inicio": "HH:MM o null",
  "hora_termino": "HH:MM o null",
  "duracion_min": numero de minutos (calculado de las horas si existen) o null,
  "sangrado_ml": numero o null,
  "hallazgos": "hallazgos resumidos o null",
  "tecnica": "resumen breve de la técnica/descripción del procedimiento (máx 3 frases) o null",
  "complicacion": true | false,
  "detalles_complicacion": "descripción de complicación intraoperatoria o null",
  "observaciones": "otras observaciones relevantes (drenajes, sondas, biopsias enviadas) o null"
}
IMPORTANTE: transcribe los datos tal cual aparecen en el documento; no inventes ni completes datos que no estén.`;
const SISTEMA_EXTRACCION = "Eres un extractor de datos clínicos de protocolos quirúrgicos y registros de procedimientos. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.";
// Resumen de la casuística en Métricas.
const SISTEMA_RESUMEN = "Eres un médico especialista cercano y de buen humor que mira la casuística de un colega residente. Escribe 2 o 3 frases como máximo, cálidas, simpáticas y motivadoras: cuánto lleva, en qué va más sólido y una sugerencia amable de qué reforzar. Nada de complicaciones ni cifras de riesgo. Máximo un emoji. Básate SOLO en los datos entregados, no inventes cifras. Sin markdown ni viñetas.";
const PEDIDO_RESUMEN = "Analiza esta casuística de logbook y dame conclusiones:";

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
  musculoMuestra: [],
  // Sin campos de urología (litiasis, próstata, ISUP, stone free).
  campos: { litiasis: false, prostata: false, isup: false, stoneFree: false },
  // El registro de catéteres (JJ, sondas) es de urología.
  cateteres: false,
  ia: {
    instrucciones: INSTRUCCIONES_EXTRACCION,
    sistema: SISTEMA_EXTRACCION,
    resumenSistema: SISTEMA_RESUMEN,
    resumenPedido: PEDIDO_RESUMEN,
  },
  textos: {
    procPlaceholder: "Ej: Colecistectomía laparoscópica",
    procBoxPlaceholder: "Ej: Drenaje de absceso",
    biopsiaPlaceholder: "Ej: resultado de anatomía patológica",
    complementoEjemplo: "",
    controlImagenPlaceholder: "Ej: ecografía de control a las 4 semanas, sin colecciones",
    controlEvolucionPlaceholder: "Ej: asintomático, herida sana, sin fiebre, tolera régimen",
    evolucionRapidaPlaceholder: "Ej: asintomático, herida sana",
    complicacionPlaceholder: "Ej: sangrado del lecho, requirió revisión en pabellón",
    observacionesEtiqueta: "Observaciones (drenajes, sondas, biopsias…)",
    notaMusculo: "",
  },
};
