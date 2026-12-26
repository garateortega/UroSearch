// ============================================================
// PACK DE ANESTESIOLOGÍA — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste.
// ============================================================
import { instruccionesExtraccion } from "../comun";

const CATEGORIAS = ["Anestesia general", "Anestesia regional", "Sedación", "Procedimiento", "Otro"];

export default {
  categorias: CATEGORIAS,
  categoriaBox: "Procedimiento",
  procedimientosBox: ["Bloqueo de nervio periférico", "Catéter peridural para analgesia", "Catéter venoso central", "Línea arterial", "Intubación orotraqueal"],
  familias: [
    [/intubacion/,                                      "Intubación orotraqueal"],
    [/mascara\s*laringea|\blma\b/,                      "Máscara laríngea"],
    [/bloqueo/,                                         "Bloqueo de nervio periférico"],
    [/peridural|epidural/,                              "Anestesia peridural"],
    [/raquidea|espinal|subaracnoidea/,                  "Anestesia raquídea"],
    [/cateter\s*venoso\s*central|\bcvc\b/,              "Catéter venoso central"],
    [/linea\s*arterial|presion\s*arterial\s*invasiva/,  "Línea arterial"],
    [/sedacion/,                                        "Sedación"],
    [/anestesia\s*general|\btiva\b|balanceada/,         "Anestesia general"],
  ],
  regexOncologica: null,   // sin filtro de oncológicas
  camposPatologia: () => ({ isup: false, peso: false, extension: null, margenes: false, musculo: false, etiquetaPeso: "" }),
  musculoMuestra: [],
  campos: { litiasis: false, prostata: false, isup: false, stoneFree: false },
  cateteres: false,
  roles: [["anestesista", "Anestesista a cargo", "A cargo"], ["ayudante", "Ayudante", "Ay."], ["observador", "Observador", "Obs"]],
  rolPrincipal: "anestesista",
  rolesAyudante: ["ayudante"],
  lugares: [["pabellon", "🔪 Pabellón", "🔪 Pabellón"], ["fuera", "🏥 Fuera de pabellón", "🏥 Fuera de pabellón"]],
  lugarBox: "fuera",
  filtroLugares: [["todos", "Todos los lugares"], ["pabellon", "Solo pabellón"], ["fuera", "Solo fuera de pabellón"]],
  momentos: {
    intraoperatoria: { boton: "🔪 Intraoperatoria", etiqueta: "Intraoperatoria", corto: "Intraop", plural: "Intraoperatorias", donde: "Ocurridas durante la anestesia", certificado: "Complicaciones intraoperatorias" },
    postoperatoria: { boton: "🏥 Post-anestésica", etiqueta: "Post-anestésica", corto: "Post", plural: "Post-anestésicas", donde: "Ocurridas en recuperación o después", certificado: "Post-anestésicas" },
    ambas: { etiqueta: "Intra y post-anestésica", corto: "Intra+post" },
  },
  terminos: {
    reg1: "procedimiento", regN: "procedimientos", Reg1: "Procedimiento", RegN: "Procedimientos",
    protocolo: "registro anestésico", protocolos: "registros anestésicos", PROTOCOLO: "REGISTRO ANESTÉSICO",
    comoPrincipal: "Como anestesista a cargo", comoPrincipalCorto: "a cargo", comoPrincipalBreve: "A cargo",
    principal: "a cargo", Principal: "Anestesista", principalAbrev: "Anest.",
    comoAyudante: "Como ayudante", ayudante: "ayudante", Ayudante: "Ayudante", ayudantes: "Ayudante(s)", Ayudantes: "Ayudantes",
    ayudantias: "Ayudantías", cualquierAyudantia: "Cualquier ayudantía", rangoAyudantes: "", comoObservador: "Como observador",
    dxPre: "Diagnóstico / cirugía propuesta", dxPost: "Diagnóstico postoperatorio",
    graficoTiempo: "Duración por procedimiento (orden cronológico)", sinTiempos: "Sin duraciones registradas para graficar.",
    certificadoTitulo: "CERTIFICADO DE CASUÍSTICA ANESTÉSICA", certificadoSubtitulo: "Registro personal de actividad anestésica",
    firmaTutor: "Tutor / Jefe de Programa", control: "Control post-anestésico",
    complementar: "🔬 Complementar después (control)", botonComplementar: "➕ Control",
    complementoAyuda: "Puedes dejar esto vacío ahora y completarlo después del control",
    las: "los", una: "un", misma: "mismo", laMisma: "el mismo", estas: "estos", registradas: "registrados", laSiguiente: "el siguiente",
    abrevN: "proc.", comoAyudanteCorto: "como ayudante", todasLas: "todos los",
  },
  formulario: { anestesia: true, sangrado: true, horas: true, lateralidad: true, patologia: false, controlImagen: false },
  camposExtra: [
    { id: "asa", etiqueta: "ASA", tipo: "opciones", opciones: ["I", "II", "III", "IV", "V", "VI", "I E", "II E", "III E", "IV E", "V E"] },
    { id: "via_aerea", etiqueta: "Vía aérea", tipo: "opciones", opciones: ["Tubo orotraqueal", "Máscara laríngea", "Máscara facial", "Cánula nasal", "Vía aérea difícil prevista", "Vía aérea difícil no prevista"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  ia: {
    instrucciones: instruccionesExtraccion({
      documento: "registro anestésico o protocolo de procedimiento",
      ejemplos: "'Anestesia general balanceada', 'Anestesia raquídea', 'Bloqueo interescalénico'",
      categorias: CATEGORIAS,
      observaciones: "vía aérea, accesos vasculares, incidentes",
    }),
    sistema: "Eres un extractor de datos clínicos de registros anestésicos y de procedimientos. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: "Eres un anestesiólogo cercano y de buen humor que mira la casuística de un colega residente. Escribe 2 o 3 frases como máximo, cálidas, simpáticas y motivadoras: cuánto lleva, en qué va más sólido y una sugerencia amable de qué reforzar. Nada de complicaciones ni cifras de riesgo. Máximo un emoji. Básate SOLO en los datos entregados, no inventes cifras. Sin markdown ni viñetas.",
    resumenPedido: "Analiza esta casuística de logbook de anestesia y dame conclusiones:",
  },
  textos: {
    procPlaceholder: "Ej: Anestesia general balanceada",
    procBoxPlaceholder: "Ej: Bloqueo de nervio periférico",
    biopsiaPlaceholder: "",
    complementoEjemplo: "",
    controlImagenPlaceholder: "",
    controlEvolucionPlaceholder: "Ej: sin náuseas, dolor controlado, alta de recuperación sin incidentes",
    evolucionRapidaPlaceholder: "Ej: sin incidentes en recuperación",
    complicacionPlaceholder: "Ej: broncoespasmo a la intubación, resuelto con salbutamol",
    observacionesEtiqueta: "Observaciones (vía aérea, accesos, incidentes…)",
    notaMusculo: "",
  },
};
