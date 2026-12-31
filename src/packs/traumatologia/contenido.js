// ============================================================
// PACK DE TRAUMATOLOGÍA Y ORTOPEDIA — CONTENIDO DE LA BIBLIOTECA
// Scores, fichas y temas. Cada uno lleva su fuente. Las dosis las aprueba
// el equipo antes de publicarse: no cambiarlas sin citar una fuente nueva.
// ============================================================
import { INFUSION } from "../infusion";
const SI_NO = (puntos) => [["No", 0], ["Sí", puntos]];

// Gustilo-Anderson. Manda lo más grave: arteria, luego cobertura, luego daño.
export function gustilo([herida, dano, cobertura, arteria]) {
  if (arteria === 1) return "IIIC";
  if (cobertura === 1) return "IIIB";
  if (dano === 1 || herida === 2) return "IIIA";
  return herida === 1 ? "II" : "I";
}

// Mortalidad a 30 días en %, con la fórmula recalibrada de 2012.
export const mortalidadNottingham = (s) => 100 / (1 + Math.exp(5.012 - 0.481 * s));

const KOCHER = ["2 % o menos", "3 a 10 %", "35 a 40 %", "73 a 93 %", "93 a 99 %"];
const unDecimal = (n) => n.toFixed(1).replace(".", ",");

