// ============================================================
// PACK DE PSIQUIATRÍA — CONTENIDO DE LA BIBLIOTECA
// Scores, fichas y temas, cada uno con su fuente. Las dosis las aprueba el equipo
// antes de publicarse: no cambiarlas sin citar una fuente nueva. Lo que comparte con
// otros packs se toma de ellos: corregirlo allá lo corrige también aquí.
// Fuera por derechos de autor: Young (manía), Edimburgo (posparto) y Columbia (suicidio).
// ============================================================
import { SCORES as SCORES_MF, CIRUGIAS as FICHAS_MF } from "../familiar/contenido";
import { CIRUGIAS as FICHAS_URG } from "../urgencia/contenido";

const de = (lista, id) => lista.find((x) => x.id === id);
const con = (n) => String(n).replace(".", ",");
const URG = "Urgencias", TRAST = "Trastornos", FARM = "Fármacos", ESP = "Situaciones especiales";
const CONTROL = ["🔎 Evaluar", "💊 Tratar", "📅 Controlar"];

// Opciones con el número escrito delante: "0 · Nada". Las sin ancla en la escala original van solo con el número.
const escala = (textos) => textos.map((t, i) => [t ? `${i} · ${t}` : String(i), i]);
const conPuntos = (pares) => pares.map(([n, t]) => [`${n} · ${t}`, n]);
const PERCEPCION = escala(["Nada", "Muy leve", "Leve", "Moderada", "Alucinaciones moderadas", "Alucinaciones severas", "Alucinaciones muy severas", "Alucinaciones continuas"]);
const AIMS = escala(["Ninguno", "Mínimo, puede ser normal", "Leve", "Moderado", "Severo"]);

// Dosis diaria definida oral de la OMS en mg, y máximo diario cuando se leyó en el folleto.
const ANTIPSICOTICOS = {
  Amisulprida: [400], Aripiprazol: [15, 30], Brexpiprazol: [3], Cariprazina: [3, 6], Clorpromazina: [300], Clozapina: [300, 900], Haloperidol: [8],
  Levomepromazina: [300], Lurasidona: [60, 160], Olanzapina: [10, 20], Paliperidona: [6], Quetiapina: [400, 750], Risperidona: [5, 6], Sulpirida: [800], Ziprasidona: [80], Zuclopentixol: [30],
};
export const equivalenteAntipsicotico = ({ desde, hasta, dosis }) => {
  const n = (dosis * ANTIPSICOTICOS[hasta][0]) / ANTIPSICOTICOS[desde][0];
  return n >= 20 ? Math.round(n) : Math.round(n * 10) / 10;
};

// Miligramos que equivalen a 10 mg de diazepam: [según VA/DoD 2021, según Ashton 2002].
const BENZOS = { Alprazolam: [1, 0.5], Clonazepam: [1, 0.5], Lorazepam: [2, 1], Clordiazepóxido: [25, 25], Diazepam: [10, 10] };
const redondo = (n) => (n >= 10 ? Math.round(n) : n >= 1 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100);
const rango = (a, b) => (a === b ? con(a) : `${con(a)} a ${con(b)}`);
export const equivalenteDiazepam = ({ desde, dosis }) => rango(...BENZOS[desde].map((e) => redondo((dosis * 10) / e)));

// Fridericia y Bazett: QT dividido por la raíz cúbica o cuadrada del intervalo RR en segundos.
export const qtCorregido = ({ qt, fc }, raiz = 3) => Math.round(qt / Math.pow(60 / fc, 1 / raiz));

