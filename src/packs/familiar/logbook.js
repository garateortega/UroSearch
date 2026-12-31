// ============================================================
// PACK DE MEDICINA FAMILIAR — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste.
// Registra atenciones (controles, visitas y procedimientos menores), no cirugías.
// ============================================================
import { instruccionesExtraccion } from "../comun";
import base from "../medicina_interna/logbook";

const CATEGORIAS = ["Control de crónicos", "Salud mental", "Salud de la mujer", "Niño y adolescente", "Adulto mayor", "Procedimiento menor", "Visita domiciliaria", "Urgencia en atención primaria", "Otro"];

export default {
  ...base,
  categorias: CATEGORIAS,
  categoriaBox: "Procedimiento menor",
  procedimientosBox: ["Inserción de DIU", "Inserción de implante anticonceptivo", "Infiltración de rodilla", "Onicectomía parcial", "Sutura de herida", "Lavado de oído", "Papanicolaou"],
  // Gana la primera que calce: lo específico va antes.
  familias: [
    [/(retiro|extraccion).*(\bdiu\b|dispositivo\s*intrauterino)/,    "Retiro de DIU"],
    [/\bdiu\b|dispositivo\s*intrauterino|t\s*de\s*cobre/,            "Inserción de DIU"],
    [/(retiro|extraccion).*implante/,                                "Retiro de implante anticonceptivo"],
    [/implante/,                                                     "Inserción de implante anticonceptivo"],
    [/\bpap\b|papanicolau|papanicolaou|\bvph\b/,                     "Papanicolaou o test de VPH"],
    [/infiltracion/,                                                 "Infiltración"],
    [/artrocentesis/,                                                "Artrocentesis"],
    [/onicectomia|onicocriptosis|una\s*encarnada/,                   "Onicectomía"],
    [/retiro\s*de\s*(puntos|sutura)/,                                "Retiro de puntos"],
    [/sutura/,                                                       "Sutura de herida"],
    [/absceso/,                                                      "Drenaje de absceso"],
    [/crioterapia/,                                                  "Crioterapia"],
    [/biopsia.*piel|(exeresis|extirpacion).*(nevo|lesion|lipoma|quiste)|cirugia\s*menor/, "Cirugía menor de piel"],
    [/lavado\s*de\s*oido|tapon\s*de\s*cerumen/,                      "Lavado de oído"],
    [/curacion|pie\s*diabetico/,                                     "Curación"],
    [/prenatal|control.*embaraz/,                                    "Control prenatal"],
    [/puerper/,                                                      "Control de puerperio"],
    [/nino\s*sano/,                                                  "Control de niño sano"],
    [/adolescente/,                                                  "Control de adolescente"],
    [/empam/,                                                        "Examen preventivo del adulto mayor"],
    [/\bempa\b|examen\s*preventivo/,                                 "Examen preventivo del adulto"],
    [/visita\s*domiciliaria|visita\s*a\s*domicilio/,                 "Visita domiciliaria"],
    [/cuidados\s*paliativos/,                                        "Cuidados paliativos"],
    [/hipertension|\bhta\b/,                                         "Control de hipertensión"],
    [/diabetes|\bdm\s*(tipo\s*)?2\b/,                                "Control de diabetes"],
    [/cardiovascular|\bpscv\b/,                                      "Control cardiovascular"],
    [/hipotiroid/,                                                   "Control de hipotiroidismo"],
    [/\bepoc\b/,                                                     "Control de EPOC"],
    [/asma/,                                                         "Control de asma"],
    [/depresi/,                                                      "Control de depresión"],
    [/ansiedad/,                                                     "Control de ansiedad"],
    [/tabaco|tabaquismo|dejar\s*de\s*fumar/,                         "Consejería en tabaco"],
    [/anticoncep/,                                                   "Consejería anticonceptiva"],
  ],
  lugares: [["consulta", "🏥 Consulta", "🏥 Consulta"], ["box", "🩹 Sala de procedimientos", "🩹 Sala proc."], ["domicilio", "🏠 Domicilio", "🏠 Domicilio"], ["urgencia", "🚑 Urgencia", "🚑 Urgencia"], ["sala", "🛏️ Hospital", "🛏️ Hospital"], ["remota", "📱 Teleconsulta", "📱 Teleconsulta"]],
  filtroLugares: [["todos", "Todos los lugares"], ["consulta", "Solo consulta"], ["box", "Solo sala de procedimientos"], ["domicilio", "Solo domicilio"], ["urgencia", "Solo urgencia"], ["sala", "Solo hospital"], ["remota", "Solo teleconsulta"]],
  momentos: {
    intraoperatoria: { boton: "⏱️ Durante la atención", etiqueta: "Durante la atención", corto: "Durante", plural: "Durante la atención", donde: "Ocurridas durante la atención", certificado: "Complicaciones durante la atención" },
    postoperatoria: { boton: "🏠 Después", etiqueta: "Posterior a la atención", corto: "Después", plural: "Posteriores", donde: "Ocurridas después de la atención", certificado: "Posteriores" },
    ambas: { etiqueta: "Durante y después", corto: "Durante+después" },
  },
  terminos: {
    ...base.terminos,
    reg1: "atención", regN: "atenciones", Reg1: "Atención", RegN: "Atenciones",
    protocolo: "registro de la atención", protocolos: "registros de atenciones", PROTOCOLO: "ATENCIÓN",
    comoPrincipal: "Realizadas por mí", comoPrincipalCorto: "realizadas por mí", comoPrincipalBreve: "Realizadas por mí",
    principal: "realizadas", Principal: "Realizada por",
    dxPre: "Motivo / diagnóstico",
    graficoTiempo: "Duración por atención (orden cronológico)",
    certificadoTitulo: "CERTIFICADO DE ATENCIONES", certificadoSubtitulo: "Registro personal de atenciones",
    las: "las", una: "una", misma: "misma", laMisma: "la misma", estas: "estas", registradas: "registradas", laSiguiente: "la siguiente",
    abrevN: "aten.", todasLas: "todas las",
  },
  camposExtra: [
    { id: "tipoAtencion", etiqueta: "Tipo de atención", tipo: "opciones", opciones: ["Primera consulta", "Control", "Procedimiento", "Visita domiciliaria", "Teleconsulta"] },
    { id: "problema", etiqueta: "Problema principal", tipo: "texto" },
    { id: "derivacion", etiqueta: "Derivación", tipo: "opciones", opciones: ["Sí", "No"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  ia: {
    ...base.ia,
    instrucciones: instruccionesExtraccion({
      documento: "registro de atención de medicina familiar",
      ejemplos: "'Control de diabetes', 'Inserción de DIU', 'Visita domiciliaria', 'Infiltración de rodilla derecha'",
      categorias: CATEGORIAS,
      observaciones: "problemas activos, cambios de tratamiento, derivaciones, próximo control",
    }),
    sistema: "Eres un extractor de datos clínicos de registros de atención de medicina familiar. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: base.ia.resumenSistema.replace("un internista", "un médico de familia"),
    resumenPedido: "Analiza esta casuística de logbook de medicina familiar y dame conclusiones:",
  },
  textos: {
    ...base.textos,
    procPlaceholder: "Ej: Control de hipertensión",
    procBoxPlaceholder: "Ej: Inserción de DIU",
    biopsiaPlaceholder: "Ej: biopsia de piel, nevo intradérmico",
    controlImagenPlaceholder: "Ej: ecografía, DIU bien posicionado",
    controlEvolucionPlaceholder: "Ej: presión en meta, buena adherencia",
    complicacionPlaceholder: "Ej: reacción vagal en la inserción, cedió sola",
    observacionesEtiqueta: "Observaciones (problemas, cambios, próximo control…)",
  },
};
