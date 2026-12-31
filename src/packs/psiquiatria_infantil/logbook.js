// ============================================================
// PACK DE PSIQUIATRÍA INFANTIL Y DEL ADOLESCENTE — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste. Hereda la
// privacidad del pack de psiquiatría (`sinIdentidad`): solo iniciales, edad y sexo.
// ============================================================
import { instruccionesExtraccion } from "../comun";
import base, { PRIVACIDAD_IA } from "../psiquiatria/logbook";

const CATEGORIAS = ["Ingreso", "Control ambulatorio", "Urgencia", "Interconsulta en hospital", "Psicoterapia", "Intervención familiar o parental", "Coordinación con colegio", "Trabajo en red y protección", "Otro"];

export default {
  ...base,
  categorias: CATEGORIAS,
  categoriaBox: "Otro",
  procedimientosBox: [],
  // Gana la primera que calce: lo específico va antes. Lo que no calza aquí usa las de adultos.
  familias: [
    [/colegio|escuela|escolar\b.*(coordina|reunion)|profesor|\bpie\b/, "Coordinación con colegio"],
    [/tribunal|proteccion|vulnera|maltrato|abuso/,                    "Protección y maltrato"],
    [/parental|(terapia|intervencion|sesion|reunion).*(famil|padres)/, "Intervención familiar o parental"],
    [/autis|\btea\b/,                                                "Control de autismo"],
    [/deficit\s*atencional|\btdah?\b/,                               "Control de déficit atencional"],
    [/tics?\b|tourette/,                                             "Control de tics"],
    [/discapacidad\s*intelectual/,                                   "Control de discapacidad intelectual"],
    [/oposicionista|conducta/,                                       "Control de trastorno de conducta"],
    [/enuresis|encopresis/,                                          "Control de enuresis o encopresis"],
    [/insomnio|sueno/,                                               "Control de sueño"],
    ...base.familias,
  ],
  camposExtra: [
    { id: "tipoAtencion", etiqueta: "Tipo de atención", tipo: "opciones", opciones: ["Primera evaluación", "Control", "Sesión", "Coordinación", "Teleconsulta"] },
    { id: "grupoDiagnostico", etiqueta: "Grupo diagnóstico", tipo: "opciones", opciones: ["Neurodesarrollo", "Ánimo", "Ansiedad o trauma", "Psicosis", "Conducta", "Alimentario", "Consumo de sustancias", "Otro"] },
    { id: "acompana", etiqueta: "Quién acompaña", tipo: "opciones", opciones: ["Madre o padre", "Otro cuidador", "Solo"] },
    { id: "modalidad", etiqueta: "Modalidad", tipo: "opciones", opciones: ["Voluntaria", "Involuntaria"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  ia: {
    ...base.ia,
    instrucciones: instruccionesExtraccion({
      documento: "registro de atención de psiquiatría infantil y del adolescente",
      ejemplos: "'Control de déficit atencional', 'Ingreso por autolesiones', 'Intervención parental', 'Reunión con colegio'",
      categorias: CATEGORIAS,
      observaciones: "cambios de tratamiento, riesgo, próximo control",
    }) + PRIVACIDAD_IA,
    resumenSistema: base.ia.resumenSistema.replace("un psiquiatra", "un psiquiatra infantil"),
    resumenPedido: "Analiza esta casuística de logbook de psiquiatría infantil y del adolescente y dame conclusiones:",
  },
  textos: {
    ...base.textos,
    procPlaceholder: "Ej: Control de déficit atencional",
    procBoxPlaceholder: "Ej: Intervención parental",
    biopsiaPlaceholder: "Ej: ECG normal, glicemia 88",
    controlEvolucionPlaceholder: "Ej: mejor en el colegio, duerme bien",
    complicacionPlaceholder: "Ej: baja de apetito con metilfenidato",
    observacionesEtiqueta: "Observaciones, sin nombres de personas ni colegios (cambios, riesgo, próximo control…)",
  },
};
