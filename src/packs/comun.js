// ============================================================
// VALORES COMPARTIDOS ENTRE PACKS
// Lo quirúrgico (roles, lugares, palabras) lo usan urología, cirugía,
// ginecología, traumatología y el pack general. Los packs no quirúrgicos (anestesia,
// medicina interna) definen los suyos con la misma forma.
// ============================================================

// [id, etiqueta, abreviatura para el certificado]
export const ROLES_QUIRURGICOS = [
  ["cirujano", "Cirujano principal", "Cx"],
  ["primer_ayudante", "1er ayudante", "1º"],
  ["segundo_ayudante", "2do ayudante", "2º"],
  ["tercer_ayudante", "3er ayudante", "3º"],
  ["cuarto_ayudante", "4to ayudante", "4º"],
  ["observador", "Observador", "Obs"],
];
export const ROL_PRINCIPAL_QUIRURGICO = "cirujano";
export const ROLES_AYUDANTE_QUIRURGICOS = ["primer_ayudante", "segundo_ayudante", "tercer_ayudante", "cuarto_ayudante"];

// El primer lugar es el de siempre; `lugarBox` activa los atajos de box.
// [id, etiqueta del botón, etiqueta corta para la lista]
export const LUGARES_QUIRURGICOS = [["pabellon", "🔪 Pabellón", "🔪 Pabellón"], ["box", "🏥 Box / policlínico", "🏥 Box"]];
export const FILTRO_LUGARES_QUIRURGICOS = [["todos", "Pabellón y box"], ["pabellon", "Solo pabellón"], ["box", "Solo box"]];

// Momento de la complicación. Los ids son los que se guardan en la base.
export const MOMENTOS_QUIRURGICOS = {
  intraoperatoria: { boton: "🔪 Intraoperatoria", etiqueta: "Intraoperatoria", corto: "Intraop", plural: "Intraoperatorias", donde: "Ocurridas en pabellón", certificado: "Complicaciones intraoperatorias" },
  postoperatoria: { boton: "🏥 Post-operatoria", etiqueta: "Post-operatoria", corto: "Post-op", plural: "Post-operatorias", donde: "Ocurridas después de la cirugía", certificado: "Post-operatorias" },
  ambas: { etiqueta: "Intra y post-operatoria", corto: "Intra+post" },
};

// Palabras de la pantalla. Cambiarlas aquí cambia todo el logbook.
export const TERMINOS_QUIRURGICOS = {
  reg1: "cirugía", regN: "cirugías", Reg1: "Cirugía", RegN: "Cirugías",
  protocolo: "protocolo operatorio", protocolos: "protocolos operatorios", PROTOCOLO: "PROTOCOLO OPERATORIO",
  comoPrincipal: "Como cirujano principal",      // KPI y certificado
  comoPrincipalCorto: "como cirujano",           // "■ como cirujano", "(3 como cirujano)"
  comoPrincipalBreve: "Como cirujano",           // texto al compartir
  principal: "cirujano",                         // "cirujano 3, ayudante 1"
  Principal: "Cirujano",                         // chip y campo del formulario
  principalAbrev: "Cx",
  comoAyudante: "Como ayudante", ayudante: "ayudante", Ayudante: "Ayudante",
  ayudantes: "Ayudante(s)", Ayudantes: "Ayudantes",
  ayudantias: "Ayudantías", cualquierAyudantia: "Cualquier ayudantía",
  rangoAyudantes: " (1º–4º)",
  comoObservador: "Como observador",
  dxPre: "Diagnóstico preoperatorio", dxPost: "Diagnóstico postoperatorio",
  graficoTiempo: "Tiempo operatorio por cirugía (orden cronológico)",
  sinTiempos: "Sin tiempos operatorios registrados para graficar.",
  certificadoTitulo: "CERTIFICADO DE CASUÍSTICA QUIRÚRGICA",
  certificadoSubtitulo: "Registro personal de actividad quirúrgica",
  firmaTutor: "Tutor / Jefe de Programa",
  control: "Control post-operatorio",
  complementar: "🔬 Complementar después (biopsia / control)",
  botonComplementar: "➕ Biopsia / control",
  complementoAyuda: "Puedes dejar esto vacío ahora y editarlo cuando llegue la biopsia o el control con imagen",
  // Concordancia (cirugía es femenino; procedimiento, masculino).
  las: "las", una: "una", misma: "misma", laMisma: "la misma", estas: "estas", registradas: "registradas", laSiguiente: "la siguiente",
  abrevN: "cx", comoAyudanteCorto: "como ayudante", todasLas: "todas las",
};

// Campos del formulario que no todas las especialidades usan.
export const FORMULARIO_QUIRURGICO = { anestesia: true, sangrado: true, horas: true, lateralidad: true };

// Construye las instrucciones para leer la foto de un registro. Mismo esquema
// para todos los packs: cambian la descripción, los ejemplos y las categorías.
export function instruccionesExtraccion({ documento, ejemplos, categorias, observaciones }) {
  return `Analiza la(s) foto(s) de este ${documento} y extrae los datos en JSON.
Responde SOLO con un objeto JSON válido, sin markdown, sin backticks, sin texto adicional.
Si un dato no aparece en el documento, usa null. NO inventes datos.

Esquema exacto:
{
  "fecha": "YYYY-MM-DD o null",
  "iniciales": "NOMBRE COMPLETO del paciente tal como aparece en el documento (ej: 'Juan Pérez Mora'). Si solo hay iniciales, deja las iniciales. null si no aparece",
  "ficha_clinica": "número de ficha clínica / FC / N° de ficha o null",
  "rut": "RUT del paciente (formato 12.345.678-9) o null",
  "edad": numero o null,
  "sexo": "M" | "F" | null,
  "diagnostico_pre": "diagnóstico o indicación o null",
  "diagnostico_post": "diagnóstico posterior al procedimiento o null",
  "procedimiento": "nombre del procedimiento realizado, estandarizado (ej: ${ejemplos}) o null",
  "categoria": una de ${JSON.stringify(categorias)},
  "lateralidad": "Derecha" | "Izquierda" | "Bilateral" | null,
  "cirujano": "nombre de quien realizó el procedimiento o null",
  "ayudantes": "nombres de quienes ayudaron, separados por coma, o null",
  "anestesia": "tipo de anestesia o sedación o null",
  "hora_inicio": "HH:MM o null",
  "hora_termino": "HH:MM o null",
  "duracion_min": numero de minutos (calculado de las horas si existen) o null,
  "sangrado_ml": numero o null,
  "hallazgos": "hallazgos resumidos o null",
  "tecnica": "resumen breve de la técnica (máx 3 frases) o null",
  "complicacion": true | false,
  "detalles_complicacion": "descripción de la complicación o null",
  "observaciones": "otras observaciones relevantes (${observaciones}) o null"
}
IMPORTANTE: transcribe los datos tal cual aparecen en el documento; no inventes ni completes datos que no estén.`;
}
