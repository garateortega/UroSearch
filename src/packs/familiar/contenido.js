// ============================================================
// PACK DE MEDICINA FAMILIAR — CONTENIDO DE LA BIBLIOTECA
// Scores, fichas y temas, cada uno con su fuente. Las dosis las aprueba el equipo
// antes de publicarse: no cambiarlas sin citar una fuente nueva. Lo que comparte con
// otros packs se toma de ellos: corregirlo allá lo corrige también aquí.
// ============================================================
import { SCORES as SCORES_MI, CIRUGIAS as FICHAS_MI } from "../medicina_interna/contenido";
import { SCORES as SCORES_GO } from "../ginecologia/contenido";
import { SCORES as SCORES_TO } from "../traumatologia/contenido";
import { CIRUGIAS as FICHAS_URG } from "../urgencia/contenido";

const SI_NO = (puntos) => [["No", 0], ["Sí", puntos]];
const de = (lista, id) => lista.find((x) => x.id === id);
const coma = (n) => String(n).replace(".", ",");
const CRON = "Crónicos", MENTAL = "Salud mental", CONSULTA = "Consulta frecuente", PREV = "Prevención y etapas de la vida", PROC = "Procedimientos";
const CONTROL = ["🔎 Evaluar", "💊 Tratar", "📅 Controlar"];

// ─── PREVENT (American Heart Association 2023), modelo base a 10 años ───
// Coeficientes publicados por sexo, en este orden: edad, colesterol no HDL, HDL,
// sistólica bajo 110, sistólica desde 110, diabetes, tabaco, filtración bajo 60,
// filtración desde 60, antihipertensivo, estatina, sistólica tratada, no HDL tratado,
// y edad por: no HDL, HDL, sistólica, diabetes, tabaco, filtración bajo 60. Al final, la constante.
const PREVENT = {
  total: {
    mujer: [0.7939329, 0.0305239, -0.1606857, -0.2394003, 0.3600781, 0.8667604, 0.5360739, 0.6045917, 0.0433769, 0.3151672, -0.1477655, -0.0663612, 0.1197879, -0.0819715, 0.0306769, -0.0946348, -0.27057, -0.078715, -0.1637806, -3.307728],
    hombre: [0.7688528, 0.0736174, -0.0954431, -0.4347345, 0.3362658, 0.7692857, 0.4386871, 0.5378979, 0.0164827, 0.288879, -0.1337349, -0.0475924, 0.150273, -0.0517874, 0.0191169, -0.1049477, -0.2251948, -0.0895067, -0.1543702, -3.031168],
  },
  ascvd: {
    mujer: [0.719883, 0.1176967, -0.151185, -0.0835358, 0.3592852, 0.8348585, 0.4831078, 0.4864619, 0.0397779, 0.2265309, -0.0592374, -0.0395762, 0.0844423, -0.0567839, 0.0325692, -0.1035985, -0.2417542, -0.0791142, -0.1671492, -3.819975],
    hombre: [0.7099847, 0.1658663, -0.1144285, -0.2837212, 0.3239977, 0.7189597, 0.3956973, 0.3690075, 0.0203619, 0.2036522, -0.0865581, -0.0322916, 0.114563, -0.0300005, 0.0232747, -0.0927024, -0.2018525, -0.0970527, -0.1217081, -3.500655],
  },
};
export function riesgoPrevent(tipo, { edad, col, hdl, pas, vfg, mujer, dm, fuma, hta, estatina }) {
  const mmol = 0.02586, e = (edad - 55) / 10, noHdl = (col - hdl) * mmol - 3.5, h = (hdl * mmol - 1.3) / 0.3;
  const alta = (Math.max(pas, 110) - 130) / 20, vfgBaja = (Math.min(vfg, 60) - 60) / -15;
  const d = +!!dm, f = +!!fuma, t = +!!hta, s = +!!estatina;
  const x = [e, noHdl, h, (Math.min(pas, 110) - 110) / 20, alta, d, f, vfgBaja, (Math.max(vfg, 60) - 90) / -15, t, s, t * alta, s * noHdl, e * noHdl, e * h, e * alta, e * d, e * f, e * vfgBaja, 1];
  const logit = PREVENT[tipo][mujer ? "mujer" : "hombre"].reduce((a, b, i) => a + b * x[i], 0);
  return Math.round(1000 / (1 + Math.exp(-logit))) / 10;
}

// CKD-EPI 2021, por creatinina y sin raza.
export function vfgCkdEpi({ creatinina, edad, mujer }) {
  const r = creatinina / (mujer ? 0.7 : 0.9);
  return Math.round(142 * Math.min(r, 1) ** (mujer ? -0.241 : -0.302) * Math.max(r, 1) ** -1.2 * 0.9938 ** edad * (mujer ? 1.012 : 1));
}

const FRECUENCIA = [["Nunca", 0], ["Varios días", 1], ["Más de la mitad de los días", 2], ["Casi todos los días", 3]];
const conFrecuencia = (preguntas) => preguntas.map((p) => [p, FRECUENCIA]);

