// ============================================================
// PACK DE PEDIATRÍA — CONTENIDO DE LA BIBLIOTECA
// Scores, calculadora de dosis, fichas y temas. Cada uno lleva su fuente. Las
// dosis las aprueba el equipo antes de publicarse: no cambiarlas sin citar una
// fuente nueva.
// ============================================================
import { INFUSION } from "../infusion";
import { SCORES as SCORES_GO } from "../ginecologia/contenido";
import { calcularDosis } from "../calculoDosis";
import { DOSIS, PESO_MIN, PESO_MAX } from "./dosis";

const SI_NO = (puntos) => [["No", 0], ["Sí", puntos]];
const coma = (n) => String(n).replace(".", ",");

// Mantención por hora (regla 4-2-1), con tope de 100 mL por hora.
export const mantencion = ({ peso }) => {
  const h = peso <= 10 ? 4 * peso : peso <= 20 ? 40 + 2 * (peso - 10) : 60 + (peso - 20);
  return Math.round(Math.min(h, 100) * 10) / 10;
};

// Riesgo PECARN: las primeras `altas` preguntas son de riesgo alto; el resto, intermedio.
export const pecarn = (altas) => (sel) => (sel.slice(0, altas).includes(1) ? "alto" : sel.includes(1) ? "intermedio" : "muy bajo");
const conductaPecarn = (alto, medio, bajo) => (r) => ({
  alto: `Lesión cerebral importante en ${alto} %. TC de cerebro`,
  intermedio: `Lesión cerebral importante en ${medio} %. Observar 4 a 6 horas o TC, según experiencia, número de hallazgos, evolución, edad menor de 3 meses y preferencia de los padres`,
  "muy bajo": `Lesión cerebral importante en menos de ${bajo} %. No necesita TC`,
})[r];
const PECARN_MENOR = pecarn(2), PECARN_MAYOR = pecarn(2);
const TXT_MENOR = conductaPecarn("4,4", "0,9", "0,02"), TXT_MAYOR = conductaPecarn("4,3", "0,9", "0,05");

