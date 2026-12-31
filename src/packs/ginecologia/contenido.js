// Contenido de la Biblioteca para ginecología y obstetricia: scores, fichas y
// temas de mapas. Propuesta aprobada por Sebastián; las dosis salen de la guía
// internacional que se cita en `fuente` de cada ficha.
import { INFUSION } from "../infusion";
const SI_NO = (puntos) => [["No", 0], ["Sí", puntos]];

// ─── Edad gestacional ───
// Fechas "AAAA-MM-DD" contadas en días UTC, para que el cambio de hora no mueva un día.
const DIA = 86400000;
const aDias = (f) => { const t = Date.parse(f + "T00:00:00Z"); return Number.isNaN(t) ? null : Math.round(t / DIA); };
const aFecha = (d) => new Date(d * DIA).toISOString().slice(0, 10).split("-").reverse().join("-");
// Desde la última regla (dias0 = 0) o desde una ecografía (dias0 = edad ese día).
export function edadGestacional({ fecha, dias0 = 0, hoy }) {
  const f = aDias(fecha), h = aDias(hoy);
  if (f === null || h === null) return null;
  const inicio = f - dias0, dias = h - inicio;
  if (dias < 0) return { error: "La fecha es posterior al día del cálculo" };
  if (dias > 308) return { error: "Da más de 44 semanas: revisa las fechas" };
  return { dias, texto: `${Math.floor(dias / 7)}+${dias % 7} semanas`, fpp: aFecha(inicio + 280) };
}

// ─── Monitoreo fetal (ACOG, tres categorías) ───
// Índices de las opciones de cada grupo, en el orden de `grupos`.
export function categoriaMonitoreo([sinusoidal, basal, variab, desac, acel]) {
  if (sinusoidal === 1) return "III";
  if (variab === 0 && (basal === 1 || desac === 2 || desac === 3)) return "III";
  if (basal === 0 && variab === 2 && desac === 0 && acel !== 2) return "I";
  return "II";
}

// ─── HELLP (Tennessee / Mississippi) ───
export function claseHellp({ plaq, ast, ldh }) {
  if (ldh >= 600) {
    if (plaq <= 50 && ast >= 70) return "Clase 1";
    if (plaq <= 100 && ast >= 70) return "Clase 2";
    if (plaq > 100 && plaq <= 150 && ast >= 40) return "Clase 3";
  }
  return ldh >= 600 || ast >= 70 || plaq <= 100 ? "Incompleto" : "Sin criterios";
}

// ─── RMI I ───
const HALLAZGOS_RMI = ["multi", "solida", "metastasis", "ascitis", "bilateral"];
export function rmi({ ca125, menopausia, ...h }) {
  const n = HALLAZGOS_RMI.filter((k) => h[k]).length;
  return Math.round((n === 0 ? 0 : n === 1 ? 1 : 3) * (menopausia ? 3 : 1) * ca125);
}

