// ============================================================
// PACK DE MEDICINA DE URGENCIA — CONTENIDO DE LA BIBLIOTECA
// Scores, calculadora de dosis, fichas y temas del adulto. Cada uno lleva su
// fuente. Las dosis las aprueba el equipo antes de publicarse: no cambiarlas sin
// citar una fuente nueva. Las fichas y scores que comparte con medicina interna
// se toman de ese pack: corregirlos allá los corrige en ambos.
// ============================================================
import { INFUSION } from "../infusion";
import { SCORES as SCORES_MI, CIRUGIAS as FICHAS_MI } from "../medicina_interna/contenido";
import { calcularDosis } from "../calculoDosis";
import { DOSIS, PESO_MIN, PESO_MAX } from "./dosis";

const SI_NO = (puntos) => [["No", 0], ["Sí", puntos]];
const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
const scoreMI = (id) => SCORES_MI.find((s) => s.id === id);
const URG = "Urgencias", TRAUMA = "Trauma y quemados", PROC = "Procedimientos";

// Quemados: 2 mL/kg por % de superficie en 24 horas, la mitad en las primeras 8
// desde la quemadura. Devuelve los mL por hora para completar esa primera mitad.
export const volumenQuemado = ({ peso, sq }) => 2 * peso * sq;
export const ritmoQuemado = (d) => Math.round(volumenQuemado(d) / 2 / (8 - d.horas));

// Regla canadiense de columna: riesgo alto → imagen; sin factor de bajo riesgo → imagen;
// con él, decide si rota el cuello 45° a cada lado.
export const columnaCanadiense = ([alto, bajo, rota]) => (alto === 1 || bajo === 0 || rota === 0 ? "Pedir imagen" : "Sin imagen");

const BRAZO = [["Lo mantiene 10 segundos", 0], ["Cae antes, sin tocar la cama", 1], ["Algo de esfuerzo contra gravedad", 2], ["Sin esfuerzo contra gravedad", 3], ["Sin movimiento", 4]];
const PIERNA = [["La mantiene 5 segundos", 0], ["Cae antes, sin tocar la cama", 1], ["Algo de esfuerzo contra gravedad", 2], ["Sin esfuerzo contra gravedad", 3], ["Sin movimiento", 4]];