export const SCORES = [
  {
    id: "gustilo", nombre: "Gustilo-Anderson", desc: "Clasificación de la fractura expuesta", tipo: "grupos",
    grupos: [
      ["Largo de la herida", [["Menos de 1 cm", 0], ["1 a 10 cm", 0], ["Más de 10 cm", 0]]],
      ["Daño extenso de partes blandas, fractura segmentaria o muy conminuta, o contaminación masiva", SI_NO(0)],
      ["¿Necesita colgajo para cubrir el hueso?", SI_NO(0)],
      ["¿Lesión arterial que requiere reparación?", SI_NO(0)],
    ],
    resultado: (sel) => "Tipo " + gustilo(sel),
    interpretar: (_s, _p, sel) => ({
      I: "Herida limpia y pequeña. Antibiótico: cefazolina",
      II: "Herida mayor de 1 cm sin daño extenso. Antibiótico: cefazolina",
      IIIA: "Alta energía, con cobertura posible. Antibiótico: cefazolina más gentamicina",
      IIIB: "Requiere colgajo. Cefazolina más gentamicina, y equipo de cirugía plástica desde el inicio",
      IIIC: "Lesión arterial por reparar. Urgencia vascular inmediata, además de cefazolina más gentamicina",
    })[gustilo(sel)],
    fuente: "Gustilo y Anderson 1976, Gustilo 1984. La clasificación definitiva se hace en pabellón, después del aseo: en urgencia es provisoria. El acuerdo entre observadores es moderado. Dosis en la ficha de fractura expuesta.",
  },
  {
    id: "mess", nombre: "MESS", desc: "Gravedad de la extremidad catastrófica", tipo: "grupos", max: 14,
    grupos: [
      ["Hueso y partes blandas", [["Baja energía", 1], ["Media: expuesta, múltiple o luxación", 2], ["Alta: choque a alta velocidad, arma de guerra", 3], ["Muy alta, con contaminación masiva", 4]]],
      ["Isquemia de la extremidad (vale el doble después de 6 horas)", [["Sin isquemia", 0], ["Pulso débil o ausente, bien perfundida", 1], ["Lo mismo, más de 6 horas", 2], ["Sin pulso, parestesias o llene lento", 2], ["Eso mismo, más de 6 horas", 4], ["Fría, paralizada e insensible", 3], ["Fría y paralizada, más de 6 horas", 6]]],
      ["Presión sistólica", [["Siempre sobre 90 mmHg", 0], ["Hipotensión transitoria", 1], ["Hipotensión persistente", 2]]],
      ["Edad", [["Menos de 30 años", 0], ["30 a 50 años", 1], ["Más de 50 años", 2]]],
    ],
    interpretar: (s) => s >= 7 ? "7 o más: el corte clásico de alto riesgo de amputación. No basta para decidirla" : "Menor de 7: a favor de intentar salvar la extremidad",
    fuente: "Johansen 1990. Series actuales muestran que ya no separa bien las extremidades salvables de las que no, incluso con lesión poplítea. No decidir una amputación solo con este puntaje: se decide entre dos especialistas con el paciente.",
  },
  {
    id: "deltap", nombre: "Presión de perfusión del compartimento", desc: "ΔP = diastólica menos presión del compartimento", tipo: "numeros",
    campos: [
      { id: "pad", label: "Presión diastólica", unidad: "mmHg", min: 20, max: 160 },
      { id: "pic", label: "Presión del compartimento", unidad: "mmHg", min: 0, max: 200 },
    ],
    calcular: ({ pad, pic }) => Math.round((pad - pic) * 10) / 10,
    interpretar: (v) => v > 30 ? "Mayor de 30: ayuda a descartar. No reemplaza al examen: repetir la medición y evaluar cada hora" : "30 o menos: riesgo aumentado. Con clínica compatible, o si se mantiene, fasciotomía de urgencia",
    fuente: "AAOS 2025: la presión repetida o continua sirve sobre todo para descartar. BOAST 2025: una presión absoluta mayor de 40 mmHg también obliga a considerar la descompresión. Con clínica clara no se mide: se opera.",
  },
  {
    id: "ottawatobillo", nombre: "Ottawa de tobillo y pie", desc: "¿Necesita radiografía?", tipo: "pesos",
    items: [
      ["Dolor óseo en el borde posterior o la punta del maléolo lateral (6 cm distales)", 1],
      ["Dolor óseo en el borde posterior o la punta del maléolo medial (6 cm distales)", 1],
      ["Dolor óseo en la base del quinto metatarsiano", 1],
      ["Dolor óseo en el navicular", 1],
      ["No puede dar 4 pasos, ni al lesionarse ni en la urgencia", 1],
    ],
    interpretar: (s) => s >= 1 ? "Pedir radiografía: de tobillo si duelen los maléolos, de pie si duele el quinto metatarsiano o el navicular" : "Sin criterios: fractura relevante muy poco probable",
    fuente: "Reglas de Ottawa. Sensibilidad de 98 % o más y especificidad cercana a 40 %. Cojear cuenta como poder caminar. No usar si hay compromiso de conciencia, intoxicación, otra lesión que distraiga o menor sensibilidad en las piernas.",
  },
  {
    id: "ottawarodilla", nombre: "Ottawa de rodilla", desc: "¿Necesita radiografía?", tipo: "pesos",
    items: [
      ["Edad de 55 años o más", 1],
      ["Dolor en la cabeza del peroné", 1],
      ["Dolor aislado en la rótula", 1],
      ["No puede flexionar la rodilla a 90°", 1],
      ["No puede dar 4 pasos, ni al lesionarse ni en la urgencia", 1],
    ],
    interpretar: (s) => s >= 1 ? "Pedir radiografía de rodilla" : "Sin criterios: fractura relevante muy poco probable",
    fuente: "Reglas de Ottawa, para adultos con trauma agudo. Sensibilidad de 98 a 100 %, con baja especificidad. No descarta lesión de ligamentos, de meniscos ni una luxación que se redujo sola.",
  },
  {
    id: "gartland", nombre: "Gartland", desc: "Fractura supracondílea de húmero en niños", tipo: "grupos",
    grupos: [["Radiografía lateral", [["Sin desplazamiento", 0], ["Desplazada, con la cortical posterior íntegra", 0], ["Desplazada, sin contacto entre corticales", 0], ["Inestable en flexión y en extensión", 0]]]],
    resultado: ([k]) => "Tipo " + ["I", "II", "III", "IV"][k],
    interpretar: (_s, _p, [k]) => [
      "Inmovilizar con yeso o férula y controlar",
      "Evaluar rotación y angulación. Si no es aceptable, reducir y fijar con agujas",
      "Reducción cerrada y fijación con agujas. Revisar pulso y nervios antes y después",
      "Se confirma en pabellón, bajo anestesia. Reducción y fijación con agujas; puede requerir vía abierta",
    ][k],
    fuente: "Gartland 1959, modificada por Wilkins y por Leitch 2006 (tipo IV). La urgencia la definen el pulso, la perfusión y la piel, no el tipo.",
  },
  {
    id: "kocher", nombre: "Kocher", desc: "Artritis séptica de cadera o sinovitis transitoria en niños", tipo: "pesos", max: 4,
    items: [
      ["Temperatura mayor de 38,5 °C", 1],
      ["No carga la extremidad", 1],
      ["Leucocitos mayores de 12.000/mm³", 1],
      ["VHS mayor de 40 mm/h", 1],
    ],
    interpretar: (s) => `Probabilidad de artritis séptica: ${KOCHER[s]}. ` + (s >= 2 ? "Ecografía y punción de cadera sin demora" : s === 1 ? "Si la sospecha persiste, ecografía y reevaluar" : "Observar y reevaluar: no la descarta"),
    fuente: "Kocher 1999 y 2004; los rangos juntan ambas series. Caird 2006: la PCR mayor de 2 mg/dL también suma riesgo. Solo sirve para la cadera: en la rodilla se le escapa cerca de la mitad de los casos.",
  },
  {
    id: "mirels", nombre: "Mirels", desc: "Riesgo de fractura en una metástasis de hueso largo", tipo: "grupos", max: 12,
    grupos: [
      ["Sitio", [["Extremidad superior", 1], ["Extremidad inferior", 2], ["Peritrocantérico", 3]]],
      ["Dolor", [["Leve", 1], ["Moderado", 2], ["Al usar la extremidad", 3]]],
      ["Tipo de lesión", [["Blástica", 1], ["Mixta", 2], ["Lítica", 3]]],
      ["Tamaño respecto del diámetro del hueso", [["Menos de 1/3", 1], ["1/3 a 2/3", 2], ["Más de 2/3", 3]]],
    ],
    interpretar: (s) => s >= 9 ? "9 o más: riesgo de fractura de 33 % o mayor. Fijación profiláctica" : s === 8 ? "8: riesgo cercano a 15 %. Decidir caso a caso; en el húmero, considerar fijar" : "7 o menos: riesgo cercano a 4 %. Radioterapia y observación",
    fuente: "Mirels 1989. Revisión en JBJS Open Access 2022: en el húmero el mejor corte es 8. Lesión solitaria sin primario conocido: estudiar y biopsiar antes de fijar, porque puede ser un sarcoma.",
  },
  {
    id: "nottingham", nombre: "Nottingham (NHFS)", desc: "Mortalidad a 30 días en fractura de cadera", tipo: "grupos", max: 10,
    grupos: [
      ["Edad", [["Menos de 66 años", 0], ["66 a 85 años", 3], ["86 años o más", 4]]],
      ["Sexo", [["Mujer", 0], ["Hombre", 1]]],
      ["Hemoglobina de ingreso de 10 g/dL o menos", SI_NO(1)],
      ["Test mental abreviado de 6 o menos, sobre 10", SI_NO(1)],
      ["Vive en una residencia", SI_NO(1)],
      ["Dos o más comorbilidades", SI_NO(1)],
      ["Cáncer", SI_NO(1)],
    ],
    interpretar: (s) => `Mortalidad estimada a 30 días: ${unDecimal(mortalidadNottingham(s))} %. ` + (s >= 5 ? "Riesgo alto: optimizar en paralelo, sin atrasar la cirugía" : "No atrasar la cirugía"),
    fuente: "Maxwell 2008, con la fórmula de Moppett 2012 (población británica). Orienta la conversación con la familia. No sirve para negar la cirugía.",
  },
  {
    id: "garden", nombre: "Garden", desc: "Fractura del cuello del fémur", tipo: "grupos",
    grupos: [["Radiografía anteroposterior", [["Incompleta o impactada en valgo", 0], ["Completa, sin desplazamiento", 0], ["Completa, desplazamiento parcial", 0], ["Completa, desplazamiento total", 0]]]],
    resultado: ([k]) => "Garden " + ["I", "II", "III", "IV"][k],
    interpretar: (_s, _p, [k]) => k < 2 ? "No desplazada: en general, fijación interna" : "Desplazada: artroplastía en el adulto mayor. En el paciente joven, reducción y fijación de urgencia",
    fuente: "Garden 1961. En la práctica se usa como no desplazada (I y II) o desplazada (III y IV). Pedir también la proyección lateral. Conducta: NICE CG124, actualización 2023.",
  },
];