export const SCORES = [
  {
    id: "edadgest", nombre: "Edad gestacional y parto", desc: "Por última regla o por ecografía, con fecha probable de parto", tipo: "gestacion",
    calcular: edadGestacional,
    fuente: "Fecha probable de parto: 280 días desde el primer día de la última regla. Si hay ecografía del primer trimestre, úsala cuando la fecha de la última regla es dudosa o no concuerda.",
  },
  {
    id: "bishop", nombre: "Bishop", desc: "Condiciones del cuello antes de inducir el parto", tipo: "grupos", max: 13,
    grupos: [
      ["Dilatación", [["Cerrado", 0], ["1 a 2 cm", 1], ["3 a 4 cm", 2], ["≥ 5 cm", 3]]],
      ["Borramiento", [["0 a 30 %", 0], ["40 a 50 %", 1], ["60 a 70 %", 2], ["≥ 80 %", 3]]],
      ["Altura de la presentación", [["−3", 0], ["−2", 1], ["−1 o 0", 2], ["+1 o +2", 3]]],
      ["Posición del cuello", [["Posterior", 0], ["Media", 1], ["Anterior", 2]]],
      ["Consistencia", [["Firme", 0], ["Media", 1], ["Blanda", 2]]],
    ],
    interpretar: (s) => s > 8 ? "9 o más: favorable. La probabilidad de parto vaginal es similar a la del trabajo de parto espontáneo" : s <= 5 ? "5 o menos: desfavorable. Probablemente necesita maduración cervical" : "6 a 8: intermedio. Decidir según el caso",
    fuente: "Bishop, 1964. Cortes: American Family Physician 2022.",
  },
  {
    id: "apgar", nombre: "Apgar", desc: "Estado del recién nacido al minuto y a los 5 minutos", tipo: "grupos", max: 10,
    grupos: [
      ["Frecuencia cardíaca", [["Ausente", 0], ["< 100 por minuto", 1], ["≥ 100 por minuto", 2]]],
      ["Esfuerzo respiratorio", [["Ausente", 0], ["Lento o irregular", 1], ["Llanto vigoroso", 2]]],
      ["Tono muscular", [["Flácido", 0], ["Alguna flexión", 1], ["Movimiento activo", 2]]],
      ["Respuesta a estímulos", [["Sin respuesta", 0], ["Mueca", 1], ["Llanto, tos o estornudo", 2]]],
      ["Color", [["Azul o pálido", 0], ["Cuerpo rosado, extremidades azules", 1], ["Completamente rosado", 2]]],
    ],
    interpretar: (s) => s >= 7 ? "7 a 10: tranquilizador" : s >= 4 ? "4 a 6: moderadamente anormal. Repetir cada 5 minutos hasta los 20" : "0 a 3: bajo. Repetir cada 5 minutos hasta los 20",
    fuente: "Apgar, 1953. La reanimación no espera al puntaje y no se decide con él. Por sí solo no diagnostica asfixia ni predice daño neurológico.",
  },
  {
    id: "monitoreo", nombre: "Monitoreo fetal intraparto", desc: "Categorías I, II y III (ACOG 2025)", tipo: "grupos",
    grupos: [
      ["¿Patrón sinusoidal?", [["No", 0], ["Sí", 0]]],
      ["Línea de base (latidos por minuto)", [["110 a 160", 0], ["< 110", 0], ["> 160", 0]]],
      ["Variabilidad", [["Ausente", 0], ["Mínima (5 o menos)", 0], ["Moderada (6 a 25)", 0], ["Marcada (más de 25)", 0]]],
      ["Desaceleraciones (elige la más grave)", [["Ninguna, o solo precoces", 0], ["Tardías o variables, no recurrentes", 0], ["Variables recurrentes", 0], ["Tardías recurrentes", 0], ["Prolongada, de 2 a 10 minutos", 0]]],
      ["Aceleraciones", [["Presentes", 0], ["Ausentes, sin haber estimulado", 0], ["Ausentes tras estimulación fetal", 0]]],
    ],
    resultado: (sel) => "Categoría " + categoriaMonitoreo(sel),
    interpretar: (_s, _p, sel) => ({
      I: "Normal. Seguir con el control habitual",
      II: "Indeterminada. Evaluar causa, corregir y reevaluar. Son de mayor riesgo: variabilidad ausente o mínima sin explicación, taquicardia nueva, desaceleraciones recurrentes o más de una prolongada",
      III: "Anormal. Reanimación intrauterina inmediata; si no se corrige, parto expedito por la vía más rápida y segura",
    })[categoriaMonitoreo(sel)],
    fuente: "ACOG Clinical Practice Guideline n.º 22, octubre 2025. Recurrentes: en la mitad o más de las contracciones. Corregir hipotensión, cambiar de posición, bajar o suspender oxitocina. No se recomienda oxígeno materno de rutina si la madre no tiene hipoxemia.",
  },
  {
    id: "shockobs", nombre: "Índice de shock obstétrico", desc: "Pulso dividido por presión sistólica en hemorragia", tipo: "numeros",
    campos: [
      { id: "fc", label: "Pulso", unidad: "por minuto", min: 20, max: 250 },
      { id: "pas", label: "Presión sistólica", unidad: "mmHg", min: 30, max: 260 },
    ],
    calcular: ({ fc, pas }) => Math.round((fc / pas) * 100) / 100,
    interpretar: (v) => v >= 1.7 ? "1,7 o más: alta probabilidad de desenlace adverso" : v >= 1.4 ? "1,4 o más: intervención urgente" : v >= 0.9 ? "0,9 o más: inestabilidad. Pedir ayuda y activar el manejo de hemorragia" : "Menor de 0,9: no descarta hemorragia. Medir el sangrado y repetir",
    fuente: "Cortes: El Ayadi, PLoS One 2016 (mujeres con shock hipovolémico obstétrico). FIGO 2022 usa 0,9 como señal de alerta.",
  },
  {
    id: "hellp", nombre: "Síndrome HELLP", desc: "Criterios de laboratorio y clase de Mississippi", tipo: "numeros",
    campos: [
      { id: "plaq", label: "Plaquetas (en miles: 85.000 se escribe 85)", unidad: "miles/mm³", min: 1, max: 900 },
      { id: "ast", label: "AST o ALT, la más alta", unidad: "U/L", min: 1, max: 20000 },
      { id: "ldh", label: "LDH", unidad: "U/L", min: 50, max: 20000 },
    ],
    calcular: claseHellp,
    interpretar: (v) => ({
      "Clase 1": "Plaquetas de 50.000 o menos, con hemólisis y daño hepático. Cumple también los criterios de Tennessee",
      "Clase 2": "Plaquetas entre 50.000 y 100.000. Cumple también los criterios de Tennessee",
      "Clase 3": "Plaquetas entre 100.000 y 150.000: forma leve o inicial. Repetir exámenes seguido",
      "Incompleto": "Cumple solo parte de los criterios. Puede ser un HELLP en evolución: repetir exámenes y buscar otras causas",
      "Sin criterios": "Con estos valores no cumple criterios. Repetir si la sospecha persiste",
    })[v],
    fuente: "Haram, BMC Pregnancy Childbirth 2009. Confirmar hemólisis con frotis y bilirrubina. Diferenciar de hígado graso agudo del embarazo y de microangiopatías trombóticas.",
  },
  {
    id: "omqsofa", nombre: "Sepsis materna (omqSOFA)", desc: "Tamizaje rápido adaptado al embarazo", tipo: "checks",
    factores: ["Presión sistólica ≤ 90 mmHg", "Frecuencia respiratoria ≥ 25 por minuto", "Compromiso de conciencia: cualquier estado distinto de alerta"],
    interpretar: (s) => s >= 2 ? `${s} de 3: sospechar sepsis. Lactato, cultivos, antibiótico dentro de 1 hora y buscar falla de órganos` : `${s} de 3: no descarta sepsis. Si la sospecha clínica es alta, actuar igual`,
    fuente: "SOMANZ 2017. SMFM 2023 recomienda no usar una sola herramienta de tamizaje: qSOFA tiene baja sensibilidad en embarazadas.",
  },
  {
    id: "riesgope", nombre: "Riesgo de preeclampsia", desc: "¿Corresponde aspirina en dosis baja?", tipo: "pesos",
    items: [
      ["Preeclampsia en un embarazo anterior", 2], ["Embarazo múltiple", 2], ["Hipertensión crónica", 2], ["Diabetes tipo 1 o 2 previa al embarazo", 2], ["Enfermedad renal", 2], ["Enfermedad autoinmune (lupus, síndrome antifosfolípidos)", 2],
      ["Nuliparidad", 1], ["IMC > 30 antes del embarazo", 1], ["Madre o hermana con preeclampsia", 1], ["Edad ≥ 35 años", 1], ["Fecundación in vitro", 1], ["Recién nacido previo de bajo peso, mal resultado previo, o más de 10 años desde el último embarazo", 1], ["Nivel socioeconómico bajo", 1],
    ],
    interpretar: (s) => s >= 2 ? "Corresponde ofrecer aspirina: 1 factor alto, o 2 o más moderados" : s === 1 ? "1 factor moderado: no cumple el criterio. Decidir caso a caso" : "Sin factores marcados: no se recomienda aspirina",
    fuente: "USPSTF 2021. Los factores altos valen 2 y los moderados 1: es solo una forma de sumarlos aquí. Con 2 moderados la evidencia es menor. Aspirina 81 mg al día (rango estudiado: 60 a 150 mg), después de las 12 semanas e idealmente antes de las 16.",
  },
  {
    id: "tromboemb", nombre: "Riesgo de trombosis", desc: "Embarazo y puerperio: ¿corresponde heparina?", tipo: "pesos",
    // Tercer dato: factores que se excluyen entre sí (marcar uno quita el otro).
    items: [
      ["Trombosis previa, salvo un episodio único por cirugía mayor", 4, "previa"], ["Trombosis previa provocada por cirugía mayor", 3, "previa"],
      ["Trombofilia de alto riesgo", 3, "trombofilia"], ["Trombofilia de bajo riesgo, sin trombosis", 1, "trombofilia"],
      ["Comorbilidad: cáncer, insuficiencia cardíaca, lupus activo, enfermedad inflamatoria intestinal o articular, síndrome nefrótico, diabetes tipo 1 con nefropatía, drepanocitosis o drogas endovenosas", 3],
      ["Familiar de primer grado con trombosis no provocada o por estrógenos", 1],
      ["Edad > 35 años", 1],
      ["IMC 30 a 39", 1, "imc"], ["IMC 40 a 49", 2, "imc"], ["IMC ≥ 50", 4, "imc"],
      ["Paridad ≥ 3", 1], ["Tabaquismo", 1], ["Várices importantes", 1],
      ["Preeclampsia en este embarazo", 1], ["Reproducción asistida (solo antes del parto)", 1], ["Embarazo múltiple", 1],
      ["Cesárea en trabajo de parto", 2, "parto"], ["Cesárea electiva", 1, "parto"], ["Parto instrumental medio o rotacional", 1, "parto"],
      ["Trabajo de parto prolongado (> 24 horas)", 1], ["Hemorragia posparto > 1 litro o transfusión", 1], ["Parto prematuro (< 37 semanas)", 1], ["Mortinato en este embarazo", 1],
      ["Cirugía en el embarazo o puerperio (no cuenta la reparación perineal)", 4], ["Hiperémesis", 3], ["Hiperestimulación ovárica", 4], ["Infección sistémica con antibiótico endovenoso u hospitalización", 4], ["Inmovilidad o deshidratación", 4],
    ],
    interpretar: (s) => (s >= 4 ? "Embarazo: considerar heparina desde el primer trimestre" : s === 3 ? "Embarazo: considerar heparina desde las 28 semanas" : "Embarazo: bajo el umbral") + ". " + (s >= 2 ? "Puerperio: considerar heparina por al menos 10 días" : "Puerperio: bajo el umbral; movilización precoz e hidratación"),
    fuente: "RCOG 37a con la tabla corregida de su declaración vigente; anuncia una nueva edición para 2027. Toda hospitalización: considerar heparina. Factor transitorio: mientras dure y 7 días más. IMC ≥ 50: todo el embarazo y 6 semanas posparto. Enoxaparina diaria: 40 mg si pesa < 100 kg, 60 mg de 100 a 129, 80 mg de 130 a 169, y 0,6 mg/kg desde 170. Evaluar antes el riesgo de sangrado y la función renal.",
  },
  {
    id: "rmi", nombre: "Índice de riesgo de malignidad", desc: "Masa anexial: RMI I = ecografía × menopausia × CA-125", tipo: "numeros",
    campos: [{ id: "ca125", label: "CA-125", unidad: "U/mL", min: 0, max: 100000 }],
    opciones: [
      { id: "menopausia", label: "Posmenopáusica: más de 1 año sin regla, o más de 50 años con histerectomía" },
      { id: "multi", label: "Ecografía: quiste multilocular" }, { id: "solida", label: "Ecografía: áreas sólidas" }, { id: "metastasis", label: "Ecografía: metástasis" }, { id: "ascitis", label: "Ecografía: ascitis" }, { id: "bilateral", label: "Ecografía: lesiones bilaterales" },
    ],
    calcular: rmi,
    interpretar: (v) => v >= 250 ? "250 o más: derivar a equipo de ginecología oncológica" : v >= 200 ? "200 a 249: bajo el corte de NICE, pero otras guías derivan desde 200" : "Menor de 200: riesgo bajo. No descarta cáncer, sobre todo en estadios iniciales",
    fuente: "NICE CG122 y HTG453. Sin hallazgos ecográficos el índice es 0, aunque el CA-125 esté elevado: revisar el caso igual. El CA-125 también sube con endometriosis, miomas, infección y embarazo.",
  },
];

