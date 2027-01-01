// Contenido de la Biblioteca para medicina interna: scores, fichas y temas de
// mapas. Propuesta aprobada por Sebastián; las dosis salen de la guía internacional
// vigente que se cita en `fuente` de cada ficha.
import { INFUSION } from "../infusion";
const SI_NO = (puntos) => [["No", 0], ["Sí", puntos]];

// MELD 3.0 (Kim, Gastroenterology 2021). Bilirrubina, INR y creatinina parten en
// 1; creatinina con tope 3; sodio entre 125 y 137; albúmina entre 1,5 y 3,5.
const entre = (x, min, max) => Math.min(max, Math.max(min, x));
export function meld3({ bili, inr, crea, na, alb, mujer, dialisis }) {
  const b = Math.log(Math.max(1, bili));
  const c = Math.log(dialisis ? 3 : entre(crea, 1, 3));
  const n = 137 - entre(na, 125, 137);
  const a = 3.5 - entre(alb, 1.5, 3.5);
  const m = (mujer ? 1.33 : 0) + 4.56 * b + 0.82 * n - 0.24 * n * b + 9.09 * Math.log(Math.max(1, inr)) + 11.14 * c + 1.85 * a - 1.83 * a * c + 6;
  return entre(Math.round(m), 6, 40);
}