export const SCORES = [
  {
    id: "ciwa", nombre: "CIWA-Ar", desc: "Gravedad de la abstinencia de alcohol", tipo: "grupos", max: 67, sinPuntos: true,
    grupos: [
      ["Náuseas y vómitos", escala(["No", "Náusea leve, sin vómitos", "", "", "Náusea intermitente con arcadas", "", "", "Náusea constante, arcadas y vómitos"])],
      ["Temblor", escala(["No", "No se ve, se siente al tocar los dedos", "", "", "Moderado, con brazos extendidos", "", "", "Severo, aun sin extender los brazos"]), "Brazos extendidos y dedos separados"],
      ["Sudoración", escala(["No se ve", "Apenas, palmas húmedas", "", "", "Gotas en la frente", "", "", "Empapado"])],
      ["Ansiedad", escala(["Tranquilo", "Leve", "", "", "Moderada, o en guardia", "", "", "Como una crisis de pánico"])],
      ["Agitación", escala(["Actividad normal", "Algo más de lo normal", "", "", "Inquieto, no para de moverse", "", "", "Se pasea o se agita sin parar"])],
      ["Alteraciones táctiles", PERCEPCION, "¿Siente picazón, hormigueo, ardor o bichos en la piel?"],
      ["Alteraciones auditivas", PERCEPCION, "¿Le molestan los ruidos? ¿Oye cosas que no están?"],
      ["Alteraciones visuales", PERCEPCION, "¿Le molesta la luz? ¿Ve cosas que no están?"],
      ["Dolor o presión de cabeza", escala(["No", "Muy leve", "Leve", "Moderado", "Moderadamente severo", "Severo", "Muy severo", "Extremo"]), "No puntuar mareo"],
      ["Orientación", escala(["Orientado y puede sumar en serie", "No puede sumar en serie o duda de la fecha", "Error de fecha de hasta 2 días", "Error de fecha de más de 2 días", "Desorientado en lugar o persona"])],
    ],
    interpretar: (s) => s >= 19 ? "19 o más: severa. Riesgo de convulsión y delirium tremens, hospitalizar" : s >= 10 ? "10 a 18: moderada. Tratar con benzodiazepina" : "Menos de 10: leve. En general no necesita más fármaco, seguir midiendo",
    fuente: "Sullivan 1989, de uso libre. Cortes de la Sociedad Americana de Medicina de Adicciones 2020; otras fuentes usan 8 y 15. Solo sirve si el paciente puede conversar y la causa es el alcohol: antes, descartar infección, trauma y encefalopatía.",
  },
  {
    id: "cows", nombre: "COWS", desc: "Gravedad de la abstinencia de opioides", tipo: "grupos", max: 48, sinPuntos: true,
    grupos: [
      ["Pulso en reposo", conPuntos([[0, "80 o menos"], [1, "81 a 100"], [2, "101 a 120"], [4, "Más de 120"]]), "Tras 1 minuto sentado o acostado"],
      ["Molestias digestivas, última media hora", conPuntos([[0, "No"], [1, "Cólicos"], [2, "Náuseas o deposiciones blandas"], [3, "Vómitos o diarrea"], [5, "Varios episodios"]])],
      ["Sudoración, última media hora", conPuntos([[0, "No"], [1, "Refiere escalofríos o bochornos"], [2, "Cara húmeda o enrojecida"], [3, "Gotas en la frente o cara"], [4, "Le corre por la cara"]])],
      ["Temblor de manos extendidas", conPuntos([[0, "No"], [1, "Se siente, no se ve"], [2, "Leve, visible"], [4, "Grueso o sacudidas"]])],
      ["Inquietud", conPuntos([[0, "Puede estar quieto"], [1, "Le cuesta, pero puede"], [3, "Se mueve seguido"], [5, "No aguanta quieto unos segundos"]])],
      ["Bostezos durante la evaluación", conPuntos([[0, "No"], [1, "1 o 2"], [2, "3 o más"], [4, "Varios por minuto"]])],
      ["Pupilas", conPuntos([[0, "Pequeñas o normales para la luz"], [1, "Quizás algo grandes"], [2, "Dilatadas"], [5, "Solo se ve el borde del iris"]])],
      ["Ansiedad o irritabilidad", conPuntos([[0, "No"], [1, "La refiere"], [2, "Evidente"], [4, "Dificulta la evaluación"]])],
      ["Dolor de huesos o articulaciones", conPuntos([[0, "No"], [1, "Leve y difuso"], [2, "Severo y difuso"], [4, "Se frota y no puede estar quieto"]]), "Solo lo atribuible a la abstinencia"],
      ["Piel de gallina", conPuntos([[0, "Piel lisa"], [3, "Se palpa o vello erizado"], [5, "Muy marcada"]])],
      ["Secreción nasal o lagrimeo", conPuntos([[0, "No"], [1, "Congestión u ojos húmedos"], [2, "Gotea o lagrimea"], [4, "Corre sin parar"]]), "Sin contar resfrío o alergia"],
    ],
    interpretar: (s) => s > 36 ? "Más de 36: severa" : s >= 25 ? "25 a 36: moderadamente severa" : s >= 13 ? "13 a 24: moderada" : s >= 5 ? "5 a 12: leve" : "0 a 4: sin abstinencia significativa",
    fuente: "Wesson y Ling 2003, autorizada para copiar y usar en clínica. Puntuar solo lo que se explique por la abstinencia.",
  },
  {
    id: "catatonia", nombre: "Signos de catatonia", desc: "3 o más de 12 signos", tipo: "pesos", max: 12,
    items: [
      "Estupor: sin actividad ni respuesta al ambiente", "Catalepsia: mantiene la postura en que lo dejan", "Flexibilidad cérea: resistencia leve y pareja al moverlo", "Mutismo: habla nada o casi nada, sin afasia conocida",
      "Negativismo: se opone o no responde a instrucciones", "Posturas mantenidas contra la gravedad", "Manierismos: gestos normales hechos de forma rara", "Estereotipias: movimientos repetidos sin finalidad",
      "Agitación sin relación con el ambiente", "Muecas", "Ecolalia: repite lo que oye", "Ecopraxia: imita lo que ve",
    ].map((t) => [t, 1]),
    interpretar: (s) => s >= 3 ? "3 o más: catatonia. Hacer la prueba de lorazepam y buscar la causa" : s > 0 ? "1 a 2: no cumple. Reexaminar, los signos van y vienen" : "Sin signos marcados",
    fuente: "Criterio de 3 de 12 signos, recomendado por la Asociación Británica de Psicofarmacología 2023. Cuenta signos, no mide gravedad. No reemplaza a la escala Bush-Francis, que no se incluye por no tener clara su licencia.",
  },
  {
    id: "4at", nombre: "4AT", desc: "Tamizaje de delirium en 2 minutos", tipo: "grupos", max: 12, sinPuntos: true,
    grupos: [
      ["Alerta", conPuntos([[0, "Normal, o somnoliento menos de 10 segundos al despertarlo"], [4, "Claramente alterada: muy somnoliento o agitado"]])],
      ["Edad, fecha de nacimiento, lugar y año actual", conPuntos([[0, "Sin errores"], [1, "1 error"], [2, "2 o más errores, o no se puede evaluar"]])],
      ["Meses del año al revés, desde diciembre", conPuntos([[0, "7 o más correctos"], [1, "Parte, pero menos de 7, o se niega"], [2, "No se puede evaluar"]])],
      ["Cambio agudo o fluctuante", conPuntos([[0, "No"], [4, "Sí"]]), "En alerta, cognición o función mental, en las últimas 2 semanas y presente en las últimas 24 horas"],
    ],
    interpretar: (s) => s >= 4 ? "4 o más: posible delirium. Buscar la causa hoy" : s >= 1 ? "1 a 3: posible deterioro cognitivo. Estudiar con más detalle" : "0: delirium o deterioro severo poco probables. Repetir si falta información sobre el cambio agudo",
    fuente: "4AT, MacLullich, Ryan y Cash (the4at.com), licencia CC BY 4.0. Versión resumida y traducida para esta app. Es tamizaje: el diagnóstico es clínico.",
  },
  {
    id: "aims", nombre: "AIMS", desc: "Movimientos anormales por antipsicóticos", tipo: "grupos", max: 28, sinPuntos: true,
    grupos: ["Músculos de la cara", "Labios y zona peribucal", "Mandíbula", "Lengua", "Brazos, manos y dedos", "Piernas, rodillas y pies", "Cuello, hombros y caderas"].map((z) => [z, AIMS]),
    interpretar: (s, p) => p.some((x) => x >= 3) || p.filter((x) => x >= 2).length >= 2 ? "Positivo: moderado en una zona o leve en dos. Sugiere discinesia tardía si persiste y hay exposición a antipsicóticos" : p.some((x) => x === 2) ? "Una zona con movimiento leve: dudoso, repetir en 3 meses" : "Negativo. Repetir cada 6 a 12 meses mientras use antipsicótico",
    fuente: "Instituto Nacional de Salud Mental de EE. UU., dominio público. Ítems 1 a 7. Positivo según Schooler y Kane, de conocimiento general, igual que los plazos para repetir. Observar sentado, de pie y caminando, sin nada en la boca.",
  },
  {
    id: "qtc", nombre: "QT corregido", desc: "Antes y durante antipsicóticos y otros fármacos que lo alargan", tipo: "numeros",
    campos: [{ id: "qt", label: "QT medido", unidad: "ms", min: 200, max: 800 }, { id: "fc", label: "Frecuencia cardíaca", unidad: "lpm", min: 30, max: 220 }],
    opciones: [{ id: "mujer", label: "Mujer" }],
    calcular: (d) => qtCorregido(d),
    interpretar: (q, d) => {
      const limite = d.mujer ? 460 : 450;
      const nivel = q > 500 ? "Más de 500 ms: riesgo de arritmia. Suspender o cambiar el fármaco, corregir potasio y magnesio, y ECG de control" : q > limite ? `Prolongado (límite ${limite} ms). Revisar fármacos, potasio y magnesio, y repetir` : `Normal (límite ${limite} ms)`;
      return `${nivel}. Con Bazett: ${qtCorregido(d, 2)} ms`;
    },
    fuente: "Fridericia, en milisegundos. Bazett exagera con taquicardia y subestima con bradicardia. Cortes habituales: 450 ms en hombres y 460 ms en mujeres. Un aumento de más de 60 ms sobre el basal también alerta. No vale con QRS ancho.",
  },
  {
    id: "eqantipsicoticos", nombre: "Equivalencia de antipsicóticos", desc: "Dosis oral diaria al cambiar de uno a otro", tipo: "numeros",
    elegir: [
      { id: "desde", label: "Usa", opciones: Object.keys(ANTIPSICOTICOS), inicial: "Haloperidol" },
      { id: "hasta", label: "Cambiar a", opciones: Object.keys(ANTIPSICOTICOS), inicial: "Olanzapina" },
    ],
    campos: [{ id: "dosis", label: "Dosis oral total del día", unidad: "mg", min: 0.5, max: 2000 }],
    calcular: (d) => equivalenteAntipsicotico(d),
    interpretar: (n, { hasta }) => {
      const max = ANTIPSICOTICOS[hasta][1];
      if (hasta === "Clozapina") return "mg al día de clozapina, solo como referencia. No se cambia por equivalencia: siempre titular desde 12,5 mg con hemograma";
      return `mg al día de ${hasta.toLowerCase()}. ${max && n > max ? `Supera el máximo habitual de ${max} mg: no usar esta cifra` : "Es un punto de partida: hacer el cambio gradual y ajustar por respuesta"}`;
    },
    fuente: "Método de dosis diaria definida (Leucht 2016), con valores de la OMS. Aproximado: otros métodos dan cifras distintas. No sirve para inyectables de depósito ni para dosis a demanda.",
  },
  {
    id: "eqbenzos", nombre: "Equivalencia de benzodiazepinas", desc: "Dosis oral diaria en miligramos de diazepam", tipo: "numeros",
    elegir: [{ id: "desde", label: "Usa", opciones: Object.keys(BENZOS), inicial: "Clonazepam" }],
    campos: [{ id: "dosis", label: "Dosis oral total del día", unidad: "mg", min: 0.1, max: 400 }],
    calcular: (d) => equivalenteDiazepam(d),
    interpretar: (_, { desde, dosis }) => `mg de diazepam al día. Para retirar de a poco: bajar entre ${con(redondo(dosis * 0.05))} y ${con(redondo(dosis * 0.1))} mg de ${desde.toLowerCase()} al día (5 a 10 %) cada 2 a 4 semanas`,
    fuente: "Tablas VA/DoD 2021 y Ashton 2002, citadas en la guía conjunta de retiro de benzodiazepinas 2025. Difieren hasta el doble: al cambiar, partir por la cifra menor. Orientativo; en adulto mayor o daño hepático el diazepam se acumula.",
  },
  de(SCORES_MF, "phq9"), de(SCORES_MF, "gad7"), de(SCORES_MF, "auditc"),
];

