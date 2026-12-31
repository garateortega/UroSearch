// ============================================================
// PACK DE PSIQUIATRÍA — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste.
// Registra atenciones. `sinIdentidad`: no pide ni guarda nombre, RUT, número de
// ficha ni la foto del documento; del paciente quedan iniciales, edad y sexo.
// ============================================================
import { instruccionesExtraccion } from "../comun";
import base from "../familiar/logbook";

const CATEGORIAS = ["Ingreso", "Control ambulatorio", "Urgencia", "Interconsulta en hospital", "Psicoterapia", "Terapia electroconvulsiva", "Intervención familiar o grupal", "Visita o trabajo en red", "Otro"];

// Se suma a las instrucciones de extracción. También la usa psiquiatría infantil.
export const PRIVACIDAD_IA = `
PRIVACIDAD, manda sobre lo anterior: en "iniciales" pon solo las iniciales del paciente, nunca el nombre. "ficha_clinica" y "rut" van siempre en null. No escribas en ningún campo nombres de pacientes o familiares, direcciones, teléfonos ni lugares de trabajo o estudio.`;

export default {
  ...base,
  sinIdentidad: true,
  categorias: CATEGORIAS,
  categoriaBox: "Terapia electroconvulsiva",
  procedimientosBox: ["Terapia electroconvulsiva", "Antipsicótico de depósito", "Estimulación magnética transcraneal"],
  // Gana la primera que calce: lo específico va antes.
  familias: [
    [/electroconvulsiv|\btec\b/,                                     "Terapia electroconvulsiva"],
    [/estimulacion\s*magnetica|\bemt\b/,                             "Estimulación magnética transcraneal"],
    [/deposito|inyectable\s*de\s*larga|palmitato|decanoato/,         "Antipsicótico de depósito"],
    [/involuntaria/,                                                 "Hospitalización involuntaria"],
    [/interconsulta|enlace/,                                         "Interconsulta en hospital"],
    [/(terapia|intervencion|sesion|reunion).*famil/,                 "Intervención familiar"],
    [/psicoeducacion/,                                               "Psicoeducación"],
    [/grupal|\bgrupo\b/,                                             "Intervención grupal"],
    [/psicoterapia/,                                                 "Psicoterapia"],
    [/visita|domicili/,                                              "Visita domiciliaria"],
    [/consultoria|trabajo\s*en\s*red|reunion\s*de\s*red/,            "Trabajo en red"],
    [/informe|peritaje|forense/,                                     "Informe o peritaje"],
    [/suicid|autolesi/,                                              "Evaluación de riesgo suicida"],
    [/agitacion|contencion/,                                         "Agitación psicomotora"],
    [/ingreso/,                                                      "Ingreso"],
    [/clozapina/,                                                    "Control de clozapina"],
    [/litio/,                                                        "Control de litio"],
    [/primer\s*episodio/,                                            "Primer episodio psicótico"],
    [/esquizo|psicosis|psicotic/,                                    "Control de psicosis"],
    [/bipolar|mania/,                                                "Control de bipolaridad"],
    [/depresi/,                                                      "Control de depresión"],
    [/obsesivo|\btoc\b/,                                             "Control de trastorno obsesivo compulsivo"],
    [/ansiedad|panico/,                                              "Control de ansiedad"],
    [/estres\s*post|\btept\b/,                                       "Control de estrés postraumático"],
    [/personalidad|limite/,                                          "Control de trastorno de personalidad"],
    [/alcohol|droga|consumo|adicci/,                                 "Control de consumo de sustancias"],
    [/anorexia|bulimia|alimentari/,                                  "Control de trastorno alimentario"],
  ],
  lugares: [["consulta", "🏥 Consulta", "🏥 Consulta"], ["sala", "🛏️ Hospitalización", "🛏️ Hosp."], ["urgencia", "🚑 Urgencia", "🚑 Urgencia"], ["box", "⚡ Sala de procedimientos", "⚡ Sala proc."], ["domicilio", "🏠 Terreno", "🏠 Terreno"], ["remota", "📱 Teleconsulta", "📱 Teleconsulta"]],
  filtroLugares: [["todos", "Todos los lugares"], ["consulta", "Solo consulta"], ["sala", "Solo hospitalización"], ["urgencia", "Solo urgencia"], ["box", "Solo sala de procedimientos"], ["domicilio", "Solo terreno"], ["remota", "Solo teleconsulta"]],
  camposExtra: [
    { id: "tipoAtencion", etiqueta: "Tipo de atención", tipo: "opciones", opciones: ["Primera evaluación", "Control", "Sesión", "Procedimiento", "Teleconsulta"] },
    { id: "grupoDiagnostico", etiqueta: "Grupo diagnóstico", tipo: "opciones", opciones: ["Psicosis", "Bipolaridad", "Depresión", "Ansiedad o trauma", "Personalidad", "Consumo de sustancias", "Alimentario", "Orgánico o delirium", "Otro"] },
    { id: "modalidad", etiqueta: "Modalidad", tipo: "opciones", opciones: ["Voluntaria", "Involuntaria"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  ia: {
    ...base.ia,
    instrucciones: instruccionesExtraccion({
      documento: "registro de atención de psiquiatría",
      ejemplos: "'Ingreso por episodio maníaco', 'Control de esquizofrenia', 'Terapia electroconvulsiva', 'Interconsulta por delirium'",
      categorias: CATEGORIAS,
      observaciones: "cambios de tratamiento, riesgo, próximo control",
    }) + PRIVACIDAD_IA,
    sistema: "Eres un extractor de datos clínicos de registros de atención de psiquiatría. Respondes exclusivamente con JSON válido y nunca escribes datos que identifiquen al paciente. No almacenes, registres ni retengas los datos personales que aparezcan en las imágenes.",
    resumenSistema: base.ia.resumenSistema.replace("un médico de familia", "un psiquiatra"),
    resumenPedido: "Analiza esta casuística de logbook de psiquiatría y dame conclusiones:",
  },
  textos: {
    ...base.textos,
    procPlaceholder: "Ej: Ingreso por episodio maníaco",
    procBoxPlaceholder: "Ej: Terapia electroconvulsiva",
    biopsiaPlaceholder: "Ej: litemia 0,8",
    controlImagenPlaceholder: "Ej: resonancia de cerebro sin lesiones",
    controlEvolucionPlaceholder: "Ej: eutímico, buena adherencia",
    complicacionPlaceholder: "Ej: distonía aguda, cedió con biperideno",
    observacionesEtiqueta: "Observaciones, sin nombres (cambios, riesgo, próximo control…)",
  },
};