export const SCORES = [
  {
    id: "dosispeso", nombre: "Calculadora de dosis por peso", desc: "Fármacos de urgencia en mg y mL, con el tope aplicado", tipo: "dosis",
    dosis: DOSIS, pesoMin: PESO_MIN, pesoMax: PESO_MAX, calcular: calcularDosis,
    fuente: "Paro: PALS, con la guía AHA/AAP 2025. Anafilaxia: Organización Mundial de Alergia 2026. Convulsión: ABEM 2024 y Royal Children's Hospital de Melbourne (RCH) 2025. Asma: Children's Hospital of Philadelphia 2026. Laringitis: RCH 2024 y Queensland. Cetoacidosis, volumen, meningitis y vómitos: RCH 2024 a 2026. Para niños desde 1 mes de edad.",
  },
  {
    id: "glasgowped", nombre: "Glasgow pediátrico", desc: "Con la respuesta verbal adaptada al lactante", tipo: "grupos", max: 15,
    grupos: [
      ["Apertura ocular", [["Espontánea", 4], ["A la voz", 3], ["Al dolor", 2], ["No abre", 1]]],
      ["Respuesta verbal (entre paréntesis, el lactante)", [["Orientado (balbucea, arrulla)", 5], ["Confuso (llanto irritable, consolable)", 4], ["Palabras inapropiadas (llora al dolor)", 3], ["Sonidos (se queja al dolor)", 2], ["Sin respuesta", 1]]],
      ["Respuesta motora (entre paréntesis, el lactante)", [["Obedece (movimiento espontáneo)", 6], ["Localiza (retira al tacto)", 5], ["Retira al dolor", 4], ["Flexión anormal", 3], ["Extensión anormal", 2], ["Sin respuesta", 1]]],
    ],
    interpretar: (s) => s <= 8 ? "8 o menos: compromiso grave. Evaluar protección de la vía aérea" : s <= 12 ? "9 a 12: compromiso moderado" : "13 a 15: compromiso leve. Vigilar si no es 15",
    fuente: "Escala modificada para lactantes y niños, Manual MSD. Registrar también cada componente por separado. La sedación, la intubación y el edema de párpados la alteran.",
  },
  {
    id: "phoenix", nombre: "Phoenix", desc: "Sepsis y shock séptico pediátrico (2024)", tipo: "grupos", max: 13,
    grupos: [
      ["Respiratorio", [["PaO₂/FiO₂ de 400 o más, o sin soporte", 0], ["Menor de 400 con cualquier soporte", 1], ["Menor de 200 con ventilación invasiva", 2], ["Menor de 100 con ventilación invasiva", 3]], "Sin gases y con saturación de 97 % o menos, usar SpO₂/FiO₂: menor de 292 = 1; menor de 220 = 2; menor de 148 = 3"],
      ["Fármacos vasoactivos", [["Ninguno", 0], ["Uno", 1], ["Dos o más", 2]]],
      ["Lactato", [["Menor de 5 mmol/L", 0], ["5 a 10,9 mmol/L", 1], ["11 mmol/L o más", 2]], "En mg/dL: 5 mmol/L son 45, y 11 mmol/L son 99"],
      ["Presión arterial media según la edad", [["Normal", 0], ["Baja", 1], ["Muy baja", 2]], "Baja y muy baja (menor de, en mmHg). Menor de 1 mes: 31 y 17. De 1 a 11 meses: 39 y 25. 1 año: 44 y 31. 2 a 4 años: 45 y 32. 5 a 11 años: 49 y 36. 12 a 17 años: 52 y 38"],
      ["Coagulación: cuántos alterados", [["Ninguno", 0], ["Uno", 1], ["Dos o más", 2]], "Plaquetas menores de 100.000, INR mayor de 1,3, dímero D mayor de 2 mg/L, fibrinógeno menor de 100 mg/dL"],
      ["Neurológico", [["Glasgow de 11 o más", 0], ["Glasgow de 10 o menos", 1], ["Pupilas fijas en ambos ojos", 2]]],
    ],
    interpretar: (s, p) => s >= 2 ? (p[1] + p[2] + p[3] >= 1 ? "Con sospecha de infección: shock séptico" : "Con sospecha de infección: sepsis") : "Menor de 2: no cumple el criterio. No descarta una infección grave ni retrasa el tratamiento",
    fuente: "Schlapbach, JAMA 2024. Sirve para diagnosticar sepsis con falla de órganos, no como tamizaje en urgencia. No se aplica a prematuros ni a recién nacidos que siguen hospitalizados por el parto.",
  },
  {
    id: "westley", nombre: "Westley", desc: "Gravedad de la laringitis aguda", tipo: "grupos", max: 17,
    grupos: [
      ["Conciencia", [["Normal o dormido", 0], ["Desorientado", 5]]],
      ["Cianosis", [["Ausente", 0], ["Con la agitación", 4], ["En reposo", 5]]],
      ["Estridor", [["Ausente", 0], ["Con la agitación", 1], ["En reposo", 2]]],
      ["Entrada de aire", [["Normal", 0], ["Disminuida", 1], ["Muy disminuida", 2]]],
      ["Retracción", [["Ausente", 0], ["Leve", 1], ["Moderada", 2], ["Severa", 3]]],
    ],
    interpretar: (s) => s >= 12 ? "12 o más: falla respiratoria inminente. Vía aérea avanzada con el más experto" : s >= 8 ? "8 a 11: severa. Dexametasona y adrenalina nebulizada" : s >= 3 ? "3 a 7: moderada. Dexametasona; adrenalina nebulizada si hay estridor en reposo" : "0 a 2: leve. Dexametasona oral en dosis única y alta con indicaciones",
    fuente: "Westley 1978. Los cortes cambian según la fuente: algunas llaman severa desde 6. Evaluar al niño tranquilo y en brazos.",
  },
  {
    id: "pram", nombre: "PRAM", desc: "Gravedad de la crisis asmática, de 2 a 17 años", tipo: "grupos", max: 12,
    grupos: [
      ["Saturación con aire ambiental", [["95 % o más", 0], ["92 a 94 %", 1], ["Menos de 92 %", 2]]],
      ["Retracción supraesternal", [["Ausente", 0], ["Presente", 2]]],
      ["Contracción de escalenos", [["Ausente", 0], ["Presente", 2]]],
      ["Entrada de aire", [["Normal", 0], ["Disminuida en las bases", 1], ["Disminuida en bases y vértices", 2], ["Mínima o ausente", 3]]],
      ["Sibilancias", [["Ausentes", 0], ["Solo espiratorias", 1], ["Inspiratorias", 2], ["Audibles sin fonendoscopio, o tórax silente", 3]]],
    ],
    interpretar: (s) => s >= 8 ? "8 a 12: severa. Salbutamol con ipratropio, corticoide y considerar magnesio" : s >= 4 ? "4 a 7: moderada. Salbutamol seriado y corticoide precoz" : "0 a 3: leve. Salbutamol y reevaluar",
    fuente: "Ducharme 2008. Si la auscultación es asimétrica, usar el lado más afectado. Repetir a la hora: la respuesta predice mejor la hospitalización que el puntaje inicial.",
  },
  {
    id: "pas", nombre: "Apendicitis pediátrica (PAS)", desc: "Dolor abdominal de 4 a 15 años", tipo: "pesos", max: 10,
    items: [
      ["Dolor que migra a la fosa ilíaca derecha", 1], ["Anorexia", 1], ["Náuseas o vómitos", 1], ["Temperatura de 38 °C o más", 1],
      ["Dolor a la palpación en fosa ilíaca derecha", 2], ["Dolor al toser, saltar o percutir", 2],
      ["Leucocitos mayores de 10.000/mm³", 1], ["Neutrófilos mayores de 7.500/mm³", 1],
    ],
    interpretar: (s) => s >= 7 ? "7 o más: riesgo alto. Evaluación por cirugía" : s >= 4 ? "4 a 6: intermedio. Ecografía y reevaluar" : "0 a 3: riesgo bajo. Alta con control e indicaciones si está bien",
    fuente: "Samuel 2002. Los cortes varían entre estudios. En menores de 4 años la clínica engaña y la perforación es más frecuente: no usar el puntaje para descartar.",
  },
  {
    id: "pecarnmenor", nombre: "PECARN, menor de 2 años", desc: "Golpe en la cabeza: ¿necesita TC?", tipo: "grupos",
    grupos: [
      ["Glasgow de 14, o alteración de conciencia", SI_NO(0)],
      ["Fractura de cráneo palpable", SI_NO(0)],
      ["Hematoma occipital, parietal o temporal", SI_NO(0)],
      ["Pérdida de conciencia de 5 segundos o más", SI_NO(0)],
      ["Mecanismo grave", SI_NO(0), "Caída de más de 90 cm, golpe con objeto de alto impacto, atropello, o choque con eyección, volcamiento o muerte de otro pasajero"],
      ["No se comporta como siempre, según los padres", SI_NO(0)],
    ],
    resultado: (sel) => "Riesgo " + PECARN_MENOR(sel),
    interpretar: (_s, _p, sel) => TXT_MENOR(PECARN_MENOR(sel)),
    fuente: "Kuppermann, Lancet 2009. Con Glasgow de 14 o 15 y menos de 24 horas del golpe. Glasgow de 13 o menos: TC directo. No usar si hay sospecha de maltrato: ese estudio es otro.",
  },
  {
    id: "pecarnmayor", nombre: "PECARN, 2 años o más", desc: "Golpe en la cabeza: ¿necesita TC?", tipo: "grupos",
    grupos: [
      ["Glasgow de 14, o alteración de conciencia", SI_NO(0)],
      ["Signos de fractura de base de cráneo", SI_NO(0)],
      ["Vómitos", SI_NO(0)],
      ["Pérdida de conciencia", SI_NO(0)],
      ["Cefalea intensa", SI_NO(0)],
      ["Mecanismo grave", SI_NO(0), "Caída de más de 1,5 metros, golpe con objeto de alto impacto, atropello, o choque con eyección, volcamiento o muerte de otro pasajero"],
    ],
    resultado: (sel) => "Riesgo " + PECARN_MAYOR(sel),
    interpretar: (_s, _p, sel) => TXT_MAYOR(PECARN_MAYOR(sel)),
    fuente: "Kuppermann, Lancet 2009. Con Glasgow de 14 o 15 y menos de 24 horas del golpe. Glasgow de 13 o menos: TC directo. No aplica si hay trastorno de coagulación o válvula de derivación.",
  },
  {
    id: "cds", nombre: "Escala clínica de deshidratación", desc: "Gastroenteritis, de 1 mes a 3 años", tipo: "grupos", max: 8,
    grupos: [
      ["Aspecto general", [["Normal", 0], ["Sediento, inquieto o irritable", 1], ["Somnoliento, flácido, frío o sudoroso", 2]]],
      ["Ojos", [["Normales", 0], ["Algo hundidos", 1], ["Muy hundidos", 2]]],
      ["Mucosas", [["Húmedas", 0], ["Pegajosas", 1], ["Secas", 2]]],
      ["Lágrimas", [["Presentes", 0], ["Disminuidas", 1], ["Ausentes", 2]]],
    ],
    interpretar: (s) => s >= 5 ? "5 a 8: moderada a severa. Buscar shock; sonda nasogástrica o vía venosa" : s >= 1 ? "1 a 4: alguna deshidratación. Sales de rehidratación oral" : "0: sin deshidratación. Mantener líquidos y alimentación",
    fuente: "Friedman y Goldman 2004, validada en 2008. Si se conoce el peso previo, la pérdida de peso es más exacta.",
  },
  SCORES_GO.find((s) => s.id === "apgar"),
  {
    id: "silverman", nombre: "Silverman-Andersen", desc: "Dificultad respiratoria del recién nacido", tipo: "grupos", max: 10,
    grupos: [
      ["Movimiento de tórax y abdomen", [["Sincronizado", 0], ["Tórax con retraso", 1], ["Balanceo", 2]]],
      ["Retracción intercostal", [["Ausente", 0], ["Apenas visible", 1], ["Marcada", 2]]],
      ["Retracción xifoidea", [["Ausente", 0], ["Apenas visible", 1], ["Marcada", 2]]],
      ["Aleteo nasal", [["Ausente", 0], ["Leve", 1], ["Marcado", 2]]],
      ["Quejido espiratorio", [["Ausente", 0], ["Solo con fonendoscopio", 1], ["Audible a distancia", 2]]],
    ],
    interpretar: (s) => s >= 7 ? "7 a 10: dificultad severa. Soporte ventilatorio" : s >= 4 ? "4 a 6: moderada. Considerar CPAP y buscar la causa" : s >= 1 ? "1 a 3: leve. Observar y repetir" : "0: sin dificultad respiratoria",
    fuente: "Silverman y Andersen 1956. Al revés del Apgar, aquí más puntaje es peor. Desde 5 aumenta la probabilidad de necesitar más soporte en 24 horas.",
  },
  {
    id: "holliday", nombre: "Mantención de líquidos", desc: "Holliday-Segar (4-2-1), desde 1 mes de edad", tipo: "numeros",
    campos: [{ id: "peso", label: "Peso", unidad: "kg", min: 3, max: 120 }],
    calcular: mantencion,
    interpretar: (v) => `mL por hora es la mantención completa. En la mayoría de los niños enfermos se parte con dos tercios: ${coma(Math.round((v * 2) / 3))} mL por hora`,
    fuente: "Royal Children's Hospital de Melbourne, enero de 2026. Usar suero isotónico: cloruro de sodio 0,9 % con glucosa 5 %, y potasio 20 mmol/L cuando corresponda. Tope de 100 mL por hora. No incluye déficit ni pérdidas. No aplica a recién nacidos.",
  },
];