export const SCORES = [
  {
    id: "dosisurg", nombre: "Calculadora de dosis e infusiones", desc: "Adultos: intubación, sedación, vasoactivos y trombólisis", tipo: "dosis",
    dosis: DOSIS, pesoMin: PESO_MIN, pesoMax: PESO_MAX, calcular: calcularDosis,
    fuente: "Intubación: Internet Book of Critical Care 2026. Sedación: American Board of Emergency Medicine, reconfirmado en 2026, y Royal Cornwall Hospitals. Bradicardia y arritmias: AHA 2025. ACV: AHA/ASA 2026. Infarto: ACC/AHA 2025. Convulsión: ABEM 2024. Diluciones de referencia: comparar con las de tu hospital.",
  },
  {
    id: "glasgow", nombre: "Glasgow", desc: "Nivel de conciencia del adulto", tipo: "grupos", max: 15,
    grupos: [
      ["Apertura ocular", [["Espontánea", 4], ["A la voz", 3], ["A la presión", 2], ["No abre", 1]]],
      ["Respuesta verbal", [["Orientado", 5], ["Confuso", 4], ["Palabras", 3], ["Sonidos", 2], ["Sin respuesta", 1]]],
      ["Respuesta motora", [["Obedece", 6], ["Localiza", 5], ["Flexión normal", 4], ["Flexión anormal", 3], ["Extensión", 2], ["Sin respuesta", 1]]],
    ],
    interpretar: (s) => s <= 8 ? "8 o menos: grave. Evaluar protección de la vía aérea" : s <= 12 ? "9 a 12: moderado" : "13 a 15: leve. Vigilar si no es 15",
    fuente: "Teasdale, actualización de 2014. Registrar cada componente por separado. Si uno no se puede evaluar (tubo, párpados cerrados por edema), anotarlo así y no sumar.",
  },
  {
    id: "nihss", nombre: "NIHSS", desc: "Gravedad del ataque cerebrovascular", tipo: "grupos", max: 42,
    grupos: [
      ["1a. Conciencia", [["Alerta", 0], ["Somnoliento, despierta a la voz", 1], ["Responde solo a estímulos repetidos o dolorosos", 2], ["No responde", 3]]],
      ["1b. Preguntas: mes y edad", [["Ambas correctas", 0], ["Una correcta", 1], ["Ninguna", 2]]],
      ["1c. Órdenes: cerrar ojos y apretar la mano", [["Ambas", 0], ["Una", 1], ["Ninguna", 2]]],
      ["2. Mirada", [["Normal", 0], ["Parálisis parcial", 1], ["Desviación forzada", 2]]],
      ["3. Campo visual", [["Normal", 0], ["Hemianopsia parcial", 1], ["Hemianopsia completa", 2], ["Ceguera bilateral", 3]]],
      ["4. Parálisis facial", [["Normal", 0], ["Leve", 1], ["Parcial, inferior", 2], ["Completa", 3]]],
      ["5a. Brazo izquierdo", BRAZO],
      ["5b. Brazo derecho", BRAZO],
      ["6a. Pierna izquierda", PIERNA],
      ["6b. Pierna derecha", PIERNA],
      ["7. Ataxia", [["Ausente, o no evaluable", 0], ["Una extremidad", 1], ["Dos extremidades", 2]]],
      ["8. Sensibilidad", [["Normal", 0], ["Pérdida leve a moderada", 1], ["Pérdida severa", 2]]],
      ["9. Lenguaje", [["Normal", 0], ["Afasia leve a moderada", 1], ["Afasia severa", 2], ["Mudo o afasia global", 3]]],
      ["10. Disartria", [["Normal", 0], ["Leve a moderada", 1], ["Severa, o no habla", 2]]],
      ["11. Extinción o inatención", [["Ausente", 0], ["Una modalidad", 1], ["Más de una, o hemiinatención severa", 2]]],
    ],
    interpretar: (s) => (s === 0 ? "0: sin déficit medible" : s <= 4 ? "1 a 4: menor" : s <= 15 ? "5 a 15: moderado" : s <= 20 ? "16 a 20: moderado a severo" : "21 a 42: severo") + (s >= 6 ? ". Desde 6, buscar oclusión de gran vaso con angioTC" : s > 0 ? ". Un puntaje bajo puede ser igual un déficit discapacitante" : ""),
    fuente: "National Institutes of Health. Puntuar lo que el paciente hace, no lo que se cree que puede hacer. Subestima los ataques de territorio posterior y del hemisferio derecho.",
  },
  {
    id: "heart", nombre: "HEART", desc: "Dolor torácico: riesgo de evento cardíaco a 6 semanas", tipo: "grupos", max: 10,
    grupos: [
      ["Historia", [["Poco sospechosa", 0], ["Moderadamente sospechosa", 1], ["Muy sospechosa", 2]]],
      ["ECG", [["Normal", 0], ["Alteración inespecífica de la repolarización", 1], ["Desnivel significativo del ST", 2]]],
      ["Edad", [["Menor de 45 años", 0], ["45 a 64 años", 1], ["65 años o más", 2]]],
      ["Factores de riesgo", [["Ninguno", 0], ["1 o 2", 1], ["3 o más, o enfermedad aterosclerótica conocida", 2]], "Hipertensión, diabetes, dislipidemia, tabaquismo, obesidad, historia familiar"],
      ["Troponina inicial", [["Normal", 0], ["1 a 3 veces el límite", 1], ["Más de 3 veces el límite", 2]]],
    ],
    interpretar: (s) => s >= 7 ? "7 a 10: alto (cerca de 50 %). Hospitalizar y evaluación por cardiología" : s >= 4 ? "4 a 6: intermedio (cerca de 17 %). Observación, troponinas seriadas y estudio" : "0 a 3: bajo (menos de 2 %). Con troponinas seriadas normales, alta con control",
    fuente: "Backus 2013; riesgos según revisión de American Family Physician 2018. No usar con elevación del ST, inestabilidad u otra causa evidente. Algunas series encuentran más riesgo en puntaje 3.",
  },
  {
    id: "perc", nombre: "PERC", desc: "Descartar embolia pulmonar sin dímero D", tipo: "pesos", max: 8,
    items: [["Edad de 50 años o más", 1], ["Pulso de 100 o más", 1], ["Saturación menor de 95 % con aire ambiental", 1], ["Hemoptisis", 1], ["Uso de estrógenos", 1], ["Trombosis venosa o embolia previa", 1], ["Aumento de volumen de una sola pierna", 1], ["Cirugía o trauma que requirió hospitalización en las últimas 4 semanas", 1]],
    interpretar: (s) => s === 0 ? "0: si la sospecha clínica es baja, embolia descartada sin más exámenes" : "1 o más: no se puede descartar así. Pedir dímero D, o angioTC según Wells",
    fuente: "Kline 2004 y 2008. Solo sirve si la sospecha previa es baja (menor de 15 %). No usar en embarazo.",
  },
  scoreMI("wellsep"),
  {
    id: "tccanadiense", nombre: "TC de cerebro canadiense", desc: "Trauma craneano leve en adultos", tipo: "grupos",
    grupos: [
      ["Glasgow menor de 15 a las 2 horas del golpe", SI_NO(0)],
      ["Sospecha de fractura expuesta o deprimida", SI_NO(0)],
      ["Signos de fractura de base de cráneo", SI_NO(0), "Hemotímpano, ojos de mapache, salida de líquido por oído o nariz, signo de Battle"],
      ["Dos o más vómitos", SI_NO(0)],
      ["65 años o más", SI_NO(0)],
      ["Amnesia de 30 minutos o más antes del golpe", SI_NO(0)],
      ["Mecanismo peligroso", SI_NO(0), "Atropello, eyección del vehículo, o caída de más de 90 cm o 5 escalones"],
    ],
    resultado: (sel) => (sel.includes(1) ? "Pedir TC" : "Sin TC"),
    interpretar: (_s, _p, sel) => sel.slice(0, 5).includes(1) ? "Riesgo alto de necesitar neurocirugía" : sel.includes(1) ? "Riesgo medio de lesión en la TC" : "No necesita TC. Alta con indicaciones y un acompañante",
    fuente: "Stiell, Lancet 2001. Solo con Glasgow de 13 a 15 y pérdida de conciencia, amnesia o desorientación. No aplica en menores de 16 años, con anticoagulantes, trastorno de coagulación, convulsión o fractura expuesta: en esos casos, TC.",
  },
  {
    id: "columnacanadiense", nombre: "Columna cervical canadiense", desc: "Trauma cerrado: ¿necesita imagen?", tipo: "grupos",
    grupos: [
      ["Algún factor de riesgo alto", SI_NO(0), "65 años o más; hormigueo en extremidades; caída de 90 cm o 5 escalones; golpe axial en la cabeza; choque a alta velocidad, volcamiento o eyección; vehículo recreativo motorizado o bicicleta"],
      ["Algún factor de bajo riesgo", SI_NO(0), "Choque por detrás simple; está sentado en urgencia; caminó después del accidente; dolor de inicio tardío; sin dolor en la línea media"],
      ["Rota el cuello 45° a cada lado", [["No, o no corresponde evaluarlo", 0], ["Sí, aunque duela", 0]], "Evaluarlo solo si no hay riesgo alto y hay un factor de bajo riesgo"],
    ],
    resultado: columnaCanadiense,
    interpretar: (_s, _p, sel) => columnaCanadiense(sel) === "Sin imagen" ? "Se puede retirar el collar sin radiografía" : "Mantener la inmovilización. En adultos se prefiere TC",
    fuente: "Stiell, JAMA 2001. Solo en adultos alertas (Glasgow 15) y estables. No aplica con enfermedad vertebral conocida, cirugía cervical previa, trauma penetrante, parálisis aguda ni embarazo.",
  },
  {
    id: "sincopecanadiense", nombre: "Síncope canadiense", desc: "Riesgo de evento grave a 30 días", tipo: "grupos", max: 11,
    grupos: [
      ["Predisposición a síncope vasovagal", SI_NO(-1), "Gatillado por calor, lugar concurrido, estar de pie mucho rato, miedo, emoción o dolor"],
      ["Antecedente de enfermedad cardíaca", SI_NO(1), "Coronaria, arritmia, valvular, miocardiopatía o insuficiencia cardíaca"],
      ["Alguna presión sistólica menor de 90 o mayor de 180 mmHg", SI_NO(2)],
      ["Troponina elevada (sobre el percentil 99)", SI_NO(2)],
      ["Eje del QRS anormal: menor de −30° o mayor de 100°", SI_NO(1)],
      ["QRS mayor de 130 ms", SI_NO(1)],
      ["QT corregido mayor de 480 ms", SI_NO(2)],
      ["Diagnóstico al terminar la evaluación", [["Síncope vasovagal", -2], ["Ninguno de los dos", 0], ["Síncope cardíaco", 2]]],
    ],
    interpretar: (s) => s >= 6 ? "6 o más: muy alto (cerca de 43 %). Hospitalizar" : s >= 4 ? "4 a 5: alto (cerca de 20 %). Hospitalizar" : s >= 1 ? "1 a 3: intermedio (cerca de 8 %). Decidir observación o estudio con el paciente" : s >= -1 ? "−1 a 0: bajo (1 % o menos). En general, alta con control" : "−3 a −2: muy bajo (0,3 %). En general, alta",
    fuente: "Thiruganasambandamoorthy, CMAJ 2016, validado en JAMA Internal Medicine 2020; riesgos de 8.233 pacientes, Emergency Medicine Journal 2022. Solo si la evaluación inicial no encontró una causa grave. No aplica con convulsión, trauma mayor o compromiso de conciencia persistente.",
  },
  {
    id: "sanfrancisco", nombre: "Síncope de San Francisco", desc: "Riesgo de evento grave a 7 días", tipo: "pesos", max: 5,
    items: [["Antecedente de insuficiencia cardíaca", 1], ["Hematocrito menor de 30 %", 1], ["ECG alterado: ritmo no sinusal o cambios nuevos", 1], ["Sensación de falta de aire", 1], ["Presión sistólica menor de 90 mmHg al llegar", 1]],
    interpretar: (s) => s > 0 ? "1 o más: no es de bajo riesgo. Observar y estudiar" : "0: menor riesgo, pero no basta para dar el alta por sí solo",
    fuente: "Quinn 2004. Sensibilidad de 98 % en el estudio original y de solo 74 % en la validación externa: un resultado de 0 no descarta causa grave. Se prefiere el score canadiense.",
  },
  {
    id: "indiceshock", nombre: "Índice de shock", desc: "Pulso dividido por presión sistólica", tipo: "numeros",
    campos: [{ id: "fc", label: "Frecuencia cardíaca", unidad: "por minuto", min: 20, max: 250 }, { id: "pas", label: "Presión sistólica", unidad: "mmHg", min: 40, max: 260 }],
    calcular: ({ fc, pas }) => Math.round((fc / pas) * 100) / 100,
    interpretar: (v) => v >= 1.4 ? "1,4 o más: shock severo. Activar transfusión masiva" : v >= 1 ? "1,0 a 1,39: shock moderado. Alta probabilidad de transfusión" : v >= 0.6 ? "0,6 a 0,99: posible shock leve. Repetir y buscar sangrado" : "Menor de 0,6: sin shock por este índice",
    fuente: "Grupos de Mutschler 2013, en trauma. Un pulso y presión normales por separado pueden ocultar shock. Subestima con betabloqueadores, marcapasos, adulto mayor o hipertensión crónica.",
  },
  {
    id: "quemados", nombre: "Volumen en quemados", desc: "Primeras 24 horas, adultos con 20 % o más", tipo: "numeros",
    campos: [
      { id: "peso", label: "Peso", unidad: "kg", min: 40, max: 200 },
      { id: "sq", label: "Superficie quemada de segundo y tercer grado", unidad: "%", min: 20, max: 100 },
      { id: "horas", label: "Horas desde la quemadura", unidad: "0 a 7", min: 0, max: 7 },
    ],
    calcular: ritmoQuemado,
    interpretar: (v, d) => `mL por hora de Ringer lactato hasta cumplir 8 horas. Total en 24 horas: ${miles(volumenQuemado(d))} mL (Parkland clásico: ${miles(2 * volumenQuemado(d))} mL)`,
    fuente: "American Burn Association 2023: partir con 2 mL/kg por % quemado en vez de los 4 de Parkland. Es solo el inicio: ajustar cada hora para una diuresis de 0,5 mL/kg por hora. No descuenta el volumen ya recibido. No contar el eritema.",
  },
  scoreMI("news2"),
  scoreMI("curb65"),
];

