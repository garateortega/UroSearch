// ============================================================
// PACK DE MEDICINA INTERNA — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste.
// Registra procedimientos al lado de la cama, no cirugías.
// ============================================================
import { instruccionesExtraccion } from "../comun";

const CATEGORIAS = ["Acceso vascular", "Vía aérea", "Punción diagnóstica o terapéutica", "Procedimiento", "Otro"];

export default {
  categorias: CATEGORIAS,
  categoriaBox: "Procedimiento",
  procedimientosBox: ["Paracentesis", "Toracocentesis", "Punción lumbar", "Artrocentesis", "Gases arteriales", "Biopsia de médula ósea"],
  familias: [
    [/cateter\s*venoso\s*central|\bcvc\b/,          "Catéter venoso central"],
    [/linea\s*arterial/,                            "Línea arterial"],
    [/paracentesis/,                                "Paracentesis"],
    [/toracocentesis/,                              "Toracocentesis"],
    [/puncion\s*lumbar/,                            "Punción lumbar"],
    [/artrocentesis/,                               "Artrocentesis"],
    [/gases\s*arteriales|puncion\s*arterial/,       "Gases arteriales"],
    [/medula\s*osea|mielograma/,                    "Biopsia de médula ósea"],
    [/intubacion/,                                  "Intubación orotraqueal"],
    [/sonda\s*nasogastrica|\bsng\b/,                "Sonda nasogástrica"],
    [/cardioversion/,                               "Cardioversión"],
  ],
  regexOncologica: null,
  camposPatologia: () => ({ isup: false, peso: false, extension: null, margenes: false, musculo: false, etiquetaPeso: "" }),
  musculoMuestra: [],
  campos: { litiasis: false, prostata: false, isup: false, stoneFree: false },
  cateteres: false,
  roles: [["realizado", "Lo realicé", "Realicé"], ["ayudante", "Ayudé", "Ayudé"], ["observador", "Observé", "Obs"]],
  rolPrincipal: "realizado",
  rolesAyudante: ["ayudante"],
  lugares: [["sala", "🛏️ Sala", "🛏️ Sala"], ["uci", "🫀 UCI / intermedio", "🫀 UCI"], ["urgencia", "🚑 Urgencia", "🚑 Urgencia"], ["box", "🏥 Box / policlínico", "🏥 Box"]],
  lugarBox: "box",
  filtroLugares: [["todos", "Todos los lugares"], ["sala", "Solo sala"], ["uci", "Solo UCI / intermedio"], ["urgencia", "Solo urgencia"], ["box", "Solo box"]],
  momentos: {
    intraoperatoria: { boton: "⏱️ Durante el procedimiento", etiqueta: "Durante el procedimiento", corto: "Durante", plural: "Durante el procedimiento", donde: "Ocurridas durante el procedimiento", certificado: "Complicaciones durante el procedimiento" },
    postoperatoria: { boton: "🏥 Después", etiqueta: "Posterior al procedimiento", corto: "Después", plural: "Posteriores", donde: "Ocurridas después del procedimiento", certificado: "Posteriores" },
    ambas: { etiqueta: "Durante y después", corto: "Durante+después" },
  },
  terminos: {
    reg1: "procedimiento", regN: "procedimientos", Reg1: "Procedimiento", RegN: "Procedimientos",
    protocolo: "registro del procedimiento", protocolos: "registros de procedimientos", PROTOCOLO: "PROCEDIMIENTO",
    comoPrincipal: "Realizados por mí", comoPrincipalCorto: "realizados por mí", comoPrincipalBreve: "Realizados por mí",
    principal: "realizados", Principal: "Realizado por", principalAbrev: "Por",
    comoAyudante: "Como ayudante", ayudante: "ayudante", Ayudante: "Ayudante", ayudantes: "Ayudante(s)", Ayudantes: "Ayudantes",
    ayudantias: "Ayudantías", cualquierAyudantia: "Cualquier ayudantía", rangoAyudantes: "", comoObservador: "Como observador",
    dxPre: "Indicación / diagnóstico", dxPost: "Diagnóstico posterior",
    graficoTiempo: "Duración por procedimiento (orden cronológico)", sinTiempos: "Sin duraciones registradas para graficar.",
    certificadoTitulo: "CERTIFICADO DE PROCEDIMIENTOS", certificadoSubtitulo: "Registro personal de procedimientos",
    firmaTutor: "Tutor / Jefe de Programa", control: "Control posterior",
    complementar: "🔬 Complementar después (resultado / control)", botonComplementar: "➕ Resultado / control",
    complementoAyuda: "Puedes dejar esto vacío ahora y editarlo cuando llegue el resultado o el control",
    las: "los", una: "un", misma: "mismo", laMisma: "el mismo", estas: "estos", registradas: "registrados", laSiguiente: "el siguiente",
    abrevN: "proc.", comoAyudanteCorto: "como ayudante", todasLas: "todos los",
  },
  formulario: { anestesia: false, sangrado: false, horas: false, lateralidad: true, patologia: true, controlImagen: true },
  camposExtra: [
    { id: "intentos", etiqueta: "N° de intentos", tipo: "numero" },
    { id: "ecoguiado", etiqueta: "Guiado por ecografía", tipo: "opciones", opciones: ["Sí", "No"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  ia: {
    instrucciones: instruccionesExtraccion({
      documento: "registro de procedimiento",
      ejemplos: "'Paracentesis evacuadora', 'Instalación de catéter venoso central yugular derecho', 'Punción lumbar'",
      categorias: CATEGORIAS,
      observaciones: "volumen extraído, muestras enviadas, complicaciones inmediatas",
    }),
    sistema: "Eres un extractor de datos clínicos de registros de procedimientos médicos. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: "Eres un internista cercano y de buen humor que mira la casuística de un colega residente. Escribe 2 o 3 frases como máximo, cálidas, simpáticas y motivadoras: cuánto lleva, en qué va más sólido y una sugerencia amable de qué reforzar. Nada de complicaciones ni cifras de riesgo. Máximo un emoji. Básate SOLO en los datos entregados, no inventes cifras. Sin markdown ni viñetas.",
    resumenPedido: "Analiza esta casuística de logbook de medicina interna y dame conclusiones:",
  },
  textos: {
    procPlaceholder: "Ej: Paracentesis evacuadora",
    procBoxPlaceholder: "Ej: Punción lumbar",
    biopsiaPlaceholder: "Ej: líquido ascítico, recuento celular y cultivo",
    complementoEjemplo: "",
    controlImagenPlaceholder: "Ej: radiografía de tórax post toracocentesis, sin neumotórax",
    controlEvolucionPlaceholder: "Ej: sin dolor ni sangrado en el sitio de punción",
    evolucionRapidaPlaceholder: "Ej: sin complicaciones",
    complicacionPlaceholder: "Ej: neumotórax pequeño, manejo conservador",
    observacionesEtiqueta: "Observaciones (volumen, muestras, intentos…)",
    notaMusculo: "",
  },
};
