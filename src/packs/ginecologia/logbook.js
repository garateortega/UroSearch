// ============================================================
// PACK DE GINECOLOGÍA Y OBSTETRICIA — LOGBOOK
// Primera versión, para que el programa la revise y la ajuste. Conserva los
// ids de rol y lugar del pack general: los registros anteriores se leen igual.
// ============================================================
import { ROL_PRINCIPAL_QUIRURGICO, ROLES_QUIRURGICOS, ROLES_AYUDANTE_QUIRURGICOS, instruccionesExtraccion } from "../comun";

const CATEGORIA_BOX = "Procedimiento de box";
const CATEGORIAS = ["Parto", "Cesárea", "Cirugía obstétrica", "Histerectomía", "Laparoscopía", "Histeroscopía", "Cirugía vaginal y piso pélvico", "Mama", "Ecografía", CATEGORIA_BOX, "Otro"];

// ─── Agrupación de procedimientos ───
// Sobre el nombre SIN tildes y en minúsculas; gana la primera que calce, así que
// lo específico va antes. Un `true` al final: el lado SÍ separa.
const FAMILIAS = [
  // ── PARTO Y PUERPERIO ── (cesárea primero: "cesárea por fórceps frustro")
  [/histerectomia\s*(obstetrica|puerperal|periparto)|cesarea\s*-?\s*histerectomia/,   "Histerectomía obstétrica"],
  [/cesarea/,                                                                         "Cesárea"],
  [/forceps/,                                                                         "Fórceps"],
  [/vacuum|ventosa/,                                                                  "Vacuum"],
  [/version\s*(cefalica\s*)?externa/,                                                 "Versión cefálica externa"],
  [/(extraccion|alumbramiento)\s*manual/,                                             "Extracción manual de placenta"],
  [/revision\s*(instrumental|uterina|de\s*cavidad)/,                                  "Revisión instrumental"],
  [/balon.*(bakri|uterino|intrauterino)|\bbakri\b|taponamiento\s*uterino/,            "Balón de taponamiento uterino"],
  [/b\s*-?\s*lynch|sutura(s)?\s*(uterina\s*)?compresiva/,                             "Sutura uterina compresiva"],
  [/(sutura|reparacion)\s*(de\s*)?(desgarro|episiotomia)|episiorrafia|perineorrafia/, "Reparación perineal"],
  [/cerclaje/,                                                                        "Cerclaje cervical"],
  [/amniocentesis/,                                                                   "Amniocentesis"],
  [/\bparto\b|\bptv\b|\bpvn\b/,                                                       "Parto vaginal"],

  // ── CAVIDAD UTERINA ──
  [/ameu|aspiracion\s*(manual|endouterina|uterina|al\s*vacio)/,                       "AMEU"],
  [/legrado|raspado\s*uterino/,                                                       "Legrado uterino"],
  [/histeroscop/,                                                                     "Histeroscopía"],

  // ── ÚTERO ──
  [/histerectomia.*(radical|wertheim)|wertheim/,                                      "Histerectomía radical"],
  [/histerectomia.*vaginal(?!.*laparosc)/,                                            "Histerectomía vaginal"],
  [/histerectomia.*laparosc|laparosc.*histerectomia|\bhtl\b|\btlh\b/,                 "Histerectomía laparoscópica"],
  [/histerectomia|\bhta\s*(total|abdominal)/,                                         "Histerectomía abdominal"],
  [/miomectomia/,                                                                     "Miomectomía"],

  // ── ANEXOS ──
  [/ligadura\s*tubaria|esterilizacion|salpingoligadura|\blt\b/,                       "Esterilización tubaria"],
  [/salpingo\s*-?\s*(ooforectomia|oforectomia)|anexectomia/,                          "Anexectomía", true],
  [/salpingectomia/,                                                                  "Salpingectomía", true],
  [/salpingostomia|salpingotomia/,                                                    "Salpingotomía", true],
  [/ooforectomia|oforectomia/,                                                        "Ooforectomía", true],
  [/quistectomia/,                                                                    "Quistectomía ovárica", true],
  [/detorsion|destorsion/,                                                            "Detorsión anexial", true],
  [/endometriosis/,                                                                   "Cirugía de endometriosis"],

  // ── PISO PÉLVICO, VAGINA Y VULVA ──
  [/colporrafia|colpoperineo|plastia\s*(anterior|posterior|vaginal)/,                 "Colporrafia"],
  [/\btot\b|\btvt\b|cinta\s*suburetral|sling/,                                        "Cinta suburetral"],
  [/colposacropexia|sacrocolpopexia|promontofijacion/,                                "Colposacropexia"],
  [/colpocleisis/,                                                                    "Colpocleisis"],
  [/bartholin/,                                                                       "Cirugía de glándula de Bartholin"],

  // ── CUELLO UTERINO ──
  [/conizacion|\bleep\b|\basa\s*(leep|diatermica)|cono\s*(leep|frio)/,                "Conización / LEEP"],
  [/colposcop/,                                                                       "Colposcopía"],

  // ── MAMA ──
  [/mastectomia\s*parcial|tumorectomia|cuadrantectomia/,                              "Mastectomía parcial"],
  [/mastectomia/,                                                                     "Mastectomía total"],
  [/ganglio\s*centinela/,                                                             "Ganglio centinela"],

  // ── CONSULTA Y ECOGRAFÍA ──
  [/(retiro|extraccion).*(\bdiu\b|dispositivo\s*intrauterino)/,                       "Retiro de DIU"],
  [/\bdiu\b|dispositivo\s*intrauterino|\bmirena\b/,                                   "Inserción de DIU"],
  [/implante/,                                                                        "Implante anticonceptivo"],
  [/\bpap\b|papanicolau/,                                                             "Papanicolaou"],
  [/biopsia.*endometri|pipelle/,                                                      "Biopsia de endometrio"],
  [/eco\w*.*(transvaginal|ginecolog)/,                                                "Ecografía ginecológica"],
  [/eco\w*.*(obstetric|doppler|morfolog|trimestre|fetal)/,                            "Ecografía obstétrica"],
  [/laparotomia\s*exploradora/,                                                       "Laparotomía exploradora"],
  [/laparoscopia\s*(exploradora|diagnostica)/,                                        "Laparoscopía exploradora"],
];

