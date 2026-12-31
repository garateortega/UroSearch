// ============================================================
// PACK DE PSIQUIATRÍA INFANTIL Y DEL ADOLESCENTE — CONTENIDO DE LA BIBLIOTECA
// Scores, fichas y temas, cada uno con su fuente. No cambiar una dosis sin citar una
// fuente nueva. Cada fármaco va con edad mínima y tope; «fuera de registro» indica que
// el folleto de la FDA no aprueba ese uso a esa edad. Fuera por licencia: M-CHAT,
// Vanderbilt, CRAFFT, PSC-17 y Columbia.
// ============================================================
import { SCORES as SCORES_PSI } from "../psiquiatria/contenido";

const de = (lista, id) => lista.find((x) => x.id === id);
const URG = "Urgencias", NEURO = "Neurodesarrollo", ANIMO = "Ánimo, ansiedad y conducta", OTROS = "Sueño, esfínteres y consumo", ESP = "Situaciones especiales";
const CONTROL = ["🔎 Evaluar", "💊 Tratar", "📅 Controlar"];

// Mediana del IMC (kg/m²) de la OMS 2007, cada 6 meses: la primera es a los 61 meses
// y las demás desde los 66 hasta los 228. Entre dos puntos se interpola.
const MEDIANA_IMC = {
  hombre: [15.26, 15.26, 15.31, 15.38, 15.48, 15.6, 15.74, 15.89, 16.05, 16.23, 16.44, 16.68, 16.94, 17.22, 17.53, 17.87, 18.23, 18.61, 19.0, 19.39, 19.77, 20.14, 20.5, 20.83, 21.14, 21.44, 21.71, 21.96, 22.19],
  mujer: [15.24, 15.25, 15.27, 15.32, 15.4, 15.52, 15.68, 15.87, 16.1, 16.34, 16.61, 16.91, 17.25, 17.61, 18.0, 18.4, 18.8, 19.19, 19.56, 19.91, 20.21, 20.48, 20.7, 20.89, 21.04, 21.16, 21.26, 21.35, 21.43],
};
export function medianaImc(meses, mujer) {
  const t = MEDIANA_IMC[mujer ? "mujer" : "hombre"], m = Math.min(228, Math.max(61, meses));
  if (m <= 66) return t[0] + ((t[1] - t[0]) * (m - 61)) / 5;
  const i = Math.min(t.length - 2, Math.floor((m - 60) / 6)), desde = 60 + i * 6;
  return t[i] + ((t[i + 1] - t[i]) * (m - desde)) / 6;
}
const imc = ({ peso, talla }) => peso / Math.pow(talla / 100, 2);
export const porcentajeMediana = (d) => Math.round((imc(d) / medianaImc(d.anos * 12 + d.meses, d.mujer)) * 1000) / 10;
const con1 = (n) => n.toFixed(1).replace(".", ",");

const ASQ = [["No", 0], ["Sí", 1], ["No quiere responder", 1]];

export const SCORES = [
  {
    id: "asq", nombre: "ASQ", desc: "Detección de riesgo suicida, desde los 8 años", tipo: "grupos", sinPuntos: true,
    grupos: [
      ["1. En las últimas semanas, ¿ha deseado estar muerto?", ASQ, "Preguntar a solas, sin los padres en la sala"],
      ["2. En las últimas semanas, ¿ha sentido que usted o su familia estarían mejor si estuviera muerto?", ASQ],
      ["3. En la última semana, ¿ha estado pensando en suicidarse?", ASQ],
      ["4. ¿Alguna vez ha intentado suicidarse?", ASQ, "Si dice que sí: cómo y cuándo"],
      ["5. ¿Está pensando en suicidarse en este momento?", [["No se preguntó: 1 a 4 fueron «No»", 0], ["No", 0], ["Sí", 1]], "Hacerla solo si alguna anterior fue «Sí» o no quiso responder"],
    ],
    resultado: (sel) => (sel[4] === 2 || sel.slice(0, 4).some((v) => v > 0) ? "Positivo" : "Negativo"),
    interpretar: (_, p, sel) => sel[4] === 2 ? "Riesgo inminente. No dejarlo solo, retirar objetos peligrosos y evaluación de salud mental completa ahora"
      : p.slice(0, 4).some((v) => v > 0) ? (sel[4] === 0 ? "Falta hacer la pregunta 5. No puede irse sin una evaluación de seguridad" : "Riesgo identificado, no inminente. No puede irse sin una evaluación breve de seguridad hoy")
        : "No requiere intervención por el tamizaje. El juicio clínico siempre manda sobre un resultado negativo",
    fuente: "Instituto Nacional de Salud Mental de EE. UU., versión oficial en español, dominio público. Es una puerta de entrada: no predice ni reemplaza la entrevista. Línea de apoyo en Chile: *4141.",
  },
  {
    id: "mbmi", nombre: "Porcentaje de la mediana de IMC", desc: "Gravedad de la desnutrición, de 5 a 19 años", tipo: "numeros",
    campos: [
      { id: "peso", label: "Peso", unidad: "kg", min: 8, max: 200 }, { id: "talla", label: "Talla", unidad: "cm", min: 80, max: 210 },
      { id: "anos", label: "Edad: años cumplidos", min: 5, max: 19 }, { id: "meses", label: "Edad: meses sobre los años cumplidos", min: 0, max: 11 },
    ],
    opciones: [{ id: "mujer", label: "Mujer" }],
    calcular: (d) => porcentajeMediana(d),
    interpretar: (n, d) => `% de la mediana. IMC ${con1(imc(d))}, mediana para su edad ${con1(medianaImc(d.anos * 12 + d.meses, d.mujer))}. ${n < 70 ? "Menos de 70 %: riesgo alto, hospitalizar" : n <= 80 ? "70 a 80 %: riesgo intermedio. Revisar pulso, presión, temperatura, electrolitos y ECG hoy" : "Más de 80 %: riesgo bajo por peso. Una baja rápida o signos vitales alterados también son graves"}`,
    fuente: "Medianas de la Organización Mundial de la Salud 2007. Cortes de la guía británica MEED, leída en un resumen; esa guía usa tablas inglesas, puede variar unos puntos. Comparar siempre con el peso y la curva previos del paciente.",
  },
  de(SCORES_PSI, "phq9"), de(SCORES_PSI, "gad7"), de(SCORES_PSI, "catatonia"), de(SCORES_PSI, "aims"), de(SCORES_PSI, "qtc"),
];