export const SCORES = [
  {
    id: "prevent", nombre: "PREVENT", desc: "Riesgo cardiovascular a 10 años, de 30 a 79 años", tipo: "numeros",
    campos: [
      { id: "edad", label: "Edad", unidad: "años", min: 30, max: 79 },
      { id: "pas", label: "Presión sistólica", unidad: "mmHg", min: 90, max: 180 },
      { id: "col", label: "Colesterol total", unidad: "mg/dL", min: 130, max: 320 },
      { id: "hdl", label: "Colesterol HDL", unidad: "mg/dL", min: 20, max: 100 },
      { id: "vfg", label: "Filtración glomerular", unidad: "mL/min, por CKD-EPI 2021", min: 15, max: 140 },
    ],
    opciones: [{ id: "mujer", label: "Sexo femenino" }, { id: "dm", label: "Diabetes" }, { id: "fuma", label: "Fuma actualmente" }, { id: "hta", label: "Usa antihipertensivos" }, { id: "estatina", label: "Usa estatina" }],
    calcular: (d) => riesgoPrevent("total", d),
    interpretar: (v, d) => {
      const a = riesgoPrevent("ascvd", d);
      return `% de riesgo total en ${d.mujer ? "mujer" : "hombre"}: infarto, ataque cerebrovascular o insuficiencia cardíaca${v >= 7.5 ? " (7,5 % o más: con presión de 130/80 o más, tratar)" : ""}. Solo infarto y ataque cerebrovascular: ${coma(a)} %, riesgo ${a >= 10 ? "alto" : a >= 5 ? "intermedio" : a >= 3 ? "limítrofe" : "bajo"} para decidir estatina`;
    },
    fuente: "Khan, Circulation 2024 (American Heart Association), modelo base. Cortes de presión: AHA/ACC 2025. Cortes de estatina: ACC/AHA 2026. Se calculó con población de Estados Unidos: en Chile es una aproximación. No usar si ya tuvo un evento cardiovascular.",
  },
  {
    id: "ckdepi", nombre: "Función renal (CKD-EPI 2021)", desc: "Filtración glomerular por creatinina", tipo: "numeros",
    campos: [{ id: "creatinina", label: "Creatinina", unidad: "mg/dL", min: 0.2, max: 20 }, { id: "edad", label: "Edad", unidad: "años", min: 18, max: 110 }],
    opciones: [{ id: "mujer", label: "Sexo femenino" }],
    calcular: vfgCkdEpi,
    interpretar: (v, d) => `mL/min por 1,73 m² en ${d.mujer ? "mujer" : "hombre"}. ` + (v >= 90 ? "G1: normal" : v >= 60 ? "G2: levemente disminuida" : v >= 45 ? "G3a: leve a moderada" : v >= 30 ? "G3b: moderada a severa" : v >= 15 ? "G4: severa. Derivar a nefrología" : "G5: falla renal. Derivar a nefrología"),
    fuente: "Inker 2021; etapas de KDIGO 2024. Es enfermedad renal crónica si dura más de 3 meses; G1 y G2 solo cuentan con otro signo de daño, como albuminuria. No usar en falla renal aguda ni embarazo. Poco fiable con masa muscular extrema.",
  },
  {
    id: "phq9", nombre: "PHQ-9", desc: "Depresión: síntomas en las últimas 2 semanas", tipo: "grupos", max: 27,
    grupos: conFrecuencia([
      "1. Poco interés o placer en hacer las cosas",
      "2. Se ha sentido decaído, deprimido o sin esperanza",
      "3. Dificultad para dormir, o ha dormido demasiado",
      "4. Se ha sentido cansado o con poca energía",
      "5. Poco apetito, o ha comido en exceso",
      "6. Se ha sentido mal consigo mismo, o siente que ha fallado",
      "7. Dificultad para concentrarse, como al leer o ver televisión",
      "8. Se mueve o habla muy lento, o está muy inquieto",
      "9. Pensamientos de que estaría mejor muerto o de hacerse daño",
    ]),
    interpretar: (s, p) => (s >= 20 ? "20 a 27: severa" : s >= 15 ? "15 a 19: moderadamente severa" : s >= 10 ? "10 a 14: moderada" : s >= 5 ? "5 a 9: leve" : "0 a 4: mínima o sin síntomas") + (p[8] > 0 ? ". Marcó la pregunta 9: evaluar riesgo suicida hoy, sin importar el total" : ""),
    fuente: "Kroenke 2001, de uso libre. Orienta, no diagnostica: confirmar con entrevista y descartar bipolaridad. Corte habitual, 10; en atención primaria chilena el mejor corte fue 7 (Saldivia, Rev Med Chile 2019).",
  },
  {
    id: "gad7", nombre: "GAD-7", desc: "Ansiedad: síntomas en las últimas 2 semanas", tipo: "grupos", max: 21,
    grupos: conFrecuencia([
      "1. Se ha sentido nervioso, ansioso o con los nervios de punta",
      "2. No ha podido dejar de preocuparse o controlar la preocupación",
      "3. Se ha preocupado demasiado por distintas cosas",
      "4. Dificultad para relajarse",
      "5. Tan inquieto que no puede quedarse quieto",
      "6. Se ha molestado o irritado con facilidad",
      "7. Ha sentido miedo, como si fuera a pasar algo terrible",
    ]),
    interpretar: (s) => s >= 15 ? "15 a 21: severa" : s >= 10 ? "10 a 14: moderada. Desde 10, evaluar trastorno de ansiedad" : s >= 5 ? "5 a 9: leve" : "0 a 4: mínima",
    fuente: "Spitzer 2006, de uso libre. Orienta, no diagnostica. Descartar hipertiroidismo, estimulantes, abstinencia y depresión asociada.",
  },
  {
    id: "auditc", nombre: "AUDIT-C", desc: "Consumo riesgoso de alcohol en 3 preguntas", tipo: "grupos", max: 12,
    grupos: [
      ["¿Con qué frecuencia bebe alcohol?", [["Nunca", 0], ["Una vez al mes o menos", 1], ["2 a 4 veces al mes", 2], ["2 a 3 veces por semana", 3], ["4 o más veces por semana", 4]]],
      ["¿Cuántos tragos toma en un día en que bebe?", [["1 o 2, o no bebe", 0], ["3 o 4", 1], ["5 o 6", 2], ["7 a 9", 3], ["10 o más", 4]], "Un trago: una lata de cerveza, una copa de vino o un corto de licor"],
      ["¿Con qué frecuencia toma 6 o más en una ocasión?", [["Nunca", 0], ["Menos de una vez al mes", 1], ["Una vez al mes", 2], ["Una vez por semana", 3], ["A diario o casi", 4]]],
    ],
    interpretar: (s) => s >= 4 ? "4 o más: positivo en hombres y mujeres. Completar el AUDIT e intervención breve" : s === 3 ? "3: positivo en mujeres, negativo en hombres" : "0 a 2: negativo. Reforzar bajo consumo",
    fuente: "Bush 1998; corte en mujeres, Bradley 2003. Si el puntaje viene solo de la primera pregunta, revisar el consumo real antes de llamarlo riesgoso. En embarazo, el objetivo es no beber.",
  },
  {
    id: "findrisc", nombre: "FINDRISC", desc: "Riesgo de diabetes tipo 2 a 10 años", tipo: "grupos", max: 26,
    grupos: [
      ["Edad", [["Menor de 45 años", 0], ["45 a 54 años", 2], ["55 a 64 años", 3], ["65 años o más", 4]]],
      ["Índice de masa corporal", [["Menor de 25", 0], ["25 a 30", 1], ["Mayor de 30", 3]]],
      ["Cintura", [["Hombre menor de 94 cm, mujer menor de 80 cm", 0], ["Hombre 94 a 102 cm, mujer 80 a 88 cm", 3], ["Hombre mayor de 102 cm, mujer mayor de 88 cm", 4]]],
      ["Actividad física de 30 minutos al día", [["Sí", 0], ["No", 2]]],
      ["Verduras o frutas todos los días", [["Sí", 0], ["No", 1]]],
      ["Ha usado remedios para la presión en forma regular", SI_NO(2)],
      ["Alguna vez tuvo la glicemia alta", SI_NO(5), "Incluye diabetes gestacional"],
      ["Familiares con diabetes", [["No", 0], ["Abuelo, tío o primo hermano", 3], ["Padre, hermano o hijo", 5]]],
    ],
    interpretar: (s) => s > 20 ? "Más de 20: muy alto (cerca de 50 %). Pedir glicemia o HbA1c" : s >= 15 ? "15 a 20: alto (cerca de 33 %). Pedir glicemia o HbA1c" : s >= 12 ? "12 a 14: moderado (cerca de 17 %)" : s >= 7 ? "7 a 11: levemente elevado (cerca de 4 %)" : "0 a 6: bajo (cerca de 1 %)",
    fuente: "Lindström y Tuomilehto 2003. Los porcentajes son de Finlandia. No encontramos una validación chilena; en Argentina el mejor corte para pedir exámenes fue 13.",
  },
  {
    id: "mcisaac", nombre: "McIsaac", desc: "Faringitis: ¿buscar estreptococo?", tipo: "grupos", max: 5,
    grupos: [
      ["Temperatura mayor de 38 °C", SI_NO(1)],
      ["Sin tos", SI_NO(1)],
      ["Adenopatías cervicales anteriores dolorosas", SI_NO(1)],
      ["Amígdalas inflamadas o con exudado", SI_NO(1)],
      ["Edad", [["3 a 14 años", 1], ["15 a 44 años", 0], ["45 años o más", -1]]],
    ],
    interpretar: (s) => s >= 4 ? "4 o más: 50 % aproximado. Test rápido, o tratar si no hay test" : s >= 2 ? "2 a 3: 11 a 35 %. Test rápido y tratar solo si es positivo" : "Menor de 2: 10 % o menos. Ni test ni antibiótico",
    fuente: "McIsaac 1998 y 2004. IDSA 2025 recomienda usar un score para decidir a quién estudiar. No usar en menores de 3 años. Con fiebre reumática previa o contacto en casa, estudiar aunque sea bajo.",
  },
  {
    id: "fagerstrom", nombre: "Fagerström", desc: "Dependencia a la nicotina", tipo: "grupos", max: 10,
    grupos: [
      ["¿Cuánto tarda en fumar el primer cigarrillo al despertar?", [["5 minutos o menos", 3], ["6 a 30 minutos", 2], ["31 a 60 minutos", 1], ["Más de 60 minutos", 0]]],
      ["¿Le cuesta no fumar donde está prohibido?", SI_NO(1)],
      ["¿Qué cigarrillo le costaría más dejar?", [["El primero de la mañana", 1], ["Cualquier otro", 0]]],
      ["¿Cuántos cigarrillos fuma al día?", [["10 o menos", 0], ["11 a 20", 1], ["21 a 30", 2], ["31 o más", 3]]],
      ["¿Fuma más en las primeras horas del día?", SI_NO(1)],
      ["¿Fuma aunque esté enfermo en cama?", SI_NO(1)],
    ],
    interpretar: (s) => s >= 8 ? "8 a 10: muy alta. Ofrecer fármacos y apoyo intensivo" : s >= 6 ? "6 a 7: alta. Ofrecer fármacos y apoyo" : s === 5 ? "5: media. Ofrecer fármacos y apoyo" : s >= 3 ? "3 a 4: baja" : "0 a 2: muy baja",
    fuente: "Heatherton 1991. Un puntaje bajo no excluye ofrecer ayuda: todo fumador puede beneficiarse.",
  },
  de(SCORES_MI, "cha2ds2va"),
  de(SCORES_MI, "wellstvp"),
  de(SCORES_GO, "edadgest"),
  de(SCORES_TO, "ottawatobillo"),
];

