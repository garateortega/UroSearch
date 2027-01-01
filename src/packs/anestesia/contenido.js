// Contenido de la Biblioteca para anestesiología: scores, técnicas, crisis y
// temas de mapas. Propuesta aprobada por Sebastián; las dosis salen de la guía
// que se cita en `fuente` de cada ficha.
import { INFUSION } from "../infusion";
import { CIRUGIAS as FICHAS_MI } from "../medicina_interna/contenido";
import { ANESTESICO_LOCAL, EMERGENCIA_PEDIATRICA } from "./dosis";
export const SCORES = [
  { id: "asa", nombre: "ASA-PS", desc: "Estado físico preoperatorio (ASA)", tipo: "asa" },
  {
    id: "apfel", nombre: "Apfel", desc: "Riesgo de náuseas y vómitos postoperatorios (adultos)", tipo: "checks",
    factores: ["Sexo femenino", "No fumador/a", "Antecedente de náuseas y vómitos postoperatorios o cinetosis", "Uso de opioides en el postoperatorio"],
    interpretar: (s) => `${s} factor${s === 1 ? "" : "es"} · riesgo ~${["10", "21", "39", "61", "79"][s]} %`,
    fuente: "Riesgo sin profilaxis, con anestesia inhalatoria (Apfel, Anesthesiology 1999). La profilaxis se decide con el protocolo local y el 5.º consenso de náuseas y vómitos postoperatorios (Anesth Analg 2026).",
  },
  {
    id: "stopbang", nombre: "STOP-Bang", desc: "Riesgo de apnea obstructiva del sueño", tipo: "checks",
    factores: ["S · Ronquido fuerte", "T · Cansancio o somnolencia diurna", "O · Le han observado pausas respiratorias al dormir", "P · Hipertensión arterial (tratada o no)", "B · IMC > 35 kg/m²", "A · Edad > 50 años", "N · Cuello ≥ 43 cm en hombres o ≥ 41 cm en mujeres", "G · Sexo masculino"],
    interpretar: (s) => s <= 2 ? "Riesgo bajo (0–2)" : s <= 4 ? "Riesgo intermedio (3–4)" : "Riesgo alto (5–8) de apnea moderada a severa",
    fuente: "También es riesgo alto tener 2 o más de las 4 primeras (STOP) junto con IMC > 35, cuello ancho o sexo masculino. Chung, Chest 2016.",
  },
  {
    id: "lee", nombre: "Lee (RCRI)", desc: "Riesgo cardíaco en cirugía no cardíaca", tipo: "checks",
    factores: ["Cirugía de alto riesgo (intraperitoneal, intratorácica o vascular suprainguinal)", "Cardiopatía isquémica", "Insuficiencia cardíaca", "Enfermedad cerebrovascular (ACV o TIA)", "Diabetes en tratamiento con insulina", "Creatinina > 2,0 mg/dL"],
    interpretar: (s) => s === 0 ? "0 factores · ~0,4 % de complicación cardíaca mayor" : s === 1 ? "1 factor · ~0,9 %" : s === 2 ? "2 factores · ~7 %" : `${s} factores · ~11 % (3 o más)`,
    fuente: "Cifras de la validación original en cirugía mayor electiva (Lee, Circulation 1999). Series posteriores informan riesgos más altos. No aplica a cirugía cardíaca y rinde menos en urgencias.",
  },
  {
    id: "ariscat", nombre: "ARISCAT", desc: "Riesgo de complicaciones pulmonares postoperatorias", tipo: "grupos",
    grupos: [
      ["Edad", [["≤ 50 años", 0], ["51 a 80 años", 3], ["> 80 años", 16]]],
      ["SpO₂ preoperatoria (aire ambiente)", [["≥ 96 %", 0], ["91 a 95 %", 8], ["≤ 90 %", 24]]],
      ["Infección respiratoria en el último mes", [["No", 0], ["Sí", 17]]],
      ["Hemoglobina preoperatoria ≤ 10 g/dL", [["No", 0], ["Sí", 11]]],
      ["Incisión", [["Periférica", 0], ["Abdominal alta", 15], ["Intratorácica", 24]]],
      ["Duración de la cirugía", [["< 2 h", 0], ["2 a 3 h", 16], ["> 3 h", 23]]],
      ["Cirugía de urgencia", [["No", 0], ["Sí", 8]]],
    ],
    interpretar: (s) => s < 26 ? "Riesgo bajo (< 26): ~1,6 %" : s < 45 ? "Riesgo intermedio (26–44): ~13,3 %" : "Riesgo alto (≥ 45): ~42,1 %",
    fuente: "Canet, Anesthesiology 2010.",
  },
  {
    id: "aldrete", nombre: "Aldrete modificado", desc: "Alta de la sala de recuperación", tipo: "grupos", max: 10,
    grupos: [
      ["Actividad", [["Mueve las 4 extremidades", 2], ["Mueve 2 extremidades", 1], ["No mueve ninguna", 0]]],
      ["Respiración", [["Respira profundo y tose", 2], ["Disnea o respiración limitada", 1], ["Apnea", 0]]],
      ["Circulación (presión respecto de la basal)", [["Varía hasta 20 %", 2], ["Varía entre 20 y 50 %", 1], ["Varía más de 50 %", 0]]],
      ["Conciencia", [["Completamente despierto", 2], ["Despierta al llamarlo", 1], ["No responde", 0]]],
      ["SpO₂", [["> 92 % con aire ambiente", 2], ["Necesita O₂ para mantener > 90 %", 1], ["< 90 % aun con O₂", 0]]],
    ],
    interpretar: (s) => s >= 9 ? "9 o más: cumple el puntaje habitual para el alta de recuperación" : "Menos de 9: continuar en recuperación",
    fuente: "Aldrete, J Clin Anesth 1995. El puntaje de corte puede variar según el centro. No evalúa dolor, náuseas ni sangrado: revísalos aparte.",
  },
];