const NUEVAS = [
  {
    id: "ur-paro", tipo: "crisis", titulo: "Paro Cardiorrespiratorio", categoria: URG,
    descripcion: "Compresiones de calidad y desfibrilación precoz son lo que salva. Todo lo demás se hace sin interrumpirlas.",
    reconocer: ["No responde y no respira normal. Pulso por menos de 10 segundos", "Desfibrilable: fibrilación ventricular o TV sin pulso", "No desfibrilable: asistolia o actividad eléctrica sin pulso", "Causas, las H: hipoxia, hipovolemia, acidosis, potasio, hipotermia", "Causas, las T: neumotórax a tensión, taponamiento, tóxicos, trombosis pulmonar o coronaria", "Ecografía solo durante las pausas de pulso"],
    actuar: ["Compresiones de 5 cm o más, de 100 a 120 por minuto, dejando expandir el tórax. Cambiar cada 2 minutos", "30:2 sin vía aérea avanzada. Con ella, 1 ventilación cada 6 segundos sin pausas", "Desfibrilar con 120 a 200 J bifásico según el equipo. Si no se sabe, la energía máxima", "Seguir comprimiendo de inmediato por 2 minutos después de cada descarga", "Adrenalina 1 mg endovenosa cada 3 a 5 minutos. No desfibrilable: apenas se pueda. Desfibrilable: tras fallar las primeras descargas", "Refractario: amiodarona 300 mg en bolo y luego 150 mg. O lidocaína 1 a 1,5 mg/kg y luego 0,5 a 0,75 mg/kg", "Vía venosa primero; intraósea si no se logra", "Capnografía continua. CO₂ bajo: mejorar las compresiones. Alza brusca: puede haber pulso", "No dar de rutina calcio, bicarbonato ni magnesio", "Embarazo de 20 semanas o más: desplazar el útero y preparar cesárea de reanimación"],
    despues: ["Presión arterial media de 65 mmHg o más", "Saturación de 90 a 98 % y PaCO₂ de 35 a 45 mmHg", "ECG de 12 derivaciones. Con elevación del ST, coronariografía de urgencia", "Si no obedece órdenes: temperatura fija entre 32 y 37,5 °C por al menos 36 horas", "Glicemia entre 70 y 180 mg/dL. Buscar y tratar convulsiones", "Pronóstico neurológico no antes de 72 horas", "Hablar con la familia y reunión breve del equipo"],
    fuente: "AHA 2025, parte 9 y algoritmos oficiales.",
  },
  {
    id: "ur-infarto", tipo: "crisis", titulo: "Infarto con Elevación del ST", categoria: URG,
    descripcion: "El tiempo es músculo. ECG en 10 minutos y decidir de inmediato entre angioplastía y trombólisis.",
    reconocer: ["Dolor opresivo, disnea, sudoración o náuseas. Mujeres, diabéticos y mayores: puede ser atípico", "ECG dentro de 10 minutos, y repetir si el dolor sigue", "Elevación del ST en 2 derivaciones contiguas", "Equivalentes: infarto posterior (V7 a V9), De Winter, bloqueo de rama izquierda con criterios de Sgarbossa", "Inferior: tomar V4R por compromiso del ventrículo derecho", "No esperar la troponina para actuar", "Pensar en disección aórtica: dolor transfixiante, asimetría de pulsos"],
    actuar: ["Aspirina 162 a 325 mg masticada (3 comprimidos de 100 mg)", "Angioplastía si se logra en 90 minutos o menos, o en 120 si requiere traslado", "Si no se logra en 120 minutos y lleva menos de 12 horas: trombólisis dentro de 30 minutos, sin contraindicaciones", "Tenecteplasa en bolo único: 30 mg bajo 60 kg, 35 de 60 a 69, 40 de 70 a 79, 45 de 80 a 89, 50 desde 90 kg. La mitad en mayores de 75 años", "Con angioplastía: ticagrelor 180 mg o prasugrel 60 mg (no con ACV previo)", "Con trombólisis: clopidogrel 300 mg, o 75 mg si es mayor de 75 años", "Con trombólisis: enoxaparina 30 mg endovenosa y 1 mg/kg subcutánea cada 12 horas. Desde los 75 años, sin bolo y 0,75 mg/kg", "Con angioplastía: heparina 60 UI/kg, máximo 4.000", "Oxígeno solo si la saturación es menor de 90 %", "Nitroglicerina para el dolor o hipertensión. No en infarto de ventrículo derecho, hipotensión ni con sildenafil reciente"],
    despues: ["Tras trombólisis, trasladar siempre a un centro con hemodinamia", "Reperfusión fallida (ST baja menos de 50 % a los 60 a 90 minutos): angioplastía de rescate inmediata", "Exitosa: coronariografía entre 2 y 24 horas", "Shock cardiogénico: revascularizar la arteria culpable cuanto antes, sin importar la hora", "Estatina de alta intensidad: atorvastatina 40 a 80 mg", "Betabloqueador oral en 24 horas, sin falla cardíaca ni shock", "No trombolizar con: hemorragia cerebral previa, ACV isquémico en los últimos 6 meses, tumor o malformación cerebral, trauma o cirugía mayor en el último mes, sangrado activo o disección aórtica"],
    fuente: "ACC/AHA 2025, leída en resúmenes. Media dosis en mayores de 75 años: ESC 2023 y estudio STREAM-2. Las contraindicaciones siguen a la ESC y no se pudieron leer en el original.",
  },
  {
    id: "ur-acv", tipo: "crisis", titulo: "Ataque Cerebrovascular", categoria: URG,
    descripcion: "Hora exacta de la última vez que se vio bien, glicemia y TC sin contraste. Con eso se decide.",
    reconocer: ["Inicio brusco: cara caída, brazo débil, habla alterada, pérdida visual, vértigo con otros signos", "Glicemia de inmediato: menor de 60 mg/dL se corrige y se reevalúa", "NIHSS. Importa si el déficit es discapacitante, no solo el puntaje", "TC de cerebro sin contraste apenas llega. AngioTC si se sospecha oclusión de gran vaso, sin esperar la creatinina", "Imitadores: hipoglicemia, convulsión, migraña, sepsis"],
    actuar: ["Isquémico discapacitante dentro de 4,5 horas: trombólisis, sin demorarla por más imágenes", "Tenecteplasa 0,25 mg/kg en bolo, máximo 25 mg. O alteplasa 0,9 mg/kg, máximo 90 mg: 10 % en bolo y el resto en 60 minutos", "Antes de trombolizar: presión menor de 185/110. Después: menor de 180/105 por 24 horas", "Bajar la presión: labetalol 10 a 20 mg endovenoso lento, o nitroglicerina o nicardipino en infusión", "No trombolizar con: hemorragia o hipodensidad extensa en la TC, neurocirugía o trauma craneano moderado a severo en 14 días, endocarditis, disección del arco aórtico, tumor cerebral intraaxial, plaquetas menores de 100.000 o INR mayor de 1,7", "Anticoagulante oral directo en las últimas 48 horas: contraindicación relativa. Decidir con neurología", "Oclusión de gran vaso: trombectomía hasta las 24 horas en casos seleccionados. No esperar a ver si la trombólisis funciona", "Menor y no discapacitante: aspirina más clopidogrel por 21 días, sin trombólisis", "Hemorragia cerebral: llevar la sistólica de 150 a 220 hacia 130 a 150 mmHg. No bajar de 130", "Hemorragia con warfarina: complejo protrombínico según INR y vitamina K 10 mg endovenosa. Con dabigatrán, idarucizumab 5 g"],
    despues: ["Sin trombólisis ni trombectomía: no bajar la presión de rutina, salvo otra indicación", "Tras trombólisis: aspirina recién a las 24 horas, con TC de control", "Cefalea, vómitos o deterioro durante la infusión: detenerla y TC urgente", "Evaluar la deglución antes de dar algo por boca", "Glicemia entre 140 y 180 mg/dL. Tratar la fiebre", "Saturación mayor de 94 %. No dar oxígeno si no lo necesita", "Unidad de ataque cerebrovascular"],
    fuente: "AHA/ASA 2026 (Stroke), leída en el original. Hemorragia: AHA 2022 y ESO 2025, por fuente secundaria. La trombólisis de 4,5 a 24 horas exige imagen avanzada.",
  },
  {
    id: "ur-epileptico", tipo: "crisis", titulo: "Estado Epiléptico del Adulto", categoria: URG,
    descripcion: "Tratar desde los 5 minutos con dosis completas. La benzodiazepina insuficiente es el error más frecuente.",
    reconocer: ["Convulsión de 5 minutos o más, o varias sin recuperar conciencia", "Glicemia capilar de inmediato", "Buscar: suspensión de fármacos, alcohol, sodio bajo, tóxicos, infección, ACV, trauma, eclampsia", "Sigue sin despertar: puede ser estado no convulsivo. Pedir electroencefalograma"],
    actuar: ["Vía aérea, oxígeno, monitor y acceso venoso", "Hipoglicemia: glucosa 25 g endovenosa. Tiamina 100 mg si hay desnutrición o alcohol", "Con vía: lorazepam 4 mg endovenoso (0,1 mg/kg). Repetir una vez a los 5 minutos", "Sin vía: midazolam 10 mg intramuscular, dosis única. 5 mg si pesa menos de 40 kg", "Segunda línea de inmediato, una de las tres: levetiracetam 60 mg/kg, máximo 4.500 mg, en 10 minutos", "Ácido valproico 40 mg/kg, máximo 3.000 mg. No en embarazo ni daño hepático", "Fenitoína 20 mg/kg, máximo 1.500 mg, hasta 50 mg por minuto y con monitor", "Sigue convulsionando: intubar e iniciar infusión de propofol o midazolam. No esperar una tercera línea", "Embarazo o puerperio: sulfato de magnesio 4 a 6 g endovenosos en 20 a 30 minutos"],
    despues: ["TC de cerebro si es la primera crisis, hay foco, trauma, fiebre o no despierta", "Punción lumbar si se sospecha infección. Partir antibiótico y aciclovir sin esperarla", "Electrolitos, calcio, magnesio, creatinquinasa y niveles de anticonvulsivantes", "Electroencefalograma continuo si se intubó", "Reiniciar su tratamiento habitual"],
    fuente: "American Board of Emergency Medicine 2024 e Internet Book of Critical Care 2025. Las tres segundas líneas fueron equivalentes en el estudio ESETT. Magnesio: ficha de eclampsia de esta app.",
  },
  {
    id: "ur-anafilaxia", tipo: "crisis", titulo: "Anafilaxia", categoria: URG,
    descripcion: "Adrenalina intramuscular de inmediato. Ponerse de pie o sentarse de golpe puede causar un paro.",
    reconocer: ["Inicio rápido con compromiso de vía aérea, respiración o circulación", "Suele haber ronchas o angioedema, pero pueden faltar", "Hipotensión o broncoespasmo tras un alérgeno conocido basta", "Causas: alimentos, picaduras, antibióticos, antiinflamatorios, contraste", "Más graves: asma, betabloqueadores, adulto mayor"],
    actuar: ["Adrenalina 0,5 mg intramuscular (0,5 mL de la ampolla de 1 mg/mL), en la cara lateral del muslo", "Repetir a los 5 minutos si no mejora", "Acostado con las piernas en alto. Sentado solo si predomina la dificultad respiratoria", "Oxígeno y retirar el gatillante", "Hipotensión: cristaloide 500 a 1.000 mL rápido, y repetir según respuesta", "Sin respuesta a 2 dosis: infusión de adrenalina desde 0,1 mcg/kg por minuto, con monitor. Seguir con la intramuscular cada 5 minutos hasta tenerla lista", "Broncoespasmo: salbutamol nebulizado 5 mg, después de la adrenalina", "Estridor: adrenalina nebulizada 5 mL de 1 mg/mL y preparar la vía aérea", "Usa betabloqueador y no responde: glucagón 1 a 2 mg endovenoso lento", "Antihistamínico solo para las ronchas, una vez estable. Los corticoides no son tratamiento inicial"],
    despues: ["Observar 2 horas si respondió bien a una sola dosis precoz y tiene apoyo", "Al menos 6 horas si necesitó 2 dosis o tuvo una reacción bifásica antes", "Al menos 12 horas si necesitó más de 2, tiene asma grave, consulta de noche o vive lejos", "Triptasa apenas se pueda y otra 1 a 2 horas después", "Alta con plan escrito, autoinyector si está disponible y derivación a inmunología"],
    fuente: "Resuscitation Council UK 2021, leída en el original. Dosis intramuscular confirmada con la Organización Mundial de Alergia 2026. Glucagón: la dosis varía entre guías, de 1 a 5 mg.",
  },
  {
    id: "ur-asma", tipo: "crisis", titulo: "Crisis Asmática del Adulto", categoria: URG,
    descripcion: "Salbutamol repetido, corticoide en la primera hora y reevaluar. GINA 2026 bajó las dosis de salbutamol y las metas de oxígeno.",
    reconocer: ["Moderada: habla en frases, frecuencia de 30 o menos, saturación de 92 % o más, flujo máximo de 50 a 70 %", "Severa: no puede hablar ni acostarse, frecuencia mayor de 30, saturación menor de 92 % o flujo menor de 50 %", "Riesgo vital: somnolencia, confusión, cianosis o tórax silente", "PaCO₂ normal o alta en una crisis severa: agotamiento", "Preguntar por intubación previa y uso excesivo de salbutamol", "Descartar anafilaxia, neumotórax, neumonía y falla cardíaca"],
    actuar: ["Si hay anafilaxia, primero adrenalina", "Moderada: salbutamol 4 a 6 puff con aerocámara cada 20 a 30 minutos, hasta 3 veces", "Severa: salbutamol 6 a 10 puff, o 5 mg nebulizado, cada 20 a 30 minutos", "Severa: ipratropio 4 puff con cada salbutamol, hasta 3 veces", "Oxígeno en crisis severa, con meta de 92 a 95 %", "Prednisona 40 a 50 mg oral en la primera hora. Si no puede tragar, hidrocortisona 200 mg endovenosa", "Severa sin respuesta: sulfato de magnesio 2 g endovenosos en 20 minutos", "No sedar para calmar la ansiedad", "Agotamiento: preparar intubación con ketamina. Ventilar con frecuencia baja y espiración larga"],
    despues: ["Reevaluar a la hora: síntomas, saturación y flujo máximo", "Alta: saturación de 92 % o más sin oxígeno, flujo mayor de 70 % y estable 1 a 2 horas tras el último salbutamol", "Completar prednisona por 5 a 7 días", "Iniciar o aumentar corticoide inhalado, idealmente con formoterol. Nunca salir solo con salbutamol", "Revisar la técnica inhalatoria y entregar plan de acción", "Control en 2 a 7 días"],
    fuente: "GINA 2026, guía resumida, leída en el original. Magnesio e hidrocortisona: práctica habitual, no figuran en ese resumen.",
  },
  {
    id: "ur-intoxicaciones", tipo: "crisis", titulo: "Intoxicaciones", categoria: URG,
    descripcion: "Tratar al paciente antes que al tóxico. CITUC orienta las 24 horas: +56 2 2635 3800.",
    reconocer: ["Qué, cuánto, cuándo y con qué más. Buscar envases y preguntar a acompañantes", "Opioide: miosis, bradipnea y somnolencia", "Anticolinérgico: midriasis, piel seca, fiebre, delirio y retención urinaria", "Colinérgico (organofosforados): miosis, secreciones, broncoespasmo y bradicardia", "Simpaticomimético: midriasis, sudoración, hipertensión y agitación", "ECG siempre: QRS ancho sugiere bloqueo de canales de sodio; medir QT", "Glicemia, gases, electrolitos y paracetamol en toda sobredosis intencional"],
    actuar: ["Carbón activado 50 g si consultó dentro de 1 hora y protege la vía aérea. No con cáusticos ni hidrocarburos", "Opioides: naloxona 0,2 a 2 mg endovenosa, repetir cada 2 a 3 minutos. La meta es que respire, no que despierte", "Paracetamol: nivel entre 4 y 24 horas. Acetilcisteína si es de 150 mcg/mL o más a las 4 horas, o sobre la línea del nomograma", "Acetilcisteína: 150 mg/kg en 1 hora, 50 mg/kg en 4 horas y 100 mg/kg en 16 horas. Calcular con máximo 100 kg", "Paracetamol, hora desconocida o ingesta repetida: tratar si el nivel es mayor de 20 mcg/mL o hay transaminasas altas", "Tricíclicos u otro con QRS ancho: bicarbonato de sodio 50 a 150 mEq en bolo", "Organofosforados: atropina 1 a 2 mg, doblar cada 5 minutos hasta secar secreciones. Pralidoxima 1 a 2 g", "Betabloqueador o bloqueador de calcio: calcio, glucagón 2 a 10 mg, e insulina 1 UI/kg con glucosa en shock", "Digoxina con arritmia grave: anticuerpos antidigoxina, 10 a 20 frascos si se desconoce la dosis", "Monóxido de carbono: oxígeno al 100 %. Cianuro (incendio con lactato alto): hidroxocobalamina 5 g"],
    despues: ["Benzodiazepinas: soporte. Flumazenil solo en casos escogidos: puede provocar convulsiones", "La naloxona dura menos que muchos opioides: observar y repetir", "Repetir ECG y niveles según el tóxico", "Hemodiálisis: litio, metanol, etilenglicol o salicilatos graves", "Todo intento de suicidio: evaluación por salud mental antes del alta y no dejar solo"],
    fuente: "AHA 2023, actualización de toxicología (tabla de antídotos, leída en el original), y consenso de paracetamol de EE. UU. y Canadá 2023. Carbón activado: academias de toxicología de EE. UU. y Europa.",
  },
  {
    id: "ur-agitacion", tipo: "crisis", titulo: "Agitación Psicomotora", categoria: URG,
    descripcion: "Primero la seguridad y la conversación. Después, un fármaco en dosis suficiente y vigilancia de la respiración.",
    reconocer: ["Descartar causa médica: hipoglicemia, hipoxia, infección, trauma, abstinencia, tóxicos, retención urinaria", "Sugieren causa orgánica: inicio brusco, mayor de 45 años sin antecedente psiquiátrico, fiebre, desorientación o alucinaciones visuales", "Signos de violencia inminente: tono alto, puños cerrados, caminar sin parar", "Agitación extrema con fiebre y sudoración: riesgo vital"],
    actuar: ["Una persona habla, calmada y a distancia, con salida libre para ambos. Ofrecer agua, abrigo y opciones", "Leve y coopera: vía oral. Lorazepam 1 a 2 mg u olanzapina 5 a 10 mg", "Severa: droperidol 5 mg más midazolam 5 mg, intramuscular o endovenoso", "Sin droperidol: haloperidol 5 mg más midazolam 5 mg intramuscular", "Alternativa: olanzapina 10 mg intramuscular. No juntarla con benzodiazepina inyectable en la primera hora", "Riesgo inmediato para todos: ketamina 4 mg/kg intramuscular, con monitor y equipo de vía aérea listo", "Abstinencia de alcohol: benzodiazepina, no antipsicótico solo", "Adulto mayor: la mitad de la dosis, y evitar benzodiazepinas", "Contención física solo como último recurso, con 5 personas, boca arriba y el menor tiempo posible"],
    despues: ["Saturación, capnografía si hay, presión y conciencia cada 15 minutos la primera hora", "Glicemia y temperatura apenas se pueda", "ECG cuando esté tranquilo: medir el QT", "Hidratar y medir creatinquinasa si la agitación fue prolongada", "Registrar el motivo, la hora y los controles de la contención", "Completar el estudio médico antes de atribuirlo a una causa psiquiátrica"],
    fuente: "ACEP 2023, leída en resúmenes: prefiere droperidol o un antipsicótico atípico con midazolam. Dosis: Universidad de Nuevo México 2023. Ketamina: las fuentes van de 2,5 a 5 mg/kg.",
  },
  {
    id: "ur-politrauma", tipo: "crisis", titulo: "Politraumatizado", categoria: TRAUMA,
    descripcion: "Primero la hemorragia que se ve, después el ABC. El equipo trabaja en paralelo y con roles asignados.",
    reconocer: ["X, hemorragia externa masiva · A, vía aérea y columna · B, ventilación · C, circulación · D, neurológico · E, exponer y abrigar", "Shock: índice de shock de 1 o más, piel fría, confusión. La presión cae tarde", "Dónde sangra: tórax, abdomen, pelvis, huesos largos y el suelo", "FAST extendido y radiografías de tórax y pelvis en el reanimador", "Neumotórax a tensión: diagnóstico clínico, no esperar la radiografía"],
    actuar: ["Hemorragia de extremidad: presión directa o torniquete, anotando la hora", "Intubar si no protege la vía aérea o Glasgow de 8 o menos. Reanimar antes de inducir: la hipotensión puede llevar al paro", "Neumotórax a tensión: descompresión en el quinto espacio, línea axilar anterior, y luego drenaje pleural", "Pelvis inestable: faja a la altura de los trocánteres mayores", "Sangre precoz en vez de cristaloide: glóbulos rojos, plasma y plaquetas en proporción cercana a 1:1:1", "Ácido tranexámico 1 g en 10 minutos y luego 1 g en 8 horas. Solo dentro de las primeras 3 horas", "Hasta controlar el sangrado: sistólica de 80 a 90 mmHg. Con trauma craneano: 110 mmHg o más", "Calcio desde las primeras unidades de sangre", "Revertir anticoagulantes. Evitar la hipotermia: suero tibio y abrigo", "FAST positivo e inestable: pabellón, no TC"],
    despues: ["Estable: TC de cuerpo completo según mecanismo", "Evaluación secundaria de cabeza a pies, espalda incluida", "Fractura expuesta: antibiótico dentro de 1 hora, y tétanos", "Embarazada: desplazar el útero, evaluación obstétrica e inmunoglobulina anti-D si es Rh negativo", "Traslado precoz si el centro no tiene la capacidad. No retrasarlo por exámenes", "Reevaluar con cada cambio"],
    fuente: "ATLS, 11.ª edición, 2025 (en resúmenes), y guía europea de sangrado mayor en trauma 2023, la misma de la ficha de Hemorragia Masiva. Sitio de descompresión: ATLS.",
  },
  {
    id: "ur-tec", tipo: "crisis", titulo: "Trauma Craneano Grave", categoria: TRAUMA,
    descripcion: "El daño primario ya ocurrió. Evitar una sola caída de presión o de oxígeno cambia el pronóstico.",
    reconocer: ["Grave: Glasgow de 8 o menos. Moderado: 9 a 12", "Registrar Glasgow y pupilas antes de sedar", "Herniación: pupila dilatada fija, postura anormal, o bradicardia con hipertensión", "TC de cerebro y columna cervical apenas esté estable", "Preguntar por anticoagulantes y antiagregantes", "Hipotensión en el adulto: buscar sangrado en otra parte"],
    actuar: ["Saturación de 94 % o más y PaCO₂ de 35 a 45 mmHg", "Presión sistólica de 110 mmHg o más, y media sobre 80", "Intubar con Glasgow de 8 o menos, evitando hipotensión. Ketamina o etomidato son opciones", "Cabecera a 30°, cabeza centrada y collar no apretado", "Sedación y analgesia. Evitar la fiebre", "Herniación: cloruro de sodio al 3 % 250 mL, o manitol 0,25 a 1 g/kg si no hay hipotensión", "Hiperventilar solo unos minutos mientras llega la cirugía, con PaCO₂ de 30 a 35 mmHg", "Ácido tranexámico 1 g en 10 minutos y 1 g en 8 horas: considerar dentro de 3 horas, con Glasgow de 9 a 12 o hemorragia en la TC", "Warfarina: vitamina K 10 mg y complejo protrombínico: 15 UI/kg con INR de 1,5 a 1,9; 25 de 2 a 3,9; 35 de 4 a 6; 50 sobre 6", "Apixabán o rivaroxabán: complejo protrombínico 25 a 50 UI/kg. Dabigatrán: idarucizumab 5 g"],
    despues: ["Neurocirugía de inmediato ante hematoma con efecto de masa", "Levetiracetam por 7 días si hay riesgo de convulsión: carga de 20 mg/kg", "Glicemia de 100 a 180 mg/dL y sodio de 135 a 145", "Plaquetas sobre 100.000 e INR de 1,4 o menos", "No dar corticoides: aumentan la mortalidad", "Repetir TC ante deterioro"],
    fuente: "American College of Surgeons, trauma craneano 2024, leída en el original. Ácido tranexámico: CRASH-3 2019; el efecto global fue pequeño y se concentró en casos leves y moderados.",
  },
  {
    id: "ur-quemaduras", tipo: "crisis", titulo: "Gran Quemado", categoria: TRAUMA,
    descripcion: "Es un paciente de trauma: primero la vía aérea y otras lesiones. El exceso de volumen también daña.",
    reconocer: ["Regla de los nueves: cabeza 9 %, cada brazo 9 %, cada pierna 18 %, tronco 18 % por lado, genitales 1 %", "La palma con dedos del paciente es 1 %", "No contar el eritema", "Vía aérea en riesgo: quemadura facial profunda, ronquera, estridor u hollín en la boca", "Incendio en espacio cerrado: monóxido de carbono y cianuro. La saturación normal no los descarta", "Circunferencial en extremidad o tórax: escarotomía si compromete perfusión o ventilación"],
    actuar: ["Retirar ropa y joyas. Enfriar con agua corriente por 20 minutos si ocurrió hace menos de 3 horas, cuidando la hipotermia", "Oxígeno al 100 % si hubo incendio. Intubar temprano si hay edema o estridor", "20 % o más de superficie: Ringer lactato, 2 mL/kg por % quemado en 24 horas, la mitad en las primeras 8 desde la quemadura", "Ajustar cada hora para diuresis de 0,5 mL/kg por hora. Sonda vesical", "Considerar albúmina en las primeras 24 horas si necesita mucho volumen", "Analgesia endovenosa: opioide titulado o ketamina", "Cubrir con paños limpios y secos. Vacuna antitetánica según historia", "Sospecha de cianuro: hidroxocobalamina 5 g", "No dar antibiótico endovenoso preventivo"],
    despues: ["Derivar a centro de quemados: quemadura de tercer grado, 10 % o más de segundo grado, cara, manos, pies, genitales o articulaciones, eléctrica, química, inhalatoria o circunferencial", "Eléctrica: ECG, creatinquinasa y vigilar síndrome compartimental", "Química: lavar con abundante agua por 30 minutos o más, antes del traslado", "Controlar temperatura, lactato y presión abdominal si recibió mucho volumen"],
    fuente: "American Burn Association 2023, resumen de American Family Physician 2025. Los criterios de derivación y el tiempo de enfriamiento son de uso habitual y no se leyeron en esa guía.",
  },
  {
    id: "ur-sedacion", titulo: "Sedación para Procedimientos", categoria: PROC,
    descripcion: "Quien seda no hace el procedimiento. El equipo debe poder rescatar la vía aérea en cualquier momento.",
    indicaciones: ["Reducción de luxación o fractura", "Cardioversión", "Drenaje pleural o de absceso grande", "Otro procedimiento doloroso que no se resuelve con bloqueo o anestesia local"],
    contraindicaciones: ["Falta de personal, monitor o equipo de vía aérea", "Vía aérea difícil, obesidad severa o apnea del sueño: considerar pabellón", "Inestabilidad que no se debe a lo que se va a tratar", "El ayuno incompleto no obliga a postergar una urgencia"],
    preparacion: ["Consentimiento y evaluar vía aérea, alergias y comorbilidad", "Monitor: ECG, saturación, presión y capnografía continua", "Oxígeno, aspiración, bolsa y mascarilla, y equipo de intubación listos", "Dos personas como mínimo: una solo para sedar y vigilar", "Vía venosa. Lista de verificación en voz alta", "Considerar bloqueo regional para usar menos sedación"],
    tecnica: ["Propofol 0,5 a 1 mg/kg endovenoso, y repetir 0,5 mg/kg cada 3 a 5 minutos. No da analgesia", "Ketamina 1 a 1,5 mg/kg endovenosa en 1 minuto o más. Da analgesia", "Ketamina con propofol: 0,5 mg/kg de cada uno", "Etomidato 0,15 mg/kg. Puede dar mioclonías", "Midazolam 1 a 2 mg, repetir cada 2 a 5 minutos. Con fentanilo, bajar ambos: más riesgo de apnea", "Fentanilo 1 mcg/kg, fraccionado y lento", "Adulto mayor: la mitad o menos, y esperar más entre dosis", "Apnea: estimular, abrir la vía aérea, mascarilla con bolsa. Laringoespasmo: presión positiva"],
    postoperatorio: ["Vigilar hasta que vuelva a su estado basal", "La apnea es más frecuente después, cuando cesa el dolor", "Alta despierto, con signos normales, tolerando líquidos y con un adulto", "No conducir ni decidir asuntos importantes por 24 horas", "Registrar dosis, tiempos y eventos"],
    complicaciones: ["Hipoxia y apnea", "Hipotensión, sobre todo con propofol", "Vómitos y aspiración", "Laringoespasmo con ketamina", "Reacción de emergencia con ketamina: ambiente tranquilo, midazolam si es intensa"],
    fuente: "American Board of Emergency Medicine, reconfirmado en agosto de 2026, que resume a ACEP y al Royal College of Emergency Medicine. Adulto mayor: Royal Cornwall Hospitals.",
  },
  {
    id: "ur-drenaje-pleural", titulo: "Drenaje Pleural", categoria: PROC,
    descripcion: "Entrar por el borde superior de la costilla, en el triángulo de seguridad, y comprobar con el dedo.",
    indicaciones: ["Neumotórax a tensión, después de la descompresión", "Neumotórax traumático, grande o con síntomas", "Hemotórax", "Empiema o derrame paraneumónico complicado", "Neumotórax en paciente que irá a ventilación mecánica o traslado aéreo"],
    contraindicaciones: ["Ninguna absoluta si hay riesgo vital", "Coagulopatía: corregir si el tiempo lo permite", "Adherencias, bulas o cirugía previa: guiar con ecografía", "Infección de la piel en el sitio"],
    preparacion: ["Consentimiento si es posible. Confirmar el lado con examen e imagen", "Triángulo de seguridad: borde del pectoral mayor, borde del dorsal ancho y quinto espacio intercostal", "Tubo de 28 a 32 Fr en hemotórax inestable o masivo", "Paciente estable: catéter fino de 14 Fr, guiado por ecografía, también en hemotórax", "Lidocaína, máximo 4,5 mg/kg, en piel, periostio y pleura", "Analgesia o sedación. Brazo sobre la cabeza", "Trauma: considerar cefazolina 2 g antes del procedimiento"],
    tecnica: ["Técnica estéril completa", "Incisión de 3 a 4 cm en el quinto espacio, línea axilar media o anterior", "Disecar con pinza por el borde superior de la costilla inferior", "Entrar a la pleura con la pinza cerrada, de forma controlada. No usar trócar", "Dedo dentro: confirmar pleura, liberar adherencias y descartar víscera", "Introducir el tubo hacia arriba y atrás, con todos los orificios adentro", "Conectar al sello de agua: comprobar burbujeo u oscilación", "Fijar con sutura y cubrir"],
    postoperatorio: ["Radiografía de control", "Salida inmediata mayor de 1.500 mL, o mayor de 200 mL por hora durante 2 a 4 horas: cirugía", "Derrame crónico: no evacuar más de 1,5 L de una vez", "No pinzar un tubo que burbujea", "Medir débito y oscilación en cada turno", "Retirar sin fuga, con pulmón expandido y débito bajo"],
    complicaciones: ["Mala posición: subcutáneo, en la cisura o en el abdomen", "Lesión de vasos intercostales, pulmón, hígado o bazo", "Edema por reexpansión", "Empiema", "Obstrucción o salida accidental", "Dolor persistente"],
    fuente: "Catéter de 14 Fr en paciente estable: Eastern Association for the Surgery of Trauma 2021. La técnica, los débitos y el triángulo siguen a ATLS y a la British Thoracic Society, que no se pudieron leer en el original.",
  },
  {
    id: "ur-cardioversion", titulo: "Cardioversión y Marcapasos Transcutáneo", categoria: PROC,
    descripcion: "Para el paciente con pulso e inestable: hipotensión, compromiso de conciencia, shock, dolor torácico o falla cardíaca aguda.",
    indicaciones: ["Taquiarritmia inestable: en general, 150 por minuto o más", "Taquicardia estable que no responde a fármacos", "Bradicardia inestable que no responde a atropina: marcapasos", "Bloqueo AV completo o de segundo grado Mobitz II con síntomas"],
    contraindicaciones: ["Taquicardia sinusal: tratar la causa", "Fibrilación auricular estable de más de 48 horas, o de inicio desconocido, sin anticoagulación", "Intoxicación por digoxina (relativa)", "TV polimorfa o sin pulso: desfibrilar, sin sincronizar"],
    preparacion: ["ECG de 12 derivaciones si el tiempo lo permite", "Vía venosa, oxígeno, aspiración y equipo de vía aérea", "Sedar si está consciente, con dosis bajas si hay hipotensión", "Parches anterior y posterior, o anterior y lateral", "Taquicardia regular de complejo angosto: maniobra vagal y adenosina 6 mg, luego 12 mg, mientras se prepara", "TV monomorfa estable: amiodarona 150 mg en 10 minutos"],
    tecnica: ["Activar «sincronizar» y comprobar las marcas sobre cada QRS", "Fibrilación auricular o flutter: 200 J o más desde la primera descarga", "TV monomorfa o taquicardia regular de complejo angosto: 100 J", "Avisar, alejar a todos y mantener presionado hasta la descarga", "Si no resulta, subir la energía. Volver a sincronizar antes de cada una", "Bradicardia: atropina 1 mg, repetir cada 3 a 5 minutos, máximo 3 mg", "Marcapasos: frecuencia de 60 a 80. Subir la corriente hasta que cada espiga tenga un QRS ancho", "Confirmar pulso femoral o curva de saturación, y dejar 5 a 10 mA sobre el umbral", "Sin marcapasos: adrenalina 2 a 10 mcg por minuto, o dopamina 5 a 20 mcg/kg por minuto"],
    postoperatorio: ["ECG de 12 derivaciones y monitor", "Buscar la causa: isquemia, electrolitos, fármacos, tiroides", "Fibrilación auricular: decidir anticoagulación por al menos 4 semanas", "Marcapasos transcutáneo: analgesia y gestionar el transvenoso", "Vigilar la vía aérea hasta que pase la sedación"],
    complicaciones: ["Fibrilación ventricular por descarga no sincronizada: desfibrilar de inmediato", "Embolia", "Bradicardia o asistolia transitoria", "Quemadura de piel", "Falsa captura: hay espigas pero no pulso", "Hipotensión por la sedación"],
    fuente: "AHA 2025, parte 9 y algoritmos oficiales. La energía de 100 J viene de un resumen de esa guía. Umbral del marcapasos: WikEM.",
  },
  {
    id: "ur-cricotirotomia", titulo: "Cricotirotomía de Urgencia", categoria: PROC,
    descripcion: "No puedo intubar y no puedo oxigenar. Se declara en voz alta y se actúa sin demora: bisturí, bougie y tubo.",
    indicaciones: ["Falla de intubación, dispositivo supraglótico y mascarilla, con hipoxia", "Trauma facial masivo u obstrucción alta que impide la vía oral"],
    contraindicaciones: ["En riesgo vital no hay contraindicación absoluta", "Menores de 8 a 10 años: preferir técnica con aguja", "Sección de la tráquea o fractura de laringe: traqueostomía"],
    preparacion: ["Bisturí de hoja 10, bougie y tubo de 6,0 mm con cuff. Aspiración", "Declarar la emergencia y pedir ayuda", "Seguir oxigenando por arriba con lo que haya", "Relajación neuromuscular completa", "Extensión máxima del cuello", "Marcar la membrana cricotiroidea antes de toda intubación difícil prevista"],
    tecnica: ["Estabilizar la laringe con la mano no dominante", "Incisión vertical en la línea media, de hasta 8 cm. Es la recomendada por defecto", "Separar los tejidos con los dedos y ubicar la membrana con el índice", "Corte transversal de la membrana, con el filo hacia el operador", "Girar el bisturí 90°, con el filo hacia los pies, y traccionar suave hacia uno", "Deslizar el bougie por la hoja hacia la tráquea, 10 a 15 cm. Retirar el bisturí", "Pasar el tubo de 6,0 mm rotándolo sobre el bougie. Retirar el bougie", "Inflar el cuff, ventilar y confirmar con capnografía. Fijar"],
    postoperatorio: ["Descartar intubación bronquial y neumotórax con radiografía", "Controlar el sangrado con compresión local", "Avisar a cirugía u otorrino para definir la vía aérea definitiva", "Registrar lo ocurrido e informar al paciente y la familia", "Reunión y apoyo al equipo"],
    complicaciones: ["Falsa vía", "Sangrado", "Intubación bronquial", "Lesión de la pared posterior o del esófago", "Neumotórax", "Estenosis subglótica tardía"],
    fuente: "Difficult Airway Society 2025 (Br J Anaesth 2026), leída en el original. El límite de edad y las contraindicaciones son de uso habitual.",
  },
  {
    id: "ur-sutura", titulo: "Sutura y Anestesia Local", categoria: PROC,
    descripcion: "Lavar bien importa más que el antibiótico. Revisar siempre tendones, nervios y cuerpos extraños antes de cerrar.",
    indicaciones: ["Herida que atraviesa la dermis y no afronta sola", "Cara y cuero cabelludo: hasta 24 horas, o más si está limpia", "Resto del cuerpo: en general, hasta 12 a 18 horas"],
    contraindicaciones: ["Herida infectada o muy contaminada: dejar abierta y cierre diferido", "Mordedura en la mano o por gato, punzante profunda", "Compromiso de articulación, hueso, tendón o vaso mayor: especialista", "Alergia al anestésico local"],
    preparacion: ["Examinar sensibilidad, movilidad y perfusión antes de anestesiar", "Radiografía si hay vidrio, metal o sospecha de fractura", "Lidocaína: máximo 4,5 mg/kg (300 mg). Con adrenalina, 7 mg/kg (500 mg)", "Bupivacaína: máximo 2 mg/kg (175 mg)", "Con adrenalina se puede usar en dedos, salvo enfermedad vascular periférica", "Duele menos: 1 mL de bicarbonato por cada 9 mL de lidocaína al 1 %, aguja fina e inyección lenta", "Lavar a presión con suero o agua potable abundante"],
    tecnica: ["Explorar hasta el fondo, en todo el rango de movimiento", "Retirar cuerpos extraños y tejido desvitalizado", "Plano profundo con hilo reabsorbible para quitar tensión", "Piel con nylon: cara 5-0 o 6-0, cuero cabelludo y extremidades 4-0, zonas de tensión 3-0", "Entrar a 90° y evertir los bordes, sin apretar de más", "Labio: alinear primero el borde rojo. Ceja: no afeitar", "Adhesivo o cinta en heridas cortas, limpias y sin tensión"],
    postoperatorio: ["Retiro: cara 3 a 5 días, cuero cabelludo y brazos 7 a 10, tronco, piernas y manos 10 a 14, palmas y plantas 14 a 21", "Tétanos, herida limpia: vacuna si la última fue hace 10 años o más, o esquema incompleto", "Tétanos, herida sucia: vacuna si fue hace 5 años o más. Inmunoglobulina 250 UI si el esquema es incompleto o desconocido", "Antibiótico no de rutina: sí en mordedura de mano, humana o de gato, o muy contaminada", "Mordedura: evaluar vacuna antirrábica según norma chilena", "Se puede mojar desde las 24 horas. Volver si hay dolor creciente, pus o enrojecimiento"],
    complicaciones: ["Infección", "Dehiscencia", "Cuerpo extraño olvidado", "Lesión de tendón o nervio no vista", "Cicatriz hipertrófica", "Toxicidad por anestésico local: hormigueo en la boca, convulsión o arritmia. Emulsión lipídica al 20 %, 1,5 mL/kg"],
    fuente: "American Family Physician 2017 y CDC, septiembre de 2026 (tétanos). Dosis máximas: monografías de lidocaína y bupivacaína; para bupivacaína se eligió el valor más bajo. Los plazos de cierre son de uso habitual.",
  },
];