export const SCORES = [
  {
    id: "news2", nombre: "NEWS2", desc: "Alerta de deterioro clínico y tamizaje de sepsis", tipo: "grupos", max: 20,
    grupos: [
      ["Frecuencia respiratoria (por minuto)", [["≤ 8", 3], ["9 a 11", 1], ["12 a 20", 0], ["21 a 24", 2], ["≥ 25", 3]]],
      ["SpO₂. Escala 2 solo si la meta es 88–92 % por falla hipercápnica", [["≤ 91 %", 3], ["92 a 93 %", 2], ["94 a 95 %", 1], ["≥ 96 %", 0], ["Escala 2: ≤ 83 %", 3], ["Escala 2: 84 a 85 %", 2], ["Escala 2: 86 a 87 %", 1], ["Escala 2: 88 a 92 %, o más sin O₂", 0], ["Escala 2: 93 a 94 % con O₂", 1], ["Escala 2: 95 a 96 % con O₂", 2], ["Escala 2: ≥ 97 % con O₂", 3]]],
      ["Oxígeno suplementario", SI_NO(2)],
      ["Presión sistólica (mmHg)", [["≤ 90", 3], ["91 a 100", 2], ["101 a 110", 1], ["111 a 219", 0], ["≥ 220", 3]]],
      ["Pulso (por minuto)", [["≤ 40", 3], ["41 a 50", 1], ["51 a 90", 0], ["91 a 110", 1], ["111 a 130", 2], ["≥ 131", 3]]],
      ["Conciencia", [["Alerta", 0], ["Confusión nueva, o responde solo a la voz, al dolor o no responde", 3]]],
      ["Temperatura (°C)", [["≤ 35,0", 3], ["35,1 a 36,0", 1], ["36,1 a 38,0", 0], ["38,1 a 39,0", 1], ["≥ 39,1", 2]]],
    ],
    interpretar: (s, puntos) => s >= 7 ? "Alto (7 o más): evaluación de emergencia por equipo con competencias en paciente crítico"
      : s >= 5 ? "Medio (5–6): evaluación médica urgente. Con infección sospechada, buscar sepsis"
      : puntos.includes(3) ? "Un parámetro con 3 puntos: evaluación médica urgente, aunque el total sea bajo"
      : s >= 1 ? "Bajo (1–4): definir la frecuencia de control" : "0: control habitual",
    fuente: "Royal College of Physicians 2017. No usar en menores de 16 años ni en embarazo. Surviving Sepsis Campaign 2026 lo prefiere sobre qSOFA para tamizar sepsis.",
  },
  {
    id: "sofa2", nombre: "SOFA-2", desc: "Disfunción de órganos en paciente crítico (versión 2025)", tipo: "grupos", max: 24,
    grupos: [
      ["Cerebro (Glasgow; si está sedado, el último previo)", [["15", 0], ["13 a 14, o en tratamiento por delirium", 1], ["9 a 12", 2], ["6 a 8", 3], ["3 a 5", 4]]],
      ["Respiratorio (PaO₂/FiO₂, mmHg)", [["> 300", 0], ["≤ 300", 1], ["≤ 225", 2], ["≤ 150 con soporte ventilatorio avanzado", 3], ["≤ 75 con soporte ventilatorio avanzado, o ECMO", 4]]],
      ["Cardiovascular (noradrenalina + adrenalina, mcg/kg/min)", [["PAM ≥ 70 mmHg sin fármacos", 0], ["PAM < 70 mmHg sin fármacos", 1], ["Hasta 0,2, u otro vasoactivo", 2], ["> 0,2 a 0,4, o hasta 0,2 más otro vasoactivo", 3], ["> 0,4, o > 0,2 más otro vasoactivo, o soporte mecánico", 4]]],
      ["Hígado (bilirrubina, mg/dL)", [["≤ 1,2", 0], ["> 1,2 a 3,0", 1], ["> 3,0 a 6,0", 2], ["> 6,0 a 12,0", 3], ["> 12,0", 4]]],
      ["Riñón (creatinina en mg/dL, o diuresis)", [["≤ 1,2", 0], ["> 1,2 a 2,0, o < 0,5 mL/kg/h por 6 a 12 h", 1], ["> 2,0 a 3,5, o < 0,5 mL/kg/h por 12 h o más", 2], ["> 3,5, o < 0,3 mL/kg/h por 24 h, o anuria por 12 h", 3], ["En diálisis o con criterios para iniciarla", 4]]],
      ["Plaquetas (por mm³)", [["> 150.000", 0], ["≤ 150.000", 1], ["≤ 100.000", 2], ["≤ 80.000", 3], ["≤ 50.000", 4]]],
    ],
    interpretar: (s) => `${s} punto${s === 1 ? "" : "s"}. Compáralo con el puntaje basal del paciente: importa cuánto sube`,
    fuente: "Ranzani, JAMA 2025. Los vasoactivos cuentan si se administran por 1 hora o más. Los cortes no son los del SOFA de 1996: no mezclar versiones. La noradrenalina se expresa como base.",
  },
  {
    id: "curb65", nombre: "CURB-65", desc: "Gravedad de la neumonía adquirida en la comunidad", tipo: "checks",
    factores: ["C · Confusión nueva", "U · Urea > 7 mmol/L (BUN > 19 mg/dL)", "R · Frecuencia respiratoria ≥ 30 por minuto", "B · Presión sistólica < 90 o diastólica ≤ 60 mmHg", "65 · Edad ≥ 65 años"],
    interpretar: (s) => `${s} punto${s === 1 ? "" : "s"} · mortalidad a 30 días ~${["0,7", "3,2", "3", "17", "41,5", "57"][s]} %. ${s <= 1 ? "Manejo ambulatorio con control estrecho" : s === 2 ? "Hospitalización abreviada" : "Manejo en el hospital; evaluar unidad crítica"}`,
    fuente: "Mortalidad: Lim, Thorax 2003. No reemplaza el juicio clínico: hipoxemia, comorbilidad o falta de red de apoyo pueden justificar hospitalizar con puntaje bajo.",
  },
  {
    id: "cha2ds2va", nombre: "CHA₂DS₂-VA", desc: "Riesgo embólico en fibrilación auricular (ESC 2024)", tipo: "grupos",
    grupos: [
      ["Insuficiencia cardíaca, o FEVI ≤ 40 % sin síntomas", SI_NO(1)],
      ["Hipertensión arterial", SI_NO(1)],
      ["Edad", [["< 65 años", 0], ["65 a 74 años", 1], ["≥ 75 años", 2]]],
      ["Diabetes", SI_NO(1)],
      ["ACV, TIA o embolia arterial previa", SI_NO(2)],
      ["Enfermedad vascular (coronaria, arterial periférica o placa aórtica compleja)", SI_NO(1)],
      ["Sexo (no suma; solo para mostrar el CHA₂DS₂-VASc)", [["Masculino", 0], ["Femenino", 0]]],
    ],
    interpretar: (s, puntos, sel) => `${s >= 2 ? "2 o más: anticoagulación recomendada" : s === 1 ? "1: considerar anticoagulación" : "0: riesgo bajo, sin anticoagulación por puntaje"} · CHA₂DS₂-VASc: ${s + (sel[6] === 1 ? 1 : 0)}`,
    fuente: "ESC 2024 (Eur Heart J 2024). Miocardiopatía hipertrófica o amiloidosis cardíaca: anticoagular sin importar el puntaje. No aplica a estenosis mitral moderada o severa ni a válvula mecánica.",
  },
  {
    id: "hasbled", nombre: "HAS-BLED", desc: "Factores de sangrado que se pueden corregir", tipo: "pesos", max: 9,
    items: [["H · Hipertensión no controlada (sistólica > 160 mmHg)", 1], ["A · Falla renal: diálisis, trasplante o creatinina ≥ 2,26 mg/dL", 1], ["A · Falla hepática: cirrosis, o bilirrubina > 2 veces con transaminasas > 3 veces lo normal", 1], ["S · ACV previo", 1], ["B · Sangrado mayor previo o predisposición", 1], ["L · INR lábil (solo con antagonistas de vitamina K)", 1], ["E · Edad > 65 años", 1], ["D · Antiagregantes o antiinflamatorios", 1], ["D · Alcohol: 8 o más tragos por semana", 1]],
    interpretar: (s) => s >= 3 ? "3 o más: corregir lo modificable y controlar más seguido" : "Menos de 3: corregir igual lo modificable",
    fuente: "Pisters, Chest 2010. NO sirve para negar ni suspender la anticoagulación: ESC 2024 recomienda no usar puntajes de sangrado para esa decisión. Actuar sobre presión, alcohol, antiagregantes, antiinflamatorios e INR.",
  },
  {
    id: "wellsep", nombre: "Wells · Embolia pulmonar", desc: "Probabilidad clínica antes de pedir exámenes", tipo: "pesos", max: "12,5",
    items: [["Signos clínicos de trombosis venosa profunda", 3], ["Embolia pulmonar es el diagnóstico más probable", 3], ["Frecuencia cardíaca > 100 por minuto", 1.5], ["Inmovilización o cirugía en las últimas 4 semanas", 1.5], ["Trombosis venosa o embolia pulmonar previa", 1.5], ["Hemoptisis", 1], ["Cáncer activo (tratamiento en los últimos 6 meses o paliativo)", 1]],
    interpretar: (s) => s > 4 ? "Más de 4: probable. Pedir angioTC de tórax" : "4 o menos: poco probable. Pedir dímero D; si es normal, se descarta",
    fuente: "Wells, versión de dos niveles. El dímero D puede ajustarse a la edad en mayores de 50 años (edad × 10 mcg/L). Con inestabilidad hemodinámica no esperar el puntaje.",
  },
  {
    id: "wellstvp", nombre: "Wells · Trombosis venosa profunda", desc: "Probabilidad clínica en extremidad inferior", tipo: "pesos", max: 9,
    items: [["Cáncer activo (tratamiento en los últimos 6 meses o paliativo)", 1], ["Parálisis, paresia o yeso reciente de la extremidad inferior", 1], ["Reposo en cama de 3 días o más, o cirugía mayor en las últimas 12 semanas", 1], ["Dolor localizado en el trayecto venoso profundo", 1], ["Aumento de volumen de toda la pierna", 1], ["Pantorrilla 3 cm o más mayor que la otra", 1], ["Edema con fóvea solo en la pierna sintomática", 1], ["Venas superficiales colaterales (no varicosas)", 1], ["Trombosis venosa profunda previa", 1], ["Otro diagnóstico al menos igual de probable", -2]],
    interpretar: (s) => s >= 2 ? "2 o más: probable. Pedir ecografía Doppler" : "1 o menos: poco probable. Pedir dímero D; si es normal, se descarta",
    fuente: "Wells, versión de dos niveles. La pantorrilla se mide 10 cm bajo la tuberosidad tibial.",
  },
  {
    id: "blatchford", nombre: "Glasgow-Blatchford", desc: "Hemorragia digestiva alta, antes de la endoscopía", tipo: "grupos", max: 23,
    grupos: [
      ["BUN (mg/dL)", [["< 18,2", 0], ["18,2 a 22,3", 2], ["22,4 a 27,9", 3], ["28 a 69,9", 4], ["≥ 70", 6]]],
      ["Hemoglobina (g/dL), según sexo", [["Hombre ≥ 13, o mujer ≥ 12", 0], ["Hombre 12 a 12,9, o mujer 10 a 11,9", 1], ["Hombre 10 a 11,9", 3], ["< 10 en ambos", 6]]],
      ["Presión sistólica (mmHg)", [["≥ 110", 0], ["100 a 109", 1], ["90 a 99", 2], ["< 90", 3]]],
      ["Pulso ≥ 100 por minuto", SI_NO(1)],
      ["Melena", SI_NO(1)],
      ["Síncope", SI_NO(2)],
      ["Enfermedad hepática", SI_NO(2)],
      ["Insuficiencia cardíaca", SI_NO(2)],
    ],
    interpretar: (s) => s <= 1 ? "0–1: riesgo muy bajo, posible manejo ambulatorio con control" : "2 o más: hospitalizar y endoscopía dentro de 24 horas",
    fuente: "Corte de 0–1 para manejo ambulatorio: Stanley, BMJ 2017. Endoscopía: ACG 2021. Sospecha de várices: hospitalizar y endoscopía dentro de 12 horas, sin importar el puntaje.",
  },
  {
    id: "childpugh", nombre: "Child-Pugh", desc: "Gravedad de la cirrosis", tipo: "grupos", max: 15,
    grupos: [
      ["Bilirrubina total (mg/dL)", [["< 2", 1], ["2 a 3", 2], ["> 3", 3]]],
      ["Albúmina (g/dL)", [["> 3,5", 1], ["2,8 a 3,5", 2], ["< 2,8", 3]]],
      ["INR", [["< 1,7", 1], ["1,7 a 2,3", 2], ["> 2,3", 3]]],
      ["Ascitis", [["Ausente", 1], ["Leve o controlada con diuréticos", 2], ["Moderada a severa o refractaria", 3]]],
      ["Encefalopatía", [["Ausente", 1], ["Grado 1 a 2", 2], ["Grado 3 a 4", 3]]],
    ],
    interpretar: (s) => s <= 6 ? "Clase A (5–6): compensada" : s <= 9 ? "Clase B (7–9): compromiso funcional significativo" : "Clase C (10–15): descompensada",
    fuente: "Pugh, 1973. En colestasis (colangitis biliar primaria o esclerosante) los cortes de bilirrubina son más altos.",
  },
  {
    id: "meld3", nombre: "MELD 3.0", desc: "Pronóstico en enfermedad hepática avanzada", tipo: "numeros",
    campos: [
      { id: "bili", label: "Bilirrubina total", unidad: "mg/dL", min: 0.1, max: 80 },
      { id: "inr", label: "INR", unidad: "", min: 0.5, max: 20 },
      { id: "crea", label: "Creatinina", unidad: "mg/dL", min: 0.1, max: 25 },
      { id: "na", label: "Sodio", unidad: "mEq/L", min: 95, max: 185 },
      { id: "alb", label: "Albúmina", unidad: "g/dL", min: 0.5, max: 7 },
    ],
    opciones: [{ id: "mujer", label: "Sexo femenino" }, { id: "dialisis", label: "Diálisis 2 o más veces, o 24 h de diálisis continua, en los últimos 7 días" }],
    calcular: meld3,
    interpretar: () => "Rango de 6 a 40: a mayor puntaje, mayor mortalidad a 90 días",
    fuente: "Kim, Gastroenterology 2021. La fórmula acota los valores extremos (creatinina hasta 3, sodio 125–137, albúmina 1,5–3,5). Para priorizar trasplante, revisar qué versión del MELD usa el programa nacional.",
  },
];