const OBST = "Urgencias obstétricas", GINE = "Urgencias ginecológicas";

export const CIRUGIAS = [
  {
    id: "go-hpp", tipo: "crisis", titulo: "Hemorragia Posparto", categoria: OBST,
    descripcion: "Medir el sangrado, no estimarlo a ojo. La OMS pide actuar desde 300 mL si hay signos vitales alterados, con un paquete de medidas simultáneas.",
    reconocer: ["Sangrado ≥ 300 mL con pulso o presión alterados, o ≥ 500 mL aunque estén normales", "Medir con bolsa graduada y pesar compresas, sobre todo en las primeras 2 horas", "Índice de shock (pulso dividido por sistólica) ≥ 0,9", "Buscar la causa: tono, trauma, tejido retenido o trombina (coagulopatía)", "La presión puede ser normal hasta una pérdida importante"],
    actuar: ["Pedir ayuda y activar el protocolo de hemorragia. Hacer todo lo que sigue a la vez", "Masaje uterino y vaciar la vejiga", "Oxitocina: 10 UI intramuscular, o infusión de 20 a 40 UI en 1 litro de cristaloide. No pasar bolos endovenosos rápidos", "Ácido tranexámico 1 g endovenoso en 10 minutos, dentro de las 3 horas del parto. Repetir 1 g si sigue sangrando a los 30 minutos", "Dos vías venosas gruesas, cristaloides tibios, hemograma, coagulación con fibrinógeno y pruebas cruzadas", "Revisar placenta, cuello, vagina y periné; reparar o extraer restos", "Si no cede: metilergonovina 0,2 mg intramuscular, que se puede repetir cada 2 a 4 horas. Contraindicada en hipertensión", "Alternativas: misoprostol 800 mcg sublingual, o carboprost 0,25 mg intramuscular cada 15 a 90 minutos, máximo 8 dosis. Carboprost contraindicado en asma", "Refractaria: compresión bimanual o aórtica mientras se escala. Balón solo en atonía, con pabellón y sangre disponibles", "Cirugía sin demora: suturas compresivas, ligadura vascular o histerectomía. Embolización si está disponible y la paciente lo permite"],
    despues: ["Vigilancia estrecha en unidad con monitoreo", "Evaluar heparina cuando el sangrado esté controlado", "Controlar hemoglobina y tratar la anemia con hierro", "Registrar horas, volumen medido y fármacos", "Explicar lo ocurrido a la paciente y dejar plan para el próximo embarazo", "Prevención en todo parto: oxitocina 10 UI intramuscular o endovenosa, o carbetocina 100 mcg"],
    fuente: "OMS/FIGO/ICM, octubre 2025 (diagnóstico, paquete de medidas y prevención). Dosis de tratamiento: resumen de guías de FIGO 2022 y ensayo WOMAN.",
  },
  {
    id: "go-preeclampsia", tipo: "crisis", titulo: "Preeclampsia Severa y Eclampsia", categoria: OBST,
    descripcion: "Presión de 160/110 mmHg que persiste 15 minutos es una emergencia: tratar lo antes posible, a más tardar en 30 a 60 minutos. También ocurre en el puerperio.",
    reconocer: ["Presión ≥ 140/90 mmHg después de las 20 semanas, con proteinuria o daño de órganos", "Severa si presión ≥ 160/110 mmHg", "Severa si plaquetas < 100.000, transaminasas al doble, creatinina > 1,1 mg/dL o duplicada", "Severa si edema pulmonar, cefalea que no cede, alteración visual o dolor epigástrico intenso", "Eclampsia: convulsión sin otra causa. Puede ser el primer signo", "Hemograma, creatinina, transaminasas, LDH, relación proteína/creatinina en orina y evaluación fetal"],
    actuar: ["Labetalol endovenoso 20 mg en 2 minutos; si a los 10 minutos sigue ≥ 160/110, 40 mg y luego 80 mg. Evitar en asma y bradicardia", "O hidralazina endovenosa 5 a 10 mg en 2 minutos; repetir 10 mg a los 20 minutos", "O nifedipino oral de liberación inmediata 10 mg; si persiste, 20 mg a los 20 minutos y otros 20 mg. Es la opción sin vía venosa", "Meta: 130 a 150 / 80 a 100 mmHg. No bajar más, por la perfusión placentaria", "Sulfato de magnesio: carga de 4 a 6 g endovenosa en 20 a 30 minutos, luego 1 a 2 g por hora", "Sin vía venosa: magnesio 10 g intramuscular (5 g en cada glúteo) y 5 g cada 4 horas", "Convulsión: vía aérea, decúbito lateral y oxígeno. Si repite, 2 a 4 g más de magnesio en 5 a 15 minutos", "Vigilar reflejos, frecuencia respiratoria y diuresis. Sin reflejos o respiración lenta: suspender el magnesio y dar gluconato de calcio", "Falla renal: reducir la mantención de magnesio y medir niveles", "Restringir líquidos: riesgo de edema pulmonar"],
    despues: ["Desde las 34 semanas con criterios de severidad: estabilizar y luego interrumpir. No retrasar por corticoides", "Antes de las 34 semanas: manejo expectante solo en centro con cuidados maternos y neonatales; interrumpir si se deteriora", "Desde las 37 semanas sin criterios de severidad: interrumpir", "Mantener magnesio hasta 24 horas después del parto", "Controlar la presión en el puerperio: puede subir después del alta", "HELLP: mismo manejo. No hay evidencia suficiente para dar corticoides con ese fin", "Próximo embarazo: aspirina. Control cardiovascular a largo plazo"],
    fuente: "ACOG 222 (2020, reafirmado en 2026); algoritmo ACOG 2023 para antihipertensivos y magnesio; NICE NG133 para la convulsión recurrente.",
  },
  {
    id: "go-distocia", tipo: "crisis", titulo: "Distocia de Hombros", categoria: OBST,
    descripcion: "La cabeza sale y los hombros no, pese a una tracción suave. Hay pocos minutos: el riesgo de daño por hipoxia es bajo si el cuerpo sale antes de 5.",
    reconocer: ["La cabeza se retrae contra el periné (signo de la tortuga)", "Los hombros no salen con tracción axial suave", "Riesgo: macrosomía, diabetes, obesidad, distocia previa, parto instrumental o prolongado", "La mayoría de los factores predice mal: estar preparado en todo parto"],
    actuar: ["Declarar la emergencia, pedir ayuda (obstetra, matrona, neonatología, anestesia) y anotar la hora", "Pedir que deje de pujar", "McRoberts: cama plana, glúteos al borde y muslos en hiperflexión sobre el abdomen", "Presión suprapúbica desde el lado del dorso fetal, con tracción axial de rutina", "Episiotomía solo si hace falta para que entre la mano completa", "Sacar el brazo posterior: mano al sacro, tomar la muñeca y extraer en línea recta", "O rotación interna: presionar la cara anterior del hombro posterior para llevarlo al diámetro oblicuo", "Posición de manos y rodillas, si la paciente puede moverse", "Último recurso: fracturar la clavícula, reposicionar la cabeza y cesárea, o sinfisiotomía", "NO tirar con fuerza ni girar la cabeza. NO presionar el fondo uterino"],
    despues: ["Anticipar hemorragia posparto y buscar desgarros", "Evaluar al recién nacido: plexo braquial, clavícula y húmero", "Gases de cordón y Apgar", "Registrar hora de salida de cabeza y cuerpo, maniobras y orden, y qué hombro era el anterior", "Explicar a la familia y dejar plan para el próximo parto"],
    fuente: "Guía de NHS Lanarkshire, febrero 2026, basada en RCOG n.º 42. RCOG publicó una tercera edición en 2026 que no se pudo leer completa.",
  },
  {
    id: "go-cordon", tipo: "crisis", titulo: "Prolapso de Cordón", categoria: OBST,
    descripcion: "Cordón por debajo de la presentación con membranas rotas. Lo primero es aliviar la compresión mientras se prepara el parto.",
    reconocer: ["Cordón visible o palpable en el tacto vaginal", "Bradicardia o desaceleraciones variables poco después de romper membranas", "Riesgo: presentación alta, podálica o transversa, prematurez, polihidroamnios, segundo gemelar", "Si no se palpa el pulso del cordón, confirmar latidos con ecografía"],
    actuar: ["Pedir ayuda: obstetricia, anestesia, neonatología y pabellón", "Elevar la presentación con los dedos en la vagina y mantenerlos ahí", "Posición genupectoral. En traslado: decúbito lateral izquierdo con almohada bajo la cadera", "Suspender la oxitocina", "Tocar el cordón lo menos posible. No reintroducirlo sobre la presentación", "Si el parto va a demorar: llenar la vejiga con 500 mL de suero fisiológico por sonda y pinzar. Vaciarla antes del parto", "Considerar un tocolítico, como terbutalina 250 mcg subcutánea, si persiste la bradicardia", "Sin dilatación completa: cesárea. Categoría 1 (idealmente dentro de 30 minutos) si el monitoreo está alterado", "Dilatación completa: parto instrumental solo si será rápido y seguro", "Evitar intentos repetidos de anestesia regional"],
    despues: ["Equipo neonatal presente en el parto", "Gases de arteria y vena del cordón", "Registrar horas y maniobras", "Explicar lo ocurrido a la paciente y su familia"],
    fuente: "RCOG n.º 50 (2014, extendida hasta 2026), leída a través de la guía de NHS Scotland. NICE NG192 para la urgencia de la cesárea.",
  },
  {
    id: "go-hemorragia-anteparto", tipo: "crisis", titulo: "Desprendimiento y Placenta Previa", categoria: OBST,
    descripcion: "Sangrado de la segunda mitad del embarazo. NO hacer tacto vaginal hasta descartar placenta previa con ecografía.",
    reconocer: ["Desprendimiento: dolor continuo, útero tenso o leñoso y sangrado variable. Puede estar oculto", "Placenta previa: sangrado rojo sin dolor, útero blando, presentación alta", "Vasa previa: sangrado al romper membranas con deterioro fetal inmediato", "El desprendimiento es un diagnóstico clínico: la ecografía no detecta 3 de cada 4", "Ecografía para ubicar la placenta si no se conoce", "Riesgo de desprendimiento: episodio previo, preeclampsia, tabaco, cocaína, trauma"],
    actuar: ["Primero estabilizar a la madre: vía aérea, dos vías gruesas, volumen y sangre", "Hemograma, grupo y pruebas cruzadas; coagulación con fibrinógeno si el sangrado es mayor", "Monitoreo fetal cuando la madre esté estable", "Especuloscopía para ver el origen, una vez descartada placenta previa", "Compromiso materno o fetal: parto inmediato, en general por cesárea, salvo parto vaginal inminente", "Muerte fetal con madre estable: preferir la vía vaginal", "Madre y feto estables antes de las 37 semanas: manejo expectante hospitalizada mientras sangre", "Corticoides si hay riesgo de parto prematuro", "No usar tocolíticos en desprendimiento, sangrado mayor, inestabilidad ni compromiso fetal", "Paciente Rh negativo: inmunoglobulina anti-D, con dosis según prueba de Kleihauer si está disponible"],
    despues: ["Anticipar hemorragia posparto: uterotónicos preparados", "Vigilar coagulopatía y falla renal", "Placenta previa: planificar cesárea y descartar acretismo si tiene cesárea previa", "Si el embarazo sigue: control de alto riesgo con ecografías de crecimiento"],
    fuente: "RCOG n.º 63 (2011): es antigua, pero no se encontró una edición más nueva.",
  },
  {
    id: "go-sepsis", tipo: "crisis", titulo: "Sepsis Materna", categoria: OBST,
    descripcion: "Falla de órganos por infección en el embarazo, parto, posaborto o puerperio. Puede no haber fiebre. El retraso en tratar es la causa evitable más frecuente.",
    reconocer: ["Falla de órganos sin explicación con infección posible, haya o no fiebre", "Alerta: temperatura < 36 o ≥ 38 °C, pulso > 100, frecuencia respiratoria > 24, leucocitos > 15.000 o < 4.000", "Focos: corioamnionitis, endometritis, aborto séptico, herida, riñón, pulmón y mama", "Corioamnionitis: ≥ 39 °C una vez, o 38 a 38,9 °C por 30 minutos, más leucocitosis, taquicardia fetal o secreción purulenta", "Estreptococo grupo A: dolor desproporcionado, deterioro rápido, puerperio", "Lactato > 2 mmol/L. En trabajo de parto puede subir sin sepsis"],
    actuar: ["Cultivos, incluidos hemocultivos, sin retrasar el antibiótico", "Antibiótico dentro de 1 hora si hay shock o alta probabilidad; dentro de 3 si no hay shock", "Foco desconocido, adquirida en la comunidad: ampicilina 2 g cada 6 horas MÁS gentamicina 4 a 7 mg/kg la primera dosis MÁS metronidazol 500 mg cada 12 horas", "Corioamnionitis: ampicilina más gentamicina. Si va a cesárea, agregar clindamicina o metronidazol", "Endometritis: ampicilina, gentamicina y metronidazol, o ceftriaxona 2 g al día más metronidazol 500 mg cada 12 horas", "Sospecha de estreptococo grupo A: agregar clindamicina 600 mg cada 8 horas", "Cristaloide balanceado 1 a 2 litros en las primeras 3 horas; en shock hasta 30 mL/kg, individualizando por riesgo de edema pulmonar", "Noradrenalina si persiste la hipotensión, con meta inicial de PAM 65 mmHg", "Shock con noradrenalina ≥ 0,25 mcg/kg/min por 4 horas: hidrocortisona 200 mg al día", "Controlar el foco temprano. Corioamnionitis: ir al parto, por la vía que indique la obstetricia"],
    despues: ["Unidad crítica si requiere vasopresores o tiene falla de órganos", "Monitoreo fetal si es viable. El parto se decide por causa obstétrica, no solo por la sepsis", "Heparina profiláctica y glicemia bajo 180 mg/dL", "Ajustar antibiótico con cultivos. Sin mejoría a las 48 horas: buscar absceso, restos o tromboflebitis pélvica", "Avisar al equipo neonatal"],
    fuente: "SMFM n.º 67 (2023). Dosis del esquema empírico: SOMANZ 2017; endometritis: Baylor College of Medicine 2026. Adaptar a la resistencia local y a la función renal.",
  },
  {
    id: "go-parto-prematuro", tipo: "crisis", titulo: "Trabajo de Parto Prematuro", categoria: OBST,
    descripcion: "Contracciones con cambios del cuello antes de las 37 semanas. La tocólisis sirve para ganar tiempo para corticoides y traslado, no para prolongar el embarazo.",
    reconocer: ["Contracciones regulares con modificación cervical, antes de las 37 semanas", "Especuloscopía primero: descartar rotura de membranas. Si se pedirá fibronectina, tomarla antes del tacto", "Desde las 30 semanas, cuello > 15 mm por ecografía transvaginal: parto prematuro poco probable", "Hasta las 29+6 semanas: tratar según la clínica", "Buscar la causa: infección urinaria, corioamnionitis, desprendimiento, polihidroamnios"],
    actuar: ["Corticoides entre 24+0 y 33+6 semanas: betametasona 12 mg intramuscular, 2 dosis separadas por 24 horas", "Alternativa: dexametasona 6 mg intramuscular cada 12 horas, 4 dosis", "Entre 34+0 y 35+6 semanas: considerar corticoides caso a caso", "Tocólisis entre 26+0 y 33+6 semanas con membranas íntegras: nifedipino 20 mg oral, luego 10 a 20 mg 3 a 4 veces al día según dinámica. Considerarla desde las 24+0", "Si no puede usar nifedipino: atosibán. No usar betamiméticos", "No frenar el parto si hay infección, desprendimiento, compromiso fetal o materno", "Neuroprotección si el parto ocurrirá dentro de 24 horas: sulfato de magnesio 4 g en 15 minutos, luego 1 g por hora hasta el parto o máximo 24 horas", "Magnesio: ofrecer entre 24+0 y 29+6 semanas; considerar entre 30+0 y 33+6", "Trasladar en útero a un centro con neonatología adecuada", "Profilaxis de estreptococo grupo B en el trabajo de parto, según pauta local"],
    despues: ["Vigilar reflejos, presión y respiración con magnesio, al menos cada 4 horas", "Un solo curso de rescate de corticoides si pasaron más de 7 días, está bajo las 34 semanas y el parto es inminente. No más de 2 cursos", "Sin parto a las 48 horas: suspender tocólisis y reevaluar", "Próximo embarazo: medir cuello entre las 16 y 24 semanas; progesterona o cerclaje si mide 25 mm o menos"],
    fuente: "NICE NG25 (2015, actualizada en 2022). Corticoides: OMS 2022. La dosis de nifedipino viene de un resumen británico, no de la guía: confirmar con tu pauta local.",
  },
  {
    id: "go-rpm", tipo: "crisis", titulo: "Rotura Prematura de Membranas", categoria: "Sala",
    descripcion: "Rotura antes de iniciar el trabajo de parto. La conducta depende de las semanas y de que no haya infección. Evitar el tacto vaginal.",
    reconocer: ["Salida de líquido, con acúmulo en la vagina en la especuloscopía estéril", "En duda: pH vaginal, cristalización o prueba de proteínas amnióticas. Sangre y semen dan falsos positivos", "Evitar el tacto salvo parto activo: aumenta la infección", "Buscar infección: fiebre, taquicardia materna o fetal, dolor uterino, líquido de mal olor", "Descartar prolapso de cordón, desprendimiento y compromiso fetal", "Cultivo vaginal y rectal para estreptococo grupo B"],
    actuar: ["Infección, desprendimiento o compromiso fetal: ir al parto, a cualquier edad gestacional", "Desde las 37 semanas: ir al parto, con inducción si no hay contraindicación", "34+0 a 36+6 semanas: parto o manejo expectante, decidido con la paciente", "24+0 a 33+6 semanas: hospitalizar y manejo expectante, con corticoides y antibiótico", "Antibiótico de latencia: ampicilina 2 g endovenosa cada 6 horas MÁS eritromicina 250 mg endovenosa cada 6 horas por 48 horas", "Luego amoxicilina 250 mg cada 8 horas MÁS eritromicina 333 mg cada 8 horas por vía oral, hasta completar 7 días", "Si no hay eritromicina: azitromicina 1 g oral en dosis única en su reemplazo", "NO usar amoxicilina/ácido clavulánico: se asocia a enterocolitis necrotizante", "Neuroprotección con magnesio si el parto es inminente antes de las 32 semanas", "Antes de las 23 a 24 semanas: consejería, junto a neonatología"],
    despues: ["Controlar temperatura, pulso, dolor, líquido y latidos fetales", "No usar tocolíticos si hay infección o desprendimiento, ni entre las 34 y 37 semanas", "Profilaxis intraparto de estreptococo grupo B si corresponde, aunque ya recibiera antibióticos", "Avisar a neonatología"],
    fuente: "ACOG 217 (2020). NICE NG25 usa otra pauta: eritromicina 250 mg oral cada 6 horas por un máximo de 10 días.",
  },
  {
    id: "go-ectopico", tipo: "crisis", titulo: "Embarazo Ectópico", categoria: GINE,
    descripcion: "Toda mujer en edad fértil con dolor abdominal o sangrado necesita una prueba de embarazo. Inestable con prueba positiva: a pabellón, sin esperar más estudios.",
    reconocer: ["Atraso menstrual, dolor pélvico y sangrado. Puede faltar cualquiera", "Rotura: síncope, dolor de hombro, signos peritoneales, shock", "Ecografía transvaginal: masa anexial que se mueve separada del ovario, líquido libre, útero vacío", "La hCG no ubica el embarazo: importan más los síntomas", "Sin ubicación clara y estable: repetir hCG a las 48 horas", "Sube más de 63 %: probable intrauterino. Baja más de 50 %: probable detención. Entre ambos: reevaluar en 24 horas"],
    actuar: ["Inestable: dos vías, sangre y cirugía inmediata", "Cirugía si hay dolor importante, masa ≥ 35 mm, latido visible, hCG ≥ 5.000 UI/L o no puede controlarse", "Laparoscopía siempre que se pueda. Salpingectomía de regla; salpingotomía si la otra trompa está dañada o hay riesgo de infertilidad", "Metotrexato si no hay dolor importante, masa < 35 mm sin latido, hCG < 1.500 UI/L, sin embarazo intrauterino y con control asegurado", "hCG entre 1.500 y 4.999 con el resto igual: elegir entre metotrexato y cirugía. Con metotrexato es más probable necesitar otra intervención", "Metotrexato 50 mg/m² intramuscular, dosis única. Antes: hemograma, función renal y hepática", "No dar metotrexato en lactancia, inmunodeficiencia, enfermedad hepática, pulmonar, hematológica o ulcerosa activa, ni en falla renal", "Manejo expectante: estable, sin dolor, masa < 35 mm sin latido y hCG ≤ 1.000 UI/L. Considerar hasta 1.500"],
    despues: ["Metotrexato: hCG los días 4 y 7. Si no baja 15 % entre ambos, segunda dosis o cirugía. Después semanal hasta negativizar", "Expectante: hCG los días 2, 4 y 7. Debe bajar 15 % o más cada vez", "Salpingotomía: hCG a los 7 días y luego semanal", "Salpingectomía: prueba de embarazo en orina a las 3 semanas", "Explicar signos de rotura: puede ocurrir durante el tratamiento médico", "Anti-D: NICE 2026 ya no la recomienda hasta las 11+6 semanas. Confirmar con la norma de tu hospital"],
    fuente: "NICE NG126 (actualizada en junio de 2026). Dosis única preferida: CNGOF 2025. Dosis de metotrexato y contraindicaciones: revisión publicada en PMC3329644.",
  },
  {
    id: "go-aborto", tipo: "crisis", titulo: "Aborto Espontáneo", categoria: GINE,
    descripcion: "Pérdida del primer trimestre: retenido, incompleto o en curso. Si está estable, puede elegir entre esperar, tratamiento médico o vaciamiento.",
    reconocer: ["Sangrado con o sin dolor y prueba de embarazo positiva", "Ecografía transvaginal para confirmar ubicación y vitalidad. Ante la duda, repetir antes de decidir", "Incompleto: cuello abierto y restos en la cavidad", "Séptico: fiebre, dolor uterino, secreción de mal olor o compromiso general", "Descartar ectópico y mola"],
    actuar: ["Inestable, sangrado abundante o séptico: reanimar y vaciar la cavidad sin demora. En el séptico, antibiótico de amplio espectro de inmediato", "Estable: conducta expectante 7 a 14 días como primera opción, si no hay infección ni riesgo de hemorragia", "Retenido: mifepristona 200 mg oral y, 48 horas después, misoprostol 800 mcg vaginal, oral o sublingual", "Incompleto: misoprostol 600 mcg oral en dosis única, o 400 mcg sublingual. No usar mifepristona", "Vaciamiento: preferir aspiración al legrado cortante", "Analgesia y antieméticos con el tratamiento médico", "Amenaza de aborto con aborto previo y embarazo intrauterino confirmado: progesterona micronizada vaginal 400 mg cada 12 horas; con latido, seguir hasta las 16 semanas"],
    despues: ["Prueba de embarazo en orina a las 3 semanas. Si es positiva, reevaluar", "Volver si hay fiebre, dolor intenso o sangrado abundante", "Sin sangrado a las 48 horas del misoprostol: contactar al equipo", "Anti-D: NICE 2026 no la recomienda hasta las 11+6 semanas. La ofrece entre 12+0 y 12+6 con tratamiento médico o quirúrgico, al menos 250 UI. Confirmar con la norma de tu hospital", "Ofrecer apoyo emocional y conversar sobre anticoncepción o próximo embarazo"],
    fuente: "NICE NG126 (actualizada en junio de 2026) y OMS, atención del aborto. La disponibilidad de mifepristona depende de cada centro.",
  },
  {
    id: "go-pip", tipo: "crisis", titulo: "Enfermedad Inflamatoria Pélvica", categoria: GINE,
    descripcion: "Diagnóstico clínico y umbral bajo para tratar: el retraso aumenta infertilidad y embarazo ectópico.",
    reconocer: ["Dolor pélvico en mujer sexualmente activa, sin otra causa", "Basta uno: dolor a la movilización del cuello, dolor uterino o dolor anexial", "Apoyan: temperatura > 38,3 °C, secreción mucopurulenta, leucocitos en flujo vaginal, PCR o VHS altas", "Prueba de embarazo SIEMPRE. Estudio de gonorrea, clamidia, VIH y sífilis", "Ecografía si hay masa, cuadro severo o falta de respuesta: buscar absceso tuboovárico"],
    actuar: ["Ambulatorio: ceftriaxona 500 mg intramuscular en dosis única (1 g si pesa ≥ 150 kg)", "MÁS doxiciclina 100 mg cada 12 horas y metronidazol 500 mg cada 12 horas, ambos por 14 días", "Hospitalizar si no se descarta una urgencia quirúrgica, hay absceso, embarazo, cuadro severo, vómitos, temperatura > 38,5 °C, no tolera vía oral o no responde", "Hospitalizada: ceftriaxona 1 g endovenosa al día MÁS doxiciclina 100 mg cada 12 horas MÁS metronidazol 500 mg cada 12 horas", "Alternativa: clindamicina 900 mg cada 8 horas MÁS gentamicina, carga 2 mg/kg y luego 1,5 mg/kg cada 8 horas", "Embarazo: no usar doxiciclina; hospitalizar y elegir el esquema con infectología", "Absceso tuboovárico: observar al menos 24 horas hospitalizada. Drenaje si no responde; cirugía urgente si se rompe", "El DIU no se retira de entrada: reconsiderar si no mejora en 48 a 72 horas"],
    despues: ["Paso a vía oral tras 24 a 48 horas de mejoría, hasta completar 14 días", "Debe mejorar antes de 72 horas. Si no: hospitalizar, reevaluar y considerar laparoscopía", "Tratar a las parejas de los últimos 60 días. Sin relaciones hasta terminar el tratamiento", "Repetir estudio a los 3 meses si había gonorrea o clamidia"],
    fuente: "CDC, guía de infecciones de transmisión sexual 2021, aún citada como vigente en 2026 (American Family Physician).",
  },
  {
    id: "go-torsion", tipo: "crisis", titulo: "Torsión Anexial", categoria: GINE,
    descripcion: "Urgencia quirúrgica por pérdida de irrigación del ovario. Un Doppler con flujo NO la descarta: si la clínica es sugerente, laparoscopía.",
    reconocer: ["Dolor pélvico brusco e intenso, con náuseas o vómitos. A veces con episodios previos que cedieron solos", "Masa anexial dolorosa. El dolor puede ser mayor que los hallazgos al examen", "Riesgo: ovario > 4 cm, tumor benigno, inducción de ovulación, embarazo, torsión previa", "En niñas y adolescentes el ovario puede no tener masa", "Ecografía: ovario aumentado y asimétrico. El Doppler puede ser normal", "Descartar ectópico, apendicitis e infección pélvica"],
    actuar: ["Prueba de embarazo, analgesia y antieméticos. No retrasar la cirugía por exámenes", "Avisar a pabellón: el tiempo define si se salva el ovario", "Laparoscopía para confirmar y detorcer", "Conservar el ovario aunque se vea oscuro: el aspecto no predice bien su recuperación", "Quiste: resecarlo en el momento si es seguro, o diferirlo si hay mucho edema", "Ooforectomía si el tejido está claramente necrótico, o si se sospecha cáncer. En posmenopáusicas es lo habitual"],
    despues: ["Explicar signos de alarma: fiebre o dolor que reaparece", "Ecografía de control en 6 a 12 semanas para ver el ovario y los quistes", "Considerar fijar el ovario si la torsión se repite", "Conversar sobre fertilidad"],
    fuente: "ACOG 783 (2019, reafirmada en 2021), dirigida a adolescentes, y Manual MSD 2026. No se encontró una guía internacional más nueva.",
  },
  {
    id: "go-cesarea", titulo: "Cesárea", categoria: "Procedimientos",
    descripcion: "Categoría 1: amenaza inmediata para la vida, idealmente dentro de 30 minutos. Categoría 2: compromiso sin riesgo vital inmediato, dentro de 75 minutos.",
    indicaciones: ["Compromiso fetal que no se corrige", "Prolapso de cordón o desprendimiento con feto vivo y parto no inminente", "Placenta previa oclusiva o vasa previa", "Falta de progreso del parto o desproporción", "Presentación que no permite el parto vaginal", "Cesáreas previas o cirugía uterina con riesgo de rotura", "Herpes genital activo, o VIH con carga viral alta"],
    contraindicaciones: ["No hay absolutas si está en riesgo la vida de la madre o el feto", "Muerte fetal con madre estable: preferir la vía vaginal", "Coagulopatía sin corregir: corregir mientras se prepara, si el tiempo lo permite"],
    preparacion: ["Consentimiento, hemograma, grupo y anticuerpos. Coagulación y pruebas cruzadas solo si hay riesgo", "Cefazolina 2 g endovenosa dentro de los 60 minutos previos a la incisión. Considerar 3 g si pesa 120 kg o más", "En trabajo de parto o con membranas rotas: agregar azitromicina 500 mg endovenosa", "Piel con clorhexidina alcohólica y dejar secar", "Membranas rotas: aseo vaginal con povidona yodada acuosa", "Sonda vesical, inclinación lateral izquierda y anestesia regional si es posible", "Evaluar riesgo de trombosis y tener uterotónicos listos"],
    tecnica: ["Incisión transversal baja y recta, con apertura roma de los planos", "Entrar al peritoneo y ubicar el segmento uterino inferior", "Histerotomía transversal baja, ampliada en forma roma", "Extraer la presentación con presión en el fondo. Fórceps solo si cuesta sacar la cabeza", "Uterotónico y clampeo tardío del cordón si el recién nacido está bien", "Sacar la placenta con tracción controlada, no en forma manual", "Cerrar el útero en una o dos capas, dentro del abdomen. No exteriorizar de rutina", "Revisar hemostasia, anexos y recuento de compresas", "Cerrar la aponeurosis. Subcutáneo solo si mide más de 2 cm", "Gases de cordón si había compromiso fetal"],
    postoperatorio: ["Control de sangrado, tono uterino, presión y diuresis", "Analgesia multimodal con paracetamol y antiinflamatorio, salvo contraindicación", "Alimentación y movilización precoces; retirar la sonda cuando camine", "Heparina según riesgo: la cesárea en trabajo de parto ya suma 2 puntos", "Contacto piel con piel y apoyo a la lactancia", "Conversar sobre la vía del próximo parto"],
    complicaciones: ["Hemorragia y atonía uterina", "Endometritis e infección de herida", "Lesión de vejiga, uréter o intestino", "Trombosis venosa y embolia pulmonar", "Corte accidental en el recién nacido (cerca de 2 %)", "Próximos embarazos: placenta previa, acretismo y rotura uterina"],
    fuente: "NICE NG192 (urgencia, preparación y técnica). Dosis de cefazolina y azitromicina: revisión de GLOWM basada en ACOG. La técnica es un resumen: no reemplaza la formación en pabellón.",
  },
  {
    id: "go-ameu", titulo: "AMEU", categoria: "Procedimientos",
    descripcion: "Aspiración manual endouterina: vaciamiento de la cavidad con jeringa y cánula, bajo las 14 semanas. La OMS la recomienda en lugar del legrado cortante.",
    indicaciones: ["Aborto incompleto o retenido de menos de 14 semanas", "Falla del manejo expectante o del tratamiento médico", "Sangrado abundante o aborto séptico, una vez iniciados reanimación y antibiótico", "Preferencia de la paciente", "Interrupción del embarazo dentro del marco legal vigente"],
    contraindicaciones: ["Embarazo de ubicación no confirmada, o sospecha de ectópico", "Útero mayor de 14 semanas", "Inestabilidad o coagulopatía sin corregir: hacerlo en pabellón mientras se reanima", "Infección cervical activa: tratar sin retrasar si es urgente", "Precaución: malformación uterina, miomas que deforman la cavidad o cesáreas múltiples"],
    preparacion: ["Consentimiento y ecografía que confirme el embarazo intrauterino", "Hemograma y grupo sanguíneo con Rh", "Profilaxis antibiótica según pauta local", "Antiinflamatorio oral 30 a 60 minutos antes, y ansiolítico si lo necesita", "Preparar el cuello con misoprostol si está cerrado, según pauta local", "Vaciar la vejiga. Probar el vacío de la jeringa"],
    tecnica: ["Tacto bimanual: tamaño y posición del útero", "Espéculo, antiséptico y bloqueo paracervical. Aspirar antes de inyectar", "Tomar el cuello con pinza y traccionar suave para alinear", "Dilatar solo si hace falta. Elegir una cánula de diámetro en mm parecido a las semanas", "Introducir la cánula con suavidad hasta el fondo y retirarla un poco", "Conectar la jeringa con vacío, abrir las válvulas y aspirar con rotación y vaivén", "Terminó cuando sale espuma rosada, la cavidad se siente áspera y el útero se contrae sobre la cánula", "Revisar el tejido. Sin vellosidades: pensar en ectópico o vaciamiento incompleto", "Enviar a biopsia si se sospecha mola"],
    postoperatorio: ["Observar sangrado, dolor y signos vitales antes del alta", "Volver si hay fiebre, dolor que aumenta o sangrado que empapa 2 toallas por hora durante 2 horas", "Anti-D según Rh, semanas y norma local", "Ofrecer anticoncepción el mismo día, incluido DIU si no hay infección", "Apoyo emocional y control"],
    complicaciones: ["Vaciamiento incompleto", "Hemorragia", "Infección", "Perforación uterina: suspender la aspiración y evaluar laparoscopía", "Lesión del cuello", "Reflejo vagal", "Hematometra", "Sinequias uterinas (raras)"],
    fuente: "OMS, atención del aborto (aspiración antes de las 14 semanas) y NICE NG126. La técnica es un resumen general que debe revisar un gineco-obstetra.",
  },
];