const URG = "Urgencias", FRAC = "Fracturas frecuentes", PROC = "Procedimientos";

export const CIRUGIAS = [
  {
    id: "to-expuesta", tipo: "crisis", titulo: "Fractura Expuesta", categoria: URG,
    descripcion: "Lo que más baja la infección es el antibiótico precoz: idealmente dentro de la primera hora. El aseo se programa según energía y contaminación.",
    reconocer: ["Toda herida cerca de una fractura es expuesta hasta demostrar lo contrario", "Registrar pulsos, perfusión, sensibilidad y movilidad. Repetir después de reducir e inmovilizar", "Clasificar con Gustilo en forma provisoria: la definitiva es en pabellón", "Buscar síndrome compartimental: la herida no lo descarta", "Buscar otras lesiones: suele ser trauma de alta energía", "Radiografía en dos planos, con las articulaciones vecinas"],
    actuar: ["Cefazolina 2 g endovenosa de inmediato y luego cada 8 horas. Si pesa más de 120 kg, 3 g", "Tipo III: agregar gentamicina 5 mg/kg endovenosa cada 24 horas. Revisar función renal; evitarla o ajustarla si está alterada", "Contaminación con tierra de campo, heces o agua: piperacilina/tazobactam 4,5 g cada 6 horas en lugar de lo anterior", "Alergia grave a cefalosporinas: vancomicina 15 mg/kg cada 12 horas, y sumar cobertura de gramnegativos en tipo III", "Profilaxis antitetánica según vacunas y tipo de herida", "Sacar solo la contaminación gruesa, fotografiar, y cubrir con gasa húmeda con suero fisiológico y film. No lavar en la urgencia", "Alinear e inmovilizar con férula", "Aseo inmediato: contaminación agrícola, acuática o con aguas servidas, o compromiso vascular", "Aseo antes de 12 horas: alta energía. Antes de 24 horas: las demás", "Traumatólogo y cirujano plástico juntos en las que necesitarán colgajo"],
    despues: ["Duración en tipos I y II: 24 horas", "Duración en tipo III: 24 a 72 horas, sin pasar de 24 horas después del cierre de la herida", "Cobertura definitiva antes de 72 horas", "Fijación interna definitiva solo si se puede cubrir de inmediato; si no, fijador externo", "Controlar creatinina mientras reciba gentamicina", "Vigilar compartimento, infección y falta de consolidación"],
    fuente: "Tiempos y manejo: BOAST de fractura expuesta (2017). Dosis y duración: guía de trauma de Iowa Methodist, revisada en octubre de 2025. En PREP-IT (JBJS 2025) no hubo diferencia significativa de infección entre cefazolina sola, ceftriaxona y cefazolina más gentamicina. Alternativa en tipo III o con daño renal: ceftriaxona 2 g cada 24 horas.",
  },
  {
    id: "to-compartimental", tipo: "crisis", titulo: "Síndrome Compartimental", categoria: URG,
    descripcion: "Diagnóstico clínico y cirugía inmediata. El signo más precoz es el dolor desproporcionado que empeora al estirar los músculos.",
    reconocer: ["Dolor mayor que el esperado, que aumenta o necesita cada vez más analgesia", "Dolor al estirar en forma pasiva los músculos del compartimento", "Compartimento tenso y parestesias", "La falta de pulso y la parálisis son tardías: no esperarlas", "Riesgo: fractura de tibia o antebrazo, aplastamiento, reperfusión, yeso apretado, anticoagulación", "Paciente sedado o con bloqueo regional: los síntomas se esconden. Medir presiones en forma repetida o continua"],
    actuar: ["Abrir yeso y vendajes hasta la piel. Reevaluar a los 30 minutos", "Dejar la extremidad a la altura del corazón, no más arriba", "Corregir la hipotensión y dar oxígeno", "Evaluar cada hora y registrar", "Si hay duda: ΔP (diastólica menos presión del compartimento) mayor de 30 mmHg ayuda a descartarlo", "Con clínica clara no medir ni pedir imágenes: pabellón de inmediato", "Pierna: abrir los cuatro compartimentos, con dos incisiones", "Dejar las heridas abiertas y estabilizar la fractura"],
    despues: ["Volver a pabellón antes de 72 horas para revisar y evaluar el cierre", "Cirugía plástica precoz si no se puede cerrar", "Vigilar rabdomiólisis: CK, potasio, creatinina y diuresis", "Diagnóstico tardío con músculo ya muerto: la fasciotomía agrega riesgo de infección. Decidir entre especialistas", "Registrar la hora de inicio, la del diagnóstico y la de la cirugía"],
    fuente: "AAOS, noviembre de 2025, y BOAST, julio de 2025 (esta última leída en un resumen, no en el original).",
  },
  {
    id: "to-pelvis", tipo: "crisis", titulo: "Pelvis Inestable", categoria: URG,
    descripcion: "Fractura del anillo pélvico con sangrado. La faja va primero y las imágenes después.",
    reconocer: ["Mecanismo de alta energía con hipotensión o dolor pélvico", "No comprimir ni abrir la pelvis para probar estabilidad: mueve el coágulo", "Sangre en el meato, hematoma perineal o próstata alta: posible lesión uretral", "Tacto rectal y examen vaginal si puede estar expuesta", "Radiografía con la faja puesta. Una radiografía normal con faja no descarta una lesión inestable", "FAST para buscar sangre en el abdomen"],
    actuar: ["Faja pélvica centrada en los trocánteres mayores, no en las crestas ilíacas. Juntar rodillas y pies", "Transfusión precoz: sangre total, o glóbulos rojos, plasma y plaquetas 1:1:1", "Ácido tranexámico 1 g endovenoso en 10 minutos y luego 1 g en 8 horas. Solo dentro de las 3 horas del trauma", "Evitar hipotermia, acidosis e hipocalcemia", "FAST positivo e hipotenso: laparotomía, con packing preperitoneal si la pelvis sigue sangrando", "FAST negativo y sigue hipotenso con faja y sangre: packing preperitoneal o angioembolización, más fijador externo", "Sospecha de lesión uretral: uretrografía retrógrada antes de la sonda", "Hematuria macroscópica: cistografía"],
    despues: ["Revisar la piel bajo la faja al menos cada 12 horas. Idealmente no más de 24 horas de uso", "Retirar el packing en 24 a 48 horas", "TC de pelvis con reconstrucción para planificar la fijación", "Profilaxis de trombosis apenas controle el sangrado", "Registrar examen neurológico lumbosacro"],
    fuente: "Joint Trauma System, febrero de 2026 (guía militar de EE. UU.). Ácido tranexámico: ensayo CRASH-2; en ese estudio, darlo después de 3 horas aumentó las muertes por sangrado.",
  },
  {
    id: "to-rodilla-vascular", tipo: "crisis", titulo: "Luxación de Rodilla y Lesión Arterial", categoria: URG,
    descripcion: "Muchas se reducen solas antes de llegar. Los pulsos presentes no descartan una lesión de la arteria poplítea.",
    reconocer: ["Rodilla muy inestable o con derrame tras un trauma: pensar en luxación ya reducida", "Pulsos, llene capilar y temperatura, comparados con el otro lado", "Nervio peroneo: dorsiflexión del pie y sensibilidad del dorso", "Índice tobillo-brazo en todos: 0,9 o menos sugiere lesión arterial", "Signos claros: sangrado pulsátil, hematoma que crece, soplo o frémito, extremidad fría sin pulso", "Compartimento tenso"],
    actuar: ["Reducir de inmediato y volver a examinar pulsos y nervios", "Inmovilizar cerca de 15° de flexión", "Sangrado externo: presión directa, packing o torniquete. No pinzar a ciegas", "Índice de 0,9 o menos, o pulso distinto al otro lado: angioTC y cirujano vascular", "Extremidad isquémica evidente: a pabellón. No retrasar por imágenes", "Empezar la revascularización dentro de 1 hora de la llegada. Pasadas 8 horas aumentan las amputaciones", "Shunt temporal para reperfundir, luego estabilizar el hueso y después la reparación definitiva", "Considerar fasciotomía siempre, y registrar el motivo si no se hace"],
    despues: ["Índice normal: repetir examen vascular en forma seriada por al menos 48 horas", "Vigilar síndrome compartimental después de reperfundir", "Evaluar antiagregante con el equipo vascular", "Resonancia y reconstrucción de ligamentos en diferido", "Seguir la función del nervio peroneo"],
    fuente: "BOA, lesión arterial asociada a trauma, junio de 2026. Manual MSD, luxación de rodilla (2026): índice tobillo-brazo, reducción y límite de 8 horas.",
  },
  {
    id: "to-artritis-septica", tipo: "crisis", titulo: "Artritis Séptica", categoria: URG,
    descripcion: "Articulación caliente y dolorosa de inicio agudo es séptica hasta puncionarla. El cartílago se daña en horas o pocos días.",
    reconocer: ["Dolor, derrame y limitación de todos los movimientos. La fiebre puede faltar", "Riesgo: edad avanzada, diabetes, artritis reumatoide, inmunosupresión, drogas endovenosas, punción reciente", "Puncionar antes del antibiótico: recuento, cristales, Gram y cultivo. Agregar hemocultivos", "Líquido con más de 50.000 leucocitos o 90 % de polimorfonucleares: muy sugerente", "Menos de 25.000: menos probable, pero no la descarta", "La presencia de cristales no la descarta", "Niños con cadera dolorosa: criterios de Kocher y ecografía"],
    actuar: ["Antibiótico apenas se tomen las muestras. En sepsis no esperar la punción", "Adulto, esquema inicial: cefazolina 2 g cada 8 horas más ceftriaxona 2 g cada 24 horas, si el estafilococo resistente a meticilina es poco frecuente en tu hospital", "Riesgo de estafilococo resistente (colonización, hospitalización reciente, diálisis) o sepsis grave: vancomicina 15 mg/kg cada 12 horas más ceftriaxona 2 g cada 24 horas", "Estafilococo sensible confirmado: cefazolina 2 g cada 8 horas", "Riesgo de Pseudomonas (drogas endovenosas, inmunosupresión, trauma): cefepime 2 g cada 8 a 12 horas en vez de ceftriaxona", "Niños: cefazolina 35 mg/kg por dosis cada 8 horas, máximo 2 g por dosis", "Drenar en pabellón idealmente dentro de 24 horas: artroscopía o artrotomía", "Prótesis: no dar antibiótico sin hablar con el equipo que la operó, salvo sepsis"],
    despues: ["Ajustar con el cultivo y ajustar dosis a la función renal", "Repetir el aseo si persisten fiebre, derrame o PCR alta", "Adultos, articulación grande: 3 a 4 semanas en total, con paso a vía oral según evolución", "Articulación pequeña de la mano bien drenada: pueden bastar 2 semanas", "Niños con buena evolución: 10 a 14 días", "Movilizar precozmente"],
    fuente: "Dosis de adultos y duración: revisión en Clinical Infectious Diseases (PMID 42950136). Diagnóstico y esquema con cefazolina: guía SANJO 2023. Niños: Children's Hospital of Philadelphia 2026, basada en PIDS/IDSA 2023.",
  },
  {
    id: "to-cauda", tipo: "crisis", titulo: "Cauda Equina", categoria: URG,
    descripcion: "Resonancia dentro de 4 horas de solicitada, a cualquier hora. Operar antes de la retención completa cambia el pronóstico de la vejiga.",
    reconocer: ["Ciática en ambas piernas, o que pasa a ambas: señal de alerta", "Dificultad para orinar, chorro débil o no sentir pasar la orina", "Menor sensibilidad en silla de montar, genital o perianal", "Déficit motor en ambas piernas, o que progresa", "Alteración sexual o del control rectal", "Examinar la sensibilidad perianal. El tacto rectal no es necesario para decidir la resonancia", "Residuo mayor de 200 mL después de orinar lo hace mucho más probable. Menor de 200 mL no lo descarta"],
    actuar: ["Resonancia de urgencia, sin esperar la evaluación de columna", "Dejar en ayunas y avisar a columna", "La ecografía vesical no debe retrasar la resonancia", "Residuo mayor de 600 mL: sonda vesical", "Incompleto (orina con dificultad): descomprimir lo antes posible", "Con retención indolora: descomprimir dentro de 24 horas de la resonancia", "Registrar hora de inicio, función vesical y sensibilidad antes de operar"],
    despues: ["Retirar la sonda pronto y medir el residuo", "Residuo mayor de 100 mL, o 6 horas sin orinar: volver a sondear", "Seguimiento de vejiga, intestino y función sexual, con apoyo de urología", "Resonancia normal: buscar otra causa y dar por escrito los signos de alarma", "Explicar que la recuperación puede tardar meses y ser incompleta"],
    fuente: "GIRFT, ruta nacional de cauda equina del Reino Unido, versión de marzo de 2026.",
  },
  {
    id: "to-medular", tipo: "crisis", titulo: "Lesión Medular Aguda", categoria: URG,
    descripcion: "Descomprimir dentro de 24 horas y evitar toda hipotensión: el daño secundario es la parte que se puede prevenir.",
    reconocer: ["Déficit motor o sensitivo, o dolor en la línea media tras un trauma", "Puede existir sin fractura visible, sobre todo en adultos mayores con cuello rígido", "Escala ASIA completa, con sensibilidad y contracción anal", "Hipotensión con bradicardia y piel tibia: shock neurogénico", "Descartar sangrado antes de atribuir la hipotensión a la médula", "Lesión cervical alta: vigilar el esfuerzo respiratorio"],
    actuar: ["Inmovilizar la columna y movilizar en bloque", "Vía aérea y ventilación. Intubar con estabilización manual en línea", "TC de columna completa y resonancia, si no retrasa la cirugía", "Presión arterial media de al menos 75 a 80 mmHg, sin subir de 90 a 95, por 3 a 7 días", "Volumen primero y vasopresor si hace falta. No hay uno recomendado sobre los otros", "Descompresión dentro de 24 horas si el paciente está en condiciones", "Corticoides: tema debatido. Decidir con el equipo de columna; aquí no se indica dosis", "Sonda vesical y sonda gástrica"],
    despues: ["Unidad de paciente crítico", "Repetir la escala ASIA a las 72 horas", "Prevenir trombosis y lesiones por presión desde el primer día", "Disreflexia autonómica en lesiones sobre T6: buscar primero vejiga llena", "Rehabilitación precoz y apoyo psicológico"],
    fuente: "AO Spine y Praxis 2024: cirugía dentro de 24 horas y metas de presión, estas últimas con evidencia de muy baja calidad.",
  },
  {
    id: "to-embolia-grasa", tipo: "crisis", titulo: "Embolia Grasa", categoria: URG,
    descripcion: "Aparece 1 a 3 días después de una fractura de hueso largo o de pelvis. El diagnóstico es clínico y el tratamiento es de soporte.",
    reconocer: ["Hipoxemia, alteración neurológica y petequias. Las tres juntas están en menos de la mitad", "Petequias en axilas, tórax, cuello y conjuntivas", "Fiebre, taquicardia, anemia o plaquetas bajas sin otra explicación", "Gurd y Wilson: 1 criterio mayor y 4 menores", "Schonfeld de 5 o más: petequias 5, infiltrados difusos 4, hipoxemia 3; fiebre, taquicardia, taquipnea y confusión, 1 cada una", "Descartar tromboembolismo pulmonar, neumonía y lesión cerebral"],
    actuar: ["Oxígeno y monitoreo. Avisar a paciente crítico", "Ventilación protectora si progresa a distrés", "Mantener buen volumen, sin sobrecargar", "AngioTC de tórax si no se puede descartar tromboembolismo", "Compromiso neurológico: TC de cerebro y luego resonancia", "Corticoides: no son tratamiento estándar", "Inestable: control de daños con fijador externo, y fijación definitiva después"],
    despues: ["Prevención: fijar la fractura de hueso largo dentro de 24 horas si está estable", "La mayoría se recupera con soporte", "Vigilar plaquetas, hemoglobina y oxigenación", "Reevaluar la función cognitiva antes del alta"],
    fuente: "Revisión en Trauma Surgery & Acute Care Open 2026 (criterios de Gurd y Wilson, y de Schonfeld).",
  },
  {
    id: "to-cadera", tipo: "crisis", titulo: "Fractura de Cadera en Adulto Mayor", categoria: FRAC,
    descripcion: "Operar el día del ingreso o el siguiente. Lo que se busca es que el paciente vuelva a caminar pronto.",
    reconocer: ["Caída con dolor inguinal y sin poder cargar. Pierna corta y rotada si está desplazada", "Radiografía de pelvis y cadera en dos planos", "Radiografía normal con dolor que persiste: resonancia, o TC si no está disponible", "Intracapsular: usar Garden. Extracapsular: pertrocantérica o subtrocantérica", "Buscar la causa de la caída: síncope, fármacos, infección", "Evaluar estado cognitivo, autonomía previa y uso de anticoagulantes"],
    actuar: ["Bloqueo de fascia ilíaca desde la urgencia: bupivacaína 0,25 %, 40 mL sobre 50 kg o 30 mL bajo 50 kg. No pasar de 2 mg/kg", "Aspirar cada 5 mL, monitorizar y tener emulsión lipídica a mano. Precaución si está anticoagulado", "Paracetamol fijo y opioide en dosis bajas", "Corregir lo que se pueda en paralelo. No suspender por un problema que no va a cambiar en 24 horas", "Anticoagulante oral: lo ideal es operar antes de 24 horas, máximo 48", "Intracapsular desplazada: artroplastía con vástago cementado", "Prótesis total si caminaba solo o con un bastón, sin deterioro cognitivo y en condiciones de tolerarla", "Pertrocantérica estable: placa con tornillo deslizante. Subtrocantérica u oblicua inversa: clavo"],
    despues: ["Sentar y poner de pie al día siguiente, con carga completa", "Enoxaparina 40 mg subcutánea al día, desde 6 a 12 horas después de la cirugía, por 28 a 35 días. Clearance menor de 30 mL/min: 30 mg al día", "Manejo conjunto con geriatría", "Prevenir delirium: dolor controlado, lentes, audífonos, sueño y sin sonda", "Tratar la osteoporosis y prevenir caídas antes del alta", "Evaluar nutrición"],
    fuente: "NICE CG124, actualización 2023. Bloqueo: Royal College of Emergency Medicine, octubre de 2025. Enoxaparina: guía de University Hospitals Birmingham y duración de un mes de NICE NG89; el ajuste renal viene de la ficha técnica de EE. UU. para prótesis de cadera.",
  },
  {
    id: "to-radio", tipo: "crisis", titulo: "Fractura de Radio Distal", categoria: FRAC,
    descripcion: "Desde los 65 años, la mayoría de las dorsales se maneja sin cirugía. Las volares desplazadas son inestables y se operan.",
    reconocer: ["Radiografía posteroanterior y lateral", "Dorsal (Colles) o volar (Smith)", "¿Entra a la articulación? ¿Hay escalón? TC si cambia la conducta", "Nervio mediano: registrar antes y después de reducir", "Buscar herida, lesión del escafoides y dolor en la articulación radiocubital distal"],
    actuar: ["Reducir si la deformidad es importante. BOAST prefiere anestesia regional en vez del bloqueo del hematoma", "Yeso con la muñeca en posición neutra y moldeado en tres puntos. No forzar la flexión", "65 años o más con fractura dorsal: sin cirugía, salvo deformidad importante o compromiso neurológico", "Volar desplazada: placa", "Dorsal que se reduce bien pero es inestable: agujas. Si no se logra reducir: vía abierta y placa", "Plazo para operar: antes de 72 horas si es intraarticular, antes de 1 semana si es extraarticular", "Síntomas de mediano que progresan: descompresión de urgencia"],
    despues: ["Elevar la mano y mover los dedos desde el primer día", "Control en clínica de fracturas antes de 72 horas", "Radiografía a las 1 y 2 semanas si es inestable", "Si se vuelve a desplazar y se decide operar: antes de 72 horas", "Considerar retirar el yeso a las 4 semanas", "Adulto mayor: evaluar caídas y osteoporosis", "Dolor intenso, rigidez y cambios de color: pensar en dolor regional complejo"],
    fuente: "BOAST de fractura de radio distal, diciembre de 2017.",
  },
  {
    id: "to-supracondilea", tipo: "crisis", titulo: "Fractura Supracondílea Infantil", categoria: FRAC,
    descripcion: "Lo primero es la mano: pulso, perfusión y nervios. Definen si se opera de inmediato o durante el día.",
    reconocer: ["Dolor y aumento de volumen del codo después de una caída con la mano extendida", "Pulso radial y llene capilar: mano rosada o pálida", "Mediano con interóseo anterior: hacer el signo OK. Radial: levantar el pulgar. Cubital: cruzar los dedos", "Clasificar con Gartland en la radiografía lateral", "Piel fruncida o amenazada, fractura expuesta", "Fractura del antebrazo asociada: más riesgo de síndrome compartimental"],
    actuar: ["Analgesia y férula en 20 a 40° de flexión. No flexionar más antes de reducir", "Sin pulso, mala perfusión, expuesta o piel amenazada: pabellón de urgencia, también de noche", "Las demás desplazadas: operar el mismo día. De noche solo si es urgente", "Reducción cerrada y al menos 2 agujas de 2 mm que tomen la cortical proximal", "Agujas laterales divergentes: cuidan el nervio cubital. Cruzadas: más estables. Si se usa una medial, proteger el nervio", "Después de reducir, volver a revisar pulso y perfusión", "Mano rosada sin pulso: no explorar la arteria. Observar", "Mano que sigue isquémica tras reducir: explorar la arteria braquial"],
    despues: ["Control neurovascular seriado, al menos la primera noche", "Dolor que aumenta o necesita más analgesia: síndrome compartimental hasta demostrar lo contrario", "Retirar agujas a las 3 a 4 semanas", "La mayoría de las lesiones nerviosas se recupera sola en meses", "Vigilar deformidad en varo"],
    fuente: "BOAST de fractura supracondílea, octubre de 2020. El ángulo de la férula y el retiro de agujas son práctica habitual, no texto de esa guía.",
  },
  {
    id: "to-red-hombro", titulo: "Reducción de Luxación de Hombro", categoria: PROC,
    descripcion: "La maniobra que mejor funciona es la que se conoce bien, hecha lento y con el paciente relajado.",
    indicaciones: ["Luxación anterior aguda confirmada, idealmente con radiografía previa", "Luxación recurrente con clínica clara", "Compromiso neurovascular: reducir sin demora"],
    contraindicaciones: ["Fractura del cuello del húmero: reducir en pabellón", "Fractura-luxación compleja, o luxación de varios días o semanas: evaluar con especialista", "Lesión arterial: requiere evaluación vascular urgente", "Sospecha de luxación posterior o inferior: usar otra técnica, con especialista"],
    preparacion: ["Radiografía anteroposterior y axilar o en Y", "Registrar nervio axilar (sensibilidad del deltoides), pulsos y función de la mano", "Lidocaína intraarticular: 20 mL al 1 % por vía lateral, bajo el acromion. Esperar 10 minutos", "Aspirar antes de inyectar. No pasar de 4,5 mg/kg ni de 300 mg: bajo 45 kg, usar menos volumen", "Alternativa: sedación con monitoreo y personal entrenado", "Explicar la maniobra: la relajación es la mitad del éxito"],
    tecnica: ["Rotación externa: codo pegado al cuerpo en 90°. Rotar hacia afuera lento, y parar si duele", "FARES: brazo extendido con tracción suave y pequeñas oscilaciones, mientras se abduce. A los 90°, agregar rotación externa", "Manipulación escapular: con el brazo en tracción, girar la punta de la escápula hacia la línea media", "Stimson: boca abajo con el brazo colgando y peso. No combinar con sedación", "Tracción y contratracción con sábana si lo anterior falla", "Brazo fijo en abducción: preferir FARES, Stimson o manipulación escapular", "Evitar Kocher forzado y el talón en la axila", "Si falla dos o tres veces: sedación o pabellón"],
    postoperatorio: ["Repetir el examen del nervio axilar y de los pulsos", "Radiografía de control: confirma la reducción y busca fracturas", "Cabestrillo de 2 a 4 semanas en jóvenes", "Mayores de 40 años: 5 a 7 días y movilizar pronto, para evitar rigidez", "Mayor de 40 años que no levanta el brazo: descartar rotura del manguito", "Joven o deportista: derivar por riesgo de recurrencia"],
    complicaciones: ["Lesión del nervio axilar", "Fractura de la tuberosidad mayor o del cuello del húmero", "Rotura del manguito rotador", "Lesión de Bankart y de Hill-Sachs", "Lesión de la arteria axilar, rara y grave", "Recurrencia"],
    fuente: "American Family Physician 2023 y Manual MSD 2026. Lidocaína: Journal of Emergencies, Trauma, and Shock 2022; dosis máxima según ficha técnica. La técnica es un resumen y debe revisarla un traumatólogo.",
  },
  {
    id: "to-artrocentesis", titulo: "Artrocentesis de Rodilla", categoria: PROC,
    descripcion: "Una articulación con sospecha de infección se punciona el mismo día, antes del antibiótico.",
    indicaciones: ["Derrame sin causa clara", "Sospecha de artritis séptica o por cristales", "Aliviar un derrame a tensión", "Hemartrosis postraumática: la grasa en la sangre indica fractura"],
    contraindicaciones: ["Infección de la piel o de los tejidos en el sitio de punción. Buscar otro acceso", "Trastorno grave de la coagulación: corregir antes si se puede", "La anticoagulación habitual no la contraindica", "Prótesis: la realiza traumatología, en condiciones estériles"],
    preparacion: ["Consentimiento y paciente en decúbito supino, con la rodilla en 0 a 20° de flexión y un rollo debajo", "Marcar el acceso: superolateral, 1 cm lateral y 1 cm sobre el polo superior de la rótula", "Clorhexidina o povidona, dejar secar, guantes y campo estériles", "Lidocaína al 1 % en piel y trayecto, con aguja de 25 a 30 G. No inyectar en la articulación: altera el cultivo", "Aguja de 18 a 20 G y jeringa de 20 a 60 mL"],
    tecnica: ["Entrar bajo la rótula, paralelo al plano de la cama, en dirección a la articulación", "Avanzar aspirando siempre", "Al salir líquido, no avanzar más. Comprimir el fondo de saco suprapatelar para vaciar", "Derrame grande: cambiar la jeringa sin mover la aguja", "Mirar el líquido: claro, turbio, purulento, con sangre o con grasa", "Enviar recuento celular (tubo con anticoagulante), cristales, Gram y cultivo. Poco líquido: priorizar el cultivo", "Retirar, comprimir y cubrir", "La ecografía ayuda si el derrame es pequeño o la rodilla es difícil"],
    postoperatorio: ["Actividad liviana ese día. Hielo si molesta", "Volver si después de 12 horas aumentan el dolor, el calor o el volumen", "Más de 50.000 leucocitos: tratar como séptica hasta tener cultivo", "Sospecha alta: no esperar el cultivo para tratar", "Registrar volumen, aspecto y exámenes enviados"],
    complicaciones: ["Infección articular (rara)", "Sangrado o hemartrosis", "Punción seca: aguja corta, grasa, sinovial gruesa o pus espeso", "Daño del cartílago", "Reflejo vagal"],
    fuente: "Manual Merck 2025 (contraindicaciones, materiales y cuidados) y revisión en Rheumatology International 2022 (acceso superolateral). El paso a paso es redacción propia y debe revisarlo un traumatólogo.",
  },
];