export const CIRUGIAS = [
  {
    id: "mi-sepsis", tipo: "crisis", titulo: "Sepsis y Shock Séptico", categoria: "Urgencias",
    descripcion: "Infección con disfunción de órganos. En el shock hay hipotensión que necesita vasopresores. Importan la primera hora, el foco y revisar la respuesta una y otra vez.",
    reconocer: ["Infección sospechada con NEWS2 de 5 o más. qSOFA solo no basta para tamizar", "Hipotensión, confusión, taquipnea u oliguria", "Llene capilar lento o piel moteada", "Lactato elevado", "Adultos mayores e inmunosuprimidos: puede no haber fiebre"],
    actuar: ["Hemocultivos y lactato apenas se sospecha, sin retrasar el antibiótico", "Shock, o sepsis probable: antimicrobiano de inmediato, idealmente dentro de 1 hora", "Sepsis solo posible y sin shock: estudio rápido; si la sospecha sigue, antimicrobiano dentro de 3 horas", "Esquema según foco, función renal, resistencia previa y pauta local o equipo PROA. No agregar antifúngico de rutina, ni cobertura de anaerobios sin factores de riesgo", "Cristaloides balanceados: al menos 30 mL/kg en las primeras 3 horas si hay hipoperfusión o shock", "Meta inicial de presión media: 65 mmHg; con 65 años o más, 60 a 65 mmHg", "Noradrenalina como primer vasopresor. Se puede partir por vía periférica, sin esperar el catéter central", "Dosis de noradrenalina en aumento: agregar vasopresina; si no basta, adrenalina", "Shock séptico: considerar corticoide endovenoso", "Controlar el foco (drenar, retirar catéter, operar), idealmente dentro de 6 horas", "Reevaluar con llene capilar, lactato seriado y medidas dinámicas antes de dar más volumen"],
    despues: ["Unidad crítica, idealmente dentro de 6 horas si la necesita", "Ajustar el antibiótico con los cultivos y preferir tratamientos cortos si el foco está controlado", "Insulina desde glicemia de 180 mg/dL", "Heparina de bajo peso molecular como tromboprofilaxis, salvo contraindicación", "Pasada la reanimación, retirar el exceso de líquido", "Conversar metas de cuidado dentro de las primeras 72 horas"],
    fuente: "Surviving Sepsis Campaign 2026 (Crit Care Med). La guía no fija un esquema antibiótico: se elige según foco y resistencia local.",
  },
  {
    id: "mi-ic", tipo: "crisis", titulo: "Insuficiencia Cardíaca Descompensada", categoria: "Urgencias",
    descripcion: "Congestión, con o sin mala perfusión, en una insuficiencia cardíaca nueva o conocida. La meta es descongestionar, buscar el gatillante y salir de alta con tratamiento completo.",
    reconocer: ["Disnea, ortopnea, crépitos, edema o ingurgitación yugular", "Mala perfusión: frialdad, confusión, oliguria, presión de pulso estrecha", "Péptido natriurético, ECG, troponina, radiografía o ecografía pulmonar y ecocardiograma", "Gatillantes: síndrome coronario, arritmia, crisis hipertensiva, infección, embolia pulmonar, falta de adherencia"],
    actuar: ["Oxígeno solo si SpO₂ < 90 % o PaO₂ < 60 mmHg", "Ventilación no invasiva precoz si hay dificultad respiratoria (frecuencia > 25 y SpO₂ < 90 %)", "Furosemida endovenosa: 40 mg si no usaba diurético; si usaba, el doble de su dosis oral diaria", "Medir respuesta: sodio urinario ≥ 70 mmol/L a las 2 horas, o diuresis ≥ 100 mL/h a las 6 horas", "Respuesta adecuada: repetir la dosis cada 12 horas hasta descongestionar", "Respuesta insuficiente: doblar la dosis, o considerar acetazolamida 500 mg endovenosa al día o hidroclorotiazida oral según función renal", "Presión sistólica > 110 mmHg: se puede considerar un vasodilatador endovenoso", "Presión sistólica < 90 mmHg con hipoperfusión: considerar inotrópico; en shock cardiogénico, noradrenalina como vasopresor preferido. Avisar a unidad crítica", "No usar opioides de rutina"],
    despues: ["Creatinina y electrolitos al menos cada 24 horas; peso y balance diarios", "Iniciar inhibidor de SGLT2 una vez estabilizado", "Iniciar o ajustar el resto del tratamiento modificador antes del alta", "Revisar que no quede congestión al alta", "Controles frecuentes durante las primeras 6 semanas"],
    fuente: "ESC 2026 (Eur Heart J), set oficial de diapositivas. La dosis de acetazolamida proviene de un resumen de la guía.",
  },
  {
    id: "mi-cad", tipo: "crisis", titulo: "Cetoacidosis y Estado Hiperosmolar", categoria: "Urgencias",
    descripcion: "Crisis hiperglicémicas. En la cetoacidosis mandan las cetonas y la acidosis; en el estado hiperosmolar, la deshidratación. Pueden coexistir.",
    reconocer: ["Cetoacidosis, las tres: glicemia ≥ 200 mg/dL o diabetes conocida; betahidroxibutirato ≥ 3 mmol/L; y pH < 7,3 o bicarbonato < 18 mEq/L", "Puede haber glicemia < 200 mg/dL: embarazo, ayuno o inhibidores de SGLT2", "Grave: pH < 7,0, bicarbonato < 10 mEq/L o compromiso de conciencia", "Hiperosmolar: hiperglicemia y osmolalidad muy altas, sin cetosis ni acidosis importantes", "Buscar la causa: infección, infarto, falta de insulina, fármacos"],
    actuar: ["Suero fisiológico o cristaloide balanceado: 500 a 1.000 mL/h las primeras 2 a 4 horas. Con falla cardíaca o renal, o en adulto mayor, más lento", "Potasio ANTES de la insulina. Si es < 3,5 mEq/L: reponer a 10 mEq/h y postergar la insulina hasta superar 3,5", "Potasio < 5,0 mEq/L: agregar 20 a 30 mEq por litro de suero, con meta de 4 a 5", "Cetoacidosis: insulina rápida endovenosa a 0,1 U/kg/h", "Hiperosmolar sin cetosis ni acidosis significativas: 0,05 U/kg/h", "Glicemia < 250 mg/dL en cetoacidosis: agregar glucosa al 5–10 % y bajar la insulina a 0,05 U/kg/h; mantener glicemia cerca de 200 mg/dL", "Hiperosmolar: que la glicemia no baje más de 90 a 120 mg/dL por hora, ni el sodio más de 10 mEq/L en 24 horas", "Bicarbonato solo si pH < 7,0: 100 mEq en 400 mL de agua estéril cada 2 horas hasta superar 7,0", "Fosfato: no de rutina"],
    despues: ["Resolución de la cetoacidosis: cetonas < 0,6 mmol/L y pH ≥ 7,3 o bicarbonato ≥ 18 mEq/L", "Resolución del hiperosmolar: osmolalidad < 300 mOsm/kg, glicemia < 250 mg/dL, buena diuresis y mejor conciencia", "Insulina basal subcutánea 1 a 2 horas antes de suspender la endovenosa", "Educación, plan para días de enfermedad y revisar el uso de inhibidores de SGLT2"],
    fuente: "Consenso ADA, EASD y otras sociedades 2024 (Diabetologia y Diabetes Care).",
  },
  {
    id: "mi-hda", tipo: "crisis", titulo: "Hemorragia Digestiva Alta", categoria: "Urgencias",
    descripcion: "Hematemesis o melena. Decidir temprano si es variceal o no: cambian los fármacos y el plazo de la endoscopía.",
    reconocer: ["Hematemesis, melena, o hematoquecia con inestabilidad", "Sospechar várices: cirrosis conocida, ascitis, arañas vasculares, ictericia o plaquetas bajas", "Glasgow-Blatchford 0–1 y sin sospecha de várices: posible manejo ambulatorio", "Preguntar por anticoagulantes, antiagregantes y antiinflamatorios"],
    actuar: ["Dos vías gruesas, grupo y pruebas cruzadas; reponer volumen sin excederse", "Transfundir con hemoglobina < 7 g/dL (< 8 si hay enfermedad cardiovascular). En várices, meta de 7 a 8. En sangrado masivo no esperar el valor", "Intubar antes de la endoscopía si hay compromiso de conciencia o hematemesis activa", "Eritromicina 250 mg endovenosa 30 a 120 minutos antes de la endoscopía, si el QT lo permite. Si no hay, considerar metoclopramida en sangrado grave o activo", "No variceal: endoscopía dentro de 24 horas. No adelantarla a menos de 12 horas, salvo que siga inestable pese a la reanimación", "Úlcera que sangra o con vaso visible: el clip sobre el endoscopio es una alternativa a la terapia combinada", "Úlcera que no cede con endoscopía: embolización. Cirugía si no hay o si falla", "Úlcera con hemostasia endoscópica: inhibidor de la bomba de protones 80 mg en bolo y 8 mg/h por 3 días, o esquema intermitente en dosis altas", "Variceal: vasoactivo (terlipresina, octreotida o somatostatina) ante la sospecha, por 2 a 5 días. Con terlipresina, vigilar el sodio", "Variceal: antibiótico profiláctico desde el ingreso. Ceftriaxona 1 g cada 24 horas; la duración se ajusta al riesgo de infección y a la gravedad de la cirrosis", "Variceal: endoscopía dentro de 12 horas, con ligadura si es esofágica", "Sangrado variceal que no cede: balón o prótesis esofágica como puente a TIPS"],
    despues: ["Úlcera de alto riesgo: inhibidor de la bomba de protones 2 veces al día hasta completar 2 semanas", "Buscar y tratar Helicobacter pylori; suspender antiinflamatorios", "Úlcera con hemostasia segura: comer dentro de 24 horas. Iniciar hierro antes del alta si hay anemia o falta de hierro", "Reiniciar los anticoagulantes apenas el riesgo de trombosis lo pida; definir también los antiagregantes", "Várices: suspender el inhibidor de la bomba de protones tras la endoscopía si no hay otra indicación", "Várices: evaluar TIPS precoz, dentro de 72 horas e idealmente 24, en Child-Pugh C < 14 puntos, o B > 7 con sangrado activo"],
    fuente: "No variceal: ACG 2021 (Am J Gastroenterol), actualizada con ESGE 2026 (Endoscopy), leída en su resumen. Variceal: Baveno VIII (2026) para inicio precoz de vasoactivo y antibiótico y plazo del TIPS; los demás valores son de Baveno VII (J Hepatol 2022).",
  },
  {
    id: "mi-ep", tipo: "crisis", titulo: "Embolia Pulmonar", categoria: "Urgencias",
    descripcion: "Va del hallazgo incidental al colapso circulatorio. La hemodinamia, y no el tamaño del trombo, define la urgencia.",
    reconocer: ["Disnea, dolor pleurítico, síncope, taquicardia o hipoxemia sin otra explicación", "Wells poco probable: dímero D. Wells probable: angioTC", "Inestable: ecocardiograma al lado de la cama si no puede ir a angioTC", "Categoría A: sin síntomas, hallazgo incidental · B: sintomática de bajo riesgo (sPESI 0)", "Categoría C: puntaje clínico elevado (sPESI 1 o más); medir troponina, péptido natriurético y ventrículo derecho", "Categoría D: hipotensión transitoria, o presión normal con hipoperfusión · E: hipotensión persistente, shock o paro"],
    actuar: ["Sospecha alta y bajo riesgo de sangrado: anticoagular sin esperar la imagen", "Si se necesita vía parenteral, preferir heparina de bajo peso sobre la no fraccionada. Enoxaparina 1 mg/kg cada 12 horas, ajustada a función renal", "Anticoagulante oral directo antes que antagonista de vitamina K, salvo contraindicación (por ejemplo, embarazo)", "Volumen con cautela: 500 mL, a lo más 1.000. Sobrecargar el ventrículo derecho empeora el shock", "Hipotensión: noradrenalina como primer vasopresor", "Categoría E con riesgo de sangrado aceptable: trombólisis sistémica. Alteplasa 100 mg en 2 horas", "Contraindicación o falla de la trombólisis: trombectomía por catéter o quirúrgica, según centro", "Categoría D: vigilancia estrecha y discusión en equipo; la reperfusión se decide caso a caso"],
    despues: ["Categoría A, y B seleccionada: alta precoz con anticoagulante y control asegurados", "Categorías C, D y E: hospitalizar", "Anticoagular al menos 3 meses y luego decidir si se extiende, según la causa", "Buscar el factor gatillante, incluido cáncer según clínica", "Disnea que persiste a los 3 meses: estudiar enfermedad tromboembólica crónica"],
    fuente: "AHA/ACC 2026 (Circulation). La dosis de alteplasa es la que esa guía describe como la más usada.",
  },
  {
    id: "mi-hiperkalemia", tipo: "crisis", titulo: "Hiperkalemia", categoria: "Urgencias",
    descripcion: "Potasio de 5,5 mEq/L o más: leve hasta 5,9, moderada de 6,0 a 6,4 y severa desde 6,5. Primero proteger el corazón, después mover el potasio y al final eliminarlo.",
    reconocer: ["ECG de inmediato: T picudas, PR largo, P plana, QRS ancho, bradicardia. Un ECG normal no la descarta", "Debilidad muscular o arritmia", "Descartar muestra hemolizada sin retrasar el tratamiento si el ECG está alterado", "Causas: falla renal, inhibidores del sistema renina-angiotensina, espironolactona, trimetoprim, acidosis, rabdomiólisis"],
    actuar: ["1 · Corazón, si hay cambios en el ECG: gluconato de calcio 10 %, 30 mL endovenosos en 10 minutos. En paro o preparo: cloruro de calcio 10 %, 10 mL", "2 · Entrar el potasio a la célula, si es ≥ 6,5 (considerar desde 6,0): insulina rápida 10 U con 25 g de glucosa endovenosa", "Glicemia previa < 126 mg/dL: seguir con glucosa 10 % a 50 mL/h por 5 horas", "Agregar salbutamol nebulizado 10 a 20 mg. Nunca como único tratamiento; cuidado en cardiopatía isquémica", "Bicarbonato: no de rutina", "3 · Eliminar: ciclosilicato de sodio y zirconio 10 g cada 8 horas hasta 72 horas, si está disponible; patirómero es la alternativa", "Suspender fármacos y aportes que suben el potasio", "Diálisis urgente si es ≥ 6,5 en paciente en hemodiálisis, o si no responde al tratamiento"],
    despues: ["4 · Controlar potasio a las 1, 2, 4, 6 y 24 horas: puede rebotar", "Glicemia a los 0, 30, 60, 90 y 120 minutos, y luego cada hora hasta las 6 horas", "5 · Prevenir: dieta, función renal y revisar qué fármacos reiniciar y con qué dosis"],
    fuente: "UK Kidney Association, actualización de julio de 2026.",
  },
  {
    id: "mi-hiponatremia", tipo: "crisis", titulo: "Hiponatremia Grave", categoria: "Urgencias",
    descripcion: "La urgencia la definen los síntomas, no el número. El riesgo es doble: edema cerebral si no se trata y desmielinización osmótica si se corrige demasiado rápido.",
    reconocer: ["Síntomas graves: vómitos, somnolencia profunda, convulsiones, coma o compromiso cardiorrespiratorio", "Síntomas moderados: náuseas sin vómitos, confusión, cefalea", "Confirmar que es hipotónica: revisar glicemia y osmolalidad", "Riesgo de desmielinización: sodio muy bajo, alcoholismo, desnutrición, hipokalemia o enfermedad hepática"],
    actuar: ["Síntomas graves: 150 mL de cloruro de sodio al 3 % endovenoso en 20 minutos", "Controlar el sodio y dar un segundo bolo de 150 mL sin esperar el resultado", "Repetir hasta subir 5 mEq/L o hasta que mejoren los síntomas", "Lograda la meta, suspender el hipertónico y tratar la causa", "Síntomas moderados: un solo bolo de 150 mL en 20 minutos", "Límite de corrección: 10 mEq/L en las primeras 24 horas y 8 mEq/L en cada día siguiente", "Si se pasa del límite: suspender el aporte y pedir ayuda a nefrología o unidad crítica para volver a bajarlo"],
    despues: ["Sodio seriado las primeras 24 a 48 horas, y vigilar la diuresis: si aumenta de golpe, el sodio puede subir muy rápido", "Osmolalidad y sodio urinarios para buscar la causa", "Revisar tiazidas, antidepresivos y otros fármacos; función tiroidea y cortisol si corresponde", "Al reponer potasio, contar que también sube el sodio"],
    fuente: "Guía europea 2014 (Eur J Endocrinol), leída a través de dos estudios que la aplican (Endocr Connect 2022; Eur J Endocrinol 2021).",
  },
  {
    id: "mi-nac", tipo: "crisis", titulo: "Neumonía Adquirida en la Comunidad", categoria: "Sala",
    descripcion: "Adultos sin inmunosupresión. Fármacos y dosis de la guía ATS/IDSA 2019; duración, corticoides y manejo con virus positivo según la actualización ATS 2025.",
    reconocer: ["Tos, fiebre, disnea o dolor pleurítico, con crépitos o matidez", "Radiografía de tórax, o ecografía pulmonar si hay un operador con experiencia", "Adulto mayor: puede debutar con confusión o caída, sin fiebre", "CURB-65 y juicio clínico para decidir el lugar de manejo", "Grave con 1 criterio mayor: shock que necesita vasopresores, o ventilación mecánica", "Grave con 3 criterios menores: frecuencia respiratoria ≥ 30, PaO₂/FiO₂ ≤ 250, infiltrados multilobares, confusión, BUN ≥ 20 mg/dL, leucocitos < 4.000, plaquetas < 100.000, temperatura < 36 °C, hipotensión que exige volumen", "PCR de influenza y COVID-19 según época. Hemocultivos y cultivo de expectoración si es grave o hay riesgo de SARM o Pseudomonas"],
    actuar: ["Ambulatorio sin comorbilidad: amoxicilina 1 g cada 8 horas, o doxiciclina 100 mg cada 12 horas", "Ambulatorio con comorbilidad: amoxicilina/ácido clavulánico 875/125 mg cada 12 horas MÁS azitromicina (500 mg el primer día y luego 250 mg al día) o doxiciclina 100 mg cada 12 horas. Alternativa: levofloxacino 750 mg al día", "Hospitalizado no grave: ampicilina/sulbactam 1,5 a 3 g cada 6 horas, o ceftriaxona 1 a 2 g al día, MÁS azitromicina 500 mg al día o claritromicina 500 mg cada 12 horas", "Hospitalizado no grave, alternativa: levofloxacino 750 mg o moxifloxacino 400 mg al día, solos", "Grave: el mismo betalactámico MÁS macrólido, o MÁS levofloxacino o moxifloxacino. Nunca quinolona sola", "SARM o Pseudomonas aislados antes en vía aérea: agregar cobertura (vancomicina 15 mg/kg cada 12 horas o linezolid 600 mg cada 12 horas; piperacilina/tazobactam 4,5 g cada 6 horas), tomar cultivos y desescalar", "Aspiración: no agregar cobertura de anaerobios, salvo absceso o empiema", "Virus positivo: en ambulatorio sin comorbilidad se puede no dar antibiótico; con comorbilidad u hospitalizado, sí darlo", "Influenza: oseltamivir 75 mg cada 12 horas por 5 días", "Corticoides: NO en neumonía no grave. En la grave, considerar hidrocortisona, salvo si la causa es influenza. En el ensayo CAPE COD se usaron 200 mg al día"],
    despues: ["Estabilidad clínica: afebril, pulso < 100, frecuencia respiratoria < 24, presión sistólica ≥ 90 mmHg, SpO₂ ≥ 90 % con aire ambiente y conciencia normal", "No grave y estable: menos de 5 días de antibiótico, con un mínimo de 3", "Grave: 5 días o más", "Más tiempo si hay absceso, empiema, bacteriemia por S. aureus u otro germen que lo exija", "Pasar a vía oral apenas esté estable y tolere", "Sin mejoría a las 72 horas: buscar derrame, absceso, tuberculosis, germen resistente u otro diagnóstico", "No repetir la radiografía de rutina si mejoró. Vacunas al alta"],
    fuente: "ATS/IDSA 2019 y ATS 2025 (Am J Respir Crit Care Med). Dosis para función renal normal. En Chile: estudio de tuberculosis según norma, y es patología GES desde los 65 años en manejo ambulatorio.",
  },
  {
    id: "mi-fa", tipo: "crisis", titulo: "Fibrilación Auricular", categoria: "Sala",
    descripcion: "Cuatro tareas: tratar comorbilidades, evitar la embolia, aliviar síntomas con control de frecuencia o ritmo, y reevaluar.",
    reconocer: ["Pulso irregular y ECG sin ondas P, con RR irregular", "Inestable: hipotensión, edema pulmonar, isquemia o compromiso de conciencia", "Buscar gatillantes: infección, tirotoxicosis, alcohol, cirugía reciente, embolia pulmonar", "Función tiroidea, renal y hepática, electrolitos, hemograma y ecocardiograma"],
    actuar: ["Inestable por la arritmia: cardioversión eléctrica", "Anticoagular según CHA₂DS₂-VA: con 2 o más se recomienda, con 1 se considera. Preferir un anticoagulante oral directo", "Apixabán 5 mg cada 12 horas. Bajar a 2,5 mg solo con 2 de 3: edad ≥ 80 años, peso ≤ 60 kg, creatinina ≥ 1,5 mg/dL", "Rivaroxabán 20 mg al día; 15 mg si el clearance es de 15 a 49 mL/min", "Dabigatrán 150 mg cada 12 horas; 110 mg si tiene 80 años o más, o usa verapamilo", "Control de frecuencia: meta inicial < 110 por minuto en reposo", "FEVI > 40 %: betabloqueador, diltiazem, verapamilo o digoxina. FEVI ≤ 40 %: betabloqueador o digoxina", "Metoprolol endovenoso 2,5 a 5 mg en 2 minutos, hasta 15 mg en total. No usar en falla cardíaca aguda ni broncoespasmo grave", "Diltiazem endovenoso 0,25 mg/kg en 5 minutos y luego 5 a 15 mg/h, solo con FEVI > 40 %", "FEVI muy baja o inestable: amiodarona 300 mg endovenosa en 30 a 60 minutos y luego 900 a 1.200 mg en 24 horas, idealmente por vía central", "Más de 24 horas o inicio incierto: no cardiovertir sin 3 semanas de anticoagulación o ecocardiograma transesofágico"],
    despues: ["Después de cardiovertir, anticoagular al menos 4 semanas. Es opcional solo si duró menos de 24 horas con certeza y el riesgo embólico es bajo", "No agregar aspirina al anticoagulante para prevenir embolias", "Controlar presión, peso, alcohol, apnea del sueño y diabetes", "Derivar a control de ritmo si sigue sintomático o tiene insuficiencia cardíaca"],
    fuente: "ESC 2024 (Eur Heart J). Estenosis mitral moderada a severa o válvula mecánica: antagonista de vitamina K, no anticoagulante directo.",
  },
  {
    id: "mi-epoc", tipo: "crisis", titulo: "EPOC Exacerbado", categoria: "Sala",
    descripcion: "Empeoramiento de disnea, tos o expectoración en menos de 14 días. Descartar neumonía, falla cardíaca, embolia pulmonar y neumotórax, que la imitan.",
    reconocer: ["Moderada, 3 o más: disnea ≥ 5 de 10, frecuencia respiratoria ≥ 24, pulso ≥ 95, SpO₂ < 92 % o caída > 3 %, PCR ≥ 10 mg/L", "Severa: además, PaCO₂ > 45 mmHg con pH < 7,35", "Alarma: somnolencia, uso de musculatura accesoria, respiración paradójica", "Gases arteriales si hay hipoxemia o compromiso de conciencia; radiografía de tórax y ECG. Considerar troponina y péptido natriurético"],
    actuar: ["Oxígeno controlado con meta de SpO₂ de 88 a 92 %, y repetir gases", "Salbutamol, con o sin ipratropio, inhalado", "Prednisona 40 mg al día por 5 días. La vía oral es tan efectiva como la endovenosa", "Antibiótico si el esputo es más purulento junto con más disnea, fiebre o volumen, o si necesita ventilación", "Elegir según resistencia local: aminopenicilina con ácido clavulánico, macrólido o tetraciclina. Por 5 días", "Ventilación no invasiva si hay acidosis respiratoria (pH ≤ 7,35 con PaCO₂ ≥ 45 mmHg), fatiga muscular o hipoxemia que no cede", "Falla de la ventilación no invasiva o paro inminente: intubar, considerando los deseos del paciente", "No usar teofilina ni aminofilina"],
    despues: ["Iniciar broncodilatadores de acción larga antes del alta", "Eosinófilos altos: evaluar agregar corticoide inhalado", "Tromboprofilaxis durante la hospitalización", "Revisar técnica inhalatoria, tabaco, vacunas y rehabilitación", "Control precoz: la recuperación puede tardar 4 a 6 semanas. El riesgo cardiovascular es máximo la primera semana y sigue alto hasta por 1 año"],
    fuente: "GOLD 2027. Meta de oxígeno: British Thoracic Society.",
  },
  {
    id: "mi-paracentesis", titulo: "Paracentesis", categoria: "Procedimientos",
    descripcion: "Punción de la cavidad peritoneal para estudiar la ascitis o aliviarla. En un cirrótico hospitalizado con ascitis no conviene postergarla: la peritonitis bacteriana puede no dar síntomas.",
    indicaciones: ["Ascitis de aparición reciente", "Paciente con cirrosis y ascitis que se hospitaliza, idealmente dentro de 12 a 24 horas", "Fiebre, dolor, encefalopatía, falla renal o sangrado digestivo en un paciente con ascitis", "Ascitis a tensión o refractaria: paracentesis evacuadora"],
    contraindicaciones: ["Coagulación intravascular diseminada", "Abdomen agudo quirúrgico", "Infección de la piel en el sitio de punción", "Asas muy distendidas, embarazo o cicatrices: usar ecografía y elegir otro sitio (relativas)", "INR o plaquetas alterados por cirrosis NO la contraindican: no se recomienda medirlos ni transfundir de rutina antes"],
    preparacion: ["Consentimiento y vejiga vacía", "Ecografía para elegir el sitio y evitar vasos, si está disponible", "Frascos de hemocultivo, tubos de recuento, albúmina y proteínas", "Evacuadora: albúmina al 20 % reservada", "Asepsia, campo estéril y anestesia local"],
    tecnica: ["Decúbito supino, con el tronco algo elevado", "Punción en cuadrante inferior izquierdo, por fuera de los vasos epigástricos inferiores", "Anestesiar por planos hasta el peritoneo", "Avanzar en Z o en ángulo, aspirando en forma continua", "Al salir líquido, avanzar solo el catéter y retirar la aguja", "Inocular los frascos de hemocultivo al lado de la cama", "Enviar recuento celular con diferencial, albúmina, proteínas y cultivo; medir albúmina en sangre el mismo día"],
    postoperatorio: ["250 o más neutrófilos por mm³: peritonitis bacteriana espontánea. Antibiótico de inmediato", "Adquirida en la comunidad: ceftriaxona 2 g al día o cefotaxima 2 g cada 6 a 8 horas, por 5 a 7 días. Asociada a la atención de salud: según resistencia local", "Con peritonitis bacteriana agregar albúmina: 1,5 g/kg en las primeras 6 horas y 1 g/kg el día 3. El beneficio es mayor si la creatinina está elevada", "Repetir la paracentesis a las 48 a 72 horas: si los neutrófilos no bajan al menos 25 %, ampliar cobertura y buscar peritonitis secundaria", "Evacuación de más de 5 litros: albúmina, 6 a 8 g por cada litro extraído", "Gradiente de albúmina suero-ascitis ≥ 1,1 g/dL: orienta a hipertensión portal", "Vigilar presión, dolor y filtración"],
    complicaciones: ["Filtración de líquido por el sitio", "Hematoma de pared o hemoperitoneo (raros)", "Perforación intestinal (rara)", "Hipotensión y falla renal tras evacuar gran volumen sin albúmina", "Infección"],
    fuente: "Guía coreana de ascitis KASL 2026 (la más reciente) y British Society of Gastroenterology 2021 (Gut), de donde sale la dosis de albúmina en peritonitis.",
  },
  {
    id: "mi-puncion-lumbar", titulo: "Punción Lumbar", categoria: "Procedimientos",
    descripcion: "Obtención de líquido cefalorraquídeo del espacio subaracnoideo lumbar. En sospecha de meningitis bacteriana, ni la punción ni la TC deben retrasar el antibiótico.",
    indicaciones: ["Sospecha de meningitis o encefalitis", "Sospecha de hemorragia subaracnoidea con TC normal", "Enfermedad inflamatoria o desmielinizante; síndrome de Guillain-Barré", "Medición de presión de apertura"],
    contraindicaciones: ["Lesión con efecto de masa o riesgo de herniación", "Plaquetas < 40.000/mm³ o INR ≥ 1,5", "Anticoagulación activa, o suspendida sin el intervalo adecuado", "Infección en el sitio de punción", "Inestabilidad hemodinámica o respiratoria (postergar)"],
    preparacion: ["TC de cerebro antes si hay papiledema, déficit focal, compromiso de conciencia, convulsión reciente o inmunosupresión", "Recuento de plaquetas e INR recientes; revisar antitrombóticos", "Consentimiento: explicar cefalea y dolor lumbar", "Aguja atraumática (punta de lápiz), de calibre fino", "Manómetro, tubos rotulados, asepsia completa y mascarilla"],
    tecnica: ["Decúbito lateral, imprescindible para medir presión, o sentado", "Espacio L3-L4 o L4-L5, a la altura de las crestas ilíacas", "Anestesia local de piel y tejido subcutáneo", "Avanzar en la línea media, con leve inclinación hacia el ombligo", "Medir la presión de apertura en decúbito lateral, con las piernas relajadas", "Recolectar por goteo, sin aspirar", "Reintroducir el estilete antes de retirar la aguja", "Enviar citoquímico, glucosa, proteínas, Gram y cultivo, con glicemia simultánea; agregar PCR u otros según sospecha"],
    postoperatorio: ["El reposo en cama no previene la cefalea", "Cefalea que empeora de pie: analgesia e hidratación; parche hemático si es intensa o persiste", "Definir con un plan escrito cuándo reiniciar los anticoagulantes", "Dolor lumbar intenso, debilidad o alteración de esfínteres: resonancia urgente por posible hematoma"],
    complicaciones: ["Cefalea pospunción", "Dolor lumbar", "Punción traumática", "Hematoma espinal o subdural (raros)", "Infección (rara)", "Herniación cerebral (rara)"],
    fuente: "Consenso europeo de punción lumbar 2017 (Alzheimers Dement (Amst)). El intervalo de suspensión de cada anticoagulante se revisa en la pauta local.",
  },
];