const NUEVAS = [
  // ─── Urgencias ───
  {
    id: "ps-suicidio", tipo: "crisis", titulo: "Riesgo Suicida", categoria: URG,
    descripcion: "Se evalúa conversando, no con un puntaje. Ninguna escala predice el suicidio ni debe decidir un alta.",
    reconocer: ["Preguntar directo y con calma: ¿ha pensado en quitarse la vida? Preguntar no provoca la idea", "Ideas: frecuencia, control y desde cuándo", "Plan, método y acceso a él. Preparativos: cartas, despedidas, compras", "Intentos previos y qué pasó después", "Hoy: desesperanza, insomnio, agitación, consumo, psicosis, dolor, pérdida reciente", "Qué lo protege y a quién puede recurrir", "Entrevistar también a la familia, salvo que eso lo ponga en riesgo"],
    actuar: ["No dejarlo solo si hay ideas activas, plan o intento reciente", "Tratar primero la intoxicación o la lesión. Evaluar igual, sin esperar el alta médica para partir", "Hacer con la persona un plan de seguridad escrito: señales de alerta, qué le ayuda, a quién llamar y dónde ir", "Retirar medios: fármacos, armas, cuerdas. Pedir a la familia que los guarde", "Indicar pocas dosis de fármacos por receta", "Tratar la causa: depresión, psicosis, consumo, ansiedad severa", "Hospitalizar si no puede mantenerse seguro, hay psicosis, intento grave o falta de apoyo", "No usar categorías de riesgo bajo, medio o alto para negar atención"],
    despues: ["Contacto dentro de 48 horas si persiste la preocupación", "Entregar el plan escrito y los teléfonos: *4141, gratuito, las 24 horas", "Acordar quién lo acompaña los primeros días", "Informar al equipo que lo seguirá, con hora agendada", "Registrar lo preguntado, lo decidido y por qué"],
    fuente: "NICE NG225 (2022), leída en el original. Criterios de hospitalización: práctica habitual.",
  },
  {
    id: "ps-catatonia", tipo: "crisis", titulo: "Catatonia", categoria: URG,
    descripcion: "Se trata y suele responder en horas. Un antipsicótico puede empeorarla.",
    reconocer: ["3 o más de 12 signos: usar el score de catatonia", "No todo es inmovilidad: también agitación sin motivo, muecas y repetición", "Maligna: fiebre, taquicardia, presión inestable y rigidez. Es riesgo vital", "Causas: bipolaridad, depresión, esquizofrenia, encefalitis anti-NMDA, epilepsia, metabólicas y autismo", "Preguntar por suspensión reciente de clozapina o benzodiazepina", "Hemograma, electrolitos, función renal, creatinquinasa, hierro y tóxicos. Imagen, electroencefalograma y punción lumbar si es el primer episodio o hay dudas"],
    actuar: ["Prueba de lorazepam: 1 a 2 mg endovenoso o intramuscular, o 2 mg oral", "Reevaluar: a los 5 minutos si fue endovenoso, 15 si fue intramuscular y 30 si fue oral", "Positiva si los signos bajan a la mitad. Si no responde, repetir la dosis", "Seguir con lorazepam repartido en el día y subir según respuesta. Pueden necesitarse 16 mg al día o más", "Terapia electroconvulsiva si no responde o hay riesgo vital", "Maligna: suspender antipsicóticos, lorazepam 8 mg al día y subir hasta 24 mg. Sin respuesta en 48 a 72 horas: terapia electroconvulsiva", "Sin psicosis: evitar antipsicóticos", "Por suspensión de benzodiazepina o clozapina: reiniciarla. La clozapina, titulando según los días omitidos"],
    despues: ["Hidratación, nutrición, cambios de posición y prevención de trombosis", "Vigilar respiración, retención urinaria y creatinquinasa", "Tratar la enfermedad de fondo", "Retirar el lorazepam de a poco, nunca de golpe: puede recaer", "Al reiniciar un antipsicótico, partir bajo y vigilar los signos"],
    fuente: "Asociación Británica de Psicofarmacología 2023, leída en el original.",
  },
  {
    id: "ps-snm", tipo: "crisis", titulo: "Síndrome Neuroléptico Maligno y Serotoninérgico", categoria: URG,
    descripcion: "Los dos dan fiebre y confusión. El examen neurológico y la velocidad de inicio los separan.",
    reconocer: ["Neuroléptico maligno: antipsicótico o suspensión de levodopa, inicio en días, rigidez en caño de plomo, reflejos normales o bajos, creatinquinasa muy alta", "Serotoninérgico: dosis o mezcla reciente, inicio en horas, clonus, reflejos vivos, temblor, diarrea y pupilas grandes", "Criterio de Hunter: fármaco serotoninérgico con clonus espontáneo, o con clonus inducido u ocular más agitación o sudoración, o temblor con reflejos vivos", "Sospechar mezcla: antidepresivo más tramadol, linezolid, litio, triptanes o MDMA", "Descartar sepsis, meningitis, golpe de calor, anticolinérgicos y catatonia maligna"],
    actuar: ["Ambos: suspender el fármaco causante, monitor, suero, enfriar y corregir electrolitos. UCI si hay fiebre alta, rigidez o inestabilidad", "Neuroléptico maligno leve: soporte y lorazepam", "Moderado: agregar bromocriptina 2,5 mg oral cada 8 a 12 horas o amantadina. Considerar terapia electroconvulsiva", "Severo, más de 40 °C o frecuencia sobre 120: agregar dantroleno 1 a 2,5 mg/kg endovenoso, y luego 1 mg/kg cada 6 horas. Máximo 10 mg/kg al día", "Serotoninérgico: benzodiazepina hasta controlar la agitación y el tono", "Sin respuesta: ciproheptadina 8 a 12 mg oral o por sonda, y luego 2 mg cada 2 horas", "Fiebre sobre 41 °C por actividad muscular: sedar, intubar y relajar", "No usar bromocriptina si puede ser serotoninérgico"],
    despues: ["Creatinquinasa, función renal y potasio seriados: riesgo de rabdomiólisis", "Neuroléptico maligno: esperar al menos 2 semanas desde la recuperación para reiniciar un antipsicótico", "Reiniciar con uno distinto, dosis baja, subida lenta y sin depósito", "Serotoninérgico: suele ceder en 24 horas. Revisar todas las mezclas antes de reiniciar", "Dejar la alerta escrita en la ficha y al paciente"],
    fuente: "Asociación Británica de Psicofarmacología 2023; dantroleno, Utah Poison Control 2025; ciproheptadina, Universidad de Maryland (Utah usa 8 mg cada 8 horas). Bromocriptina, criterio de Hunter y manejo de más de 41 °C: uso habitual, no confirmados en esas fuentes.",
  },
  {
    id: "ps-litio-toxico", tipo: "crisis", titulo: "Intoxicación por Litio", categoria: URG,
    descripcion: "Mandan los síntomas, no solo el nivel. La crónica es más grave que la aguda con la misma litemia.",
    reconocer: ["Leve: náuseas, diarrea, temblor fino", "Moderada: temblor grueso, marcha inestable, habla enredada, somnolencia", "Severa: confusión, mioclonías, convulsiones, coma, arritmia", "Buscar causa: deshidratación, antiinflamatorios, diurético, inhibidor del eje renina, falla renal, sobredosis", "Litemia ahora y cada 6 horas, función renal, sodio, calcio y ECG", "No tomar la muestra en tubo con heparina de litio: da un nivel falsamente alto"],
    actuar: ["Suspender el litio y todo lo que lo retiene", "Suero fisiológico para reponer volumen. Controlar el sodio: el litio puede causar diabetes insípida", "Carbón activado: no sirve, no se une al litio", "Liberación prolongada y consulta precoz: considerar lavado intestinal con polietilenglicol", "Diálisis: más de 4 mEq/L con falla renal, o con cualquier nivel si hay compromiso de conciencia, convulsiones o arritmia grave", "Considerarla: más de 5 mEq/L, confusión, o si tardará más de 36 horas en bajar de 1", "Convulsiones: benzodiazepina", "Llamar temprano a nefrología y toxicología"],
    despues: ["Dializar hasta menos de 1 mEq/L o mejoría clínica", "Medir de nuevo por 12 horas: el nivel rebota", "Los síntomas neurológicos tardan más que el nivel en ceder y pueden dejar secuelas", "Evaluar riesgo suicida si fue intencional", "Antes de reiniciar: corregir la causa, función renal y educación"],
    fuente: "Diálisis: grupo EXTRIP 2015, leído en el resumen (doi.org/10.2215/CJN.10021014). Niveles, folleto FDA. Suero, lavado intestinal y frecuencia de los controles: uso habitual.",
  },
  {
    id: "ps-alcohol", tipo: "crisis", titulo: "Abstinencia de Alcohol", categoria: URG,
    descripcion: "Benzodiazepina según CIWA-Ar, y tiamina siempre. El antipsicótico solo no previene convulsiones.",
    reconocer: ["6 a 24 horas: temblor, ansiedad, sudoración, náuseas", "Convulsiones: 6 a 48 horas. Delirium tremens: 48 a 96 horas, con confusión, fiebre y taquicardia", "Riesgo alto: delirium tremens o convulsiones previas, muchas abstinencias, enfermedad aguda, edad avanzada", "Encefalopatía de Wernicke: confusión, marcha inestable u ojos con movimiento alterado. Basta uno para tratar", "Glicemia, electrolitos, magnesio, fósforo, función hepática y renal", "Descartar trauma craneano, infección y otras drogas"],
    actuar: ["CIWA-Ar de 10 o más: tratar. Repetir la escala cada 1 a 4 horas", "Diazepam: 10 a 20 mg oral cada 6 a 12 horas el primer día, y luego 5 a 10 mg según síntomas", "Severa, CIWA-Ar de 19 o más: carga con diazepam 20 mg oral cada 2 horas por 3 dosis, vigilando la sedación", "Adulto mayor o daño hepático: lorazepam 0,5 a 2 mg", "Alternativa: clordiazepóxido 25 a 100 mg", "Tiamina 100 mg al día endovenosa o intramuscular por 3 a 5 días", "Sospecha de Wernicke: tiamina 500 mg endovenosa cada 8 horas", "Reponer magnesio, potasio y fósforo", "Haloperidol solo sumado a benzodiazepina, si hay alucinaciones o agitación que no ceden"],
    despues: ["Hospitalizar: CIWA-Ar de 19 o más, convulsión, delirium, embarazo, enfermedad aguda o falta de apoyo", "Ambulatorio: control diario por hasta 5 días", "Saturación, sedación y presión tras cada dosis", "No terminar aquí: ofrecer tratamiento del consumo, con naltrexona o acamprosato y terapia", "Tamizar depresión y riesgo suicida"],
    fuente: "Sociedad Americana de Medicina de Adicciones 2020 y American Family Physician 2021, leídas en el original. La dosis de Wernicke aparece allí como esquema estudiado. Tiempos de inicio y criterios de Wernicke: conocimiento general.",
  },
  {
    id: "ps-delirium", tipo: "crisis", titulo: "Delirium", categoria: URG,
    descripcion: "Es una urgencia médica con cara de psiquiátrica. El tratamiento es encontrar la causa.",
    reconocer: ["Inicio en horas o días, fluctúa, con falla de atención", "Hipoactivo: somnoliento y callado. Es el más frecuente de pasar por alto y se confunde con depresión", "4AT: 4 o más, posible delirium", "Causas: infección, dolor, retención urinaria, constipación, hipoxia, electrolitos, infarto, ACV, abstinencia", "Fármacos: anticolinérgicos, benzodiazepinas, opioides, cambios recientes", "Hemograma, electrolitos, función renal, calcio, glicemia, orina, saturación y ECG. Imagen si hay foco, caída o anticoagulante"],
    actuar: ["Tratar todas las causas posibles, suele haber más de una", "Suspender lo que sobra: anticolinérgicos y sedantes", "Orientar, con reloj, luz natural, lentes, audífonos y familia presente", "Hidratar, levantar, tratar el dolor y proteger el sueño nocturno", "Retirar sondas y vías que no se necesiten. Evitar contención física", "Sufrimiento o riesgo que no cede con calma: haloperidol 0,5 mg oral o intramuscular, lo mínimo y por 1 semana o menos", "Parkinson o cuerpos de Lewy: no usar haloperidol", "Benzodiazepina: solo si es abstinencia de alcohol o sedantes"],
    despues: ["ECG antes y durante el antipsicótico", "Suspender el antipsicótico antes del alta, o dejar la fecha escrita", "Reevaluar cada día. Si no cede, buscar otra causa", "Explicar a la familia: puede tardar semanas en recuperarse", "Evaluar memoria a los 3 meses: aumenta el riesgo de demencia"],
    fuente: "NICE CG103, actualizada en 2023, leída en el original. La dosis de haloperidol, el estudio y el control a los 3 meses son de uso habitual.",
  },
  // ─── Trastornos ───
  {
    id: "ps-primer-episodio", tipo: "crisis", rotulos: CONTROL, titulo: "Primer Episodio Psicótico", categoria: TRAST,
    descripcion: "Partir pronto y con dosis baja, después de descartar una causa médica. Cada mes sin tratamiento empeora el pronóstico.",
    reconocer: ["Delirios, alucinaciones o desorganización, y desde cuándo", "Pródromo: aislamiento, baja en estudios o trabajo, desconfianza", "Drogas: cannabis, estimulantes y otras. Medir en orina", "Sugieren causa médica: inicio brusco, fiebre, convulsiones, alucinaciones visuales, desorientación, catatonia o edad fuera de lo habitual", "Buscar manía y depresión: cambian el tratamiento", "Basal: hemograma, glicemia o hemoglobina glicosilada, lípidos, prolactina, función hepática y renal, TSH, VIH, sífilis y ECG", "Peso, cintura y presión. Imagen cerebral según el caso"],
    actuar: ["Aripiprazol: partir con 5 a 10 mg al día y llegar a 10 a 15 mg. Máximo 30 mg", "Alternativas: risperidona, amisulprida, paliperidona, o cariprazina 1,5 a 6 mg", "Olanzapina no es la primera opción: mucho aumento de peso", "Insomnio o angustia al inicio: benzodiazepina por pocos días", "Evaluar cada semana el primer mes", "Sin respuesta a las 4 semanas con dosis y adherencia adecuadas: cambiar a uno de distinto perfil", "Familia, terapia cognitivo conductual y apoyo para volver a estudiar o trabajar desde el inicio", "Ofrecer temprano el inyectable de depósito"],
    despues: ["Peso y presión cada semana por 6 semanas. Glicemia a las 4 semanas. Todo de nuevo a los 3 meses y luego cada año", "Preguntar por inquietud, rigidez, sedación, sexualidad y menstruación", "Riesgo suicida: más alto en el primer año", "Suspender: solo tras 2 años sin síntomas, bajando en 6 meses o más y con control", "La esquizofrenia es GES. Ingresar la sospecha para no perder plazos"],
    fuente: "Guía internacional INTEGRATE 2025, leída en dos resúmenes: uno parte aripiprazol con 5 mg y otro con 10 mg. Dosis: folletos FDA. Estudio de causas médicas: práctica habitual.",
  },
  {
    id: "ps-esquizofrenia", tipo: "crisis", rotulos: CONTROL, titulo: "Esquizofrenia", categoria: TRAST,
    descripcion: "Dos antipsicóticos bien probados sin respuesta: clozapina. No sumar antipsicóticos para postergarla.",
    reconocer: ["Síntomas por 6 meses o más, con al menos 1 mes de fase activa y deterioro", "Positivos, negativos y cognitivos: seguirlos por separado", "Antes de decir que no responde: adherencia, dosis, consumo y nivel plasmático si se puede", "Negativos que parecen depresión, parkinsonismo o sedación por fármacos", "Riesgo suicida, consumo y salud física en cada control"],
    actuar: ["Risperidona: partir con 2 mg al día. Rango 4 a 6 mg", "Olanzapina: 5 a 10 mg al día, hasta 20 mg. Indicar metformina desde el inicio", "Quetiapina: 25 mg cada 12 horas y subir a 300 a 400 mg al día en 4 días. Máximo 750 mg", "Lurasidona: 40 a 160 mg al día, con comida de 350 calorías o más", "Paliperidona o amisulprida: alternativas de segunda línea", "Falla de 2 antipsicóticos, 4 semanas o más cada uno: clozapina", "Síntomas negativos: bajar la dosis dentro del rango, o cariprazina o aripiprazol", "Metformina: 500 mg al día y subir hasta 1 g cada 12 horas", "Terapia cognitivo conductual, intervención familiar y empleo con apoyo"],
    despues: ["Peso, cintura, presión, glicemia, lípidos y prolactina: 3 meses y luego cada año", "AIMS y examen motor cada 6 a 12 meses", "Dejar tabaco: al hacerlo suben los niveles de clozapina y olanzapina", "Depósito como opción de rutina, no como castigo", "Metformina: medir vitamina B12 cada año", "Suspender de golpe es la causa más frecuente de recaída"],
    fuente: "INTEGRATE 2025, leída en resúmenes. Dosis: folletos FDA. El folleto de risperidona permite hasta 16 mg, pero sobre 6 mg solo aumentan los efectos adversos. Comida con lurasidona, efecto del tabaco y frecuencia de AIMS: uso habitual.",
  },
  {
    id: "ps-mania", tipo: "crisis", rotulos: CONTROL, titulo: "Manía", categoria: TRAST,
    descripcion: "Suspender el antidepresivo, asegurar el sueño y elegir pensando en la mantención.",
    reconocer: ["Ánimo elevado o irritable con más energía, 1 semana o más, o menos si hubo que hospitalizar", "Duerme poco sin cansarse, habla rápido, gasta, se arriesga", "Buscar psicosis, síntomas mixtos y riesgo suicida", "Causas: antidepresivos, corticoides, estimulantes, cocaína, hipertiroidismo", "Test de embarazo antes de elegir", "Basal: función renal, TSH, calcio, hemograma, función hepática, glicemia, lípidos, peso y ECG"],
    actuar: ["Suspender antidepresivos y estimulantes", "Primera línea: litio, quetiapina, valproato, aripiprazol, risperidona, paliperidona, asenapina o cariprazina", "Litio: 300 mg cada 8 horas y ajustar a 0,8 a 1,2 mEq/L", "Quetiapina: 100, 200, 300 y 400 mg en los días 1 a 4. Rango 400 a 800 mg", "Risperidona: 2 a 3 mg al día. Rango 1 a 6 mg", "Aripiprazol: 15 mg al día, hasta 30 mg", "Valproato de liberación prolongada: 25 mg/kg al día. Nivel 50 a 125 mcg/mL. No en mujeres que puedan embarazarse", "Severa: combinar litio o valproato con un antipsicótico, actúa más rápido", "Olanzapina 10 a 15 mg, hasta 20 mg: segunda línea por su efecto metabólico", "Agitación: ver la ficha. Sin respuesta o riesgo vital: terapia electroconvulsiva"],
    despues: ["Respuesta esperable en 1 a 2 semanas. Si no la hay, revisar nivel y agregar o cambiar", "Litemia a los 5 a 7 días de cada cambio, 12 horas después de la última dosis", "Limitar gastos, manejo de vehículos y decisiones mayores mientras dure", "No retirar el tratamiento al mejorar: pasar a mantención", "La bipolaridad es GES desde los 15 años"],
    fuente: "CANMAT 2018 y NICE CG185, leídas en el original. Dosis: folletos FDA. En hombres, el valproato exige además hablar de anticoncepción (agencia británica, 2024).",
  },
  {
    id: "ps-bipolar", tipo: "crisis", rotulos: CONTROL, titulo: "Bipolaridad: Depresión y Mantención", categoria: TRAST,
    descripcion: "El antidepresivo solo no se usa en bipolaridad tipo I. La mantención se elige según el polo que más se repite.",
    reconocer: ["En toda depresión, preguntar por hipomanía y pedir la versión de la familia", "Sugieren bipolaridad: inicio joven, psicosis, posparto, familiares, muchas recaídas o viraje con antidepresivo", "Riesgo suicida: muy alto en la fase depresiva y mixta", "Revisar adherencia, nivel de litio, tiroides y consumo"],
    actuar: ["Quetiapina: 50, 100, 200 y 300 mg en la noche, días 1 a 4. Quedar en 300 mg", "Lurasidona: 20 a 120 mg con comida, sola o con litio o valproato", "Litio: nivel de 0,8 a 1,2 mEq/L", "Lamotrigina: 25 mg al día por 2 semanas, 50 mg por 2 semanas, 100 mg la semana 5 y 200 mg desde la 6", "Con valproato, la mitad: 25 mg día por medio, luego 25, 50 y 100 mg", "Con carbamazepina u otro inductor necesita más dosis: ver folleto", "Cariprazina 1,5 a 3 mg: alternativa", "Antidepresivo: solo sumado a un estabilizador, y nunca con síntomas mixtos", "Mantención: litio, quetiapina, lamotrigina, valproato, aripiprazol o asenapina", "Psicoeducación, sueño regular e intervención familiar"],
    despues: ["Lamotrigina: cualquier exantema obliga a suspender y evaluar el mismo día", "Si la dejó por más de 5 vidas medias, unos 5 días o más, partir de cero", "Anticonceptivo con estrógeno baja la lamotrigina: ajustar al iniciar y al suspender", "Lamotrigina protege poco de la manía: no usarla sola si predomina", "Plan escrito de señales tempranas de recaída", "Mantención a largo plazo desde el primer episodio de manía"],
    fuente: "CANMAT 2018, leída en el original; cariprazina, actualización 2023 leída en un resumen. Lamotrigina, quetiapina y lurasidona: folletos FDA. Los 5 días se calculan con una vida media cercana a 25 horas: con valproato dura más y con inductores menos.",
  },
  {
    id: "ps-depresion-resistente", tipo: "crisis", rotulos: CONTROL, titulo: "Depresión que no Responde", categoria: TRAST,
    descripcion: "Antes de sumar fármacos, confirmar diagnóstico, dosis, tiempo y adherencia.",
    reconocer: ["Falla: menos de 20 a 25 % de mejoría a las 4 semanas con dosis adecuada", "Difícil de tratar: 2 o más antidepresivos bien probados", "Reconsiderar: bipolaridad, psicosis, consumo, trauma, personalidad, apnea del sueño, hipotiroidismo, dolor", "Fármacos que contribuyen: corticoides, interferón, hormonales", "PHQ-9 en cada control", "Riesgo suicida en cada control"],
    actuar: ["Subir a la dosis máxima que tolere. Sin ninguna respuesta, cambiar", "Agregar psicoterapia si no la tiene", "Respuesta parcial o 2 fallas: agregar aripiprazol 2 a 5 mg, rango 5 a 15 mg", "Segunda línea para agregar: quetiapina, litio, cariprazina, olanzapina, ketamina o esketamina", "Litio como refuerzo: 0,6 a 0,8 mEq/L", "Esketamina nasal: 56 a 84 mg, 2 veces por semana por 4 semanas, semanal hasta la 8, y luego cada 1 a 2 semanas. Observar 2 horas con presión", "Estimulación magnética: 5 días por semana por 4 a 6 semanas", "Terapia electroconvulsiva: responden 65 a 75 %. Preferir en psicosis, catatonia, riesgo suicida o rechazo de alimentos"],
    despues: ["Evaluar cada cambio a las 2 a 4 semanas y decidir. No acumular fármacos", "Aripiprazol: vigilar inquietud y peso", "Mantener 6 a 12 meses tras la remisión, y 2 años o más con riesgo de recaída", "Retirar de a poco. Más síntomas de suspensión: paroxetina y venlafaxina", "Si nada resulta: segunda opinión y centrarse en función y calidad de vida"],
    fuente: "CANMAT 2023, leída en el original (doi.org/10.1177/07067437241245384). Aripiprazol y esketamina: folletos FDA. El nivel de litio como refuerzo es de uso habitual.",
  },
  {
    id: "ps-toc", tipo: "crisis", rotulos: CONTROL, titulo: "Trastorno Obsesivo Compulsivo", categoria: TRAST,
    descripcion: "Necesita dosis más altas y más tiempo que la depresión.",
    reconocer: ["Obsesiones o compulsiones que quitan más de 1 hora al día o alteran la vida", "Preguntar directo: lavar, revisar, ordenar, contar, pensamientos que asustan. Suele ocultarlo por vergüenza", "Pensamientos de daño que le repugnan no son lo mismo que intención", "Buscar depresión, riesgo suicida, tics, bipolaridad y trastorno alimentario", "Preguntar cuánto participa la familia en los rituales"],
    actuar: ["Terapia de exposición con prevención de respuesta: primera opción, sola o con fármaco", "Sertralina: 50 mg, hasta 200 mg al día", "Fluoxetina: 20 mg, habitual 40 a 60 mg, hasta 80 mg", "Paroxetina: 20 mg, habitual 40 a 60 mg", "Fluvoxamina: 50 mg, habitual 200 mg, hasta 300 mg", "Escitalopram: 10 mg, habitual 20 mg", "Probar 8 a 12 semanas, con 4 a 6 en la dosis máxima tolerada", "Falla de 2: clomipramina 25 mg y subir de a poco hasta 250 mg, con ECG", "Respuesta parcial: agregar aripiprazol o risperidona en dosis baja"],
    despues: ["Control mensual hasta responder. La mejoría parcial es lo habitual", "Mantener 1 a 2 años y retirar en meses", "Enseñar a la familia a no participar en los rituales", "Clomipramina con otro serotoninérgico: riesgo de síndrome serotoninérgico y niveles altos", "Derivar a un centro especializado si falla terapia más 3 fármacos"],
    fuente: "American Family Physician 2015, leída en el original. Esa revisión permite escitalopram hasta 40 mg; aquí se deja en 20 mg por el QT. Refuerzo con antipsicótico y derivación: uso habitual.",
  },
  {
    id: "ps-tept", tipo: "crisis", rotulos: CONTROL, titulo: "Estrés Postraumático", categoria: TRAST,
    descripcion: "Primero psicoterapia centrada en el trauma. Las benzodiazepinas empeoran el resultado.",
    reconocer: ["Más de 1 mes: revive el trauma, evita, está en alerta y con ánimo negativo", "Preguntar por el trauma con cuidado y sin exigir el relato", "¿Sigue en peligro? Violencia de pareja y abuso: seguridad primero", "Buscar depresión, consumo, riesgo suicida, dolor y golpe en la cabeza", "Menos de 1 mes: estrés agudo. No hacer relato obligatorio del evento"],
    actuar: ["Terapia de procesamiento cognitivo, exposición prolongada o EMDR", "Si no hay acceso o prefiere fármaco: sertralina 25 mg y subir a 50 a 200 mg", "Paroxetina: 20 mg, hasta 50 mg", "Venlafaxina de liberación prolongada: 37,5 mg y subir hasta 225 mg", "Pesadillas: prazosina 1 mg al acostarse y subir de a poco, vigilando la presión", "No usar benzodiazepinas ni cannabis", "No agregar antipsicóticos de rutina, ni risperidona ni valproato", "Tratar a la vez el consumo: no exigir abstinencia para empezar"],
    despues: ["Control en 2 a 4 semanas, y respuesta a las 8 a 12", "Mantener el fármaco 12 meses si respondió", "Prazosina: avisar el mareo de la primera dosis", "Ofrecer teleconsulta si la distancia es una barrera", "Violencia sexual o maltrato: revisar la obligación de denunciar y las redes de apoyo"],
    fuente: "Guía VA/DoD 2023, leída en su versión rápida. Dosis inicial de prazosina, plazos de control y duración: uso habitual.",
  },
  {
    id: "ps-limite", tipo: "crisis", rotulos: CONTROL, titulo: "Personalidad Límite", categoria: TRAST,
    descripcion: "El tratamiento es la psicoterapia estructurada. Los fármacos son un apoyo corto y con un objetivo claro.",
    reconocer: ["Patrón desde la juventud: relaciones intensas, miedo al abandono, impulsividad, vacío y cambios de ánimo en horas", "Diferenciar de bipolaridad: allí los cambios duran días o semanas", "Autolesiones: función, frecuencia y método", "Riesgo suicida: evaluar siempre, aunque se repita", "Buscar trauma, depresión, consumo, trastorno alimentario y déficit atencional"],
    actuar: ["Explicar el diagnóstico con respeto: tiene tratamiento y suele mejorar con los años", "Terapia dialéctico conductual, basada en mentalización u otra estructurada", "Un equipo, un plan y límites claros acordados con el paciente", "Fármaco solo para un síntoma definido, por tiempo limitado y junto a la terapia", "Tratar las comorbilidades según su propia guía", "Evitar benzodiazepinas y juntar varios fármacos", "Crisis: validar, usar el plan de seguridad y decidir con calma", "Hospitalización breve y con objetivo, si no puede mantenerse seguro"],
    despues: ["Revisar los fármacos al menos cada 6 meses y retirar lo que no sirvió", "Plan de crisis escrito y compartido con urgencia", "Mismo equipo en el tiempo. Avisar con anticipación los cambios", "Trabajar con la familia si la persona acepta", "Cuidado del equipo: reuniones y supervisión"],
    fuente: "Asociación Americana de Psiquiatría 2024, leída en resúmenes. Manejo de crisis y hospitalización: práctica habitual.",
  },
  {
    id: "ps-alimentario", tipo: "crisis", rotulos: CONTROL, titulo: "Trastornos Alimentarios", categoria: TRAST,
    descripcion: "Puede tener riesgo vital con exámenes normales. El peso no es el único criterio.",
    reconocer: ["Tamizaje SCOFF: 2 o más respuestas positivas", "Anorexia, bulimia o atracones. Preguntar por vómitos, laxantes, ejercicio y restricción de insulina", "Riesgo alto: IMC menor de 13, frecuencia menor de 40, QT prolongado, menos de 35,5 °C o baja de 1 kg o más por semana por 2 semanas", "También: potasio menor de 2,5, glicemia menor de 54 mg/dL, fósforo que cae o no poder pararse sin usar los brazos", "ECG, electrolitos, fósforo, magnesio, glicemia, función renal, hepática y hemograma", "Riesgo suicida: es causa frecuente de muerte"],
    actuar: ["Cualquier signo de riesgo alto: hospitalizar", "Anorexia: recuperar peso y psicoterapia. En adolescentes, terapia basada en la familia", "Realimentar con nutrición. En general, 1.400 calorías al día. Con riesgo muy alto, menos: puede partir con 10 kcal/kg al día", "Tiamina antes de realimentar", "Reponer fósforo, potasio y magnesio", "Bulimia: terapia cognitivo conductual más fluoxetina 60 mg al día", "Atracones: terapia cognitivo conductual. Fármaco: lisdexanfetamina o antidepresivo", "Bupropión: contraindicado en bulimia y anorexia, por convulsiones"],
    despues: ["Los primeros días: fósforo, potasio y magnesio a diario", "Peso siempre en las mismas condiciones", "Densitometría: considerarla tras 2 años de bajo peso en adultos", "Anticonceptivo oral para proteger el hueso: no sirve", "Salud dental si hay vómitos", "Equipo: psiquiatría, psicología, nutrición y medicina"],
    fuente: "American Family Physician (resumen de la guía americana 2023), NICE NG69 y criterios MEED británicos leídos en un resumen de dietistas. Tiamina, bupropión y frecuencia de exámenes: uso habitual.",
  },
  // ─── Fármacos ───
  {
    id: "ps-litio", tipo: "crisis", rotulos: CONTROL, titulo: "Litio", categoria: FARM,
    descripcion: "Previene recaídas y suicidio. Margen estrecho: el paciente debe saber qué lo intoxica.",
    reconocer: ["Antes: función renal, electrolitos, calcio, TSH, peso, test de embarazo, y ECG si hay riesgo cardíaco", "Evitar con filtración menor de 30, deshidratación o dificultad para controlarse", "Suben el nivel: antiinflamatorios, tiazidas, inhibidores de la enzima convertidora y antagonistas de angiotensina", "Embarazo: ver la ficha de embarazo y posparto"],
    actuar: ["Partir con 300 mg cada 8 horas y subir 300 mg cada 3 días según nivel y tolerancia", "Adulto mayor o filtración reducida: partir con menos y subir lento", "Medir a las 12 horas de la última dosis", "Meta aguda: 0,8 a 1,2 mEq/L. Mantención: 0,6 a 1,0 mEq/L", "Adulto mayor: 0,4 a 0,8 mEq/L", "Desde 1,5 mEq/L: riesgo de toxicidad", "Educar: beber agua, sal estable, no tomar antiinflamatorios", "Vómitos, diarrea o fiebre: suspender y medir el nivel"],
    despues: ["Nivel 1 semana después de iniciar o cambiar, y semanal hasta que se estabilice", "Cada 3 meses el primer año y luego cada 6", "Seguir cada 3 meses: adulto mayor, interacciones, daño renal o nivel de 0,8 o más", "Cada 6 meses: función renal, calcio, TSH y peso", "Temblor: revisar el nivel, y considerar propranolol", "Suspender en 4 semanas o más, idealmente 3 meses: de golpe provoca recaída"],
    fuente: "Folleto FDA, CANMAT 2018 y NICE CG185, leídos en el original. La FDA fija la mantención en 0,8 a 1,0. Propranolol y partida en adulto mayor: uso habitual.",
  },
  {
    id: "ps-clozapina", tipo: "crisis", rotulos: CONTROL, titulo: "Clozapina", categoria: FARM,
    descripcion: "La más eficaz cuando fallan otros. La constipación también puede matar: preguntar por ella siempre.",
    reconocer: ["Indicación: falla de 2 antipsicóticos, o riesgo suicida persistente en esquizofrenia", "Neutrófilos basales de 1.500 o más", "Peso, cintura, presión, glicemia, lípidos, función hepática y renal, TSH, ECG, y troponina con proteína C reactiva basales", "Evitar: carbamazepina, por falta de neutrófilos, y otros anticolinérgicos", "Preguntar tabaco: dejar de fumar sube el nivel"],
    actuar: ["Día 1: 12,5 mg 1 o 2 veces. Subir 25 a 50 mg al día según tolerancia, hasta 300 a 450 mg a las 2 semanas", "Ambulatorio, adulto mayor o daño hepático: más lento, 25 mg cada 2 días", "Luego hasta 100 mg más, 1 o 2 veces por semana. Máximo 900 mg al día", "Nivel plasmático: 350 ng/mL o más. Sin respuesta a las 12 semanas, hasta 550", "Olvidó 1 día: reiniciar con 40 a 50 % de la dosis. 2 días: 25 %. Más de 2 días: partir con 12,5 mg", "Metformina desde el inicio", "Laxante preventivo si hay tendencia a constiparse", "Sialorrea: chicle sin azúcar, o atropina en gotas bajo la lengua"],
    despues: ["Hemograma semanal hasta la semana 18 y luego mensual, según la norma chilena", "1.000 a 1.499: seguir, con hemograma cada 48 horas hasta 1.500", "500 a 999: suspender, hemograma diario hasta 1.000 y hematología", "Menos de 500: suspender y hematología urgente. Con fiebre, hospitalizar", "Primer mes: fiebre, taquicardia o dolor de pecho, pensar en miocarditis. Troponina y proteína C reactiva", "Convulsiones: revisar el nivel y bajar la dosis", "Infección o fiebre: hemograma el mismo día", "Retirar en 4 a 6 semanas, salvo urgencia"],
    fuente: "Norma técnica MINSAL de clozapina y folleto FDA 2026, leídos en el original; niveles, INTEGRATE 2025. La FDA pide hemograma semanal por 6 meses, cada 2 semanas hasta los 12 y luego mensual. Troponina basal, laxante y atropina: uso habitual.",
  },
  {
    id: "ps-deposito", tipo: "crisis", rotulos: CONTROL, titulo: "Antipsicóticos de Depósito", categoria: FARM,
    descripcion: "Una opción de rutina que reduce recaídas. Siempre probar antes la tolerancia por vía oral.",
    reconocer: ["Ofrecer desde el primer episodio, no solo cuando no toma el oral", "Confirmar que toleró el mismo fármaco oral", "Paliperidona: evitar con filtración menor de 50", "Nunca iniciar con antecedente reciente de síndrome neuroléptico maligno", "Revisar la presentación: en Chile la paliperidona suele rotularse como base (150 mg equivalen a 234 mg de palmitato)"],
    actuar: ["Paliperidona mensual: 150 mg el día 1 y 100 mg el día 8, en deltoides. Luego 75 mg al mes, rango 25 a 150 mg. No requiere oral", "Aripiprazol mensual: 400 mg, con aripiprazol oral 10 a 20 mg por 14 días", "Risperidona cada 2 semanas: 25 mg, hasta 50 mg, con risperidona oral las primeras 3 semanas", "Haloperidol decanoato: 10 a 15 veces la dosis oral diaria, cada 4 semanas. Primera inyección: máximo 100 mg", "El resto de la primera dosis de haloperidol, a los 3 a 7 días", "Técnica: intramuscular profunda, alternando el lado"],
    despues: ["Agendar la siguiente fecha antes de que se vaya", "Dosis atrasada: revisar el folleto, cada fármaco tiene su propia regla", "Efectos motores, peso, prolactina y sitio de punción en cada control", "Con efecto adverso no se puede retirar: dura semanas", "Al cambiar a oral, partir cuando tocaría la próxima inyección"],
    fuente: "Folletos FDA, leídos en el original: la paliperidona aparece como palmitato, 234, 156 y 117 mg. La conversión a base, el fraccionamiento de haloperidol y el cambio a oral son de conocimiento general: confirmar con la caja.",
  },
  {
    id: "ps-efectos", tipo: "crisis", rotulos: CONTROL, titulo: "Efectos Adversos y Control Metabólico", categoria: FARM,
    descripcion: "Son la razón más frecuente para dejar el tratamiento. Preguntar por cada uno, no esperar que los cuente.",
    reconocer: ["Distonía aguda: horas o días. Cuello, ojos, mandíbula. Laringe: riesgo vital", "Acatisia: inquietud que obliga a moverse. Se confunde con agitación y aumenta el riesgo suicida", "Parkinsonismo: semanas. Rigidez, lentitud, temblor", "Discinesia tardía: meses o años. Medir con AIMS", "Prolactina alta: amenorrea, secreción mamaria, disfunción sexual", "Peso, cintura, presión, glicemia y lípidos", "ECG si hay riesgo cardíaco o se suman fármacos que alargan el QT"],
    actuar: ["Distonía aguda: biperideno 2 a 5 mg intramuscular o endovenoso lento. Repetir a los 30 minutos si hace falta", "Acatisia: bajar la dosis o cambiar. Propranolol 10 a 30 mg, 2 a 3 veces al día, o mirtazapina 15 mg", "Parkinsonismo: bajar la dosis o cambiar. Anticolinérgico solo por poco tiempo, y evitarlo en adulto mayor", "Discinesia tardía: cambiar a clozapina o quetiapina, o usar inhibidor de VMAT2. No dar anticolinérgicos: la empeoran", "Prolactina alta: agregar aripiprazol 5 mg o cambiar a un agonista parcial", "Aumento de peso: metformina 500 mg al día, hasta 1 g cada 12 horas", "Con olanzapina o clozapina: metformina desde el inicio", "Obesidad o alza rápida: considerar semaglutida o liraglutida"],
    despues: ["Peso, cintura y presión cada semana por 6 semanas", "Glicemia a las 4 semanas", "Panel completo a los 3 meses y luego cada año", "QT corregido mayor de 500 ms: suspender o cambiar", "Reevaluar en 2 semanas todo cambio por efecto adverso", "Metformina: vitamina B12 cada año, y suspender si la filtración es menor de 30"],
    fuente: "INTEGRATE 2025, leída en resúmenes del colegio de Australia y Nueva Zelanda y otros. Biperideno, anticolinérgicos y límite renal de metformina: uso habitual.",
  },
  {
    id: "ps-retiro-bzd", tipo: "crisis", rotulos: CONTROL, titulo: "Retiro de Benzodiazepinas", categoria: FARM,
    descripcion: "De a poco, con acuerdo y sin apuro. Suspender de golpe puede causar convulsiones y muerte.",
    reconocer: ["Quién: toma casi todos los días por más de 1 mes. Asumir dependencia física", "Revisar cada 3 meses si el beneficio supera al riesgo", "Más riesgo: opioides, alcohol, caídas, apnea, conducir, edad avanzada", "Fármaco, dosis total del día, tiempo de uso e intentos previos", "Hospitalizar para retirar: convulsiones o delirium previos, dosis muy altas o inestabilidad", "Embarazo: retiro lento y con especialista, nunca brusco"],
    actuar: ["Acordar el plan con el paciente. No es un castigo", "Bajar 5 a 10 % cada 2 a 4 semanas. Nunca más de 25 % cada 2 semanas", "Al final, pasos más pequeños", "Síntomas molestos: detener la bajada o volver al paso anterior, y seguir después", "Acción corta: se puede cambiar a una de acción larga. Usar la calculadora y partir por la cifra menor", "Terapia cognitivo conductual, para ansiedad o insomnio, durante el retiro", "Tratar la ansiedad o la depresión de fondo", "No sustituir por zopiclona ni por alcohol"],
    despues: ["Control antes de cada bajada, y al menos cada mes", "Entregar por escrito el calendario, y pocas dosis por receta", "Alerta: confusión, alucinaciones, convulsión o ideas suicidas. A urgencia", "Puede tardar meses o más de 1 año. Una dosis menor ya es un logro", "Con opioides: tener naloxona disponible"],
    fuente: "Guía conjunta de 10 sociedades de EE. UU. sobre retiro de benzodiazepinas 2025, leída en el original.",
  },
  // ─── Situaciones especiales ───
  {
    id: "ps-embarazo", tipo: "crisis", rotulos: CONTROL, titulo: "Embarazo y Posparto", categoria: ESP,
    descripcion: "No tratar también daña. No suspender de golpe al saber del embarazo, salvo valproato.",
    reconocer: ["A toda mujer en edad fértil: plan de embarazo y anticoncepción antes de recetar", "Antecedente de bipolaridad o psicosis posparto: riesgo muy alto las primeras semanas", "Psicosis posparto: inicio en días, insomnio, confusión, delirios sobre el bebé. Es una urgencia", "Depresión: PHQ-9 y preguntar por ideas de daño a sí misma o al bebé", "Violencia, consumo y red de apoyo"],
    actuar: ["Valproato: contraindicado. Si se embaraza usándolo, suspender y derivar con urgencia. Con epilepsia, decidir con neurología", "Carbamazepina: evitar", "Antidepresivo que funciona: en general se mantiene. Si parte de cero, sertralina es la más usada", "Paroxetina y venlafaxina: más síntomas en el recién nacido", "Bipolaridad: preferir un antipsicótico. Litio solo si este no fue eficaz", "Si sigue con litio: nivel cada 4 semanas y cada semana desde la 36, con la menor dosis eficaz", "Litio en el primer trimestre: ofrecer ecocardiograma fetal", "Parto: hospital, hidratar, suspender el litio al iniciar el trabajo de parto y medir a las 12 horas de la última dosis. Evitar antiinflamatorios", "Psicosis posparto: hospitalizar, antipsicótico, y no dejar al bebé solo con ella"],
    despues: ["Reiniciar el litio pronto tras el parto si el nivel es menor de 1,0, y repetir a los 5 a 7 días", "Observar al recién nacido: temblor, irritabilidad, succión y respiración", "Lactancia: se apoya con la mayoría de los antidepresivos. NICE la desaconseja con clozapina, carbamazepina y litio", "Proteger el sueño de la madre: es tratamiento", "Control en la primera semana posparto si hay bipolaridad o psicosis previa", "Plan escrito y compartido con obstetricia y neonatología"],
    fuente: "NICE CG192, leída en el original, y guía perinatal del noroeste de Inglaterra 2025. Sertralina como primera opción, manejo de psicosis posparto y control en la primera semana: práctica habitual.",
  },
  {
    id: "ps-involuntaria", tipo: "crisis", rotulos: ["🔎 Requisitos", "📝 Qué hacer", "📅 Plazos"], titulo: "Hospitalización Involuntaria", categoria: ESP,
    descripcion: "Es excepcional y debe cumplir todos los requisitos a la vez. Reglamento nuevo desde octubre de 2025.",
    reconocer: ["Riesgo cierto e inminente para la vida o integridad, propia o de otros", "No existe una alternativa menos restrictiva", "La finalidad es terapéutica", "Prescrita y firmada por 2 profesionales de distintas disciplinas, uno de ellos médico, de preferencia psiquiatra", "Ninguno puede ser familiar ni tener interés en el caso", "No son motivo: discapacidad, problemas sociales, ideas políticas o religiosas, ni conflictos familiares"],
    actuar: ["Primero, ofrecer la hospitalización voluntaria y dejarlo registrado", "Informe con los hechos observados, las acciones previas y por qué no bastaron", "Indicar plazo y plan de tratamiento", "Explicar a la persona la medida y sus derechos, en palabras simples", "Avisar a la SEREMI de Salud por la plataforma, en máximo 24 horas", "Avisar a un familiar o a quien la persona elija. Registrar los intentos: 3 llamadas el mismo día y 3 más en otros días", "Contención: solo si falla lo demás, con indicación médica, el menor tiempo posible y vigilancia", "Tratamientos irreversibles: prohibidos"],
    despues: ["Antes de 72 horas: reevaluar el médico y un segundo clínico. Pasar a voluntaria, dar el alta o continuar", "A las 72 horas: la SEREMI resuelve y pide la revisión del Tribunal de Familia", "Cada 30 días corridos: nueva revisión", "Terminar la medida apenas deje de cumplirse un requisito", "Voluntaria de más de 30 días: también se informa", "Registrar todo: es una medida que se fiscaliza"],
    fuente: "Ley 21.331 y Decreto 9 del Ministerio de Salud (Diario Oficial, 3 de octubre de 2025), leídos en el original. Reemplaza al Decreto 570. Es un resumen: ante dudas, consultar al equipo jurídico del hospital.",
  },
  {
    id: "ps-tec", titulo: "Terapia Electroconvulsiva", categoria: ESP,
    duracion: "5 a 10 minutos · 6 a 12 sesiones", anestesia: "General breve", posicion: "Decúbito supino",
    descripcion: "El tratamiento más eficaz para la depresión severa: responden 65 a 75 %. Segura y sin dolor, con anestesia.",
    indicaciones: ["Depresión con psicosis, riesgo suicida o rechazo de alimentos", "Catatonia sin respuesta a lorazepam, o maligna", "Depresión que no responde a fármacos", "Manía severa o síndrome neuroléptico maligno, sin respuesta", "Buena respuesta previa o preferencia del paciente", "Embarazo: posible, con equipo obstétrico"],
    contraindicaciones: ["No hay absolutas. Se pesa cada riesgo", "Hipertensión endocraneana o lesión que ocupa espacio", "Infarto, hemorragia cerebral o ACV recientes", "Aneurisma inestable, feocromocitoma", "Arritmia o insuficiencia cardíaca descompensada", "Riesgo anestésico alto"],
    preparacion: ["Consentimiento informado escrito, con el paciente y su familia", "Evaluación de anestesia, ECG, electrolitos, y otros según el caso", "Medir memoria y síntomas antes de partir", "Suspender o bajar benzodiazepinas y anticonvulsivantes: acortan la convulsión", "Litio: suspender o bajar antes, por confusión", "Los antidepresivos se mantienen", "Ayuno, y retirar prótesis dental y lentes"],
    tecnica: ["Pausa de seguridad. Monitor, oxígeno y vía venosa", "Inducción breve y relajante muscular. Protector bucal", "Unilateral derecha: menos efecto en la memoria", "Bitemporal: puede ser más eficaz, con más efecto en la memoria. Preferir si hay riesgo vital", "Pulso breve cercano a 1 ms. Ultrabreve de 0,3 ms: algo menos eficaz y mejor para la memoria", "Registrar la convulsión: motora y en electroencefalograma", "Sesiones 2 o 3 veces por semana"],
    postoperatorio: ["Vigilar hasta que esté despierto y orientado", "Cefalea y dolor muscular: paracetamol", "Medir ánimo y memoria cada semana", "No conducir ni decidir asuntos importantes durante el curso", "Al terminar: antidepresivo o litio, o sesiones de mantención. Sin eso, recae la mayoría"],
    complicaciones: ["Confusión breve al despertar", "Pérdida de recuerdos cercanos al tratamiento, en general transitoria", "Arritmia o alza de presión pasajeras", "Convulsión prolongada: benzodiazepina o propofol", "Lesión dental", "Muerte: muy rara, similar a la de la anestesia general"],
    fuente: "CANMAT 2023, leída en el original: indicaciones, técnica, número de sesiones y fármacos. Contraindicaciones, preparación y cuidados: práctica habitual.",
  },
];