export const CIRUGIAS = [
  {
    id: "an-isr", titulo: "Inducción de Secuencia Rápida", categoria: "Vía aérea",
    descripcion: "Inducción e intubación con el menor tiempo posible de vía aérea desprotegida, en pacientes con riesgo de aspiración.",
    indicaciones: ["Estómago lleno o ayuno insuficiente", "Obstrucción intestinal o abdomen agudo", "Embarazo avanzado que requiere anestesia general", "Gastroparesia o síntomas digestivos por análogos de GLP-1", "Urgencia con compromiso de conciencia"],
    contraindicaciones: ["Vía aérea difícil prevista: considerar intubación con paciente despierto", "Suxametonio: hipertermia maligna, hiperkalemia, denervación, quemadura o inmovilización prolongada"],
    preparacion: ["Plan A, B, C y D conversado en voz alta con el equipo", "Cabeza elevada; preoxigenar, idealmente con presión positiva", "Alto riesgo: cánula nasal de alto flujo durante la laringoscopía", "Aspiración encendida, videolaringoscopio, bougie o estilete a mano", "Capnografía de onda y vía venosa comprobadas", "Corregir la hipotensión antes de inducir; vasopresor cargado"],
    tecnica: ["Inductor según hemodinamia, seguido sin demora del relajante", "Rocuronio 1,2 mg/kg o suxametonio 1,5 mg/kg", "Presión cricoidea solo con ayudante entrenado; soltarla si dificulta la visión o la ventilación", "Ventilación suave a baja presión si hace falta para mantener la saturación", "Laringoscopía cuando el bloqueo neuromuscular sea completo", "Confirmar: tubo visto entre las cuerdas y CO₂ sostenido en la capnografía", "Inflar el cuff antes de soltar la presión cricoidea"],
    postoperatorio: ["Fijar el tubo y verificar ventilación bilateral", "Sonda gástrica si corresponde", "Monitorizar el bloqueo neuromuscular y revertirlo por completo", "Extubar despierto y con reflejos protectores"],
    complicaciones: ["Aspiración pulmonar", "Hipoxemia", "Hipotensión tras la inducción", "Intubación esofágica o bronquial", "Conciencia intraoperatoria", "Anafilaxia al relajante"],
    fuente: "Difficult Airway Society 2025 (Br J Anaesth 2026); guía multisociedad de análogos de GLP-1 (2024).",
  },
  {
    id: "an-raquidea", titulo: "Anestesia Raquídea", categoria: "Neuroaxial",
    descripcion: "Bloqueo por anestésico local en el espacio subaracnoideo lumbar, de inicio rápido, para cirugía de abdomen bajo, periné y extremidades inferiores.",
    indicaciones: ["Cesárea", "Cirugía de cadera, rodilla y extremidad inferior", "Cirugía urológica endoscópica, perineal o anorrectal", "Hernia inguinal"],
    contraindicaciones: ["Rechazo del paciente", "Coagulopatía, o antitrombóticos sin el intervalo de suspensión de la guía ASRA", "Infección en el sitio de punción", "Hipertensión intracraneana por lesión con efecto de masa", "Hipovolemia no corregida", "Estenosis aórtica severa (relativa; individualizar)"],
    preparacion: ["Revisar antitrombóticos: fármaco, dosis, función renal y última toma", "Examen neurológico basal y columna", "Vía venosa, monitorización y vasopresor disponible", "Consentimiento: cefalea, falla y déficit neurológico", "Asepsia: clorhexidina alcohólica seca, gorro, mascarilla y guantes estériles"],
    tecnica: ["Paciente sentado o en decúbito lateral", "Espacio L3-L4 o inferior; ecografía si la palpación es difícil", "Anestesia local de la piel", "Aguja fina punta de lápiz por línea media o paramediana", "Salida de líquido cefalorraquídeo claro", "Inyectar sin parestesia ni dolor", "Posicionar y comprobar el nivel antes de la incisión"],
    postoperatorio: ["Vigilar presión, frecuencia cardíaca y nivel del bloqueo", "Comprobar la recuperación motora", "Control de la micción", "Bloqueo motor que persiste, reaparece o se acompaña de dolor lumbar: resonancia urgente por posible hematoma"],
    complicaciones: ["Hipotensión y bradicardia", "Cefalea pospunción", "Bloqueo alto o raquídea total", "Retención urinaria", "Hematoma espinal", "Infección o daño neurológico (raros)"],
    fuente: "Antitrombóticos: ASRA, 5.ª edición (Reg Anesth Pain Med 2025). Consultar ahí el intervalo de cada fármaco.",
  },
  {
    id: "an-peridural", titulo: "Anestesia y Analgesia Peridural", categoria: "Neuroaxial",
    descripcion: "Anestésico local, con o sin opioide, en el espacio peridural, casi siempre con catéter que permite dosis fraccionadas o infusión.",
    indicaciones: ["Analgesia del trabajo de parto", "Analgesia en cirugía abdominal mayor abierta o torácica", "Fracturas costales múltiples", "Cirugía prolongada de extremidad inferior"],
    contraindicaciones: ["Rechazo del paciente", "Coagulopatía, o antitrombóticos sin el intervalo de la guía ASRA", "Infección en el sitio de punción o sepsis no tratada", "Hipertensión intracraneana por lesión con efecto de masa", "Hipovolemia no corregida"],
    preparacion: ["Revisar antitrombóticos, y planificar también el retiro del catéter", "Vía venosa, monitorización y vasopresor disponible", "Elegir el nivel según el dermatoma de la incisión", "Emulsión lipídica al 20 % disponible", "Técnica aséptica con barrera estéril"],
    tecnica: ["Aguja Tuohy por línea media o paramediana", "Pérdida de resistencia, de preferencia con suero", "Anotar la distancia piel-espacio", "Avanzar el catéter 3 a 5 cm dentro del espacio", "Aspirar: sin sangre ni líquido cefalorraquídeo", "Dosis de prueba y luego dosis fraccionadas, aspirando antes de cada una", "Fijar y rotular el catéter como peridural"],
    postoperatorio: ["Evaluar dolor, nivel sensitivo, fuerza y presión en forma programada", "Revisar el sitio de punción a diario", "Retirar el catéter respetando el intervalo de la guía ASRA", "Debilidad nueva o dolor lumbar: detener la infusión y resonancia urgente"],
    complicaciones: ["Punción dural y cefalea", "Hipotensión", "Bloqueo parcial o fallido", "Inyección intravascular con toxicidad sistémica", "Raquídea total por catéter intratecal", "Hematoma o absceso peridural (raros)"],
    fuente: "Antitrombóticos: ASRA, 5.ª edición (Reg Anesth Pain Med 2025).",
  },
  {
    id: "an-bloqueos", titulo: "Bloqueos Periféricos con Ecografía", categoria: "Regional",
    descripcion: "Anestésico local alrededor de un nervio, plexo o plano fascial, guiado por ecografía, para anestesia o analgesia que ahorra opioides.",
    indicaciones: ["Hombro: interescalénico", "Codo, antebrazo y mano: supraclavicular, infraclavicular o axilar", "Cadera: grupo de nervios pericapsulares (PENG) o plano de la fascia ilíaca", "Rodilla: canal de los aductores", "Pie y tobillo: ciático poplíteo", "Pared abdominal: plano transverso del abdomen (TAP)"],
    contraindicaciones: ["Rechazo del paciente", "Infección en el sitio de punción", "Alergia al anestésico local", "Interescalénico: insuficiencia respiratoria o parálisis diafragmática contralateral", "Bloqueos profundos con antitrombóticos: aplicar los mismos cuidados que en neuroaxial"],
    preparacion: ["Confirmar paciente, lado y sitio antes de puncionar", "Examen neurológico basal", "Calcular la dosis máxima del anestésico según fármaco y peso, sumando toda infiltración del cirujano", "Vía venosa, monitorización y emulsión lipídica al 20 % disponible", "Riesgo de síndrome compartimental: acordar el bloqueo con el cirujano"],
    tecnica: ["Exploración ecográfica: nervio, vasos y pleura, con Doppler color", "Ver la punta de la aguja en todo momento", "Aspirar antes de cada inyección", "Inyectar 3 a 5 mL por vez, viendo la distribución", "Detenerse ante dolor, parestesia intensa o alta resistencia", "No inyectar dentro del nervio", "Comprobar el bloqueo antes de la cirugía"],
    postoperatorio: ["Vigilar al menos 30 minutos por toxicidad sistémica", "Proteger la extremidad dormida y prevenir caídas", "Dejar analgesia pautada antes de que termine el efecto", "Control del déficit residual"],
    complicaciones: ["Toxicidad sistémica por anestésicos locales", "Lesión nerviosa (rara)", "Punción vascular o hematoma", "Neumotórax en bloqueos cercanos a la pleura", "Parálisis del nervio frénico en el interescalénico", "Bloqueo fallido"],
    fuente: "Antitrombóticos: ASRA, 5.ª edición (2025). Toxicidad: lista de ASRA 2020.",
  },
  {
    id: "an-accesos", titulo: "Acceso Venoso Central y Línea Arterial", categoria: "Accesos vasculares",
    descripcion: "Canulación guiada por ecografía de una vena central (yugular interna, subclavia o femoral) y de una arteria, en general la radial.",
    indicaciones: ["Vasopresores o fármacos irritantes", "Acceso periférico insuficiente", "Línea arterial: inestabilidad hemodinámica o control de presión latido a latido", "Línea arterial: gases arteriales repetidos"],
    contraindicaciones: ["Infección en el sitio de punción", "Trombosis o anomalía de la vena elegida", "Coagulopatía severa: preferir un sitio compresible (relativa)", "Arterial: mala perfusión distal o fístula en esa extremidad"],
    preparacion: ["Lista de chequeo y ayudante", "Barrera estéril máxima y clorhexidina alcohólica seca", "Ecografía previa: permeabilidad y relación vena-arteria", "Cabeza abajo para yugular y subclavia, si lo tolera", "Monitorización del ritmo cardíaco"],
    tecnica: ["Punción con ecografía en tiempo real, viendo la punta de la aguja", "Introducir la guía sin forzar; retirarla un poco si hay arritmia", "Confirmar la guía dentro de la vena ANTES de dilatar", "Dilatar solo piel y tejido subcutáneo, sin soltar la guía", "Pasar el catéter y retirar la guía: confirmar en voz alta que salió completa", "Aspirar y lavar todos los lúmenes; fijar y cubrir", "Arterial: Seldinger o catéter sobre aguja, transductor en cero a nivel de la aurícula y línea rotulada"],
    postoperatorio: ["Radiografía de tórax o ecografía: posición y neumotórax", "Revisar a diario si sigue siendo necesario", "Curación con técnica aséptica", "Arterial: control de la perfusión distal", "Nunca administrar fármacos por la línea arterial"],
    complicaciones: ["Punción o canulación arterial: si ya se dilató, no retirar; dejar el catéter y llamar a cirugía vascular", "Neumotórax o hemotórax", "Arritmias", "Embolia aérea", "Infección del torrente sanguíneo", "Trombosis o isquemia distal", "Guía retenida"],
    fuente: "Acceso venoso central: American Society of Anesthesiologists 2020 (Anesthesiology 2020).",
  },
  {
    id: "an-via-aerea-dificil", tipo: "crisis", titulo: "Vía Aérea Difícil No Prevista", categoria: "Crisis",
    descripcion: "Dificultad para intubar después de la inducción. Lo que daña es la falta de oxígeno, no la falta de tubo: oxigenar entre intentos y avanzar de plan a tiempo.",
    reconocer: ["Mala visión de la glotis o tubo que no pasa", "Sin onda de CO₂ sostenida: el tubo NO está en la tráquea hasta demostrar lo contrario", "Saturación que cae durante el intento: abandonarlo y oxigenar"],
    actuar: ["Pedir ayuda y el carro de vía aérea difícil. Mantener anestesia y bloqueo neuromuscular completo", "Plan A · Intubación: máximo 3 intentos, más 1 de alguien con más experiencia. Cambiar algo en cada intento: posición, hoja, bougie o estilete, manipulación laríngea, soltar la presión cricoidea", "Ventilar con mascarilla entre intentos", "Declarar «intubación fallida» y tener abierto el set de acceso frontal del cuello", "Plan B · Dispositivo supraglótico de segunda generación: máximo 3 intentos. Si ventila, detenerse a pensar: despertar, intubar a través de él con fibrobroncoscopio o continuar si es vital", "Plan C · Mascarilla facial con dos personas y cánula. Si ventila, despertar al paciente", "Plan D · «No intubo, no oxigeno»: acceso frontal del cuello de inmediato, sin esperar el paro", "Técnica del plan D: cuello extendido, incisión vertical en la piel, abrir la membrana cricotiroidea con bisturí n.º 10, bougie, tubo con cuff 6,0 y confirmar con capnografía", "Sugammadex no es un rescate confiable en esta situación"],
    despues: ["Buscar neumotórax, intubación bronquial, sangrado y lesión de vía aérea o esófago", "Plan de extubación o traslado a unidad crítica", "Registrar qué funcionó y qué no", "Informar al paciente y entregarle un documento de alerta", "Conversación del equipo después del evento"],
    fuente: "Difficult Airway Society 2025 (Br J Anaesth 2026).",
  },
  {
    id: "an-last", tipo: "crisis", titulo: "Toxicidad Sistémica por Anestésicos Locales", categoria: "Crisis",
    descripcion: "Compromiso neurológico o cardiovascular por anestésico local en la sangre. Puede aparecer minutos después de la inyección. El tratamiento específico es la emulsión lipídica al 20 %.",
    reconocer: ["Sabor metálico, hormigueo en la boca, tinnitus o visión borrosa", "Agitación, confusión, convulsiones o pérdida de conciencia", "Bradicardia, bloqueos, arritmia ventricular o asistolia", "Puede debutar con colapso cardiovascular, sin síntomas neurológicos previos"],
    actuar: ["Detener la inyección (y las infusiones). Pedir ayuda y la emulsión lipídica", "O₂ al 100 % y asegurar la ventilación: evitar hipoxia, hipercapnia y acidosis", "Emulsión lipídica al 20 %: bolo de 1,5 mL/kg en 2 a 3 minutos (unos 100 mL en 70 kg)", "Seguir con infusión de 15 mL/kg/h", "Sin estabilidad a los 5 y 10 minutos: repetir el bolo y duplicar la infusión a 30 mL/kg/h", "Dosis total máxima: 12 mL/kg", "Convulsiones: benzodiazepina en dosis pequeñas. Evitar propofol si hay inestabilidad", "Paro: reanimación con adrenalina en dosis bajas (≤ 1 mcg/kg por vez). Evitar vasopresina, betabloqueadores, bloqueadores de calcio y lidocaína", "Reanimación prolongada: puede tardar más de 1 hora. Avisar temprano a circulación extracorpórea o ECMO, si existe", "El propofol NO reemplaza a la emulsión lipídica"],
    despues: ["Monitorizar en unidad con vigilancia continua: puede reaparecer", "Control de amilasa o lipasa por riesgo de pancreatitis", "La lipemia altera algunos exámenes", "Registrar fármaco, dosis total y tiempos; notificar el evento"],
    fuente: "Association of Anaesthetists, manual de crisis 3-10 (2023); lista de ASRA 2020.",
  },
  {
    id: "an-hipertermia", tipo: "crisis", titulo: "Hipertermia Maligna", categoria: "Crisis",
    descripcion: "Reacción hipermetabólica del músculo, de base genética, gatillada por halogenados o suxametonio. Es mortal sin dantroleno: tratar ante la sospecha.",
    reconocer: ["CO₂ espirado que sube sin explicación pese a aumentar la ventilación", "Taquicardia inexplicada", "Rigidez, en especial del masetero", "Temperatura que sube rápido (puede ser tardía)", "Acidosis, hiperkalemia, arritmias y orina oscura"],
    actuar: ["Declarar la emergencia, anotar la hora y pedir ayuda y el dantroleno", "Suspender halogenados y suxametonio. Pasar a anestesia endovenosa total y terminar la cirugía cuanto antes", "Hiperventilar con O₂ al 100 % y flujo alto; filtros de carbón activado si hay", "Dantroleno 2 a 2,5 mg/kg endovenoso en bolo", "Repetir 1 mg/kg cada 5 minutos hasta CO₂ espirado < 45 mmHg y temperatura < 38,5 °C, aunque se superen los 10 mg/kg", "Asignar personas solo a preparar: cada frasco de 20 mg se disuelve en 60 mL de agua para inyección (con 70 kg, 7 a 9 frascos en la primera dosis)", "Enfriar: suero frío, hielo en axilas e ingles; suspender el calentamiento", "Tratar la hiperkalemia, la acidosis y las arritmias. NO usar bloqueadores de calcio", "Línea arterial, sonda vesical, temperatura central; gases, potasio, creatinquinasa y coagulación seriados"],
    despues: ["Unidad de cuidados intensivos: puede reaparecer y necesitar más dantroleno", "Vigilar rabdomiólisis, falla renal, coagulopatía y síndrome compartimental", "Informar al paciente y a su familia: evitar gatillantes en adelante", "Derivar a estudio genético o de contractura muscular"],
    fuente: "Association of Anaesthetists 2020 y manual de crisis 3-8; European Malignant Hyperthermia Group; guía japonesa 2025. La presentación del frasco puede variar: revisar el inserto.",
  },
  {
    id: "an-anafilaxia", tipo: "crisis", titulo: "Anafilaxia Perioperatoria", categoria: "Crisis",
    descripcion: "Reacción de hipersensibilidad grave. Causas frecuentes: antibióticos, relajantes musculares, clorhexidina, látex y colorantes. Bajo los campos, la piel puede engañar.",
    reconocer: ["Hipotensión sin explicación o que no responde a los vasopresores habituales", "Broncoespasmo o presión de vía aérea alta", "Caída del CO₂ espirado", "Eritema, urticaria o angioedema (pueden faltar)", "Grado 2: moderada · Grado 3: riesgo vital · Grado 4: paro"],
    actuar: ["Pedir ayuda, suspender el posible gatillante (también clorhexidina, látex y colorantes) y dar O₂ al 100 %", "Adrenalina endovenosa, grado 2: 10 a 20 mcg; si no basta, 50 mcg", "Adrenalina endovenosa, grado 3: 50 a 100 mcg; si no basta, 200 mcg", "Sin vía venosa o sin monitorización: 0,5 mg intramuscular en el muslo, repetir cada 5 minutos si hace falta", "Paro sin ritmo desfibrilable: 1 mg endovenoso de inmediato, repetir cada 1 a 2 minutos y compresiones. Ritmo desfibrilable: algoritmo de reanimación avanzada", "Cristaloides en bolo: 500 mL en grado 2, 1.000 mL en grado 3 y 2.000 mL en grado 4; repetir según respuesta", "Si se repiten los bolos: infusión de adrenalina", "Refractaria: noradrenalina o vasopresina; glucagón si usa betabloqueadores; ecocardiografía", "Embarazo: desplazar el útero a la izquierda", "Antihistamínicos y corticoides no son tratamiento inicial ni deben retrasar la adrenalina"],
    despues: ["Triptasa apenas se pueda, y luego a la hora, a las 4 horas y después de 24 horas (basal)", "Observación monitorizada; unidad crítica en grados 3 y 4", "Anotar todo lo administrado, con la hora", "Derivar a alergología y entregar un informe con los fármacos sospechosos", "Notificar el evento"],
    fuente: "ANZAAG–ANZCA 2022, que incorpora el consenso internacional ISPAR (dosis de adultos).",
  },
  {
    id: "an-hemorragia", tipo: "crisis", titulo: "Hemorragia Masiva", categoria: "Crisis",
    descripcion: "Sangrado con riesgo vital que exige controlar el foco, reponer sangre y corregir la coagulación al mismo tiempo. Las metas indicadas son las de trauma en adultos.",
    reconocer: ["Sangrado rápido visible o sospecha con inestabilidad", "Taquicardia, hipotensión, CO₂ espirado bajo", "Lactato y déficit de base en aumento", "La hemoglobina inicial puede ser normal: repetirla", "Tríada letal: hipotermia, acidosis y coagulopatía"],
    actuar: ["Activar el protocolo de transfusión masiva y avisar al banco de sangre", "Controlar el foco: compresión, cirugía de control de daños o embolización", "Dos vías gruesas o introductor, calentador e infusor rápido, línea arterial", "Trauma: ácido tranexámico 1 g en 10 minutos y luego 1 g en 8 horas, dentro de las primeras 3 horas. No esperar exámenes", "Hasta controlar el sangrado: presión sistólica de 80 a 90 mmHg. Con trauma craneano grave: presión media ≥ 80 mmHg", "Glóbulos rojos: meta de hemoglobina de 7 a 9 g/dL", "Inicio: plasma y glóbulos rojos en razón de al menos 1:2, o fibrinógeno con glóbulos rojos. Agregar plaquetas", "Después guiar por tromboelastografía o exámenes: corregir fibrinógeno ≤ 1,5 g/L; plaquetas > 50.000 (> 100.000 con trauma craneano)", "Calcio iónico normal (1,1 a 1,3 mmol/L), con cloruro de calcio", "Mantener la temperatura normal y revertir los anticoagulantes"],
    despues: ["Unidad crítica: repetir gases, calcio, potasio y coagulación", "Vigilar sobrecarga, lesión pulmonar por transfusión y resangrado", "Tromboprofilaxis cuando el sangrado esté controlado", "Avisar al banco de sangre el término del protocolo"],
    fuente: "Guía europea de sangrado mayor en trauma, 6.ª edición (Crit Care 2023). Sangrado perioperatorio no traumático: ESAIC 2022. La hemorragia obstétrica tiene su propio protocolo.",
  },
];