const NUEVAS = [
  {
    id: "mf-hta", tipo: "crisis", rotulos: CONTROL, titulo: "Hipertensión Arterial", categoria: CRON,
    descripcion: "Confirmar fuera de la consulta, calcular el riesgo y llegar a la meta en pocos meses. Muchos pacientes necesitan dos fármacos.",
    reconocer: ["Normal: menor de 120/80. Elevada: 120 a 129. Etapa 1: 130 a 139 u 80 a 89. Etapa 2: 140/90 o más", "Confirmar con presión en casa o monitoreo de 24 horas", "Pedir creatinina, electrolitos, glicemia, lípidos, TSH, orina completa, albuminuria y ECG", "Calcular PREVENT si no ha tenido un evento cardiovascular", "Buscar causa secundaria: resistente, menor de 30 años, inicio brusco, potasio bajo, apnea del sueño", "Resistente: pedir aldosterona y renina, aunque el potasio sea normal", "180/120 o más con daño agudo de órgano: urgencia"],
    actuar: ["A todos: menos sal, dieta tipo DASH, ejercicio, bajar de peso y no beber alcohol", "Etapa 2: fármaco desde el inicio, idealmente dos en una sola pastilla", "Etapa 1 con diabetes, enfermedad renal, evento cardiovascular o PREVENT de 7,5 % o más: fármaco", "Etapa 1 de menor riesgo: hábitos por 3 a 6 meses, y fármaco si sigue en 130/80 o más", "Losartán 50 a 100 mg al día, o enalapril 5 a 40 mg al día. No juntarlos", "Amlodipino 2,5 a 10 mg al día", "Clortalidona 12,5 a 25 mg al día, o hidroclorotiazida 25 a 50 mg al día", "Con albuminuria, enfermedad renal o insuficiencia cardíaca: partir con losartán o enalapril", "Embarazo o deseo de embarazo: no usar losartán ni enalapril"],
    despues: ["Meta: menor de 130/80. Acercarse a 120 de sistólica si lo tolera", "Control mensual hasta la meta, y luego cada 3 a 6 meses", "Creatinina y potasio 2 a 4 semanas después de iniciar o subir losartán, enalapril o diurético", "Sin meta: revisar adherencia, técnica, sal, alcohol y antiinflamatorios antes de sumar otro", "Sigue alta con 3 fármacos: agregar espironolactona 25 mg, vigilando potasio, o derivar", "Anual: función renal, albuminuria, lípidos y glicemia", "Adulto mayor frágil: buscar hipotensión al ponerse de pie"],
    fuente: "AHA/ACC 2025, leída en resúmenes. Dosis de losartán y enalapril: tabla de esa guía; las demás, tablas de referencia. La guía europea y la chilena parten el tratamiento general en 140/90.",
  },
  {
    id: "mf-diabetes", tipo: "crisis", rotulos: CONTROL, titulo: "Diabetes Tipo 2", categoria: CRON,
    descripcion: "El fármaco se elige por el corazón, el riñón y el peso, no solo por la glicemia.",
    reconocer: ["Diagnóstico: glicemia de ayuno de 126 mg/dL o más, HbA1c de 6,5 % o más, o 200 mg/dL a las 2 horas. Repetir si no hay síntomas", "Glicemia de 200 mg/dL o más con síntomas: diagnóstico inmediato", "Al diagnóstico y cada año: fondo de ojo, albuminuria, creatinina, lípidos y examen de pies", "Buscar enfermedad cardiovascular, insuficiencia cardíaca, enfermedad renal e hígado graso", "Baja de peso, cetonas o delgadez: pensar en diabetes tipo 1 o de páncreas"],
    actuar: ["Alimentación, ejercicio y bajar de peso desde el primer día", "Metformina 500 a 850 mg con la comida, subiendo de a poco hasta 2.000 mg al día", "Metformina: media dosis con filtración menor de 45. Suspender bajo 30", "Enfermedad renal o insuficiencia cardíaca: empagliflozina o dapagliflozina 10 mg al día, aunque la HbA1c esté en meta. Iniciar con filtración de 20 o más", "Enfermedad cardiovascular u obesidad: agonista de GLP-1, si está disponible", "HbA1c 1,5 puntos o más sobre la meta: partir con dos fármacos", "Insulina si HbA1c mayor de 10 %, glicemia de 300 mg/dL o más, o baja de peso con síntomas", "Insulina basal: 0,1 a 0,2 UI/kg al día. Subir 2 UI cada 3 días hasta la glicemia de ayuno en meta", "Estatina de moderada intensidad entre los 40 y 75 años", "Metformina, empagliflozina y dapagliflozina: suspender en ayuno prolongado, cirugía o enfermedad aguda con deshidratación"],
    despues: ["HbA1c cada 3 meses hasta la meta, y luego cada 6", "Meta general: menor de 7 %. Menos estricta, 8 %, en frágiles o con hipoglicemias", "Glicemia de ayuno: 80 a 130 mg/dL. Presión menor de 130/80", "Vitamina B12 periódica con metformina prolongada", "Enseñar a reconocer y tratar la hipoglicemia si usa insulina o sulfonilurea", "Sulfonilurea en adulto mayor: preferir otra. Nunca glibenclamida", "Vacunas al día y consejo en tabaco"],
    fuente: "American Diabetes Association 2026, capítulo de tratamiento leído en el original. Diagnóstico, metas y titulación de insulina: otros capítulos de la misma guía, que no se releyeron.",
  },
  {
    id: "mf-dislipidemia", tipo: "crisis", rotulos: CONTROL, titulo: "Dislipidemia", categoria: CRON,
    descripcion: "Se trata el riesgo, no solo el número. En 2026 volvieron las metas de colesterol LDL.",
    reconocer: ["Perfil lipídico, glicemia, TSH, transaminasas y creatinina", "Calcular PREVENT de 30 a 79 años sin enfermedad cardiovascular", "LDL de 190 mg/dL o más: pensar en hipercolesterolemia familiar y estudiar a la familia", "Causas secundarias: hipotiroidismo, diabetes, alcohol, síndrome nefrótico, corticoides", "Aumentan el riesgo: historia familiar precoz, enfermedad renal, inflamatoria crónica, menopausia precoz, lipoproteína(a) alta"],
    actuar: ["Hábitos para todos, y dejar de fumar", "Riesgo de 3 a menos de 5 %: considerar estatina moderada", "Riesgo de 5 a menos de 10 %: estatina moderada, o alta si está cerca de 10 %", "Riesgo de 10 % o más: estatina de alta intensidad", "Diabetes de 40 a 75 años: moderada, o alta con varios factores", "Enfermedad cardiovascular o LDL de 190 mg/dL o más: alta intensidad", "Alta: atorvastatina 40 a 80 mg o rosuvastatina 20 a 40 mg", "Moderada: atorvastatina 10 a 20 mg o rosuvastatina 5 a 10 mg", "Sin meta con la dosis máxima tolerada: agregar ezetimiba 10 mg", "Triglicéridos de 500 mg/dL o más: sin alcohol, controlar glicemia y fenofibrato para prevenir pancreatitis. No juntar gemfibrozilo con estatina"],
    despues: ["Perfil lipídico a las 4 a 12 semanas, y luego cada 6 a 12 meses", "Meta de LDL: menor de 100 mg/dL con riesgo intermedio o diabetes", "Menor de 70 mg/dL con riesgo alto o enfermedad cardiovascular, y menor de 55 con riesgo muy alto", "Dolor muscular: medir creatinquinasa y revisar TSH e interacciones. Suele tolerar otra estatina o menor dosis", "Transaminasas mayores de 3 veces lo normal: suspender y estudiar", "Embarazo: en general, suspender la estatina"],
    fuente: "ACC/AHA 2026, leída en resúmenes. El riesgo es el de infarto y ataque cerebrovascular de PREVENT. Intensidad de estatinas: clasificación de la ACC/AHA.",
  },
  {
    id: "mf-asma", tipo: "crisis", rotulos: CONTROL, titulo: "Asma en Control", categoria: CRON,
    descripcion: "Nadie con asma debe tratarse solo con salbutamol. El mismo inhalador con corticoide y formoterol sirve para aliviar y mantener.",
    reconocer: ["Síntomas variables: sibilancias, disnea, opresión y tos, peores de noche o con ejercicio", "Confirmar con espirometría y respuesta a broncodilatador, idealmente antes de tratar", "Control, últimas 4 semanas: síntomas diurnos o rescate más de 2 veces por semana, despertar nocturno, limitación", "Riesgo: crisis en el último año, uso alto de salbutamol, tabaco, mala técnica", "Buscar rinitis, reflujo, obesidad, ansiedad y exposición laboral"],
    actuar: ["Preferido: budesonida con formoterol 160/4,5 mcg", "Pasos 1 y 2, síntomas ocasionales: 1 inhalación solo cuando la necesite", "Paso 3, síntomas casi todos los días: 1 en la mañana, 1 en la noche y 1 cuando la necesite", "Paso 4, síntomas diarios o despertar nocturno: 2 en la mañana, 2 en la noche y 1 cuando la necesite", "Máximo 12 inhalaciones al día en total. Si necesita más, consultar", "Alternativa: corticoide inhalado diario y salbutamol, siempre con corticoide asociado", "Antes de subir de paso: revisar técnica, adherencia y gatillantes", "Paso 5 o corticoide oral frecuente: derivar a broncopulmonar"],
    despues: ["Control al mes y hasta los 3 meses de iniciar, luego cada 3 a 12 meses", "Después de una crisis: control en 1 semana", "Controlada por 2 a 3 meses: bajar un paso, sin quitar el corticoide inhalado", "Plan de acción escrito para todos", "Vacuna de influenza cada año", "Embarazo: no suspender el tratamiento. Control cada 4 a 6 semanas"],
    fuente: "GINA 2026, guía resumida, leída en el original. Desde los 12 años.",
  },
  {
    id: "mf-epoc", tipo: "crisis", rotulos: CONTROL, titulo: "EPOC Estable", categoria: CRON,
    descripcion: "Dejar de fumar es lo que más cambia la evolución. En 2026 basta una exacerbación para considerarlo de mayor riesgo.",
    reconocer: ["Disnea, tos o expectoración con tabaco, leña u otra exposición", "Espirometría: relación VEF1/CVF menor de 0,7 después del broncodilatador", "Grupo A: pocos síntomas (mMRC 0 a 1, CAT menor de 10) y sin exacerbaciones", "Grupo B: más síntomas y sin exacerbaciones", "Grupo E: una o más exacerbaciones moderadas o graves en el último año", "Pedir eosinófilos en sangre y buscar cardiopatía, ansiedad, osteoporosis y cáncer de pulmón"],
    actuar: ["Dejar de fumar, con fármacos y apoyo", "Grupo A: un broncodilatador, idealmente de acción prolongada", "Grupos B y E: dos de acción prolongada juntos (LABA y LAMA), en un solo inhalador si se puede", "Grupo E con eosinófilos de 300 o más: considerar triple terapia desde el inicio", "Sigue con exacerbaciones y eosinófilos de 100 o más: agregar corticoide inhalado", "No usar corticoide inhalado con LABA sin LAMA, salvo que también tenga asma", "Rehabilitación pulmonar, sobre todo en grupos B y E", "Oxígeno en casa más de 15 horas al día: PaO₂ de 55 mmHg o menos, o saturación de 88 % o menos, en reposo y estable"],
    despues: ["Revisar técnica inhalatoria en cada control", "Vacunas: influenza, neumocócica, COVID-19, y VRS y coqueluche si están disponibles", "Espirometría anual", "Plan para exacerbaciones y control tras cada una", "Derivar: menor de 40 años, VEF1 menor de 50 %, exacerbaciones repetidas u oxígeno", "Enfermedad avanzada: conversar cuidados paliativos"],
    fuente: "GOLD 2026, leída en el original. Los criterios de derivación son de uso habitual. El manejo de la crisis está en la ficha de EPOC Exacerbado de medicina interna.",
  },
  {
    id: "mf-hipotiroidismo", tipo: "crisis", rotulos: CONTROL, titulo: "Hipotiroidismo", categoria: CRON,
    descripcion: "TSH alta con T4 libre baja confirma el diagnóstico. La TSH levemente alta aislada muchas veces se normaliza sola.",
    reconocer: ["Cansancio, frío, constipación, piel seca y aumento de peso: poco específicos", "Clínico: TSH alta y T4 libre baja", "Subclínico: TSH alta y T4 libre normal. Repetir antes de decidir", "Anticuerpos anti-TPO en el subclínico: ayudan a predecir si progresa", "No pedir T3 ni ecografía de rutina. Ecografía si palpa un nódulo", "Fármacos: amiodarona, litio, inmunoterapia"],
    actuar: ["Menor de 60 años y sano: levotiroxina 1,5 a 1,8 mcg/kg al día", "60 años o más, o cardiopatía: partir con 12,5 a 50 mcg al día", "En ayunas, 30 a 60 minutos antes del desayuno, y lejos de calcio, hierro y antiácidos", "Subclínico: tratar si TSH mayor de 10, o considerarlo con anti-TPO positivos. En general no en mayores de 65 años con TSH menor de 10", "Embarazo en paciente ya tratada: subir la dosis 30 % de inmediato (de 7 a 9 tomas por semana)", "Mixedema con compromiso de conciencia o hipotermia: urgencia"],
    despues: ["TSH cada 6 a 8 semanas hasta la meta, ajustando 12,5 a 25 mcg", "En meta: TSH una vez al año", "Embarazo: TSH cada 4 semanas en la primera mitad", "TSH baja con tratamiento: bajar la dosis. Riesgo de fibrilación auricular y osteoporosis", "Sigue alta con dosis plena: revisar adherencia, horario e interacciones", "Derivar: embarazo difícil de controlar, cardiopatía grave, menor de 18 años, nódulo o sospecha de origen hipofisario"],
    fuente: "American Family Physician 2021, leída en el original.",
  },
  {
    id: "mf-erc", tipo: "crisis", rotulos: CONTROL, titulo: "Enfermedad Renal Crónica", categoria: CRON,
    descripcion: "Se busca con dos exámenes: creatinina y albuminuria. Tratar temprano retrasa la diálisis y evita infartos.",
    reconocer: ["Filtración menor de 60, o signo de daño como albuminuria, por más de 3 meses", "Buscar cada año en diabetes, hipertensión, enfermedad cardiovascular o historia familiar", "Clasificar por filtración (G1 a G5) y albuminuria: A1 menor de 30 mg/g, A2 de 30 a 300, A3 mayor de 300", "Orina completa y ecografía renal", "Descartar falla aguda: comparar con creatininas previas"],
    actuar: ["Presión: meta de sistólica menor de 120 mmHg si la tolera", "Losartán o enalapril en dosis máxima tolerada con albuminuria. No juntarlos", "Dapagliflozina o empagliflozina 10 mg con filtración de 20 o más, si hay diabetes, albuminuria de 200 mg/g o más, o insuficiencia cardíaca. Considerar con filtración de 20 a 45 sin albuminuria", "Estatina en mayores de 50 años, y en menores con diabetes o alto riesgo", "Sal: menos de 5 g al día. Proteína: 0,8 g/kg al día", "Evitar antiinflamatorios. Ajustar dosis de todo fármaco a la función renal", "Metformina: media dosis bajo 45, suspender bajo 30"],
    despues: ["Creatinina y potasio 2 a 4 semanas después de iniciar losartán o enalapril: aceptar alza de creatinina de hasta 30 %", "Control 1 a 4 veces al año según filtración y albuminuria", "Bajo 45: buscar anemia, calcio, fósforo y bicarbonato", "Derivar: filtración menor de 30, caída sostenida mayor de 20 %, o albuminuria mayor de 700 mg/g", "Derivar: albuminuria de 300 mg/g o más con hematuria, presión alta con 4 fármacos, potasio alterado o causa incierta", "Vómitos o diarrea: suspender en forma transitoria diurético, losartán o enalapril, metformina y dapagliflozina o empagliflozina", "Vacunas: influenza, hepatitis B y neumocócica"],
    fuente: "KDIGO 2024, recomendaciones leídas en el original. Hay una actualización parcial en curso.",
  },
  {
    id: "mf-depresion", tipo: "crisis", rotulos: CONTROL, titulo: "Depresión", categoria: MENTAL,
    descripcion: "Preguntar siempre y directamente por ideas de suicidio: preguntar no las provoca.",
    reconocer: ["Ánimo bajo o pérdida de interés por 2 semanas o más, con impacto en la vida diaria", "PHQ-9 para medir gravedad y seguir la respuesta", "Riesgo suicida: ideas, plan, medios, intentos previos y factores protectores", "Antes de un antidepresivo, buscar bipolaridad: períodos de energía excesiva, poco sueño e impulsividad", "Descartar hipotiroidismo, anemia, alcohol, drogas, duelo y violencia", "Embarazo y posparto: preguntar siempre"],
    actuar: ["Leve: psicoterapia y ejercicio supervisado 3 a 4 veces por semana. Fármacos no son lo primero", "Moderada a severa: psicoterapia más antidepresivo", "Sertralina: 50 mg al día, hasta 200 mg", "Escitalopram: 10 mg al día, hasta 20 mg. Mayores de 60 años: máximo 10 mg", "Fluoxetina: 20 mg al día, hasta 60 mg", "Insomnio o poco apetito: mirtazapina 15 a 45 mg en la noche", "Adulto mayor: partir con la mitad", "Avisar: molestias digestivas y más ansiedad los primeros días; el efecto tarda 2 a 4 semanas", "Riesgo suicida alto: no dejar solo, retirar medios y derivar a urgencia. Línea *4141, gratuita, las 24 horas"],
    despues: ["Control en 1 a 2 semanas, antes si es menor de 25 años o hay riesgo", "Sin mejoría de 20 % a las 4 semanas: subir la dosis o cambiar", "Meta: PHQ-9 menor de 5 y volver a su vida habitual", "Mantener 6 a 12 meses después de la remisión. 2 años o más si hay recaídas", "Suspender de a poco, en semanas", "Derivar a psiquiatría: riesgo suicida, psicosis, bipolaridad, embarazo complejo o falla a 2 fármacos", "Es GES desde los 15 años"],
    fuente: "CANMAT 2023, leída en el resumen de American Family Physician 2025. Dosis: tablas de referencia. Fluoxetina, límites por edad y plazos de control: uso habitual.",
  },
  {
    id: "mf-ansiedad", tipo: "crisis", rotulos: CONTROL, titulo: "Ansiedad y Crisis de Pánico", categoria: MENTAL,
    descripcion: "Terapia cognitivo conductual, antidepresivo o ambos. Las benzodiazepinas no son tratamiento de fondo.",
    reconocer: ["Ansiedad generalizada: preocupación excesiva la mayoría de los días por 6 meses o más", "Pánico: crisis bruscas repetidas, más de un mes de miedo a otra o de cambios de conducta", "GAD-7 para medir gravedad", "Descartar hipertiroidismo, arritmia, cafeína, estimulantes y abstinencia", "Buscar depresión, alcohol, trauma y violencia", "Primera crisis con dolor torácico: ECG"],
    actuar: ["Explicar qué es y que tiene tratamiento", "Terapia cognitivo conductual: lo más efectivo en pánico", "Sertralina: 25 mg al día, y 50 mg a la semana. Hasta 200 mg", "Escitalopram: 5 mg al día, y 10 mg a la semana. Hasta 20 mg", "Venlafaxina de liberación prolongada: 37,5 a 75 mg al día, hasta 225 mg", "Ejercicio regular. Reducir cafeína y alcohol", "Benzodiazepina: evitar. Si es imprescindible, dosis baja, pocas semanas y fecha de término escrita", "Pregabalina: solo si fallan los antidepresivos"],
    despues: ["Control en 2 semanas y luego mensual", "Repetir GAD-7: meta menor de 5", "Evaluar respuesta a las 4 a 8 semanas con dosis plena", "Mantener 6 a 12 meses tras la respuesta: suspender antes se asocia a recaídas", "Usuario crónico de benzodiazepina: bajar 5 a 10 % cada 2 a 4 semanas, nunca de golpe", "Derivar: riesgo suicida, falla a 2 fármacos, consumo problemático o diagnóstico dudoso"],
    fuente: "American Family Physician 2022, leída en el original. Retiro de benzodiazepinas: guía conjunta de EE. UU. 2025, leída en el original. Las dosis son de uso habitual.",
  },
  {
    id: "mf-insomnio", tipo: "crisis", rotulos: CONTROL, titulo: "Insomnio Crónico", categoria: MENTAL,
    descripcion: "El tratamiento es la terapia cognitivo conductual para insomnio. Los remedios son un apoyo corto.",
    reconocer: ["Dificultad para iniciar o mantener el sueño, 3 noches por semana por 3 meses, con efecto en el día", "Diario de sueño por 1 a 2 semanas", "Descartar apnea: ronquidos, pausas y somnolencia diurna", "Piernas inquietas, dolor, reflujo, nicturia, depresión y ansiedad", "Fármacos y sustancias: cafeína, alcohol, corticoides, estimulantes, diuréticos en la noche"],
    actuar: ["Terapia cognitivo conductual, presencial o digital, a cualquier edad", "Restricción de sueño: limitar el tiempo en cama a lo que duerme, no menos de 5 horas, y ampliar de a poco", "Control de estímulos: cama solo para dormir. Si no duerme en 20 minutos, levantarse", "Misma hora de levantarse todos los días. La higiene del sueño sola no basta", "Fármaco solo si la terapia no resulta o no hay acceso, por 4 semanas o menos", "Zopiclona 3,75 a 7,5 mg. Mayores: 3,75 mg, y mejor evitar", "Mayores de 55 años: melatonina de liberación prolongada 2 mg, hasta 3 meses", "No usar antihistamínicos, antipsicóticos ni melatonina de liberación rápida"],
    despues: ["Control en 2 a 4 semanas con el diario de sueño", "Fijar fecha de término al indicar un hipnótico", "Uso prolongado: retirar de a poco, junto con la terapia", "Advertir: caídas, conducir y mezclar con alcohol", "Restricción de sueño: cuidado con epilepsia, bipolaridad y quienes conducen", "Derivar: sospecha de apnea, narcolepsia, conductas en el sueño o falla al tratamiento"],
    fuente: "Guía europea de insomnio 2023, leída en el original. Las dosis de zopiclona y melatonina son las de registro habitual.",
  },
  {
    id: "mf-lumbago", tipo: "crisis", rotulos: CONTROL, titulo: "Lumbago Agudo", categoria: CONSULTA,
    descripcion: "La mayoría mejora en pocas semanas. Moverse ayuda; el reposo en cama y las imágenes precoces, no.",
    reconocer: ["Agudo: menos de 4 semanas. Crónico: más de 12", "Cauda equina: retención de orina, incontinencia, anestesia en silla de montar o debilidad en ambas piernas. Derivar de inmediato", "Infección: fiebre, inmunosupresión, drogas endovenosas", "Cáncer: antecedente, baja de peso o dolor nocturno que no cede", "Fractura: trauma, osteoporosis, corticoides o adulto mayor", "Dolor de abdomen o pulsátil: aneurisma, cólico renal", "Examen neurológico y elevación de pierna recta"],
    actuar: ["Explicar el buen pronóstico y mantenerse activo", "Calor local, y kinesioterapia si se prolonga", "Ibuprofeno 400 mg cada 8 horas o naproxeno 500 mg cada 12 horas, por 5 a 10 días", "Evitar antiinflamatorios con enfermedad renal, úlcera, anticoagulantes, insuficiencia cardíaca o embarazo desde las 20 semanas", "No usar de rutina paracetamol, opioides, benzodiazepinas, pregabalina ni gabapentina", "Sin señales de alarma: no pedir imagen"],
    despues: ["Reevaluar en 2 a 4 semanas, antes si aparece debilidad o señales de alarma", "Persiste más de 8 semanas pese al tratamiento: imagen y exámenes", "Resonancia de inmediato ante cauda equina, déficit que progresa, infección o cáncer", "Buscar factores de cronicidad: miedo al movimiento, depresión, conflicto laboral", "Crónico: ejercicio, terapia cognitivo conductual y volver al trabajo"],
    fuente: "American Family Physician 2025, leída en su resumen. Las dosis de antiinflamatorios son las habituales.",
  },
  {
    id: "mf-itu", tipo: "crisis", rotulos: CONTROL, titulo: "Infección Urinaria del Adulto", categoria: CONSULTA,
    descripcion: "Cistitis en mujer sana: diagnóstico clínico y tratamiento corto. La bacteriuria sin síntomas casi nunca se trata.",
    reconocer: ["Disuria, urgencia y frecuencia, sin flujo vaginal: basta para diagnosticar cistitis", "Fiebre, dolor lumbar o vómitos: pielonefritis", "Urocultivo: hombre, embarazo, 65 años o más, recurrente, falla de tratamiento, resistencia previa o pielonefritis", "Hombre: pensar en próstata y uretritis", "Adulto mayor confuso sin síntomas urinarios: buscar otra causa", "Flujo vaginal o riesgo sexual: descartar infección de transmisión sexual"],
    actuar: ["Nitrofurantoína de liberación prolongada 100 mg cada 12 horas por 5 días. La común es cada 6 horas", "O fosfomicina 3 g, dosis única", "O cotrimoxazol 160/800 mg cada 12 horas por 3 días, solo si la resistencia local es baja", "Hombre sin fiebre: cotrimoxazol o nitrofurantoína por 7 días", "Nitrofurantoína: no con filtración menor de 30, embarazo a término ni pielonefritis", "Pielonefritis leve: ciprofloxacino 500 mg cada 12 horas por 5 a 7 días, u otro según cultivo por 7. Considerar una primera dosis endovenosa de ceftriaxona 1 g", "Síntomas leves: se puede esperar 48 horas con antiinflamatorio y receta de respaldo"],
    despues: ["Pielonefritis: control en 48 a 72 horas con el cultivo", "Hospitalizar: sepsis, vómitos, embarazo con pielonefritis, obstrucción o monorreno", "No repetir cultivo si mejoró, salvo embarazo", "Recurrente (2 en 6 meses o 3 en un año): estrógeno vaginal en posmenopausia, más líquido y profilaxis", "No tratar bacteriuria sin síntomas, salvo embarazo o antes de cirugía urológica", "Hematuria que persiste después de tratar: estudiar"],
    fuente: "American Family Physician 2024, leída en el original, e IDSA 2025 para pielonefritis, en resumen. Elegir según la resistencia de tu centro.",
  },
  {
    id: "mf-faringitis", tipo: "crisis", rotulos: CONTROL, titulo: "Faringitis Aguda", categoria: CONSULTA,
    descripcion: "Nueve de cada diez en adultos son virales. El antibiótico es para el estreptococo confirmado o muy probable.",
    reconocer: ["Tos, coriza, ronquera o úlceras: viral. No estudiar", "Usar McIsaac para decidir el test rápido", "Test negativo: cultivo en niños y adolescentes; en adultos no es necesario", "Adolescente con adenopatías posteriores, cansancio o bazo grande: mononucleosis", "Alarma: trismus, voz de papa caliente, babeo, estridor o cuello rígido. Descartar absceso o epiglotitis"],
    actuar: ["Paracetamol 1 g cada 8 horas o ibuprofeno 400 mg cada 8 horas", "Estreptococo: amoxicilina 500 mg cada 12 horas por 10 días", "O penicilina benzatina 1.200.000 UI intramuscular, dosis única", "Alergia no grave: cefadroxilo 1 g al día por 10 días", "Alergia grave: azitromicina 500 mg al día por 5 días, pidiendo cultivo por la resistencia", "No usar corticoides de rutina", "Mononucleosis: sin amoxicilina, y sin deportes de contacto por 3 a 4 semanas"],
    despues: ["Deja de contagiar a las 12 a 24 horas de antibiótico", "Reevaluar si empeora, o si sigue con síntomas 5 días después de iniciar", "No pedir test de control ni tratar contactos sanos", "Amigdalectomía: considerar con 7 episodios en un año, 5 por año en 2 años, o 3 por año en 3 años", "Dolor intenso de un lado: buscar absceso periamigdalino"],
    fuente: "American Family Physician 2024 en resumen, e IDSA 2025 para el uso de scores. Dosis: IDSA 2012, cuya parte de tratamiento aún no se actualiza.",
  },
  {
    id: "mf-cefalea", tipo: "crisis", rotulos: CONTROL, titulo: "Cefalea y Migraña", categoria: CONSULTA,
    descripcion: "Primero descartar una cefalea secundaria. Después, tratar temprano y no más de 2 días por semana.",
    reconocer: ["Alarma: inicio súbito e intenso, fiebre con cuello rígido, déficit neurológico, edema de papila", "Alarma: inicio después de los 50 años, cáncer, inmunosupresión, embarazo, anticoagulantes, trauma o cambio de patrón", "Mayor de 50 con dolor temporal o al masticar: VHS y PCR urgentes", "Migraña: pulsátil, un lado, náuseas, molesta la luz y el ruido, empeora al moverse", "Tensional: opresiva, en ambos lados, leve a moderada", "Más de 10 a 15 días al mes con analgésicos: cefalea por abuso", "Sin alarma y examen normal: no pedir imagen"],
    actuar: ["Leve a moderada: ibuprofeno 400 a 600 mg, naproxeno 500 mg o paracetamol 1 g, apenas empieza", "Moderada a severa, o si falla: sumatriptán 50 a 100 mg más naproxeno 500 mg", "Sumatriptán: se puede repetir a las 2 horas, máximo 200 mg al día", "Triptanes: no con cardiopatía isquémica, ataque cerebrovascular previo, hipertensión no controlada ni embarazo", "Náuseas: metoclopramida 10 mg", "No usar opioides", "Preventivo desde 4 días al mes o si limita mucho: propranolol 40 a 160 mg al día, o amitriptilina 10 a 50 mg en la noche", "Propranolol: no con asma. Valproato y topiramato: no en mujer que pueda embarazarse"],
    despues: ["Diario de cefalea: días, gatillantes y remedios usados", "Analgésicos: máximo 2 días por semana", "Evaluar el preventivo a los 2 a 3 meses con dosis plena", "Meta: la mitad de los días con dolor. Mantener 6 a 12 meses", "Migraña con aura: no usar anticonceptivos con estrógeno", "Derivar: señales de alarma, falla a 2 preventivos, cefalea en racimos o diagnóstico dudoso"],
    fuente: "American College of Physicians 2025 e International Headache Society 2024 (dosis de la crisis, leídas en el original). Las dosis de los preventivos son las habituales.",
  },
  {
    id: "mf-prenatal", tipo: "crisis", rotulos: CONTROL, titulo: "Control Prenatal", categoria: PREV,
    descripcion: "Lo más importante ocurre temprano: fechar bien, detectar riesgo y partir ácido fólico y aspirina cuando corresponde.",
    reconocer: ["Primer control antes de las 10 semanas: fecha, antecedentes, fármacos, ánimo, violencia, tabaco y alcohol", "Exámenes: grupo y Rh con Coombs indirecto, hemograma, glicemia, urocultivo, VIH, sífilis, hepatitis B y Chagas", "Ecografía de 11 a 14 semanas y de 20 a 24", "Riesgo de preeclampsia: usar el score del pack de ginecología", "Cada control: presión, peso, altura uterina, latidos, movimientos y edema", "Alto riesgo: diabetes, hipertensión, embarazo múltiple, cesárea previa, parto prematuro o pérdida previa"],
    actuar: ["Ácido fólico 0,4 mg al día, desde antes del embarazo hasta las 12 semanas. 4 a 5 mg si hubo defecto del tubo neural o usa anticonvulsivantes", "Hierro según hemograma", "Aspirina 81 a 100 mg en la noche si hay riesgo de preeclampsia: entre las 12 y 28 semanas, idealmente antes de las 16", "Prueba de tolerancia a la glucosa: 24 a 28 semanas", "Rh negativo no sensibilizada: inmunoglobulina anti-D 300 mcg a las 28 semanas", "Bacteriuria sin síntomas: sí se trata", "Vacunas: influenza en cualquier etapa y coqueluche (dTpa) desde las 28 semanas", "Estreptococo grupo B: cultivo entre las 36 y 37 semanas y 6 días"],
    despues: ["Sin riesgo: 8 a 9 controles bien dirigidos dan los mismos resultados que el esquema clásico", "Repetir sífilis, VIH y hemograma en el segundo y tercer trimestre", "Consultar de inmediato: sangrado, pérdida de líquido, dolor, cefalea intensa, visión borrosa o menos movimientos", "Evitar: retinoides, losartán, enalapril, valproato, warfarina y antiinflamatorios desde las 20 semanas", "Derivar a alto riesgo ante cualquier factor nuevo", "Puerperio: lactancia, ánimo, anticoncepción y presión", "Recién nacido: nirsevimab contra VRS según campaña"],
    fuente: "ACOG 2025 (número de controles) y USPSTF (aspirina y ácido fólico), en resúmenes. Vacunas: calendario MINSAL 2026, leído en el original. El resto es práctica habitual: seguir el programa de tu centro.",
  },
  {
    id: "mf-anticoncepcion", tipo: "crisis", rotulos: CONTROL, titulo: "Anticoncepción", categoria: PREV,
    descripcion: "El mejor método es el que la persona elige con buena información. DIU e implante son los más efectivos.",
    reconocer: ["Preferencias, deseo de embarazo, experiencias previas y riesgo de infecciones", "Medir la presión antes de indicar estrógenos. No se necesita examen ginecológico, salvo para DIU", "Embarazo poco probable: hasta 7 días desde el inicio de la regla, sin relaciones, uso correcto de un método, o puerperio reciente", "Preguntar: migraña con aura, trombosis, tabaco, lactancia, cáncer de mama y fármacos", "Rifampicina y algunos anticonvulsivantes bajan el efecto de pastillas e implante"],
    actuar: ["Se puede iniciar cualquier día si el embarazo es poco probable, con condón por 7 días", "Implante de etonogestrel: 5 años. DIU de cobre: 10 años. DIU hormonal de 52 mg: 5 a 8 años según registro", "Inyectable de medroxiprogesterona 150 mg cada 3 meses", "Solo progestina: opción en lactancia y cuando no puede usar estrógeno", "No usar estrógeno: migraña con aura, trombosis, 35 años o más fumando 15 o más cigarrillos, presión de 160/100 o más", "No usar estrógeno: cáncer de mama, cardiopatía isquémica, ataque cerebrovascular o primeros 21 días posparto", "Emergencia: levonorgestrel 1,5 mg lo antes posible, hasta 3 días y con menor efecto hasta 5", "Emergencia: ulipristal 30 mg o DIU de cobre hasta 5 días. El DIU es lo más efectivo", "Condón siempre para prevenir infecciones"],
    despues: ["No requiere controles de rutina: volver cuando lo necesite", "Con estrógeno: medir la presión al control", "Sangrado irregular en los primeros 3 meses es frecuente. Antiinflamatorio por 5 a 7 días si molesta", "Pastilla olvidada: tomarla apenas se acuerde. Con 2 o más, condón por 7 días", "Consultar: dolor de pierna, dolor torácico, cefalea intensa o visión alterada", "Tras anticoncepción de emergencia: test de embarazo si la regla no llega en 3 semanas"],
    fuente: "CDC 2024, criterios de elegibilidad y recomendaciones de uso, leídas en parte en el original. Duración del implante: ISP 2026 (Implanon NXT). La de los DIU depende del producto registrado en Chile.",
  },
  {
    id: "mf-mayor", tipo: "crisis", rotulos: CONTROL, titulo: "Adulto Mayor: Evaluación y Caídas", categoria: PREV,
    descripcion: "La función importa más que la lista de enfermedades. Una caída es un síntoma que se estudia.",
    reconocer: ["Funcionalidad: vestirse, bañarse, comer, trasladarse, manejar dinero y remedios", "Tres preguntas: ¿cayó este año?, ¿se siente inestable?, ¿tiene miedo a caer?", "Velocidad de marcha de 0,8 metros por segundo o menos, o más de 15 segundos en levantarse y caminar 3 metros: mayor riesgo", "Memoria, ánimo, visión, audición, continencia, peso y redes de apoyo", "Presión acostado y de pie", "Revisar todos los fármacos, incluidos los sin receta", "Preguntar por maltrato y por sobrecarga del cuidador"],
    actuar: ["Ejercicio de equilibrio y fuerza 3 o más veces por semana: es lo que más previene caídas", "Reducir fármacos que causan caídas: benzodiazepinas, hipnóticos, antipsicóticos, tricíclicos y exceso de antihipertensivos", "Evitar: antiinflamatorios prolongados, glibenclamida, antihistamínicos sedantes y anticolinérgicos", "Casa segura: luz, alfombras, barras en el baño y calzado firme", "Corregir visión y audición", "Densitometría en mujeres desde los 65 años. Tratar osteoporosis si hubo fractura por caída simple", "Vacunas: influenza, neumocócica desde los 65 años y COVID-19 según campaña"],
    despues: ["Examen preventivo del adulto mayor una vez al año", "Dos o más caídas, lesión o desmayo: evaluación completa y derivar si hace falta", "Suspender fármacos de a uno, y las benzodiazepinas de a poco", "Metas menos estrictas de presión y glicemia si es frágil", "Baja de peso de 5 % en un año: estudiar", "Conversar voluntades anticipadas y registrar a quien lo represente"],
    fuente: "Guía mundial de caídas 2022, leída en resúmenes, y criterios de Beers 2023 (por conocimiento general). Vacunas: calendario MINSAL 2026.",
  },
  {
    id: "mf-tabaco", tipo: "crisis", rotulos: CONTROL, titulo: "Dejar de Fumar", categoria: PREV,
    descripcion: "Fármaco más consejería es mejor que cualquiera por separado. Fallar un intento es parte del proceso.",
    reconocer: ["Preguntar a todos si fuman, en cada consulta. Incluir vapeadores", "Fagerström, intentos previos y qué funcionó", "Motivación: ofrecer ayuda aunque no se sienta listo", "Buscar depresión, ansiedad y consumo de alcohol", "Convulsiones, trastorno alimentario o embarazo: cambian el fármaco"],
    actuar: ["Fijar una fecha en las próximas 2 semanas y avisar a la familia", "Vareniclina: 0,5 mg al día por 3 días, 0,5 mg cada 12 horas del día 4 al 7, y luego 1 mg cada 12 horas. 12 semanas. Partir una semana antes", "O nicotina combinada: parche más chicle o pastilla", "Parche: 21 mg al día si fuma más de 10 cigarrillos, 14 mg si fuma menos. Bajar de a poco", "Chicle o pastilla de 2 o 4 mg cuando haya ansiedad, hasta 10 a 12 al día", "O bupropión: 150 mg al día por 3 días, y luego 150 mg cada 12 horas. No con convulsiones, bulimia o anorexia", "Vareniclina: bajar la dosis con filtración menor de 30. Causa náuseas y sueños vívidos", "Embarazo: consejería como primera opción"],
    despues: ["Contacto en la primera semana después de dejarlo, y luego mensual", "Recaída: revisar qué pasó y fijar nueva fecha, sin culpar", "Quien lo dejó con vareniclina puede completar otras 12 semanas", "Anticipar aumento de peso y ánimo bajo", "Revisar fármacos: al dejar de fumar suben los niveles de clozapina, olanzapina y teofilina", "Cesación es GES desde los 25 años, con dependencia alta: confirmar los criterios vigentes"],
    fuente: "Guía VA/DoD 2026 de tabaco, dosis leídas en el original. GES: decreto vigente desde diciembre de 2025, según fuentes secundarias.",
  },
  {
    id: "mf-diu", titulo: "Inserción de DIU", categoria: PROC,
    descripcion: "Se puede insertar cualquier día del ciclo si el embarazo es poco probable. Ofrecer siempre manejo del dolor.",
    indicaciones: ["Anticoncepción de larga duración, incluso en adolescentes y nulíparas", "Anticoncepción de emergencia hasta 5 días: DIU de cobre", "Sangrado menstrual abundante: DIU hormonal de 52 mg"],
    contraindicaciones: ["Embarazo", "Cervicitis purulenta, clamidia o gonorrea activas, o infección pélvica actual", "Cavidad uterina deformada", "Sangrado vaginal sin estudiar, o cáncer de cuello o endometrio", "Hormonal: cáncer de mama actual. De cobre: enfermedad de Wilson"],
    preparacion: ["Consejería: sangrado, dolor, duración, expulsión y retiro", "Consentimiento. Descartar embarazo", "Test de clamidia y gonorrea el mismo día si hay riesgo, sin retrasar la inserción", "Antiinflamatorio 30 a 60 minutos antes. Lidocaína tópica o bloqueo paracervical pueden reducir el dolor", "Misoprostol no se usa de rutina", "No se necesita antibiótico preventivo"],
    tecnica: ["Examen bimanual: tamaño y posición del útero", "Espéculo, limpiar el cuello con antiséptico", "Pinzar el cuello y traccionar suave para alinear el útero", "Histerometría: en general, entre 6 y 9 cm. Detenerse si no pasa con suavidad", "Cargar el DIU y ajustar el tope según el largo medido", "Insertar hasta el fondo según el sistema del fabricante, sin forzar", "Retirar el insertor y cortar los hilos a 3 cm", "Vigilar reacción vagal unos minutos"],
    postoperatorio: ["Hormonal insertado después del día 7 del ciclo: condón por 7 días. El de cobre protege de inmediato", "Antiinflamatorio para el dolor de los primeros días", "Anotar tipo, fecha de inserción y de cambio", "Control si lo desea, o si no palpa los hilos", "Consultar: fiebre, dolor intenso, flujo con mal olor o atraso menstrual"],
    complicaciones: ["Expulsión, más frecuente el primer año", "Perforación, cerca de 1 en 1.000", "Infección pélvica, sobre todo en los primeros 20 días", "Reacción vagal", "Sangrado o dolor mayores con el de cobre", "Embarazo con DIU: descartar ectópico"],
    fuente: "CDC 2024, leída en parte en el original: dolor, tamizaje, misoprostol y condón de respaldo. La técnica sigue el procedimiento habitual: prima el instructivo del dispositivo.",
  },
  {
    id: "mf-implante", titulo: "Implante Anticonceptivo", categoria: PROC,
    descripcion: "Debe quedar justo bajo la piel y palpable. Si no se palpa, no se da por insertado.",
    indicaciones: ["Anticoncepción de larga duración, también en lactancia y posparto inmediato", "Cuando no puede usar estrógeno"],
    contraindicaciones: ["Embarazo", "Cáncer de mama u otro sensible a hormonas", "Trombosis venosa activa", "Tumor hepático actual o previo, o enfermedad hepática grave", "Sangrado vaginal sin estudiar", "Fármacos que bajan su efecto: rifampicina y algunos anticonvulsivantes"],
    preparacion: ["Consejería: el sangrado irregular es lo más frecuente y la primera causa de retiro", "Consentimiento. Descartar embarazo", "Acostada, brazo no dominante flexionado y con la mano hacia la cabeza", "Punto: cara interna del brazo, sobre el tríceps, a 8 a 10 cm del epicóndilo medial y 3 a 5 cm por debajo del surco", "Marcar también un punto guía 5 cm más arriba", "Lidocaína al 1 %, 2 mL bajo la piel en el trayecto"],
    tecnica: ["Técnica aséptica. Comprobar que la varilla está en la aguja", "Estirar la piel hacia el codo", "Puncionar con ángulo menor de 30°, solo la punta", "Bajar el aplicador a horizontal y avanzar levantando la piel, siempre superficial", "Introducir la aguja completa", "Presionar el seguro y deslizar hasta el tope para liberar la varilla", "Palpar ambos extremos y que la paciente también lo palpe", "Vendaje compresivo"],
    postoperatorio: ["Insertado después del día 5 del ciclo: condón por 7 días", "Vendaje compresivo 24 horas y parche 3 a 5 días", "Entregar tarjeta con fecha, brazo y vencimiento a los 5 años", "Sangrado que molesta: antiinflamatorio 5 a 7 días o anticonceptivo combinado si puede usarlo", "No se palpa: condón, y ecografía de alta frecuencia o radiografía del brazo"],
    complicaciones: ["Hematoma, dolor o infección", "Inserción profunda, con lesión de nervio o vaso", "Migración, muy rara", "Retiro difícil: si no se palpa, no explorar a ciegas y derivar", "Embarazo no detectado al insertar"],
    fuente: "Folleto profesional de Implanon NXT aprobado por el ISP en 2026, que amplió la duración de 3 a 5 años, y CDC 2024 para el sangrado. Otros implantes tienen otra duración.",
  },
  {
    id: "mf-infiltracion", titulo: "Infiltración de Hombro y Rodilla", categoria: PROC,
    descripcion: "Alivia por semanas, no cura. Si hay duda de infección, primero se punciona y se estudia el líquido.",
    indicaciones: ["Rodilla: artrosis con brote de dolor que no cede con ejercicio y analgésicos", "Hombro: dolor subacromial o capsulitis adhesiva, junto con kinesioterapia", "Como prueba diagnóstica con anestésico"],
    contraindicaciones: ["Infección de la articulación, de la piel o sistémica", "Fractura", "Alergia al anestésico o al corticoide", "Prótesis en esa articulación", "Relativas: anticoagulación y diabetes descompensada", "Menos de 3 meses desde la anterior en el mismo sitio, o cirugía próxima en esa articulación"],
    preparacion: ["Consentimiento. Preguntar por diabetes, anticoagulantes y alergias", "Triamcinolona o metilprednisolona, 20 mg. Dosis de 40 mg no mostraron ser mejores", "Rodilla: agregar lidocaína al 1 %, 3 a 4 mL. Subacromial: 4 a 6 mL", "Aguja de 25 G, de 4 a 5 cm. Más gruesa si se va a aspirar líquido", "Marcar el punto, limpiar con clorhexidina y no volver a tocar"],
    tecnica: ["Rodilla: acostado, rodilla extendida o levemente flexionada", "Rodilla: entrar por lateral, a nivel del borde superior de la rótula, hacia atrás de ella", "Subacromial: sentado, brazo colgando y relajado", "Subacromial: entrar 1 a 2 cm bajo el borde posterolateral del acromion, hacia adelante y arriba", "Aspirar antes de inyectar. Líquido turbio: no infiltrar y enviar a estudio", "Debe entrar sin resistencia. Si la hay, retirar un poco: puede estar en el tendón", "Retirar, comprimir y mover la articulación con suavidad"],
    postoperatorio: ["Reposo relativo 24 a 48 horas y frío local", "Puede doler más los primeros 2 días", "Diabetes: la glicemia sube por varios días. Controlarla más seguido", "Consultar de inmediato: fiebre, calor o dolor creciente después de 48 horas", "Intervalo mínimo de 3 meses. Más frecuente se asocia a pérdida de cartílago"],
    complicaciones: ["Artritis séptica, rara y grave", "Aumento transitorio del dolor", "Atrofia o cambio de color de la piel", "Rotura de tendón", "Enrojecimiento facial y alza de glicemia", "Reacción vagal"],
    fuente: "American Family Physician 2023, leída en el original: dosis, volúmenes, intervalo y contraindicaciones. Los puntos de entrada son los habituales.",
  },
  {
    id: "mf-una", titulo: "Uña Encarnada", categoria: PROC,
    descripcion: "Retirar el borde lateral de la uña y cauterizar la matriz con fenol es lo que menos recidiva. El antibiótico casi nunca hace falta.",
    indicaciones: ["Dolor, supuración o granuloma que no mejora con medidas simples", "Recurrencia", "Leve: primero baños tibios de 10 a 20 minutos, algodón bajo el borde y calzado ancho"],
    contraindicaciones: ["Enfermedad arterial de la pierna: palpar pulsos antes", "Trastorno de coagulación", "Alergia al anestésico", "Diabetes mal controlada (relativa)", "Fenol: contraindicado si la paciente o alguien del equipo está embarazada"],
    preparacion: ["Consentimiento. Avisar que la uña quedará más angosta", "Bloqueo digital con lidocaína al 1 o 2 %: 1 a 2 mL por lado, sin pasar la dosis máxima", "Esperar 5 a 10 minutos y comprobar la anestesia", "Con adrenalina 1:100.000 a 200.000 es segura en dedos si la circulación es normal", "Limpiar con povidona o clorhexidina"],
    tecnica: ["Separar la cutícula y el borde de la uña con un elevador o pinza", "Cortar recto desde la punta hacia la cutícula, sin cortar el pliegue. Retirar 25 a 30 % del ancho", "Tomar el fragmento y sacarlo en línea recta, con su raíz", "Revisar que no quede ningún resto en el surco", "Hemostasia: el campo debe quedar seco", "Fenol al 80 a 88 % solo en la matriz, con tórula casi seca: 3 aplicaciones de 30 segundos", "Lavar con alcohol al 70 % o suero", "Vaselina y vendaje cómodo"],
    postoperatorio: ["Pie en alto el primer día y analgésico simple", "Desde las 24 a 48 horas: agua tibia, vaselina y gasa limpia varias veces al día, por 1 a 3 semanas", "Con fenol puede haber secreción clara por hasta 5 a 6 semanas", "Antibiótico solo si hay celulitis", "Prevenir: cortar recto, no muy corto, y calzado ancho"],
    complicaciones: ["Recidiva, menor de 5 % con fenol", "Espícula de uña por matriz incompleta", "Infección", "Quemadura por fenol en la piel vecina", "Isquemia si se deja un torniquete: retirarlo siempre"],
    fuente: "American Family Physician 2019 y 2009, leídas en el original. El artículo de 2019 no recomienda torniquete.",
  },
];