export const CIRUGIAS = [
  // ─── Urgencias ───
  {
    id: "pi-suicidio", tipo: "crisis", titulo: "Riesgo Suicida y Autolesiones", categoria: URG,
    descripcion: "Hablar a solas con el niño o adolescente y después con su familia. Preguntar no provoca la idea.",
    reconocer: ["Explicar al inicio qué queda en privado y qué no: si hay riesgo, se avisa a un adulto", "ASQ desde los 8 años. En menores, evaluación clínica completa", "Ideas, plan, método, acceso, intentos previos y qué esperaba que pasara", "Autolesión sin intención de morir: función, frecuencia y métodos. También aumenta el riesgo", "Buscar: acoso escolar o digital, abuso, violencia, consumo, conflicto familiar, orientación o identidad no aceptada, suicidio cercano", "Psicosis, depresión, impulsividad, insomnio", "Evaluar si el adulto a cargo puede cuidarlo y si el hogar es seguro"],
    actuar: ["Intento reciente o pensamiento actual: no dejarlo solo, observación y objetos peligrosos fuera", "Tratar la lesión o intoxicación primero, sin castigar ni sermonear", "Evaluación por un profesional con experiencia en niños y adolescentes", "Plan de seguridad escrito con él y su familia: señales, qué ayuda, a quién llamar", "Pedir a la familia guardar con llave fármacos, armas, cuerdas y productos tóxicos", "Hospitalizar: riesgo inminente, psicosis, intento grave, o falta de un adulto que lo proteja", "Sospecha de maltrato: activar protección el mismo día", "No decidir el alta por un puntaje"],
    despues: ["Contacto dentro de 48 horas si persiste la preocupación", "Hospitalizado en pediatría: visita diaria conjunta con salud mental", "Con acuerdo, avisar al colegio y planificar la vuelta", "Tratar la causa: terapia dialéctico conductual o cognitivo conductual", "Entregar *4141, gratuito, las 24 horas", "Registrar lo preguntado, lo acordado y quién queda a cargo"],
    fuente: "NICE NG225 (2022) y ASQ del Instituto Nacional de Salud Mental de EE. UU., leídas en el original. Criterios de hospitalización y tipo de terapia: práctica habitual.",
  },
  {
    id: "pi-agitacion", tipo: "crisis", titulo: "Agitación en Urgencia", categoria: URG,
    descripcion: "Buscar por qué ahora. Hambre, dolor, ruido o miedo se resuelven sin fármacos.",
    reconocer: ["Dolor, hipoglicemia, hipoxia, infección, delirium, intoxicación, convulsión, catatonia", "Manía y psicosis son raras antes de la adolescencia: pensar primero en causa médica, autismo o trauma", "Autismo: dolor dental, constipación, oído, sobrecarga de luz o ruido", "¿Se saltó sus fármacos de siempre por estar en urgencia?", "Preguntar a los padres qué lo calma y a qué reaccionó mal antes"],
    actuar: ["Lugar tranquilo, una sola voz, frases cortas, a su altura. Ofrecer comida, agua y su objeto preferido", "Primero su propio fármaco: dosis pendiente o media dosis extra", "Vía oral siempre que se pueda", "Leve o ansiedad: difenhidramina 1 mg/kg oral o intramuscular, 12,5 a 50 mg", "Moderada: lorazepam 0,05 a 0,1 mg/kg, 0,5 a 2 mg. Tope diario 4 mg en niños y 6 a 8 mg en adolescentes", "Moderada o severa: olanzapina 2,5 a 10 mg oral. Intramuscular, la mitad o un cuarto", "Con antecedente psiquiátrico: risperidona 0,25 a 1 mg oral", "Severa: haloperidol 0,05 a 0,1 mg/kg, 0,5 a 5 mg oral. Intramuscular, la mitad. Se puede sumar lorazepam", "Nunca olanzapina y benzodiazepina inyectables con menos de 1 hora entre ellas", "Delirium: no usar benzodiazepinas ni difenhidramina", "Autismo o discapacidad intelectual: ambas pueden agitarlo más", "Contención física: último recurso, breve, nunca boca abajo"],
    despues: ["Saturación, pulso, presión y conciencia cada 15 minutos la primera hora", "ECG si recibió antipsicótico, apenas se pueda", "Haloperidol: vigilar distonía", "Si no cede, repetir el mismo fármaco antes de sumar otros", "Conversar con el niño y la familia sobre lo ocurrido", "Registrar motivo, hora, dosis y controles"],
    fuente: "Consenso BETA pediátrico de la Asociación Americana de Psiquiatría de Emergencia 2019 (doi.org/10.5811/westjem.2019.1.41344), leído en PubMed. La dosis por kilo de haloperidol es la de la corrección publicada. Todas estas dosis son consenso de expertos. Controles cada 15 minutos: uso habitual.",
  },
  {
    id: "pi-catatonia", tipo: "crisis", titulo: "Catatonia", categoria: URG,
    descripcion: "Se confunde con conducta o con regresión del autismo. Buscar siempre una causa médica.",
    reconocer: ["3 o más de 12 signos: usar el score de catatonia", "En autismo: cambio nuevo y claro. Lentitud, se queda pegado, deja de comer o hablar, posturas", "Encefalitis autoinmune: inicio en menos de 12 semanas, convulsiones, movimientos anormales, fiebre, disautonomía", "Otras causas: lupus, genéticas, metabólicas, psicosis, ánimo, drogas", "Maligna: fiebre, presión y pulso inestables, rigidez", "Estudio: sangre, creatinquinasa, hierro, tóxicos, resonancia, electroencefalograma y punción lumbar"],
    actuar: ["Hospitalizar, con oxígeno, aspiración y saturación continua", "Prueba: lorazepam 0,05 mg/kg endovenoso lento, máximo 2 mg", "Intramuscular u oral: 0,1 mg/kg, máximo 2 mg", "Reevaluar antes de 30 minutos. Positiva si los signos bajan a la mitad", "Negativa con sospecha alta: repetir", "Seguir con lorazepam repartido en el día y subir según respuesta y sedación", "Maligna o sin respuesta: UCI y terapia electroconvulsiva", "Evitar antipsicóticos mientras se estudia", "Depresión respiratoria: apoyo ventilatorio; flumazenil 0,01 mg/kg, máximo 0,2 mg"],
    despues: ["Medir signos y sedación al menos cada día", "Hidratación, nutrición, trombosis y piel", "Tratar la causa", "Bajar el lorazepam lento: recae con facilidad", "Explicar a la familia que no lo hace a propósito"],
    fuente: "Guía clínica del Hospital Infantil de Vanderbilt 2025 y Asociación Británica de Psicofarmacología 2023, leídas en el original.",
  },
  {
    id: "pi-psicosis", tipo: "crisis", rotulos: CONTROL, titulo: "Primer Episodio Psicótico", categoria: URG,
    descripcion: "Muy raro antes de los 13 años. Descartar causa médica, drogas, trauma y autismo.",
    reconocer: ["Oír voces no siempre es psicosis: en niños puede ser ansiedad, trauma, duelo o inicio del sueño", "A favor: baja en el colegio, aislamiento, pensamiento desorganizado, conducta extraña", "Alerta médica: inicio brusco, convulsiones, fiebre, movimientos anormales, desorientación, regresión", "Drogas, corticoides y estimulantes", "Basal: peso, talla, cintura, presión, glicemia o hemoglobina glicosilada, lípidos, prolactina, hemograma, función hepática y renal", "ECG si se hospitaliza o hay riesgo cardíaco. Imagen y electroencefalograma según el caso"],
    actuar: ["Aripiprazol, 13 a 17 años: 2 mg al día y subir a 10 mg. Tope 30 mg", "Risperidona, 13 a 17 años: 0,5 mg al día y subir a 3 mg. Rango 1 a 6 mg, pero sobre 3 mg no hay más beneficio", "Quetiapina, 13 a 17 años: 25 mg cada 12 horas y subir a 400 mg al día. Tope 800 mg", "Lurasidona, 13 a 17 años: 40 mg al día con comida. Tope 80 mg", "Olanzapina, 13 a 17 años: 2,5 a 5 mg y subir a 10 mg. Dejarla para después por el aumento de peso", "Menores de 13 años: fuera de registro, solo especialista", "Probar 4 a 6 semanas en dosis óptima", "Falla de 2, con 6 a 8 semanas cada uno: clozapina en centro especializado", "Siempre junto a intervención familiar, terapia cognitivo conductual y apoyo escolar", "No usar dosis de carga ni dos antipsicóticos"],
    despues: ["Peso: cada semana por 6 semanas, a las 12 y luego cada 6 meses. En curva", "Presión, pulso, glicemia, lípidos y prolactina: a las 12 semanas y luego cada 6 meses", "Talla y cintura cada 6 meses", "Distonía y acatisia: más frecuentes que en adultos", "Riesgo suicida en cada control", "Esquizofrenia es GES: ingresar la sospecha"],
    fuente: "NICE CG155, leída en el original. Dosis: folletos FDA. El límite de 3 mg de risperidona y la mayor frecuencia de efectos motores: conocimiento general.",
  },
  {
    id: "pi-anorexia-riesgo", tipo: "crisis", titulo: "Anorexia con Riesgo Vital", categoria: URG,
    descripcion: "El pulso, la presión y la velocidad de la baja pesan más que verse bien. Los exámenes pueden ser normales.",
    reconocer: ["Menos de 70 % de la mediana de IMC: usar el score", "Baja de 1 kg o más por semana por 2 semanas, a cualquier peso", "Pulso menor de 40 en vigilia. Muchos centros hospitalizan bajo 50 de día o 45 de noche", "Síncope, o caída de la presión de más de 20 mmHg al pararse", "Temperatura timpánica menor de 35,5 °C", "QT prolongado o arritmia. Potasio, fósforo o glicemia bajos", "Rechaza agua o comida, purga a diario, o riesgo suicida", "No puede pararse desde el suelo sin usar los brazos"],
    actuar: ["Hospitalizar en pediatría con salud mental. Monitor si el pulso o el ECG están alterados", "ECG, glicemia, electrolitos, fósforo, magnesio, función renal y hepática, hemograma", "Tiamina antes de realimentar", "Partir en general con 1.400 calorías al día y subir con nutrición. Partir muy bajo empeora la desnutrición", "Riesgo muy alto de realimentación: definir la partida con nutrición y controlar 2 veces al día", "Reponer fósforo, potasio y magnesio, de preferencia oral", "Suero solo si es necesario y lento: el corazón tolera mal el volumen", "Si no come: suplemento líquido, y luego sonda", "Acompañar las comidas y 1 hora después"],
    despues: ["Fósforo, potasio, magnesio y glicemia a diario por al menos 5 a 7 días", "Pulso y presión acostado y de pie, cada día", "Alta: signos vitales estables, comiendo y con plan familiar", "Seguir con terapia basada en la familia: 18 a 20 sesiones en 1 año", "Primer control antes de 1 semana", "Edema, confusión o disnea: pensar en síndrome de realimentación"],
    fuente: "Criterios MEED británicos leídos en un resumen de dietistas; NICE NG69, leída en el original. Pulso bajo 50 o 45: revisión canadiense leída en resumen. Tiamina, manejo de líquidos, controles y criterios de alta: uso habitual.",
  },
  {
    id: "pi-adversos", tipo: "crisis", titulo: "Efectos Adversos Agudos de Fármacos", categoria: URG,
    descripcion: "Ante conducta nueva tras iniciar o subir un fármaco, sospechar del fármaco.",
    reconocer: ["Distonía: cuello, ojos hacia arriba, mandíbula o lengua, horas o días después de un antipsicótico o metoclopramida", "Acatisia: no puede quedarse quieto y sufre. Parece agitación o ansiedad", "Activación por antidepresivo: inquietud, insomnio, desinhibición, en días o semanas", "Ideas suicidas nuevas al iniciar o cambiar la dosis", "Síndrome serotoninérgico: clonus, temblor, diarrea, fiebre", "Neuroléptico maligno: rigidez, fiebre, confusión y creatinquinasa alta", "Estimulante: pulso sobre 120, dolor de pecho, psicosis"],
    actuar: ["Distonía: difenhidramina 1 mg/kg endovenosa o intramuscular, máximo 50 mg. Repetir a los 20 a 30 minutos si hace falta", "Alternativa: biperideno 0,04 mg/kg intramuscular o endovenoso lento, máximo 2 mg en niños", "Distonía con estridor: vía aérea y dosis endovenosa inmediata", "Tras la distonía: seguir con anticolinérgico oral 2 a 3 días y revisar el antipsicótico", "Acatisia: bajar o cambiar el antipsicótico", "Activación o ideas suicidas: bajar o suspender el antidepresivo y reevaluar el mismo día", "Serotoninérgico o maligno: suspender, enfriar, benzodiazepina y UCI", "Estimulante con psicosis, manía o dolor de pecho: suspender y ECG"],
    despues: ["Observar 4 a 6 horas tras una distonía: puede volver", "Dejar escrito el fármaco y la reacción", "Explicar a la familia qué signos obligan a volver", "Al reiniciar: dosis baja y subida lenta", "Sobredosis: ver toxicología, y evaluar riesgo suicida siempre"],
    fuente: "Difenhidramina: folleto FDA (5 mg/kg al día, tope 300 mg) y consenso BETA 2019. Suspensión de estimulantes: NICE NG87. Biperideno por kilo, tiempos de observación y manejo de acatisia: uso habitual, no confirmados en esas fuentes.",
  },
  // ─── Neurodesarrollo ───
  {
    id: "pi-tdah", tipo: "crisis", rotulos: CONTROL, titulo: "Déficit Atencional (TDAH)", categoria: NEURO,
    descripcion: "Síntomas en dos o más lugares y con impacto real. Bajo los 5 años, primero entrenamiento parental.",
    reconocer: ["Inatención, hiperactividad o impulsividad desde antes de los 12 años, por más de 6 meses", "Información del colegio y de la casa. Un cuestionario solo no diagnostica", "Descartar: sueño, audición, visión, anemia, crisis de ausencia, trauma, ansiedad, dificultad de aprendizaje", "Buscar además: autismo, tics, conducta, ánimo, consumo", "Antes del fármaco: peso, talla, pulso, presión e historia cardíaca", "Cardiología antes de iniciar: cardiopatía, muerte súbita familiar en menores de 40 años, síncope con ejercicio, palpitaciones, dolor de pecho o soplo", "ECG de rutina: no es necesario"],
    actuar: ["Menores de 5 años: entrenamiento grupal a padres. Fármaco solo con segunda opinión especialista", "Desde los 5: educación, ajustes en casa y sala, y fármaco si persiste el impacto", "Metilfenidato inmediato, desde 6 años: 5 mg en desayuno y almuerzo. Subir 5 a 10 mg al día por semana. Tope 60 mg al día", "Metilfenidato de liberación prolongada OROS, desde 6 años: 18 mg en la mañana. Subir 18 mg por semana. Tope 54 mg de 6 a 12 años, y 72 mg o 2 mg/kg desde los 13", "Sin respuesta en 6 semanas con dosis adecuada: lisdexanfetamina desde 6 años, 30 mg en la mañana, subir 10 a 20 mg por semana. Tope 70 mg", "No tolera o no responde: atomoxetina o guanfacina", "Atomoxetina hasta 70 kg: 0,5 mg/kg al día y a los 3 días o más 1,2 mg/kg. Tope 1,4 mg/kg o 100 mg", "Atomoxetina sobre 70 kg: 40 mg, y luego 80 mg. Tope 100 mg", "Guanfacina prolongada, 6 a 17 años: 1 mg al día y subir 1 mg por semana, a 0,05 a 0,12 mg/kg. Tope 4 mg hasta los 12 años y 7 mg desde los 13", "Dificultades que persisten en adolescentes: terapia cognitivo conductual"],
    despues: ["Pulso y presión: antes y después de cada cambio, y cada 6 meses", "Peso: cada 3 meses hasta los 10 años. Mayores: a los 3 y 6 meses, y luego cada 6. Talla: cada 6 meses", "Poco apetito: dar el fármaco con o después de comer, y sumar colaciones", "Crece menos de lo esperado: considerar pausa en vacaciones", "Pulso en reposo sobre 120, arritmia o presión alta en 2 tomas: bajar la dosis y derivar", "Guanfacina: no suspender de golpe, bajar 1 mg cada 3 a 7 días", "Atomoxetina: avisar ideas suicidas e ictericia", "Revisar cada año si aún lo necesita"],
    fuente: "NICE NG87, leída en el original. Dosis: folletos FDA. El metilfenidato entre los 5 y 6 años es fuera de registro. Aviso de atomoxetina: conocimiento general.",
  },
  {
    id: "pi-autismo", tipo: "crisis", rotulos: CONTROL, titulo: "Autismo", categoria: NEURO,
    descripcion: "Ante la sospecha, derivar e iniciar apoyo a la vez. No hay fármacos para los síntomas centrales.",
    reconocer: ["Pocos gestos, no señala, no responde al nombre, poco interés en compartir", "Intereses intensos, rutinas rígidas, movimientos repetidos, hipersensibilidad", "En niñas y con buen lenguaje puede pasar inadvertido hasta la adolescencia", "M-CHAT-R/F: tamizaje entre 16 y 30 meses. Negativo no descarta", "Pérdida de lenguaje o habilidades sociales: derivar siempre. Pérdida motora: neurología", "Audición a todos. Buscar epilepsia, sueño, alimentación, discapacidad intelectual, TDAH y ansiedad", "Genética: según el examen y la historia"],
    actuar: ["Explicar el diagnóstico con calma y por escrito", "Intervención de comunicación social con los padres, y fonoaudiología y terapia ocupacional", "Colegio: ajustes de ambiente, anticipación y apoyos visuales", "Tratar ansiedad, TDAH y sueño por separado", "Sueño: plan de conducta, y si no basta, melatonina", "No usar para el autismo: antipsicóticos, antidepresivos, dietas de exclusión, quelación, oxígeno hiperbárico ni secretina", "Apoyar a los hermanos y dar descanso a los cuidadores"],
    despues: ["Un profesional de referencia y revisión al menos anual", "Conducta nueva: buscar dolor, cambio de rutina o acoso escolar", "Preparar con tiempo la adolescencia y el paso a adultos", "Salud dental, constipación y alimentación selectiva", "Tramitar apoyos: Ley 21.545, credencial de discapacidad si corresponde e integración escolar"],
    fuente: "NICE CG128 y CG170, leídas en el original. Signos precoces, edad del M-CHAT y apoyos en Chile: conocimiento general.",
  },
  {
    id: "pi-autismo-irritabilidad", tipo: "crisis", rotulos: CONTROL, titulo: "Irritabilidad en Autismo", categoria: NEURO,
    descripcion: "La conducta comunica algo. Buscar dolor y sobrecarga antes de pensar en un antipsicótico.",
    reconocer: ["Qué pasó antes, qué hizo y qué obtuvo: registro por 2 semanas", "Dolor: dientes, oído, reflujo, constipación, menstruación, fractura", "Cambios de rutina, ruido, frustración por no poder comunicarse, sueño", "Depresión, ansiedad, TDAH, epilepsia, abuso", "Fármacos que lo empeoran: benzodiazepinas, antihistamínicos, corticoides, antiepilépticos", "Basal: peso, talla, cintura, presión, glicemia, lípidos, prolactina y movimientos"],
    actuar: ["Tratar la causa y adaptar el ambiente", "Intervención psicosocial basada en el análisis de la conducta: primera línea", "Comunicación aumentativa si no habla", "Antipsicótico solo si es severo o lo anterior no bastó, indicado por especialista", "Risperidona desde 5 años, menos de 20 kg: 0,25 mg al día, y 0,5 mg desde el día 4. Subir 0,25 mg cada 2 semanas o más", "Risperidona, 20 kg o más: 0,5 mg al día, y 1 mg desde el día 4. Subir 0,5 mg cada 2 semanas o más. Rango 0,5 a 3 mg", "Risperidona: no hay dosis para menos de 15 kg", "Aripiprazol, 6 a 17 años: 2 mg al día y subir a 5 a 10 mg. Tope 15 mg"],
    despues: ["Evaluar a las 3 a 4 semanas. Sin respuesta a las 6: suspender", "Peso cada semana al inicio, y glicemia y lípidos a las 12 semanas", "Usar la menor dosis y revisar cada 6 meses si se puede retirar", "Vigilar sedación, apetito, prolactina y movimientos anormales", "Meta concreta y medible: menos golpes, no un niño dormido"],
    fuente: "NICE CG170, leída en el original. Dosis: folletos FDA. El límite de 15 kg y la revisión cada 6 meses: conocimiento general.",
  },
  {
    id: "pi-tics", tipo: "crisis", rotulos: CONTROL, titulo: "Tics y Tourette", categoria: NEURO,
    descripcion: "La mayoría solo necesita explicación. Tratar si duelen, lesionan o interfieren.",
    reconocer: ["Movimientos o sonidos breves y repetidos, que puede frenar un rato y vienen precedidos por una urgencia", "Tourette: motores y al menos uno vocal, por más de 1 año, desde antes de los 18", "Suben con cansancio, emoción y estrés. Máximo entre los 10 y 12 años", "Buscar TDAH, obsesiones, ansiedad: suelen molestar más que los tics", "Inicio explosivo y cambiante, en adolescente: pensar en tics funcionales", "No hacen falta exámenes si el cuadro es típico"],
    actuar: ["Explicar a la familia y al colegio: no los hace a propósito. No retarlo ni pedirle que pare", "Primera línea: terapia conductual integral para tics (CBIT)", "Clonidina: 0,025 a 0,05 mg al día y subir de a poco, a 0,1 a 0,4 mg al día en 3 a 4 tomas. Fuera de registro", "Guanfacina de acción corta: 1,5 a 3 mg al día en 2 a 3 tomas. Tope 4 mg. Útil si hay TDAH. Fuera de registro", "Severos: aripiprazol, 6 a 18 años. Menos de 50 kg: 2 mg, y luego 5 mg, tope 10 mg. Desde 50 kg: 2 mg, y luego 10 mg, tope 20 mg", "Alternativa: risperidona 0,25 a 0,5 mg en la noche. Fuera de registro", "Con TDAH se puede usar estimulante. Si los tics empeoran, bajar la dosis o cambiar"],
    despues: ["Clonidina y guanfacina: pulso y presión, y nunca suspender de golpe", "Antipsicótico: peso, glicemia, lípidos y movimientos", "Reevaluar cada 3 a 6 meses: suben y bajan solos", "Cerca de 3 de cada 4 mejoran al llegar a adultos", "Ajustes escolares: salir de la sala, tiempo extra en pruebas"],
    fuente: "Vía clínica del Hospital Infantil de Phoenix 2025, basada en la guía americana de neurología 2019, leída en el original. Aripiprazol: folleto FDA. Evolución y tics funcionales: conocimiento general.",
  },
  {
    id: "pi-discapacidad", tipo: "crisis", rotulos: CONTROL, titulo: "Discapacidad Intelectual y Conducta", categoria: NEURO,
    descripcion: "Un cambio de conducta es dolor o malestar hasta demostrar lo contrario.",
    reconocer: ["Cambio respecto de su estado habitual, según quien lo conoce", "Dolor: dientes, oído, reflujo, constipación, orina, cadera, fractura", "Epilepsia, sueño, hipotiroidismo, visión y audición", "Causa genética: algunas tienen riesgos propios, como cardiopatía, epilepsia o apnea", "Ansiedad, depresión o psicosis: se ven como irritabilidad, llanto o pérdida de habilidades", "Maltrato y abuso: el riesgo es mucho mayor"],
    actuar: ["Tratar dolor y enfermedad médica primero", "Análisis de la conducta: qué la gatilla y qué la mantiene", "Plan de apoyo conductual con familia y colegio", "Comunicación aumentativa y rutina predecible", "Entrenamiento a los padres", "Antipsicótico: solo si el riesgo es severo o lo anterior falló, y siempre junto a las otras medidas", "Partir con la menor dosis y subir lento: son más sensibles a los efectos adversos", "Tratar TDAH, ansiedad o sueño con su propio esquema"],
    despues: ["Evaluar a las 3 a 4 semanas y suspender si no hay respuesta a las 6", "Revisión completa a los 3 meses y luego cada 6, con plan para retirar", "Fármacos a demanda: el menor tiempo posible", "Control de salud anual completo", "Apoyo a cuidadores y descanso"],
    fuente: "NICE NG11, leída en el original. Causas de dolor y sensibilidad a los efectos adversos: conocimiento general.",
  },
  // ─── Ánimo, ansiedad y conducta ───
  {
    id: "pi-depresion", tipo: "crisis", rotulos: CONTROL, titulo: "Depresión", categoria: ANIMO,
    descripcion: "En niños suele verse como irritabilidad, dolores o baja escolar. El fármaco va siempre junto a psicoterapia.",
    reconocer: ["Ánimo bajo o irritable, o pérdida de interés, por 2 semanas o más, con impacto", "Hablar a solas: suicidio, autolesiones, acoso, abuso, consumo, sexualidad", "PHQ-9 desde los 12 años para medir y seguir", "Buscar bipolaridad, psicosis, TDAH, ansiedad, duelo, enfermedad médica", "Salud mental de los padres: tratarla también ayuda al hijo"],
    actuar: ["Leve: control en 2 semanas, sueño, ejercicio y apoyo. Luego terapia por 2 a 3 meses. Sin fármaco", "Moderada a severa, 12 a 18 años: terapia cognitivo conductual individual, sola o con fluoxetina desde el inicio", "5 a 11 años: terapia adaptada a la edad. Fluoxetina solo con especialista", "Fluoxetina desde 8 años: 10 mg al día, y 20 mg después de 1 semana. Hay poca evidencia sobre 20 mg", "Escitalopram desde 12 años: 10 mg al día. Tope 20 mg, tras 3 semanas o más", "Segunda línea: sertralina, partir con 25 mg. Fuera de registro en depresión", "No usar: paroxetina, venlafaxina ni tricíclicos", "Psicosis, riesgo vital o no come: hospitalizar"],
    despues: ["Contacto cada semana las primeras 4 semanas: ideas suicidas, inquietud, hostilidad", "Avisar a la familia qué vigilar y a quién llamar", "Sin respuesta tras 6 sesiones más de terapia con fluoxetina: revisar el diagnóstico y el contexto", "Mantener 6 meses o más después de la remisión", "Retirar en 6 a 12 semanas", "Seguir 12 meses tras la remisión. 24 si es recurrente", "Es GES desde los 15 años"],
    fuente: "NICE NG134, leída en el original. Dosis: folletos FDA y NICE. Partida de sertralina, subida de escitalopram y fármacos a evitar: uso habitual.",
  },
  {
    id: "pi-ansiedad", tipo: "crisis", rotulos: CONTROL, titulo: "Ansiedad", categoria: ANIMO,
    descripcion: "Lo que la mantiene es evitar. El tratamiento es acercarse de a poco a lo temido.",
    reconocer: ["Separación, social, generalizada, pánico, fobias y mutismo selectivo", "Dolor de guata o cabeza antes del colegio, evita, pide confirmación una y otra vez", "GAD-7 en adolescentes", "Descartar cafeína, hipertiroidismo, asma mal controlada, broncodilatadores, arritmia", "Acoso, abuso, dificultad de aprendizaje y autismo", "Cuánto adapta la familia su vida al miedo"],
    actuar: ["Terapia cognitivo conductual con exposición gradual: primera línea, 8 a 12 sesiones o más", "Trabajar con los padres para dejar de acomodarse al miedo", "Moderada a severa, o sin respuesta: sumar un antidepresivo", "Sertralina desde 6 años: 25 mg al día, y 50 mg a la semana. Tope 200 mg. Fuera de registro", "Fluoxetina desde 7 años: 10 mg al día, y 20 mg a las 2 semanas. Fuera de registro", "Ansiedad generalizada, 7 a 17 años: duloxetina 30 mg al día por 2 semanas, rango 30 a 60 mg. Tope 120 mg", "Benzodiazepinas: evitar. Pueden desinhibir y crean dependencia", "Ansiedad social: el fármaco no es de rutina"],
    despues: ["Control semanal el primer mes si usa antidepresivo", "Evaluar respuesta a las 6 a 8 semanas en dosis plena", "Mantener cerca de 12 meses y retirar en un período tranquilo, no en pruebas", "Plan con el colegio para no faltar", "Duloxetina: pulso y presión"],
    fuente: "NICE CG159, leída en el original. Duloxetina: folleto FDA. Sertralina y fluoxetina: esquemas de los estudios, de uso habitual; sus folletos solo aprueban otros diagnósticos a esa edad. Plazos: uso habitual.",
  },
  {
    id: "pi-toc", tipo: "crisis", rotulos: CONTROL, titulo: "Trastorno Obsesivo Compulsivo", categoria: ANIMO,
    descripcion: "Los niños pueden no ver sus rituales como exagerados. La familia suele quedar atrapada en ellos.",
    reconocer: ["Lava, revisa, repite, ordena, cuenta o confiesa, por más de 1 hora al día o con sufrimiento", "Preguntar directo y sin juzgar", "Cuánto participa la familia", "Buscar tics, TDAH, ansiedad, depresión y autismo", "Inicio brusco de un día para otro, con tics, regresión o rechazo a comer: evaluar causa médica"],
    actuar: ["Terapia de exposición con prevención de respuesta, con la familia: primera línea", "Moderado a severo o sin respuesta: sumar antidepresivo, indicado por especialista", "Sertralina: 25 mg al día de 6 a 12 años y 50 mg de 13 a 17. Tope 200 mg", "Fluvoxamina, 8 a 17 años: 25 mg en la noche y subir 25 mg cada 4 a 7 días. Tope 200 mg hasta los 11 y 300 mg desde los 12. Más de 50 mg: en 2 tomas", "Fluoxetina, 7 a 17 años: 10 mg al día, y 20 mg a las 2 semanas. Rango 20 a 60 mg, y 20 a 30 mg si pesa poco", "Esperar hasta 12 semanas para juzgar la respuesta", "Clomipramina desde 10 años: 25 mg y subir. Tope 3 mg/kg o 100 mg las primeras 2 semanas; después 3 mg/kg o 200 mg, lo que sea menor", "Clomipramina: ECG antes. Es peligrosa en sobredosis"],
    despues: ["Vigilar ideas suicidas y activación, sobre todo al inicio", "Mantener 6 meses o más tras la remisión", "Retirar en semanas, de a poco", "Enseñar a la familia a no participar en los rituales", "Antipsicótico: solo como refuerzo, nunca solo"],
    fuente: "NICE CG31, leída en el original. Dosis: folletos FDA. Edad mínima de fluoxetina y clomipramina, y el inicio brusco como alerta: conocimiento general.",
  },
  {
    id: "pi-tept", tipo: "crisis", rotulos: CONTROL, titulo: "Estrés Postraumático", categoria: ANIMO,
    descripcion: "Se trata con psicoterapia. En menores de 18 años no se recomiendan fármacos para esto.",
    reconocer: ["Revive el evento, pesadillas, juego repetitivo sobre lo ocurrido, evita, se sobresalta", "En pequeños: regresión, miedo a separarse, pataletas, volver a orinarse", "¿Sigue expuesto? La seguridad va primero", "Buscar depresión, autolesiones, consumo, disociación", "Puede parecer TDAH u oposicionismo", "No interrogar sobre los detalles de un abuso: ver esa ficha"],
    actuar: ["Primer mes: seguimiento activo o terapia cognitivo conductual centrada en el trauma", "7 a 17 años: terapia individual centrada en el trauma, con los padres", "5 a 6 años: la misma terapia, adaptada", "Más de 3 meses del evento y sin respuesta a esa terapia: EMDR, desde 7 años", "No indicar fármacos para prevenir ni tratar el estrés postraumático en menores de 18", "Tratar por separado la depresión, el sueño o el TDAH", "Nunca benzodiazepinas ni relato obligado del evento"],
    despues: ["Control en 2 a 4 semanas", "Rutina, sueño y vuelta al colegio pronto", "Apoyar al cuidador, que también puede estar afectado", "Coordinar con protección y programas de reparación", "Anticipar aniversarios, juicios y reencuentros"],
    fuente: "NICE NG116, leída en el original. Manifestaciones en menores y controles: conocimiento general.",
  },
  {
    id: "pi-bipolar", tipo: "crisis", rotulos: CONTROL, titulo: "Bipolaridad", categoria: ANIMO,
    descripcion: "La irritabilidad crónica no es bipolaridad. Exigir un episodio claro de manía.",
    reconocer: ["Debe haber manía: euforia la mayor parte del tiempo, casi todos los días, por 7 días o más", "Energía alta, duerme poco sin cansarse, grandiosidad, desinhibición", "Observar en el tiempo antes de confirmar. No diagnosticar con cuestionarios", "Depresión con familiar bipolar: seguir de cerca, no rotular", "Descartar TDAH, trauma, consumo, corticoides, antidepresivo, hipertiroidismo", "Test de embarazo y función renal, TSH, calcio, glicemia, lípidos, peso"],
    actuar: ["Manía: suspender antidepresivo y estimulante", "Aripiprazol, 10 a 17 años: 2 mg al día y subir a 10 mg. Tope 30 mg", "Risperidona, 10 a 17 años: 0,5 mg al día y subir a 1 a 2,5 mg", "Quetiapina, 10 a 17 años: 25 mg cada 12 horas y subir a 400 a 600 mg al día", "Olanzapina, 13 a 17 años: 2,5 a 5 mg y subir a 10 mg. No es la primera por el peso", "Litio desde 7 años, 20 a 30 kg: 300 mg cada 12 horas. Más de 30 kg: 300 mg cada 8 horas. Nivel 0,8 a 1,2 mEq/L", "Valproato: no ofrecer. Contraindicado en quien pueda embarazarse", "Depresión bipolar: psicoterapia estructurada por 3 meses. Moderada a severa: lurasidona, 10 a 17 años, 20 mg con comida, tope 80 mg", "Intervención familiar y sueño regular"],
    despues: ["Antipsicótico: revisar a las 12 semanas si debe seguir", "Litio: nivel a los 3 días o más de cada cambio, 12 horas tras la última dosis. Luego como en adultos", "Peso, glicemia y lípidos: 12 semanas y luego cada 6 meses", "Riesgo suicida en cada control", "Educar: beber agua, no tomar antiinflamatorios con litio", "Es GES desde los 15 años"],
    fuente: "NICE CG185, leída en el original. Dosis y edades: folletos FDA. NICE admite valproato solo si nada más sirve y con programa de prevención del embarazo.",
  },
  {
    id: "pi-conducta", tipo: "crisis", rotulos: CONTROL, titulo: "Conducta Oposicionista y Disocial", categoria: ANIMO,
    descripcion: "El tratamiento es entrenar a los padres. No hay un remedio para portarse bien.",
    reconocer: ["Desafío, enojo y discusiones por 6 meses o más, más allá de lo esperable a su edad", "Disocial: agresión, robo, destrucción, crueldad, fugas", "Buscar TDAH, dificultad de aprendizaje, lenguaje, depresión, trauma, consumo, autismo", "Crianza muy dura o incoherente, violencia, depresión materna o paterna, pobreza", "Acoso: puede ser víctima y agresor", "Riesgo para otros niños o mascotas en casa"],
    actuar: ["3 a 11 años: entrenamiento grupal a padres. Individual si no pueden asistir o es más complejo", "Pautas: elogiar lo específico, pocas reglas claras, consecuencias breves y sin golpes", "11 a 17 años: intervención multisistémica con familia, colegio y redes", "TDAH asociado: tratarlo mejora la conducta", "No usar fármacos de rutina", "Agresión severa y explosiva sin respuesta a lo anterior: risperidona por corto plazo, indicada por especialista. Fuera de registro", "Risperidona: 0,25 mg al día con menos de 50 kg y 0,5 mg desde 50 kg. Habitual 0,5 a 1 mg"],
    despues: ["Risperidona: evaluar a las 3 a 4 semanas y suspender a las 6 si no sirve", "Peso, glicemia, lípidos y prolactina", "Mantener contacto con el colegio y evitar la expulsión", "Revisar si hay maltrato", "Reforzar lo que hace bien: la relación es el tratamiento"],
    fuente: "NICE CG158, leída en el original. Risperidona por peso en trastorno de conducta: esquema del folleto europeo, de conocimiento general.",
  },
  {
    id: "pi-rechazo-escolar", tipo: "crisis", rotulos: CONTROL, titulo: "Rechazo Escolar", categoria: ANIMO,
    descripcion: "No es flojera. Mientras más tiempo fuera, más difícil volver.",
    reconocer: ["Falta con angustia y los padres lo saben: distinto de la cimarra", "¿De qué se escapa? Pruebas, acoso, ruido, separarse. ¿Qué gana en casa? Pantallas, compañía", "Dolores de guata o cabeza que ceden el fin de semana", "Ansiedad, depresión, autismo, dificultad de aprendizaje", "Violencia o enfermedad en casa: puede quedarse para cuidar", "Examen físico breve, y evitar estudios repetidos"],
    actuar: ["Reunión pronta de familia, colegio y salud. Un plan único por escrito", "Volver de a poco, por pasos: patio, una clase, media jornada. Con un adulto que lo reciba", "Terapia cognitivo conductual con exposición, incluidos los padres", "Mañana sin discusión: rutina fija, frases cortas y salida breve", "En casa durante la jornada: sin pantallas, con tareas", "Resolver el acoso o la necesidad de apoyo antes del regreso", "Evitar licencias largas y clases en casa sin fecha de término", "Ansiedad o depresión moderada a severa: tratarla según su ficha"],
    despues: ["Contacto semanal hasta que asista con regularidad", "Esperar recaídas tras vacaciones o enfermedad: volver al plan de inmediato", "Celebrar cada paso", "Más de 2 semanas sin avance: revisar el plan completo", "Ausencia prolongada con descuido: evaluar protección"],
    fuente: "Guía para médicos de familia del Journal of Family Practice y StatPearls, leídas en resumen. No hay una guía internacional específica y el ritmo ideal de regreso se discute. Pautas para la casa y plazos: uso habitual.",
  },
  // ─── Sueño, esfínteres y consumo ───
  {
    id: "pi-insomnio", tipo: "crisis", rotulos: CONTROL, titulo: "Insomnio", categoria: OTROS,
    descripcion: "La rutina es el tratamiento. La melatonina ayuda a iniciar el sueño, no a corregir hábitos.",
    reconocer: ["Diario de sueño por 2 semanas, incluidos fines de semana y siestas", "Horas esperables: 10 a 13 en preescolar, 9 a 12 en escolar, 8 a 10 en adolescente", "Pantallas, cafeína, estimulante tomado tarde, ansiedad", "Ronquidos o pausas: estudiar apnea", "Piernas inquietas: ferritina", "Adolescente que se duerme y despierta tarde: retraso de fase, no insomnio"],
    actuar: ["Rutina corta y siempre igual, misma hora de levantarse", "Sin pantallas 1 hora antes y fuera de la pieza", "Que se duerma solo en su cama, con retiro gradual de los padres", "Adolescente: luz natural en la mañana", "Melatonina si no basta: 1 mg, 30 a 60 minutos antes de dormir. Subir hasta 3 a 5 mg. Fuera de registro", "Autismo: partir con 1 a 3 mg, hasta 10 mg", "TDAH: revisar dosis y hora del estimulante", "No usar: benzodiazepinas, zopiclona, antihistamínicos de rutina ni antipsicóticos"],
    despues: ["Control en 2 a 4 semanas con el diario", "Intentar suspender la melatonina a los 3 meses y luego cada 6 meses", "Guardarla con llave: las sobredosis en niños pequeños son frecuentes", "Preferir un producto con registro, el contenido varía mucho", "Derivar: apnea, narcolepsia o conductas nocturnas peligrosas"],
    fuente: "Autismo: NICE CG170, leída en el original, y Academia Americana de Neurología 2020, leída en resumen. Dosis en otros niños: consenso de expertos 2021, leído en resumen. Horas de sueño, suspensión y resto: uso habitual.",
  },
  {
    id: "pi-enuresis", tipo: "crisis", rotulos: CONTROL, titulo: "Enuresis Nocturna", categoria: OTROS,
    descripcion: "No es culpa del niño y casi siempre se resuelve. La alarma es lo que mejor funciona a largo plazo.",
    reconocer: ["Se orina dormido, desde los 5 años", "¿Seco por más de 6 meses antes? Buscar infección, diabetes, constipación, estrés o abuso", "Síntomas de día: urgencia, goteo, aguantarse. Tratar eso primero", "Constipación: buscarla siempre", "Examen de orina solo si es reciente, hay síntomas de día, mal estado o sospecha de diabetes", "Ronquidos y apnea", "Cómo reacciona la familia: nunca castigar"],
    actuar: ["Beber bien durante el día, menos en la noche, y orinar antes de dormir", "Premiar lo que controla, como ir al baño, no la noche seca", "Alarma: primera línea. Evaluar a las 4 semanas y seguir hasta 14 noches secas", "Desmopresina: si necesita un efecto rápido o la alarma no se puede usar. Mayores de 7 años; considerar desde los 5 o 6", "Desmopresina en tabletas: 0,2 mg al acostarse. Subir a 0,4 mg tras 1 a 2 semanas. Tope 0,6 mg", "No beber desde 1 hora antes hasta 8 horas después: riesgo de sodio bajo y convulsión", "Sin respuesta: alarma más desmopresina", "No usar imipramina de primera línea"],
    despues: ["Desmopresina: evaluar a las 4 semanas y tratar 3 meses", "Uso prolongado: suspenderla 1 semana cada 3 meses para ver si sigue seco", "No darla con vómitos, diarrea o fiebre", "Recaída: volver a la alarma", "Derivar: falla de alarma y desmopresina, síntomas de día o infección a repetición"],
    fuente: "NICE CG111, leída en el original. Dosis: folleto FDA, aprobada desde los 6 años. Otras presentaciones, como el liofilizado, usan dosis distintas.",
  },
  {
    id: "pi-consumo", tipo: "crisis", rotulos: CONTROL, titulo: "Consumo de Alcohol y Drogas", categoria: OTROS,
    descripcion: "Conversar a solas y con confidencialidad. En adolescentes la meta es no consumir.",
    reconocer: ["Preguntar a todos desde los 12 años: tabaco, vapeo, alcohol, marihuana, tusi, fármacos ajenos", "Cuándo, con quién, para qué. ¿Maneja o viaja con alguien que consumió?", "Impacto en colegio, familia, ánimo y sueño", "Buscar TDAH, depresión, ansiedad, trauma, psicosis y riesgo suicida", "Examen de orina: solo con su acuerdo. No reemplaza la conversación", "10 a 15 años con consumo y problemas: derivar a especialista"],
    actuar: ["Entrevista motivacional: qué le gusta, qué no, qué quiere cambiar", "Terapia cognitivo conductual si hay poca comorbilidad y buen apoyo", "Con comorbilidad o poca red: terapia familiar multidimensional, multisistémica o equivalente", "Tratar la comorbilidad a la vez", "TDAH y consumo: preferir atomoxetina o lisdexanfetamina", "Abstinencia de alcohol: siempre hospitalizado, con dosis ajustada a edad y peso", "Dependencia a los 16 o 17 años sin respuesta: el especialista puede sumar naltrexona o acamprosato", "Intoxicación: glicemia, temperatura, vía aérea y buscar golpes"],
    despues: ["Control en 1 a 2 semanas al inicio", "Recaída: parte del proceso, ajustar el plan", "Padres: supervisar sin espiar, reglas claras y guardar el alcohol", "Coordinar con el colegio solo con acuerdo", "Hay cobertura GES para consumo en menores de 20 años"],
    fuente: "NICE CG115, leída en el original, para alcohol. Se extiende a otras drogas por práctica habitual, igual que la elección de fármaco en TDAH.",
  },
  // ─── Situaciones especiales ───
  {
    id: "pi-maltrato", tipo: "crisis", rotulos: ["🔎 Sospechar", "🛡️ Actuar", "📅 Después"], titulo: "Maltrato y Abuso Sexual", categoria: ESP,
    descripcion: "Basta la sospecha para actuar. Escuchar, creer, proteger y no interrogar.",
    reconocer: ["Moretones en quien aún no camina, o en orejas, cuello, glúteos, manos o tronco", "Marcas con forma de mano, cuerda, mordida u objeto", "Quemaduras o fracturas con explicación que no calza o tardía", "Conducta sexual impropia de su edad, dolor o lesión genital, infección de transmisión sexual, embarazo", "Cambio brusco de conducta, miedo a un adulto, fugas, autolesiones", "Descuido: peso, higiene, controles, supervisión", "La mayoría de los abusos no deja lesiones: el examen normal no descarta"],
    actuar: ["Si cuenta algo: escuchar, agradecer, decir que no tiene culpa. No prometer secreto", "Preguntar solo lo mínimo para protegerlo. Anotar sus palabras textuales entre comillas", "No pedir detalles ni que lo repita: la entrevista investigativa la hace personal acreditado", "No confrontar al presunto agresor ni dejarlo a solas con él", "Asegurar un lugar protegido. Hospitalizar si no lo hay", "Denuncia obligatoria antes de 24 horas: Fiscalía, Carabineros, PDI o tribunal", "Abuso de menos de 72 horas: no bañar ni cambiar ropa, y derivar de inmediato a la urgencia con peritaje", "Ofrecer profilaxis de VIH e infecciones, y anticoncepción de emergencia según el caso", "Pedir medida de protección al Tribunal de Familia", "Revisar a los hermanos"],
    despues: ["Registrar hechos, no interpretaciones. Dibujar o fotografiar lesiones según protocolo", "Un solo profesional de referencia", "Coordinar con el Servicio de Protección Especializada y programa de reparación", "Control en pocos días: ánimo, sueño y riesgo suicida", "Orientar al cuidador que protege", "Apoyo: 147, línea para niños y adolescentes, y 149, violencia familiar"],
    fuente: "NICE CG89, leída en el original, para los signos. Pasos legales en Chile (Código Procesal Penal, artículos 175 y 176, y Ley 21.057), profilaxis y teléfonos: conocimiento general, confirmar con el protocolo del hospital.",
  },
  {
    id: "pi-farmacos", tipo: "crisis", rotulos: ["🔎 Antes", "💊 Edad mínima y tope", "📅 Controles"], titulo: "Psicofármacos por Edad y Peso", categoria: ESP,
    descripcion: "Resumen para consulta rápida. Las edades son las aprobadas por la FDA; en Chile pueden diferir.",
    reconocer: ["Un diagnóstico y una meta medible antes de recetar", "Acuerdo del niño y consentimiento de los padres. Explicar si es fuera de registro", "Peso, talla, pulso, presión y antecedentes cardíacos familiares", "Test de embarazo y anticoncepción en adolescentes, sobre todo con litio y antiepilépticos", "Partir bajo, subir lento, cambiar una cosa a la vez", "Un fármaco por problema. Evitar juntar varios"],
    actuar: ["Metilfenidato: 6 años. Tope 60 mg (inmediato), 54 o 72 mg (OROS)", "Lisdexanfetamina: 6 años. Tope 70 mg. Atomoxetina: 6 años. Tope 1,4 mg/kg o 100 mg", "Guanfacina prolongada: 6 años. Tope 4 mg, y 7 mg desde los 13", "Fluoxetina: 8 años en depresión y 7 en obsesivo compulsivo. Tope 20 y 60 mg", "Escitalopram: 12 años en depresión. Tope 20 mg", "Sertralina: 6 años en obsesivo compulsivo. Tope 200 mg", "Fluvoxamina: 8 años. Tope 200 mg, y 300 mg desde los 12. Clomipramina: 10 años. Tope 3 mg/kg o 200 mg", "Risperidona: 5 años en autismo (3 mg), 10 en manía y 13 en esquizofrenia (6 mg)", "Aripiprazol: 6 años en autismo (15 mg) y Tourette (10 o 20 mg), 10 en manía y 13 en esquizofrenia (30 mg)", "Quetiapina: 10 años en manía (600 mg) y 13 en esquizofrenia (800 mg). Olanzapina: 13 años (20 mg)", "Lurasidona: 10 años en depresión bipolar y 13 en esquizofrenia. Tope 80 mg", "Litio: 7 años, según nivel. Desmopresina: 6 años. Tope 0,6 mg"],
    despues: ["Antidepresivo: cada semana el primer mes, por ideas suicidas y activación", "Antipsicótico: peso semanal por 6 semanas; peso, presión, glicemia, lípidos y prolactina a las 12 semanas y cada 6 meses", "Estimulante: pulso, presión y talla cada 6 meses. Peso cada 3 meses hasta los 10 años", "Litio: nivel, función renal, TSH y calcio como en adultos", "Clonidina, guanfacina, antidepresivos y antipsicóticos: nunca suspender de golpe", "Una vez al año: ¿aún lo necesita?"],
    fuente: "Folletos FDA vigentes en 2026 y NICE NG87, NG134 y CG155, leídos en el original. Tope de olanzapina y algunas edades mínimas (fluoxetina, clomipramina): conocimiento general. Confirmar edad y presentación en el registro del ISP.",
  },
  {
    id: "pi-hospitalizacion", tipo: "crisis", rotulos: ["🔎 Requisitos", "📝 Qué hacer", "📅 Plazos"], titulo: "Hospitalización y Consentimiento", categoria: ESP,
    descripcion: "Sin la voluntad del niño o adolescente, o sin autorización de sus padres, se considera involuntaria.",
    reconocer: ["Solo si el beneficio supera el daño de separarlo de su familia, colegio y rutina", "Lugar: unidad infanto adolescente. Evitar servicios de adultos", "Si no hay cupo: pediatría con apoyo de psiquiatría, u otro servicio de salud, de forma transitoria", "Consentimiento de los padres o representante, y además el niño tiene derecho a ser informado, oído y a opinar", "Involuntaria: si él no quiere, o si sus padres no autorizan", "La involuntaria exige riesgo cierto e inminente, sin alternativa menos restrictiva, y firma de 2 profesionales de distintas disciplinas, uno médico"],
    actuar: ["Explicarle con palabras de su edad por qué, cuánto dura y qué pasará. Usar dibujos o intérprete si hace falta", "Dejar en la ficha que fue informado y oído, y qué opinó", "Si él y sus padres no coinciden: buscar acuerdo. Si no se logra, decidir por su interés superior", "Conflicto con los representantes sobre el tratamiento: Comité de Ética Asistencial", "Adulto ausente, que se niega o negligente, con riesgo para la vida o salud: pedir medida de protección al Tribunal de Familia", "Compañía de su padre, madre o cuidador en todo momento, salvo riesgo", "Involuntaria: avisar a la SEREMI por la plataforma en máximo 24 horas"],
    despues: ["Antes de 72 horas: reevaluar y decidir si pasa a voluntaria, alta o continúa", "A las 72 horas: resuelve la SEREMI y se pide revisión al Tribunal de Familia", "Cada 30 días corridos: nueva revisión", "Mantener el vínculo con el colegio y la familia durante la estadía", "Alta con plan escrito, hora agendada y adulto responsable", "Esterilización: prohibida en menores"],
    fuente: "Decreto 9 del Ministerio de Salud, artículos 77 a 82 (Diario Oficial, 3 de octubre de 2025), y Ley 21.331, leídos en el original. Es un resumen: ante dudas, consultar al equipo jurídico.",
  },
];