// Las mismas fichas de medicina interna, todas en la categoría Urgencias.
const COMPARTIDAS = ["mi-sepsis", "mi-cad", "mi-ep", "mi-hiperkalemia", "mi-hda", "mi-epoc"].map((id) => ({ ...FICHAS_MI.find((f) => f.id === id), categoria: URG }));

const deTipo = (cat) => NUEVAS.filter((f) => f.categoria === cat);
export const CIRUGIAS = [...deTipo(URG), ...COMPARTIDAS, ...deTipo(TRAUMA), ...deTipo(PROC)];

export const TEMAS = [
  { id: "cardio", label: "Cardiovascular", subtopics: ["Dolor torácico en urgencia", "Síncope", "Crisis hipertensiva", "Disección aórtica"] },
  { id: "neuro", label: "Neurológico", subtopics: ["Cefalea en urgencia", "Vértigo agudo", "Primera crisis convulsiva", "Compromiso de conciencia"] },
  { id: "trauma", label: "Trauma", subtopics: ["Trauma torácico", "Trauma abdominal cerrado", "Trauma en la embarazada", "Trauma en el adulto mayor"] },
  { id: "toxico", label: "Toxicología", subtopics: ["Intoxicación por paracetamol", "Monóxido de carbono", "Abstinencia de alcohol", "Antidepresivos y antipsicóticos"] },
  { id: "infecto", label: "Infecciones", subtopics: ["Meningitis en urgencia", "Fascitis necrotizante", "Neutropenia febril", "Mordeduras y rabia"] },
  { id: "ambiente", label: "Ambientales y ecografía", subtopics: ["Hipotermia y congelamiento", "Golpe de calor", "Loxoscelismo y latrodectismo", "Ecografía en el shock (RUSH)"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: [...SCORES, INFUSION], cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de medicina de urgencia",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de urgencia", preparacion: "📋 Preparación", tecnica: "🔧 Técnica", despues: "🛌 Cuidados posteriores" },
};