// Márgenes y peso, solo donde se informan. La extensión va en texto.
function camposPatologia(t) {
  return {
    isup: false, extension: null, musculo: false, etiquetaPeso: "Peso de la pieza (g)",
    peso: /histerectomia|miomectomia|mastectomia|cuadrantectomia|tumorectomia/.test(t),
    margenes: /conizacion|\bleep\b|mastectomia|cuadrantectomia|tumorectomia|vulvectomia|histerectomia.*radical|wertheim/.test(t),
  };
}

export default {
  roles: ROLES_QUIRURGICOS.map((r) => (r[0] === ROL_PRINCIPAL_QUIRURGICO ? [r[0], "Operador principal", "Op."] : r)),
  rolPrincipal: ROL_PRINCIPAL_QUIRURGICO,
  rolesAyudante: ROLES_AYUDANTE_QUIRURGICOS,
  lugares: [["pabellon", "🔪 Pabellón", "🔪 Pabellón"], ["sala_partos", "👶 Sala de partos", "👶 Partos"], ["box", "🏥 Box / policlínico", "🏥 Box"]],
  lugarBox: "box",
  filtroLugares: [["todos", "Todos los lugares"], ["pabellon", "Solo pabellón"], ["sala_partos", "Solo sala de partos"], ["box", "Solo box"]],
  momentos: {
    intraoperatoria: { boton: "⏱️ Durante el procedimiento", etiqueta: "Durante el procedimiento", corto: "Durante", plural: "Durante el procedimiento", donde: "Ocurridas durante el parto o la cirugía", certificado: "Complicaciones durante el procedimiento" },
    postoperatoria: { boton: "🏥 Después", etiqueta: "Posterior al procedimiento", corto: "Después", plural: "Posteriores", donde: "Ocurridas en el puerperio o el postoperatorio", certificado: "Posteriores" },
    ambas: { etiqueta: "Durante y después", corto: "Durante+después" },
  },
  terminos: {
    reg1: "procedimiento", regN: "procedimientos", Reg1: "Procedimiento", RegN: "Procedimientos",
    protocolo: "protocolo", protocolos: "protocolos", PROTOCOLO: "PROTOCOLO",
    comoPrincipal: "Como operador principal", comoPrincipalCorto: "como operador", comoPrincipalBreve: "Como operador",
    principal: "operador", Principal: "Operador", principalAbrev: "Op.",
    comoAyudante: "Como ayudante", ayudante: "ayudante", Ayudante: "Ayudante", ayudantes: "Ayudante(s)", Ayudantes: "Ayudantes",
    ayudantias: "Ayudantías", cualquierAyudantia: "Cualquier ayudantía", rangoAyudantes: " (1º–4º)", comoObservador: "Como observador",
    dxPre: "Diagnóstico / indicación", dxPost: "Diagnóstico posterior",
    graficoTiempo: "Duración por procedimiento (orden cronológico)", sinTiempos: "Sin duraciones registradas para graficar.",
    certificadoTitulo: "CERTIFICADO DE CASUÍSTICA GINECO-OBSTÉTRICA", certificadoSubtitulo: "Registro personal de partos, cirugías y procedimientos",
    firmaTutor: "Tutor / Jefe de Programa", control: "Control posterior",
    complementar: "🔬 Complementar después (biopsia / control)", botonComplementar: "➕ Biopsia / control",
    complementoAyuda: "Puedes dejar esto vacío ahora y editarlo cuando llegue la biopsia o el control",
    las: "los", una: "un", misma: "mismo", laMisma: "el mismo", estas: "estos", registradas: "registrados", laSiguiente: "el siguiente",
    abrevN: "proc.", comoAyudanteCorto: "como ayudante", todasLas: "todos los",
  },
  formulario: { anestesia: true, sangrado: true, horas: true, lateralidad: true, patologia: true, controlImagen: true },
  camposExtra: [
    { id: "edad_gestacional", etiqueta: "Edad gestacional (semanas)", tipo: "numero" },
    { id: "peso_rn_g", etiqueta: "Peso del recién nacido (g)", tipo: "numero" },
    { id: "apgar", etiqueta: "Apgar (1 y 5 minutos)", tipo: "texto" },
    { id: "perine", etiqueta: "Periné", tipo: "opciones", opciones: ["Indemne", "Desgarro grado 1", "Desgarro grado 2", "Desgarro grado 3", "Desgarro grado 4", "Episiotomía"] },
    { id: "supervisor", etiqueta: "Supervisado por", tipo: "texto" },
  ],
  categorias: CATEGORIAS,
  categoriaBox: CATEGORIA_BOX,
  procedimientosBox: ["Inserción de DIU", "Retiro de DIU", "Implante anticonceptivo", "Papanicolaou", "Colposcopía", "Biopsia de endometrio", "Conización / LEEP", "AMEU"],
  familias: FAMILIAS,
  regexOncologica: /tumor|cancer|neoplasia|oncolog|carcinoma|sarcoma|metasta|malign|wertheim|coriocarcinoma/,
  camposPatologia,
  musculoMuestra: [],
  campos: { litiasis: false, prostata: false, isup: false, stoneFree: false },
  cateteres: false,
  ia: {
    instrucciones: instruccionesExtraccion({
      documento: "protocolo de parto, protocolo operatorio o registro de procedimiento gineco-obstétrico",
      ejemplos: "'Parto vaginal', 'Cesárea', 'Histerectomía laparoscópica', 'AMEU'",
      categorias: CATEGORIAS.filter((c) => c !== CATEGORIA_BOX),
      observaciones: "edad gestacional, peso y Apgar del recién nacido, desgarros, piezas enviadas a biopsia",
    }),
    sistema: "Eres un extractor de datos clínicos de protocolos de parto, cirugía y procedimientos gineco-obstétricos. Respondes exclusivamente con JSON válido. No almacenes, registres ni retengas los datos personales de los pacientes que aparezcan en las imágenes.",
    resumenSistema: "Eres un gineco-obstetra cercano y de buen humor que mira la casuística de un colega residente. Escribe 2 o 3 frases como máximo, cálidas, simpáticas y motivadoras: cuánto lleva, en qué va más sólido y una sugerencia amable de qué reforzar. Nada de complicaciones ni cifras de riesgo. Máximo un emoji. Básate SOLO en los datos entregados, no inventes cifras. Sin markdown ni viñetas.",
    resumenPedido: "Analiza esta casuística de logbook de ginecología y obstetricia y dame conclusiones:",
  },
  textos: {
    procPlaceholder: "Ej: Cesárea",
    procBoxPlaceholder: "Ej: Inserción de DIU",
    biopsiaPlaceholder: "Ej: leiomioma uterino / restos ovulares",
    complementoEjemplo: "",
    controlImagenPlaceholder: "Ej: ecografía transvaginal, cavidad vacía",
    controlEvolucionPlaceholder: "Ej: herida sana, afebril, loquios normales",
    evolucionRapidaPlaceholder: "Ej: puerperio fisiológico",
    complicacionPlaceholder: "Ej: inercia uterina, cedió con uterotónicos",
    observacionesEtiqueta: "Observaciones (recién nacido, muestras, biopsias…)",
    notaMusculo: "",
  },
};