const URG = "Urgencias", FREC = "Frecuentes", PROC = "Procedimientos";

export const CIRUGIAS = [
  {
    id: "pe-paro", tipo: "crisis", titulo: "Paro y Reanimación", categoria: URG,
    descripcion: "En niños el paro suele empezar por falla respiratoria: ventilar bien es tan importante como comprimir.",
    reconocer: ["No responde, no respira o boquea", "Buscar pulso por menos de 10 segundos: braquial en lactantes, carotídeo o femoral en mayores", "Pulso menor de 60 por minuto con mala perfusión: comprimir igual", "Revisar ritmo: desfibrilable (FV, TV sin pulso) o no (asistolia, actividad eléctrica sin pulso)", "Causas: hipoxia, hipovolemia, hipoglicemia, potasio, acidosis, neumotórax, taponamiento, tóxicos, trombosis"],
    actuar: ["Compresiones de 100 a 120 por minuto, de un tercio del tórax: 4 cm en lactantes, 5 cm en niños", "Relación 15:2 con dos reanimadores, 30:2 si hay uno. Con tubo: 20 a 30 ventilaciones por minuto sin pausas", "Adrenalina 0,01 mg/kg endovenosa o intraósea (0,1 mL/kg de la solución de 0,1 mg/mL). Máximo 1 mg, cada 3 a 5 minutos", "Ritmo no desfibrilable: la primera adrenalina apenas haya acceso", "FV o TV sin pulso: 2 J/kg, luego 4 J/kg. Máximo 10 J/kg o la dosis de adulto", "Refractaria: amiodarona 5 mg/kg en bolo, máximo 300 mg. O lidocaína 1 mg/kg", "Sin vía en el momento: acceso intraóseo", "Glicemia siempre. Si está baja, glucosa al 10 %, 2 mL/kg", "Capnografía para confirmar el tubo y guiar la calidad", "Cambiar a quien comprime cada 2 minutos"],
    despues: ["Saturación de 94 a 99 % y CO₂ normal", "Evitar hipotensión, fiebre e hipoglicemia", "Tratar convulsiones, y electroencefalograma si no despierta", "Unidad de paciente crítico pediátrico", "Permitir que los padres estén presentes, con alguien del equipo a su lado", "Reunión breve del equipo al terminar"],
    fuente: "Guía AHA/AAP 2025 (en resúmenes) y manual PALS 2025. No fue posible abrir el texto original completo de la guía.",
  },
  {
    id: "pe-neonatal", tipo: "crisis", titulo: "Reanimación del Recién Nacido", categoria: URG,
    descripcion: "Ventilar los pulmones es lo más importante. La mayoría responde solo con eso.",
    reconocer: ["Tres preguntas al nacer: ¿es de término?, ¿tiene buen tono?, ¿llora o respira?", "Si las tres son sí: con la madre, piel con piel y clampeo del cordón a los 60 segundos o más", "Si alguna es no: calor, posición, secar, estimular y despejar la vía aérea si hace falta", "Apnea, boqueo o frecuencia menor de 100: ventilar", "Oxímetro en la mano o muñeca derecha", "Saturación esperada: 60 a 65 % al minuto, 80 a 85 % a los 5 minutos, 85 a 95 % a los 10"],
    actuar: ["Ventilación a presión positiva antes de los 60 segundos de vida, con presión inicial de 20 a 30 cm de agua", "Oxígeno inicial: 21 % desde las 35 semanas, 21 a 30 % entre 32 y 34, 30 a 100 % bajo 32", "Si no sube la frecuencia, corregir: mascarilla, posición, secreciones, boca abierta, más presión, vía aérea avanzada", "Frecuencia menor de 60 pese a ventilar bien: compresiones 3:1 con los dos pulgares, y oxígeno al 100 %", "Sigue menor de 60: adrenalina 0,01 a 0,03 mg/kg por vena umbilical o intraósea, cada 3 a 5 minutos", "Mientras se consigue la vía: adrenalina endotraqueal 0,05 a 0,1 mg/kg", "Sospecha de pérdida de sangre: suero fisiológico o sangre, 10 a 20 mL/kg", "Mantener temperatura de 36,5 a 37,5 °C. En prematuros, bolsa de polietileno y gorro"],
    despues: ["Apgar al minuto y a los 5 minutos. No esperar el puntaje para actuar", "Controlar glicemia, temperatura y dificultad respiratoria", "Desde las 36 semanas con asfixia: evaluar hipotermia terapéutica antes de las 6 horas", "Sin latidos después de unos 20 minutos de reanimación completa: conversar en equipo y con la familia si continuar", "Informar a los padres apenas se pueda"],
    fuente: "Guía AHA/AAP de reanimación neonatal, octubre de 2025. Saturaciones: Manual MSD.",
  },
  {
    id: "pe-sepsis", tipo: "crisis", titulo: "Sepsis y Shock Séptico", categoria: URG,
    descripcion: "La hipotensión es tardía en niños. Taquicardia con mala perfusión basta para sospechar.",
    reconocer: ["Fiebre o hipotermia con decaimiento, irritabilidad o rechazo del alimento", "Taquicardia que no se explica por la fiebre, llene capilar mayor de 2 segundos o piel moteada", "Petequias o púrpura: meningococo hasta demostrar lo contrario", "Preocupación de los padres o del equipo: tomarla en serio", "Lactato siempre en la evaluación inicial", "Phoenix de 2 o más confirma sepsis. No esperarlo para tratar"],
    actuar: ["Oxígeno, monitor y dos accesos. Si no se logra pronto, intraóseo", "Hemocultivo, glicemia, gases y lactato, sin retrasar el tratamiento", "Con shock: antibiótico dentro de 1 hora. Sin shock: evaluación rápida y antibiótico dentro de 3 horas", "Ceftriaxona 100 mg/kg endovenosa, máximo 4 g. Hasta los 28 días de vida, el esquema de la ficha de fiebre", "Bolos de 10 a 20 mL/kg de cristaloide balanceado. Reevaluar después de cada uno", "Con acceso a UCI: hasta 40 a 60 mL/kg en la primera hora. Sin UCI y con hipotensión: hasta 40 mL/kg", "Suspender el volumen si aparecen crépitos, hepatomegalia o si el shock se resuelve", "Sigue en shock: adrenalina o noradrenalina por vía periférica, sin esperar la vía central", "Hidrocortisona solo si se sospecha insuficiencia suprarrenal", "Para intubar, evitar etomidato"],
    despues: ["Traslado a paciente crítico", "Controlar el foco: drenaje o retiro de catéteres", "Ajustar el antibiótico con los cultivos y acortarlo si evoluciona bien", "Vigilar glicemia, calcio, diuresis y lactato", "Revisar vacunas y contactos"],
    fuente: "Surviving Sepsis Campaign pediátrica 2026. Antibiótico: Royal Children's Hospital de Melbourne, noviembre de 2026. La guía no prefiere adrenalina sobre noradrenalina.",
  },
  {
    id: "pe-anafilaxia", tipo: "crisis", titulo: "Anafilaxia", categoria: URG,
    descripcion: "Adrenalina intramuscular apenas se sospeche. Los antihistamínicos y corticoides no la reemplazan.",
    reconocer: ["Inicio en minutos u horas tras alimento, fármaco o picadura", "Piel o mucosas, más compromiso respiratorio, circulatorio o digestivo", "Puede no haber ronchas", "En lactantes: vómitos, decaimiento brusco, llanto que no cede o estridor", "Hipotensión o broncoespasmo tras un alérgeno conocido basta"],
    actuar: ["Adrenalina intramuscular 0,01 mg/kg de la ampolla de 1 mg/mL, en la cara lateral del muslo. Máximo 0,5 mg", "Repetir cada 5 a 15 minutos si no mejora", "Acostado con las piernas en alto; sentado si le cuesta respirar. No ponerlo de pie", "Oxígeno. Retirar el alérgeno", "Hipotensión: bolo de suero fisiológico de 10 a 20 mL/kg", "Broncoespasmo: salbutamol, después de la adrenalina", "Estridor: adrenalina nebulizada, además de la intramuscular", "Sin respuesta a 2 dosis: infusión de adrenalina desde 0,1 mcg/kg por minuto, con monitor y en paciente crítico", "Ronchas y picazón: cetirizina oral cuando esté estable"],
    despues: ["Observar al menos 4 horas desde la última adrenalina. Más si necesitó dos o más dosis, tiene asma grave o vive lejos", "Triptasa si la causa no es clara, idealmente dentro de 3 horas", "Alta con plan escrito y autoinyector si está disponible, y enseñar a usarlo", "Derivar a inmunología"],
    fuente: "Organización Mundial de Alergia 2026, Children's Hospital of Philadelphia y Royal Children's Hospital de Melbourne, ambas de diciembre de 2026.",
  },
  {
    id: "pe-epileptico", tipo: "crisis", titulo: "Estado Epiléptico", categoria: URG,
    descripcion: "Tratar toda convulsión que dure 5 minutos o más. El error más común es dar poca benzodiazepina.",
    reconocer: ["Convulsión de 5 minutos o más, o varias sin recuperar conciencia", "Registrar la hora de inicio y las dosis que ya recibió", "Glicemia capilar de inmediato", "Pensar en fiebre, meningitis, sodio bajo, tóxicos, trauma o suspensión de anticonvulsivantes", "Después de la crisis, si no despierta: puede seguir convulsionando sin movimientos"],
    actuar: ["Vía aérea, oxígeno, monitor y acceso venoso", "Hipoglicemia: glucosa al 10 %, 2 mL/kg", "5 minutos, con vía: lorazepam 0,1 mg/kg endovenoso, máximo 4 mg", "5 minutos, sin vía: midazolam 0,2 mg/kg intramuscular o intranasal, máximo 10 mg. Práctico: 5 mg entre 13 y 40 kg, 10 mg sobre 40 kg", "Repetir una vez a los 5 minutos. No más de 2 dosis en total, contando las previas", "15 minutos: levetiracetam 60 mg/kg, máximo 4.500 mg", "O fenitoína 20 mg/kg, máximo 1.500 mg, hasta 1 mg/kg por minuto y con monitor", "O ácido valproico 40 mg/kg, máximo 3.000 mg. Evitar en menores de 3 años, daño hepático o enfermedad metabólica", "Sigue: segundo fármaco distinto, preparar intubación y avisar a UCI", "Refractario: midazolam en infusión, en UCI y con electroencefalograma", "Menor de 6 meses sin respuesta: piridoxina 100 mg endovenosa"],
    despues: ["Buscar la causa: electrolitos, calcio y niveles. TC si hay foco, trauma o no despierta", "Punción lumbar si se sospecha infección y no hay contraindicación. No retrasar el antibiótico", "Vigilar respiración por varias horas", "Enseñar a la familia el uso del rescate en casa"],
    fuente: "ABEM, avances en estado epiléptico pediátrico 2024, y Royal Children's Hospital de Melbourne, junio de 2025. Los tres fármacos de segunda línea fueron equivalentes en el ensayo ESETT.",
  },
  {
    id: "pe-asma", tipo: "crisis", titulo: "Crisis Asmática", categoria: URG,
    descripcion: "Salbutamol repetido y corticoide en la primera hora. El tórax silente es de extrema gravedad.",
    reconocer: ["Puntuar con PRAM: leve 0 a 3, moderada 4 a 7, severa 8 a 12", "Riesgo vital: tórax silente, cianosis, agotamiento, somnolencia o bradicardia", "Preguntar por UCI o intubación previas y uso excesivo de salbutamol", "Primer episodio: considerar cuerpo extraño, anafilaxia o neumonía", "Radiografía solo si es severa, no responde o hay signos focales"],
    actuar: ["Oxígeno si la saturación es menor de 92 %", "Salbutamol con aerocámara cada 20 minutos por 3 veces: 4 puff de 5 a 10 kg, 6 puff sobre 10 y hasta 20 kg, 8 puff sobre 20 kg", "Severa: salbutamol nebulizado 2,5 mg, 3,75 mg o 5 mg en los mismos tramos de peso", "Moderada o severa: agregar ipratropio nebulizado 250 mcg hasta 10 kg, 500 mcg sobre 10 kg", "Dexametasona oral: 4 mg de 5 a 8 kg, 6 mg sobre 8 y hasta 12 kg, 8 mg sobre 12 kg. Repetir a las 24 a 48 horas. O prednisona 2 mg/kg, máximo 60 mg", "Severa sin respuesta: sulfato de magnesio 50 mg/kg endovenoso, máximo 2 g, en 20 a 30 minutos. Controlar presión", "Luego: salbutamol continuo, soporte no invasivo y UCI", "Intubar es el último recurso. Ventilar con frecuencia baja y espiración larga", "No usar antibiótico de rutina"],
    despues: ["Reevaluar con PRAM a la hora", "Alta si se mantiene bien por 3 a 4 horas con salbutamol espaciado", "Revisar la técnica inhalatoria y entregar plan de acción escrito", "Iniciar o ajustar corticoide inhalado: no dejar solo con salbutamol", "Vigilar potasio si recibió mucho salbutamol", "Control en menos de 1 semana"],
    fuente: "Children's Hospital of Philadelphia, mayo de 2026, y Royal Children's Hospital de Melbourne. PRAM: Ducharme 2008.",
  },
  {
    id: "pe-bronquiolitis", tipo: "crisis", titulo: "Bronquiolitis", categoria: URG,
    descripcion: "Diagnóstico clínico en menores de 1 año. El tratamiento es soporte: oxígeno si lo necesita, hidratación y tranquilidad.",
    reconocer: ["Resfrío seguido de tos, taquipnea, retracción, crépitos o sibilancias. Peor entre el día 3 y 5", "Riesgo: prematuro, menor de 6 semanas, cardiopatía, daño pulmonar crónico, enfermedad neurológica, síndrome de Down", "Alarma: apnea, quejido, cianosis, agotamiento o come menos de la mitad", "No pedir de rutina radiografía, exámenes de sangre ni panel viral"],
    actuar: ["Aseo nasal suave. No aspirar profundo", "Oxígeno si la saturación persiste menor de 90 %", "Menor de 6 semanas, o con enfermedad de base: oxígeno si persiste menor de 92 %", "Alto flujo solo si falla el oxígeno por naricera. No de rutina en cuadros leves", "Si falla el alto flujo: CPAP y UCI", "Alimentación fraccionada. Si no puede: sonda nasogástrica, o suero isotónico con glucosa a dos tercios de la mantención", "No usar: salbutamol, corticoides, adrenalina, suero hipertónico, antibióticos ni kinesioterapia de rutina", "Aislamiento y lavado de manos"],
    despues: ["Alta si mantiene la saturación sin oxígeno por 3 a 4 horas, incluido el sueño, y come más de la mitad", "Avisar que la tos puede durar 2 a 4 semanas", "Volver si hay pausas, más dificultad para respirar o menos de la mitad de los pañales", "Evitar humo de tabaco", "Revisar la inmunización contra el virus sincicial (nirsevimab)"],
    fuente: "Guía australiana y neozelandesa de bronquiolitis, 2025. La guía de EE. UU. es de 2014 y no se encontró una actualización.",
  },
  {
    id: "pe-laringitis", tipo: "crisis", titulo: "Laringitis Aguda (Croup)", categoria: URG,
    descripcion: "Tos perruna con estridor. Una dosis de dexametasona sirve también en los casos leves.",
    reconocer: ["De 6 meses a 6 años, tos perruna, disfonía y estridor, peor de noche", "Puntuar con Westley, con el niño tranquilo en brazos", "Estridor en reposo: al menos moderada", "Un estridor que se hace más suave con agotamiento es gravedad, no mejoría", "Pensar en otra cosa: aspecto tóxico, babeo, cuello rígido o inicio súbito (epiglotitis, traqueítis, absceso, cuerpo extraño)"],
    actuar: ["No molestar: sin examen de garganta ni exámenes que lo hagan llorar", "Leve o moderada: dexametasona 0,15 mg/kg oral, dosis única. Alternativa: prednisolona 1 mg/kg", "Severa: dexametasona 0,6 mg/kg oral, intramuscular o endovenosa. Máximo 12 mg", "Severa, o estridor en reposo que no cede: adrenalina nebulizada 5 mL de 1 mg/mL sin diluir, en todos los pesos. Se puede repetir a los 10 minutos", "Oxígeno si lo necesita. El vapor no sirve", "Falla inminente: vía aérea por el más experto, con un tubo más chico que el habitual"],
    despues: ["Observar al menos 3 horas después de la adrenalina: el efecto se pasa", "Alta sin estridor en reposo", "Hospitalizar si repite adrenalina, vive lejos o consulta de noche con riesgo", "Avisar que puede empeorar la noche siguiente", "Episodios repetidos o en menor de 6 meses: estudiar la vía aérea"],
    fuente: "Royal Children's Hospital de Melbourne, septiembre de 2024, y Queensland Children's Hospital. En EE. UU. se usa 0,6 mg/kg de dexametasona en todos los grados.",
  },
  {
    id: "pe-cad", tipo: "crisis", titulo: "Cetoacidosis Diabética", categoria: URG,
    descripcion: "El riesgo que mata es el edema cerebral. Corregir de a poco, en unas 48 horas.",
    reconocer: ["Poliuria, sed, baja de peso, vómitos, dolor abdominal o respiración profunda", "Glicemia mayor de 200 mg/dL, pH menor de 7,3 o bicarbonato menor de 18, y cetonas de 3 mmol/L o más", "Leve: pH menor de 7,3. Moderada: menor de 7,2 o bicarbonato menor de 10. Severa: menor de 7,1 o bicarbonato menor de 5", "Más riesgo de edema cerebral: menor de 5 años, debut, acidosis severa, urea alta", "Edema cerebral: cefalea, vómitos que reaparecen, decaimiento, bradicardia con hipertensión, pupilas alteradas"],
    actuar: ["Bolo de suero fisiológico de 10 mL/kg en 30 minutos si hay taquicardia y llene capilar lento. Reevaluar", "Luego mantención más déficit, repartido en 48 horas, con suero fisiológico las primeras 6 horas o más", "Insulina 0,1 UI/kg por hora, empezando 1 hora después de la hidratación. Nunca en bolo", "0,05 UI/kg por hora en menores de 5 años, o si la glicemia ya es menor de 270 mg/dL", "Potasio 40 mmol/L en el suero si es de 5,5 o menos y orina. Menor de 3: corregir antes de la insulina", "Glicemia de 270 mg/dL o menos: agregar glucosa al 5 %, y subir a 10 % antes de bajar la insulina", "No dar bicarbonato, salvo hiperkalemia con riesgo vital", "Edema cerebral: manitol 0,5 g/kg en 20 minutos, o cloruro de sodio al 3 % 3 mL/kg en 15 minutos. Sin esperar la TC", "Además, bajar el aporte de suero en un tercio y elevar la cabecera"],
    despues: ["Cada hora: glicemia, cetonas, balance y evaluación neurológica", "Gases y electrolitos a las 2 horas y luego cada 2 a 4 horas", "El sodio debe subir a medida que baja la glicemia. Si no sube, alerta", "Pasar a insulina subcutánea con pH mayor de 7,3, bicarbonato mayor de 18 y tolerancia oral. Mantener la infusión 30 a 60 minutos más", "UCI: menor de 2 años, pH menor de 7,1, compromiso de conciencia o shock", "Educación a la familia y buscar la causa"],
    fuente: "Royal Children's Hospital de Melbourne, julio de 2025, basada en ISPAD 2022. ISPAD publicó una versión nueva en diciembre de 2026: solo se pudo leer su resumen, que agrega insulina basal precoz y opciones para la cetoacidosis leve.",
  },
  {
    id: "pe-meningitis", tipo: "crisis", titulo: "Meningitis Bacteriana", categoria: URG,
    descripcion: "Antibiótico dentro de 30 minutos de decidir tratar. La punción no debe retrasarlo.",
    reconocer: ["Lactante: fiebre, irritabilidad, rechazo del alimento, fontanela abombada o convulsión. El cuello puede no estar rígido", "Mayor: cefalea, vómitos, fotofobia, rigidez y compromiso de conciencia", "Petequias o púrpura: meningococo", "Diferir la punción: Glasgow menor de 8 o cayendo, foco neurológico, hipertensión endocraneana, shock o coagulopatía", "Líquido con neutrófilos, proteína mayor de 1 g/L o glucosa menor de 40 % de la sangre: bacteriana", "Lactato en líquido mayor de 4 mmol/L: muy sugerente"],
    actuar: ["Hemocultivo y punción lumbar si es segura. Si va a tardar más de 30 minutos, antibiótico primero", "Desde los 2 meses: ceftriaxona 100 mg/kg endovenosa cada 24 horas, máximo 4 g", "Cocos grampositivos en el Gram o sospecha de neumococo resistente: agregar vancomicina 15 mg/kg cada 6 horas", "Menor de 2 meses: cefotaxima 50 mg/kg por dosis. Cada 12 horas la primera semana, cada 6 a 8 horas hasta las 4 semanas, y luego cada 6 horas", "Más bencilpenicilina 60 mg/kg por dosis: cada 12 horas, cada 6 a 8 horas y cada 4 horas en los mismos tramos. Hasta los 28 días sirve ampicilina en su lugar", "Dexametasona 0,15 mg/kg cada 6 horas por 4 días, máximo 10 mg. Antes o junto con el antibiótico. No en recién nacidos", "Compromiso de conciencia, foco o convulsiones: agregar aciclovir. De 3 meses a 12 años, 20 mg/kg cada 8 horas; sobre 12 años, 10 mg/kg", "Shock: bolos de 10 mL/kg", "Luego, no más de dos tercios de la mantención con suero isotónico"],
    despues: ["Aislamiento por gotitas las primeras 24 horas", "Notificar y dar profilaxis a los contactos según norma chilena", "Vigilar sodio, convulsiones y perímetro de cráneo en lactantes", "Audiometría antes del alta o dentro de 4 semanas", "Control del desarrollo y revisar vacunas"],
    fuente: "Royal Children's Hospital de Melbourne, octubre de 2024. Vancomicina: Children's Hospital of Philadelphia. Dosis de ampicilina: ver la ficha de fiebre en menor de 3 meses.",
  },
  {
    id: "pe-deshidratacion", tipo: "crisis", titulo: "Deshidratación y Gastroenteritis", categoria: URG,
    descripcion: "La vía oral funciona en la mayoría, también con vómitos. La vía venosa es para el shock o cuando falla la oral.",
    reconocer: ["Usar la escala clínica de deshidratación, o el peso previo si se conoce", "Leve: menos de 5 % del peso. Moderada: 5 a 9 %. Severa: 10 % o más", "Shock: decaimiento, llene capilar lento, piel fría o moteada, pulsos débiles", "Alarma: menor de 6 meses, vómito bilioso o con sangre, abdomen tenso, dolor localizado", "Vómitos sin diarrea: pensar en otra causa (infección urinaria, cetoacidosis, obstrucción, sistema nervioso)", "Diarrea con sangre: pensar en síndrome hemolítico urémico. No dar antidiarreicos"],
    actuar: ["Leve o moderada: sales de rehidratación oral, 10 mL/kg por hora, en sorbos frecuentes, y reevaluar a las 4 horas", "Reponer cada deposición o vómito, y mantener la lactancia", "Vómitos persistentes desde los 6 meses: ondansetrón oral, dosis única: 2 mg de 8 a 15 kg, 4 mg sobre 15 y hasta 30 kg, 8 mg sobre 30 kg", "Si no toma: la misma cantidad por sonda nasogástrica", "Shock: suero fisiológico 10 a 20 mL/kg, repetir según respuesta. Con 40 mL/kg sin respuesta, buscar otra causa y llamar a UCI", "Endovenoso: suero isotónico con glucosa 5 %. Mantención más déficit en 24 horas", "Medir electrolitos y glicemia si va a recibir suero", "Sodio mayor de 145 o menor de 135: corregir lento, no más de 0,5 mmol/L por hora"],
    despues: ["Volver a la alimentación habitual apenas tolere", "No dar bebidas gaseosas ni jugos concentrados", "Volver si no orina en 8 horas, hay sangre, decaimiento o vómitos que no paran", "Antibiótico solo en casos escogidos, no de rutina", "Revisar vacuna de rotavirus en lactantes"],
    fuente: "Royal Children's Hospital de Melbourne: gastroenteritis (agosto de 2025), líquidos (enero de 2026) y deshidratación (abril de 2026).",
  },
  {
    id: "pe-fiebre", tipo: "crisis", titulo: "Fiebre sin Foco en Menor de 3 Meses", categoria: FREC,
    descripcion: "La edad define el estudio. Hasta los 21 días se estudia y trata completo, aunque se vea bien.",
    reconocer: ["Temperatura de 38 °C o más, medida en casa o en urgencia", "Se ve mal a cualquier edad: estudio completo y antibiótico de inmediato", "Marcadores alterados: procalcitonina mayor de 0,5 ng/mL o neutrófilos mayores de 4.000/mm³", "Orina por sondeo o punción, no con bolsa", "Preguntar por herpes materno, prematurez y antibióticos previos", "Usar la edad corregida si fue prematuro"],
    actuar: ["0 a 21 días: hemocultivo, orina, punción lumbar, hospitalizar y antibiótico", "22 a 28 días: hospitalizar. Con marcadores normales y buen aspecto se puede diferir la punción y el antibiótico", "29 a 60 días: sangre y orina. Punción lumbar si los marcadores están alterados. Con todo normal, alta con control en 24 horas", "61 a 90 días: orina siempre; el resto según aspecto y vacunas", "Ampicilina endovenosa: 100 mg/kg cada 8 horas hasta los 7 días; 75 mg/kg cada 6 horas de 8 a 28 días", "Más ceftazidima 50 mg/kg: cada 12 horas hasta los 7 días, cada 8 horas después", "Aciclovir 20 mg/kg cada 8 horas si se sospecha herpes: vesículas, convulsiones, transaminasas altas o herpes materno", "Desde los 29 días, buen aspecto y sin meningitis: ceftriaxona 50 mg/kg cada 24 horas", "Meningitis: ver su ficha. No usar ceftriaxona hasta los 28 días de vida"],
    despues: ["Suspender antibióticos a las 36 horas si los cultivos son negativos y está bien", "Un virus respiratorio positivo no descarta infección urinaria, sobre todo hasta los 28 días", "Alta solo con familia que pueda volver y control en 24 horas", "Entregar signos de alarma por escrito"],
    fuente: "Children's Hospital of Philadelphia, agosto de 2026 (marcadores y dosis, hasta 56 días), y Royal Children's Hospital de Melbourne, septiembre de 2026. La extensión a 60 y 90 días sigue la práctica habitual.",
  },
  {
    id: "pe-neumonia", tipo: "crisis", titulo: "Neumonía Adquirida en la Comunidad", categoria: FREC,
    descripcion: "En menores de 5 años la mayoría es viral. Si se trata, amoxicilina en dosis alta por 5 días.",
    reconocer: ["Fiebre, tos y taquipnea. La taquipnea es el signo más útil", "Taquipnea: 60 o más bajo 2 meses, 50 de 2 a 12 meses, 40 de 1 a 5 años, 20 sobre 5 años", "Dolor abdominal o cuello rígido pueden ser neumonía basal o apical", "Radiografía si se hospitaliza, hay dudas o no mejora en 48 horas", "Hospitalizar: saturación menor de 90 %, retracción, quejido, aspecto tóxico, menor de 3 meses, no tolera la vía oral o falla ambulatoria"],
    actuar: ["Ambulatorio, mayor de 3 meses: amoxicilina 90 mg/kg al día en 2 tomas, máximo 2 g por toma, por 5 días", "Preescolar con cuadro claramente viral: sin antibiótico y con control", "Hospitalizado: ampicilina 50 mg/kg cada 6 horas endovenosa, máximo 2 g por dosis", "Sin vacunas al día: ceftriaxona 100 mg/kg cada 24 horas, máximo 2 g", "Derrame o empiema: ceftriaxona en esa dosis más clindamicina 14 mg/kg cada 8 horas, máximo 900 mg. Ecografía y evaluar drenaje", "Escolar con inicio lento y sibilancias: considerar azitromicina 10 mg/kg el primer día y 5 mg/kg por 4 días más. Máximo 500 y 250 mg", "Oxígeno si la saturación es menor de 90 %", "La kinesioterapia no acelera la recuperación"],
    despues: ["Reevaluar a las 48 horas. Sin mejoría: buscar derrame, resistencia u otro germen", "Pasar a vía oral cuando tolere y ceda la fiebre", "No repetir la radiografía si evoluciona bien", "Revisar vacunas de neumococo, Haemophilus e influenza"],
    fuente: "Children's Hospital of Philadelphia, junio de 2026, y Riley Children's, junio de 2025. No se encontró actualización de la guía PIDS/IDSA de 2011.",
  },
  {
    id: "pe-itu", tipo: "crisis", titulo: "Infección Urinaria", categoria: FREC,
    descripcion: "Buscarla en todo lactante con fiebre sin foco. Los tratamientos ahora son más cortos.",
    reconocer: ["Lactante: fiebre sin foco, vómitos, irritabilidad o mal incremento de peso", "Mayor: disuria, urgencia, dolor lumbar o vuelve a mojar la cama", "Estudiar dentro de 72 horas de iniciada la fiebre", "Muestra por sondeo, punción o segundo chorro. La bolsa sirve solo para descartar: nunca para cultivo", "Sugerente: leucocitos en orina, esterasa o nitritos. Se confirma con el cultivo", "Cultivo positivo: más de 10.000 UFC/mL por sondeo, más de 100.000 en segundo chorro. Cualquier crecimiento por punción", "Preguntar por constipación y hábito miccional"],
    actuar: ["Tomar el cultivo antes del antibiótico", "Vía oral desde los 29 días si se ve bien y tolera", "Cefalexina 25 mg/kg cada 8 horas, máximo 500 mg por dosis. Ajustar a la resistencia local", "Alternativa: cotrimoxazol, 5 mg/kg de trimetoprima cada 12 horas, máximo 160 mg", "Endovenoso si se ve mal, vomita o es menor de 1 mes. Desde los 29 días: ceftriaxona 50 mg/kg cada 24 horas, máximo 1 g", "De 8 a 28 días: iniciar endovenoso y pasar a oral cuando mejore", "Febril: 5 a 7 días. Cistitis sin fiebre desde los 2 años: 3 a 5 días", "Más de 7 días en menores de 2 meses, malformación urinaria, bacteremia o mala respuesta"],
    despues: ["Ajustar con el antibiograma. Sin mejoría en 48 horas: ecografía y revisar el cultivo", "Ecografía renal y vesical después de la primera infección febril en menores de 5 años", "Uretrocistografía con ecografía alterada o segunda infección febril. También considerarla en menor de 1 mes, germen distinto de E. coli o shock séptico", "No indicar profilaxis de rutina", "Tratar la constipación. Consultar pronto si vuelve la fiebre", "No tratar bacteriuria sin síntomas"],
    fuente: "AAP, octubre de 2026: estudio, cortes de cultivo, vía, duración e imágenes, leídos en resúmenes y no en el original. La guía anterior pedía 50.000 UFC/mL por sondeo. Dosis: consenso del norte de California (UCSF), febrero de 2025. Muestra: Royal Children's Hospital de Melbourne, octubre de 2025.",
  },
  {
    id: "pe-puncion-lumbar", titulo: "Punción Lumbar", categoria: PROC,
    descripcion: "La posición y una buena sujeción deciden el éxito más que la técnica.",
    indicaciones: ["Sospecha de meningitis o encefalitis", "Estudio de fiebre hasta los 21 días, y según marcadores después", "Sospecha de hemorragia subaracnoidea con TC normal", "Medir presión o administrar fármacos"],
    contraindicaciones: ["Glasgow menor de 8, o conciencia que cae o fluctúa", "Signos de hipertensión endocraneana. La fontanela abombada por sí sola no lo es", "Shock o compromiso respiratorio importante: diferir", "Foco neurológico nuevo, o convulsión en los últimos 30 minutos: diferir", "Plaquetas menores de 50.000 o INR mayor de 1,5", "Infección de la piel en el sitio"],
    preparacion: ["Consentimiento y explicar a los padres", "Crema anestésica 45 a 60 minutos antes si no hay urgencia. Sacarosa oral en lactantes", "Lidocaína al 1 % subcutánea en mayores de 12 meses, máximo 4 mg/kg", "Aguja con mandril de 22 o 25 G. Largo: 2 cm hasta 5 kg, 3 cm cerca de 10 kg, 4 cm entre 20 y 30 kg, 5 cm o más sobre 40 kg", "Glicemia al mismo tiempo, para comparar", "Monitor y alguien dedicado solo a sostener"],
    tecnica: ["De lado o sentado, espalda recta y flexión de caderas. No doblar el cuello del lactante", "Espacio L3-L4 o L4-L5: línea entre las crestas ilíacas", "Lavado, guantes y campo estériles", "Entrar en la línea media apuntando al ombligo, con el bisel hacia el costado si está sentado, o hacia arriba si está de lado", "Avanzar lento hasta sentir que cede. Retirar el mandril", "Si no sale, girar 90° o avanzar de a poco", "Dejar gotear: 10 gotas son 0,5 mL. De 2 a 4 tubos: citoquímico, Gram y cultivo, PCR", "Reponer el mandril antes de retirar"],
    postoperatorio: ["Cubrir. El reposo en cama no previene la cefalea", "Normal desde 1 mes: hasta 5 linfocitos, 0 neutrófilos, proteína menor de 0,4 g/L", "Normal en menor de 1 mes: menos de 22 linfocitos y proteína menor de 1 g/L", "Glucosa normal: 60 % o más de la sangre", "Punción traumática: no restar glóbulos para descartar. Ante la duda, tratar", "No retrasar el antibiótico esperando resultados"],
    complicaciones: ["Punción fallida o traumática", "Cefalea y dolor local", "Apnea o desaturación por la posición, sobre todo en recién nacidos", "Infección, rara", "Hematoma epidural, raro", "Herniación cerebral, excepcional si se respetan las contraindicaciones"],
    fuente: "Royal Children's Hospital de Melbourne: punción lumbar (diciembre de 2024) y líquido cefalorraquídeo (octubre de 2024).",
  },
  {
    id: "pe-intraoseo", titulo: "Acceso Intraóseo", categoria: PROC,
    descripcion: "En paro o shock, si no hay vía venosa de inmediato. Sirve para volumen, fármacos y sangre.",
    indicaciones: ["Paro cardiorrespiratorio", "Shock, convulsión u otra urgencia sin acceso venoso rápido", "Los mismos fármacos y dosis que por vía venosa"],
    contraindicaciones: ["Fractura del mismo hueso o más arriba", "Lesión vascular de esa extremidad", "Intento previo en el mismo hueso", "Osteogénesis imperfecta", "Infección de la piel en el sitio. Una quemadura no lo contraindica"],
    preparacion: ["Tibia proximal: cara interna plana, 1 cm bajo la tuberosidad en el niño pequeño, 2 cm en el mayor", "Fémur distal: 1 cm sobre la rótula y 1 a 2 cm hacia dentro, con la pierna extendida", "Tibia distal: 1 a 2 cm sobre el maléolo interno", "Húmero proximal: en general desde los 7 años", "Taladro con aguja según peso, o aguja manual de 18 G", "Piel con clorhexidina. Lidocaína al 1 % en la piel si está consciente", "Jeringa de 5 mL y alargador purgado con suero"],
    tecnica: ["Sujetar la extremidad sin poner la mano detrás del hueso", "Aguja perpendicular al hueso, alejada de la fisis", "Atravesar la piel hasta tocar el hueso: debe quedar visible al menos una marca negra de la aguja", "Taladrar con presión suave y soltar al sentir que cede", "Manual: presión firme con giros", "Retirar el mandril y aspirar médula. Puede no salir aunque esté bien puesta", "Pasar suero: debe entrar fácil y sin aumento de volumen", "Fijar y administrar con jeringa o bomba de presión"],
    postoperatorio: ["Revisar la extremidad con frecuencia, incluida la pantorrilla", "Muestras útiles: hemocultivo y glicemia. Avisar que son de médula", "Cambiar a vía venosa apenas se pueda, idealmente antes de 24 horas", "Control neurovascular por 24 horas después de retirarla", "Radiografía solo si se sospecha fractura"],
    complicaciones: ["Extravasación y síndrome compartimental", "Aguja que atraviesa el hueso o queda corta", "Fractura", "Osteomielitis, rara", "Dolor al infundir en el paciente consciente", "Daño de la fisis, raro"],
    fuente: "Royal Children's Hospital de Melbourne, diciembre de 2024. El intento previo en el mismo hueso y el límite de 24 horas son práctica habitual, no texto de esa guía.",
  },
];