export const TEMAS = [
  { id: "preop", label: "Evaluación preoperatoria", subtopics: ["Ayuno preoperatorio", "Riesgo cardíaco en cirugía no cardíaca", "Manejo perioperatorio de medicamentos", "Apnea del sueño y anestesia"] },
  { id: "via-aerea", label: "Vía aérea", subtopics: ["Predicción de vía aérea difícil", "Intubación con paciente despierto", "Dispositivos supraglóticos", "Extubación de riesgo"] },
  { id: "farmaco", label: "Farmacología", subtopics: ["Inductores endovenosos", "Relajantes musculares y reversión", "Anestésicos inhalatorios", "Anestésicos locales"] },
  { id: "regional", label: "Regional y dolor", subtopics: ["Bloqueos de extremidad superior", "Bloqueos de extremidad inferior", "Analgesia multimodal", "Cefalea pospunción dural"] },
  { id: "crisis", label: "Crisis en pabellón", subtopics: ["Broncoespasmo intraoperatorio", "Laringoespasmo", "Hipotensión intraoperatoria", "Embolia aérea"] },
  { id: "especiales", label: "Poblaciones especiales", subtopics: ["Anestesia obstétrica", "Anestesia pediátrica", "Anestesia en el adulto mayor", "Anestesia en obesidad"] },
];

// La hiperkalemia es la misma ficha de medicina interna: corregirla allá la corrige aquí.
const FICHAS = [...CIRUGIAS, ...FICHAS_MI.filter((f) => f.id === "mi-hiperkalemia").map((f) => ({ ...f, categoria: "Crisis" }))];
const CATEGORIAS = ["Todas", ...new Set(FICHAS.map((p) => p.categoria))];

export default {
  scores: [...SCORES, ANESTESICO_LOCAL, EMERGENCIA_PEDIATRICA, INFUSION], cirugias: FICHAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de anestesiología",
  // La sección «Cirugías» de la Biblioteca, con el nombre que le calza.
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de anestesiología", preparacion: "📋 Preparación", tecnica: "💉 Técnica", despues: "🛌 Cuidados posteriores" },
};