export const TEMAS = [
  { id: "superior", label: "Trauma de extremidad superior", subtopics: ["Fractura de clavícula", "Fractura de húmero proximal", "Fractura de escafoides", "Lesión de tendones flexores"] },
  { id: "inferior", label: "Trauma de extremidad inferior", subtopics: ["Fractura de tobillo", "Fractura de platillos tibiales", "Fractura diafisiaria de tibia y fémur", "Lesión de Lisfranc"] },
  { id: "columna", label: "Columna", subtopics: ["Hernia discal lumbar", "Estenorraquis lumbar", "Fractura toracolumbar", "Mielopatía cervical"] },
  { id: "infantil", label: "Ortopedia infantil", subtopics: ["Displasia del desarrollo de la cadera", "Epifisiólisis de la cabeza femoral", "Enfermedad de Perthes", "Pie bot"] },
  { id: "artroplastia", label: "Artroplastía y deportiva", subtopics: ["Artrosis de cadera y rodilla", "Infección de prótesis articular", "Lesión de ligamento cruzado anterior", "Rotura del manguito rotador"] },
  { id: "infeccion", label: "Infección y tumores", subtopics: ["Osteomielitis aguda y crónica", "Infección asociada a fractura", "Osteosarcoma y sarcoma de Ewing", "Metástasis óseas"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: [...SCORES, INFUSION], cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de traumatología y ortopedia",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de traumatología y ortopedia", preparacion: "📋 Preparación", tecnica: "🔧 Técnica", despues: "🛌 Cuidados posteriores" },
};