export const TEMAS = [
  { id: "prenatal", label: "Control prenatal", subtopics: ["Control del embarazo de bajo riesgo", "Tamizaje de aneuploidías", "Anemia en el embarazo", "Vacunas en el embarazo"] },
  { id: "embarazo", label: "Patología del embarazo", subtopics: ["Diabetes gestacional", "Restricción del crecimiento fetal", "Colestasia intrahepática", "Embarazo gemelar"] },
  { id: "parto", label: "Parto y puerperio", subtopics: ["Fases del trabajo de parto", "Inducción del parto", "Parto vaginal después de cesárea", "Lactancia y mastitis"] },
  { id: "ginegeneral", label: "Ginecología general", subtopics: ["Sangrado uterino anormal", "Miomas uterinos", "Endometriosis", "Síndrome de ovario poliquístico"] },
  { id: "oncogine", label: "Oncología ginecológica", subtopics: ["Cáncer cervicouterino y tamizaje", "Cáncer de endometrio", "Cáncer de ovario", "Enfermedad trofoblástica gestacional"] },
  { id: "anticoncepcion", label: "Anticoncepción y climaterio", subtopics: ["Elección del método anticonceptivo", "Anticoncepción de emergencia", "Terapia hormonal de la menopausia", "Osteoporosis posmenopáusica"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: [...SCORES, INFUSION], cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de ginecología y obstetricia",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de ginecología y obstetricia", preparacion: "📋 Preparación", tecnica: "🔪 Técnica", despues: "🛌 Cuidados posteriores" },
};