export const TEMAS = [
  { id: "cardio", label: "Cardiovascular", subtopics: ["Insuficiencia cardíaca con FEVI reducida", "Hipertensión arterial", "Síndrome coronario agudo", "Síncope"] },
  { id: "respi", label: "Respiratorio", subtopics: ["Asma del adulto", "Derrame pleural", "Tromboembolismo venoso", "Insuficiencia respiratoria aguda"] },
  { id: "infecto", label: "Infecciones", subtopics: ["Infección urinaria y pielonefritis", "Endocarditis infecciosa", "Meningitis bacteriana", "Infección de piel y partes blandas"] },
  { id: "endocrino", label: "Endocrino y metabólico", subtopics: ["Diabetes tipo 2", "Hipotiroidismo e hipertiroidismo", "Insuficiencia suprarrenal", "Hipercalcemia"] },
  { id: "renal", label: "Riñón y electrolitos", subtopics: ["Lesión renal aguda", "Enfermedad renal crónica", "Trastornos ácido-base", "Hipokalemia"] },
  { id: "digestivo", label: "Digestivo e hígado", subtopics: ["Cirrosis descompensada", "Pancreatitis aguda", "Encefalopatía hepática", "Estudio de la anemia ferropénica"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: [...SCORES, INFUSION], cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de medicina interna",
  // La sección «Cirugías» de la Biblioteca, con el nombre que le calza.
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de medicina interna", preparacion: "📋 Preparación", tecnica: "💉 Técnica", despues: "🛌 Cuidados posteriores" },
};