// Fichas compartidas, con la categoría de este pack.
const COMPARTIDAS = [[FICHAS_URG, "ur-agitacion", URG], [FICHAS_MF, "mf-depresion", TRAST], [FICHAS_MF, "mf-ansiedad", TRAST], [FICHAS_MF, "mf-insomnio", TRAST]].map(([lista, id, categoria]) => ({ ...de(lista, id), categoria }));
export const CIRUGIAS = [URG, TRAST, FARM, ESP].flatMap((c) => [...NUEVAS, ...COMPARTIDAS].filter((f) => f.categoria === c));

export const TEMAS = [
  { id: "psicosis", label: "Psicosis", subtopics: ["Esquizofrenia que no responde", "Psicosis por cannabis y estimulantes", "Síntomas negativos", "Trastorno esquizoafectivo"] },
  { id: "animo", label: "Ánimo", subtopics: ["Episodios con síntomas mixtos", "Ciclado rápido", "Depresión con psicosis", "Duelo prolongado"] },
  { id: "ansiedad", label: "Ansiedad y trauma", subtopics: ["Trastorno de pánico", "Ansiedad social", "Trauma complejo", "Trastorno funcional neurológico"] },
  { id: "adicciones", label: "Adicciones", subtopics: ["Naltrexona y acamprosato", "Dependencia de cocaína y pasta base", "Cannabis problemático", "Patología dual"] },
  { id: "hospital", label: "Hospital y adulto mayor", subtopics: ["Psicofármacos en enfermedad renal y hepática", "Capacidad para decidir", "Síntomas conductuales en demencia", "Encefalitis autoinmune"] },
  { id: "practica", label: "Psicoterapia y práctica", subtopics: ["Examen mental", "Formulación de caso", "Entrevista motivacional", "Déficit atencional en adultos"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: SCORES, cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de psiquiatría",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de psiquiatría", preparacion: "📋 Preparación", tecnica: "🔧 Técnica", despues: "🛌 Cuidados posteriores" },
};