export const TEMAS = [
  { id: "neonato", label: "Recién nacido", subtopics: ["Ictericia neonatal", "Dificultad respiratoria del recién nacido", "Sepsis neonatal precoz", "Hipoglicemia neonatal"] },
  { id: "desarrollo", label: "Crecimiento y desarrollo", subtopics: ["Hitos del desarrollo psicomotor", "Talla baja", "Pubertad precoz y retrasada", "Trastorno del espectro autista"] },
  { id: "respiratorio", label: "Respiratorio", subtopics: ["Asma en menores de 5 años", "Otitis media aguda", "Faringoamigdalitis", "Coqueluche"] },
  { id: "infecciones", label: "Infecciones y vacunas", subtopics: ["Calendario de vacunas de Chile", "Exantemas de la infancia", "Enfermedad de Kawasaki", "Varicela y sus complicaciones"] },
  { id: "digestivo", label: "Digestivo y nutrición", subtopics: ["Lactancia materna y alimentación complementaria", "Alergia a la proteína de leche de vaca", "Constipación", "Obesidad infantil"] },
  { id: "urgencias", label: "Urgencias y adolescencia", subtopics: ["Convulsión febril", "Intoxicaciones frecuentes", "Sospecha de maltrato infantil", "Control del adolescente"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: [...SCORES, INFUSION], cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de pediatría",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de pediatría", preparacion: "📋 Preparación", tecnica: "🔧 Técnica", despues: "🛌 Cuidados posteriores" },
};