export const TEMAS = [
  { id: "neuro", label: "Neurodesarrollo", subtopics: ["TDAH en preescolares", "Autismo en niñas y adolescentes", "Trastornos del aprendizaje", "Evaluación del lenguaje"] },
  { id: "animo", label: "Ánimo y ansiedad", subtopics: ["Desregulación emocional severa", "Mutismo selectivo", "Ansiedad de separación", "Duelo en niños"] },
  { id: "psicosis", label: "Psicosis y casos complejos", subtopics: ["Alucinaciones en niños sin psicosis", "Encefalitis autoinmune", "Regresión del desarrollo", "Clozapina en adolescentes"] },
  { id: "adolescencia", label: "Adolescencia", subtopics: ["Confidencialidad y consentimiento", "Vapeo y marihuana", "Uso problemático de pantallas", "Identidad de género: acompañamiento"] },
  { id: "familia", label: "Familia y colegio", subtopics: ["Entrenamiento parental", "Acoso escolar", "Separación de los padres", "Programa de integración escolar"] },
  { id: "practica", label: "Evaluación y psicoterapia", subtopics: ["Entrevista con preescolares", "Examen mental por edad", "Terapia basada en la familia", "Salud mental del lactante y apego"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: SCORES, cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de psiquiatría infantil",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de psiquiatría infantil", preparacion: "📋 Preparación", tecnica: "🔧 Técnica", despues: "🛌 Cuidados posteriores" },
};