// Fichas compartidas, con la categoría de este pack.
const COMPARTIDAS = [de(FICHAS_MI, "mi-nac"), de(FICHAS_URG, "ur-anafilaxia")].map((f) => ({ ...f, categoria: CONSULTA }));

const deTipo = (cat) => NUEVAS.filter((f) => f.categoria === cat);
export const CIRUGIAS = [...deTipo(CRON), ...deTipo(MENTAL), ...deTipo(CONSULTA), ...COMPARTIDAS, ...deTipo(PREV), ...deTipo(PROC)];

export const TEMAS = [
  { id: "cronicos", label: "Crónicos", subtopics: ["Hipertensión resistente", "Insulinización en atención primaria", "Obesidad: tratamiento actual", "Artrosis"] },
  { id: "mental", label: "Salud mental", subtopics: ["Riesgo suicida en la consulta", "Consumo problemático de alcohol", "Retiro de benzodiazepinas", "Duelo"] },
  { id: "mujer", label: "Mujer", subtopics: ["Tamizaje de cáncer cervicouterino y de mama", "Menopausia y terapia hormonal", "Flujo vaginal", "Violencia de pareja"] },
  { id: "nino", label: "Niño y adolescente", subtopics: ["Control de niño sano", "Lactancia materna", "Anemia y hierro en el lactante", "Consulta del adolescente"] },
  { id: "mayor", label: "Adulto mayor", subtopics: ["Deterioro cognitivo y demencia", "Polifarmacia y desprescripción", "Osteoporosis", "Cuidados paliativos en domicilio"] },
  { id: "prevencion", label: "Prevención", subtopics: ["Tamizaje de cáncer de colon", "Vacunas del adulto", "Entrevista motivacional", "Ejercicio como tratamiento"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: SCORES, cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de medicina familiar",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de medicina familiar", preparacion: "📋 Preparación", tecnica: "🔧 Técnica", despues: "🛌 Cuidados posteriores" },
};
