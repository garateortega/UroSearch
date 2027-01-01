// Contenido de la Biblioteca para cirugía general: scores, técnicas y temas de
// mapas. Viene de SurgicSearch, con los ajustes clínicos aprobados por Sebastián.
import { INFUSION } from "../infusion";
import urgencia from "../urgencia/contenido";
import { CIRUGIAS as FICHAS_AN } from "../anestesia/contenido";
import { ANESTESICO_LOCAL } from "../anestesia/dosis";
import { URGENCIAS } from "./urgencias";

// Fichas de otras especialidades que sirven en el turno de cirugía. Son las mismas:
// corregirlas en su pack las corrige aquí. Solo cambia en qué categoría se listan.
const traer = (fichas, ids, categoria) => ids.map((id) => fichas.find((f) => f.id === id)).filter(Boolean).map((f) => ({ ...f, categoria }));
const COMPARTIDAS = [
  ...traer(urgencia.cirugias, ["mi-sepsis", "mi-hda"], "Urgencias"),
  ...traer(FICHAS_AN, ["an-hemorragia"], "Urgencias"),
  ...traer(urgencia.cirugias, ["ur-paro", "ur-anafilaxia"], "Urgencias"),
  ...traer(urgencia.cirugias, ["ur-politrauma", "ur-quemaduras"], "Trauma"),
  ...traer(urgencia.cirugias, ["ur-drenaje-pleural", "ur-sutura"], "Procedimientos"),
];

export const SCORES = [
  {
    id: "alvarado", nombre: "Alvarado", desc: "Probabilidad de apendicitis aguda", tipo: "pesos", max: 10,
    items: [
      ["Dolor migratorio a fosa ilíaca derecha", 1], ["Anorexia", 1], ["Náuseas o vómitos", 1],
      ["Sensibilidad en fosa ilíaca derecha", 2], ["Blumberg (dolor de rebote)", 1], ["Temperatura > 37,3 °C", 1],
      ["Leucocitosis > 10.000/mm³", 2], ["Desviación a izquierda (> 75 % neutrófilos)", 1],
    ],
    interpretar: (s) => s <= 4 ? "Baja probabilidad (0–4): apendicitis poco probable" : s <= 6 ? "Intermedia (5–6): observación / imagen" : "Alta (7–10): apendicitis probable, evaluar cirugía",
  },
  {
    id: "mfi5", nombre: "mFI-5", desc: "Índice de fragilidad (5 ítems)", tipo: "checks",
    factores: ["Diabetes mellitus (en tratamiento)", "EPOC o neumonía reciente", "Insuficiencia cardíaca congestiva", "Hipertensión arterial en tratamiento", "Dependencia funcional parcial o total"],
    interpretar: (s) => s === 0 ? "No frágil (0)" : s === 1 ? "Pre-frágil (1)" : "Frágil (≥ 2): mayor riesgo de complicaciones y mortalidad",
  },
  {
    id: "boey", nombre: "Boey", desc: "Mortalidad en úlcera péptica perforada", tipo: "checks",
    factores: ["Shock preoperatorio (PAS < 100 mmHg)", "Comorbilidad médica mayor", "Perforación de > 24 h de evolución"],
    interpretar: (s) => ["0 factores · mortalidad ~1 %", "1 factor · mortalidad ~8 %", "2 factores · mortalidad ~33 %", "3 factores · mortalidad ~38 %"][s],
    fuente: "Cifras de una serie de 152 pacientes (Lohsiriwat, World J Surg 2009). Otras series informan mortalidades distintas.",
  },
  { id: "asa", nombre: "ASA-PS", desc: "Estado físico preoperatorio (ASA)", tipo: "asa" },
  { id: "tokyo", nombre: "Tokyo (TG18)", desc: "Severidad de colecistitis aguda", tipo: "tokyo" },
];

export const CIRUGIAS = [
  {
    id: "cg-apendicectomia", titulo: "Apendicectomía Laparoscópica", categoria: "Abdomen agudo",
    descripcion: "Resección del apéndice cecal por apendicitis aguda. Abordaje laparoscópico de elección por menor dolor, infección de herida y estancia.",
    indicaciones: ["Apendicitis aguda (Alvarado ≥7 o imagen confirmatoria)", "Apendicitis complicada (absceso, plastrón seleccionados)", "Duda diagnóstica en mujer en edad fértil", "Tumor neuroendocrino apendicular <2 cm: la apendicectomía con resección completa suele bastar (confirmar con la biopsia)", "Neoplasia mucinosa: resección sin romper el apéndice y derivación a comité"],
    contraindicaciones: ["Inestabilidad hemodinámica no corregida", "Contraindicación de neumoperitoneo"],
    preparacion: ["Hidratación y analgesia", "Profilaxis ATB: cefazolina + metronidazol o amoxi-clavulánico", "Régimen cero", "Consentimiento y marcación", "Sonda vesical si cirugía prolongada esperada"],
    tecnica: ["Neumoperitoneo (técnica abierta de Hasson o aguja de Veress)", "3 trócares: umbilical (óptica) + 2 de trabajo", "Identificación y tracción del apéndice", "Ventana en meso apendicular", "Ligadura de arteria apendicular (clip/energía)", "Doble endoloop o endograpadora en base apendicular", "Sección y extracción en bolsa", "Lavado dirigido y revisión de hemostasia"],
    postoperatorio: ["Realimentación precoz según tolerancia", "Analgesia multimodal", "Retiro de sonda vesical precoz", "Alta 24-48h en no complicada", "ATB terapéutico 3-5 días solo si complicada"],
    complicaciones: ["Absceso intraabdominal residual", "Infección de sitio operatorio", "Íleo postoperatorio", "Lesión intestinal o vascular (raro)", "Muñón apendicular / fuga"],
    duracion: "40-90 min", anestesia: "General"
  },
  {
    id: "cg-colecistectomia", titulo: "Colecistectomía Laparoscópica", categoria: "Hepatobiliar",
    descripcion: "Extirpación de la vesícula biliar por patología litiásica sintomática o colecistitis. Gold standard de la cirugía biliar.",
    indicaciones: ["Colelitiasis sintomática", "Colecistitis aguda (idealmente <72h; Tokyo Guidelines)", "Pólipos vesiculares >10 mm o de crecimiento", "Pancreatitis biliar (en la misma admisión)", "Vesícula en porcelana: indicación selectiva (calcificación parcial o de la mucosa, síntomas)"],
    contraindicaciones: ["Sospecha de cáncer vesicular (requiere planificación oncológica)", "Coagulopatía no corregida", "Contraindicación de neumoperitoneo"],
    preparacion: ["Ecografía / laboratorio hepático", "Colangio-RM o colangiografía si sospecha coledocolitiasis", "Profilaxis ATB en colecistitis aguda", "Régimen cero", "Consentimiento con riesgo de conversión y lesión de vía biliar"],
    tecnica: ["Neumoperitoneo y técnica de 4 puertos (americana)", "Exposición del triángulo de Calot", "Obtención de la Visión Crítica de Seguridad (CVS)", "Si no se logra la CVS: no seccionar; pedir ayuda, colecistectomía subtotal o conversión", "Clipaje y sección de arteria y conducto cístico", "Colangiografía intraoperatoria ante duda de la anatomía o sospecha de lesión de la vía biliar", "Disección retrógrada de la vesícula del lecho hepático", "Extracción en bolsa por puerto umbilical", "Revisión de hemostasia y del lecho"],
    postoperatorio: ["Realimentación precoz", "Analgesia oral", "Alta en 24h (ambulatoria en electiva)", "Reposo relativo 1-2 semanas", "Control de anatomía patológica"],
    complicaciones: ["Lesión de la vía biliar", "Bilioma / fuga biliar (conducto de Luschka)", "Coledocolitiasis residual", "Sangrado del lecho o de arteria cística", "Conversión a cirugía abierta", "Lesión intestinal"],
    duracion: "45-120 min", anestesia: "General"
  },
  {
    id: "cg-hernia-inguinal", titulo: "Hernioplastía Inguinal (Lichtenstein / TAPP)", categoria: "Pared y hernias",
    descripcion: "Reparación de hernia inguinal con malla protésica libre de tensión, por vía abierta (Lichtenstein) o laparoscópica (TAPP/TEP).",
    indicaciones: ["Hernia inguinal sintomática", "Hernia bilateral o recidivada (preferencia laparoscópica)", "Hernia con riesgo de incarceración", "Hombre con pocos síntomas: la observación es una opción válida; conversar riesgos y preferencias"],
    contraindicaciones: ["Infección local activa", "Ascitis no controlada (relativa)", "Contraindicación de neumoperitoneo para abordaje laparoscópico"],
    preparacion: ["Evaluación de factores de recidiva (tabaquismo, EPOC, estreñimiento)", "Profilaxis ATB según factores de riesgo", "Marcación del lado; si hay que retirar vello, recortar con máquina (no rasurar)", "Régimen cero", "Consentimiento con riesgo de dolor inguinal crónico"],
    tecnica: ["Lichtenstein: incisión inguinal, apertura de aponeurosis del oblicuo externo", "Identificación y preservación de nervios ilioinguinal/iliohipogástrico", "Reducción del saco herniario", "Colocación de malla de polipropileno sin tensión y fijación", "TAPP: neumoperitoneo, apertura de peritoneo, disección del espacio de Bogros/Retzius", "Reducción del saco y malla preperitoneal amplia", "Cierre del peritoneo"],
    postoperatorio: ["Analgesia multimodal", "Deambulación precoz", "Alta el mismo día (ambulatoria)", "Retomar la actividad y el trabajo de forma progresiva, según el dolor"],
    complicaciones: ["Dolor inguinal crónico (inguinodinia)", "Seroma / hematoma inguinal o escrotal", "Recidiva herniaria", "Infección de la malla (raro)", "Lesión del cordón / orquitis isquémica", "Retención urinaria"],
    duracion: "45-90 min", anestesia: "Local + sedación, espinal o general"
  },
  {
    id: "cg-hernia-umbilical", titulo: "Reparación de Hernia Umbilical / Incisional", categoria: "Pared y hernias",
    descripcion: "Corrección de defecto de la pared abdominal (umbilical, epigástrica o incisional/eventración). El refuerzo con malla es la recomendación principal porque reduce la recidiva.",
    indicaciones: ["Hernia umbilical sintomática o >1-2 cm", "Eventración incisional", "Defecto con episodios de incarceración", "Progresión del tamaño del defecto"],
    contraindicaciones: ["Campo contaminado / infectado para malla sintética", "Comorbilidad severa descompensada", "Obesidad mórbida no optimizada (relativa)"],
    preparacion: ["TC de pared en defectos grandes / pérdida de dominio", "Optimización (peso, glicemia, cese tabáquico)", "Profilaxis ATB", "Preparación de piel y marcación", "Consentimiento con riesgo de recidiva y seroma"],
    tecnica: ["Incisión sobre el defecto y disección del saco", "Reducción del contenido y evaluación de viabilidad", "Cierre del defecto fascial", "Refuerzo con malla: en hernia umbilical o epigástrica, de preferencia plana preperitoneal por vía abierta", "En eventración: malla retromuscular (sublay), onlay o IPOM según el caso", "Separación de componentes en defectos grandes (TAR si aplica)", "Fijación de malla y drenaje si procede"],
    postoperatorio: ["Faja abdominal", "Analgesia multimodal", "Manejo y retiro de drenajes", "Restricción de esfuerzos 4-6 semanas", "Control de seroma"],
    complicaciones: ["Seroma", "Infección de sitio operatorio / de malla", "Recidiva", "Dolor crónico", "Lesión intestinal (en IPOM)", "Necrosis de colgajos cutáneos"],
    duracion: "60-180 min", anestesia: "General o espinal"
  },
  {
    id: "cg-colectomia", titulo: "Hemicolectomía / Colectomía Oncológica", categoria: "Coloproctología",
    descripcion: "Resección segmentaria del colon con linfadenectomía regional por cáncer de colon, con criterios oncológicos (ligadura alta y márgenes adecuados).",
    indicaciones: ["Adenocarcinoma de colon", "Pólipo que no se puede resecar completo por endoscopía", "Enfermedad diverticular complicada seleccionada", "Colitis / EII con indicación quirúrgica"],
    contraindicaciones: ["Carcinomatosis extensa no resecable (paliativo distinto)", "Comorbilidad prohibitiva para cirugía mayor"],
    preparacion: ["Colonoscopia con biopsia y tatuaje de la lesión", "TC tórax-abdomen-pelvis y CEA", "Preparación mecánica + ATB oral según protocolo", "Marcación de estoma por estomaterapeuta", "Profilaxis ATB IV y tromboprofilaxis, protocolo ERAS"],
    tecnica: ["Abordaje laparoscópico (preferido) o abierto", "Exploración y evaluación de resecabilidad", "Ligadura vascular alta en el origen (linfadenectomía D2/D3)", "Movilización del segmento colónico correspondiente", "Resección con márgenes proximal y distal adecuados y al menos 12 ganglios en la pieza", "Anastomosis (mecánica o manual) intra o extracorpórea", "Prueba de estanqueidad / permeabilidad", "Revisión de hemostasia"],
    postoperatorio: ["Protocolo ERAS: realimentación y deambulación precoces", "Analgesia multimodal ahorradora de opioides", "Retiro precoz de sonda vesical", "Vigilancia de fuga anastomótica", "Estudio MSI/MMR del tumor y derivación a comité oncológico"],
    complicaciones: ["Fuga anastomótica", "Íleo prolongado", "Sangrado", "Infección de sitio operatorio / absceso", "Lesión ureteral", "Obstrucción por bridas tardía"],
    duracion: "2-4 horas", anestesia: "General"
  },
  {
    id: "cg-recto", titulo: "Resección Anterior de Recto", categoria: "Coloproctología",
    descripcion: "Resección del recto con escisión total del mesorrecto (TME) por cáncer de recto, con anastomosis colorrectal/coloanal.",
    indicaciones: ["Adenocarcinoma de recto medio y superior", "Recto inferior con margen distal oncológico factible", "Post-neoadyuvancia en tumores localmente avanzados"],
    contraindicaciones: ["Invasión de esfínter que obliga a amputación abdominoperineal", "Enfermedad metastásica no resecable (individualizar)", "Comorbilidad prohibitiva"],
    preparacion: ["RM de pelvis para estadificación local + TC y CEA", "Rectoscopia con medición de distancia al margen anal", "Neoadyuvancia (RT/QT) según estadio; considerar neoadyuvancia total en tumores localmente avanzados", "Respuesta clínica completa: evaluar observación (watch and wait) en comité, con seguimiento estricto", "Preparación intestinal y marcación de ileostomía", "Profilaxis ATB, tromboprofilaxis, ERAS"],
    tecnica: ["Abordaje laparoscópico, robótico o abierto", "Ligadura de arteria mesentérica inferior y movilización del ángulo esplénico", "Escisión total del mesorrecto respetando la fascia propia", "Sección distal con margen adecuado (grapadora)", "Anastomosis colorrectal/coloanal (doble grapado)", "Prueba de estanqueidad (test de burbuja)", "Ileostomía de protección según nivel de anastomosis"],
    postoperatorio: ["Protocolo ERAS", "Vigilancia estricta de fuga anastomótica", "Cuidados de ileostomía", "Rehabilitación y control oncológico", "Cierre de ileostomía diferido"],
    complicaciones: ["Fuga anastomótica", "Síndrome de resección anterior baja", "Disfunción urinaria/sexual (lesión de plexos)", "Estenosis de la anastomosis", "Absceso pélvico", "Lesión ureteral"],
    duracion: "3-5 horas", anestesia: "General"
  },
  {
    id: "cg-control-danos", titulo: "Laparotomía Exploradora / Control de Daños", categoria: "Trauma",
    descripcion: "Cirugía de urgencia para trauma abdominal o abdomen agudo con inestabilidad. En control de daños se prioriza hemostasia y control de contaminación sobre reparación definitiva.",
    indicaciones: ["Trauma abdominal con inestabilidad hemodinámica", "Peritonitis difusa / víscera perforada", "Hemoperitoneo con FAST positivo e inestabilidad", "Isquemia mesentérica", "Deterioro clínico pese a manejo no operatorio"],
    contraindicaciones: ["Paciente estable candidato a manejo no operatorio o angioembolización (relativa)", "Lesión aislada manejable por vía menos invasiva"],
    preparacion: ["Reanimación con protocolo de transfusión masiva", "Ácido tranexámico en hemorragia por trauma, dentro de las primeras 3 horas", "Corrección de la tríada letal (hipotermia, acidosis, coagulopatía)", "ATB de amplio espectro", "Sonda vesical y gástrica", "Traslado rápido a pabellón"],
    tecnica: ["Laparotomía media amplia", "Packing de los 4 cuadrantes y control de hemorragia", "Control de contaminación (sutura/grapado rápido, exclusión intestinal)", "Ligadura vascular o shunt temporal según lesión", "Abdomen abierto con sistema de presión negativa (laparostomía)", "Reoperación programada tras estabilización (24-48h)", "Reconstrucción definitiva y cierre diferido"],
    postoperatorio: ["UCI: recalentamiento y corrección de coagulopatía", "Segunda mirada programada", "Manejo del abdomen abierto", "Soporte nutricional precoz", "Profilaxis de úlceras y tromboprofilaxis cuando sea seguro"],
    complicaciones: ["Síndrome compartimental abdominal", "Fístula enteroatmosférica", "Sepsis / abscesos", "Hernia incisional / eventración planificada", "Falla multiorgánica", "Sangrado recurrente"],
    duracion: "Variable (control de daños <90 min)", anestesia: "General"
  },
  {
    id: "cg-ulcera-perforada", titulo: "Reparación de Úlcera Péptica Perforada", categoria: "Abdomen agudo",
    descripcion: "Cierre de perforación gastroduodenal (habitualmente con parche de epiplón de Graham) por úlcera péptica perforada.",
    indicaciones: ["Neumoperitoneo con signos de perforación de víscera hueca", "Abdomen agudo con antecedente ulceroso / AINE", "Peritonitis por perforación gastroduodenal"],
    contraindicaciones: ["Perforación sellada estable candidata a manejo conservador seleccionado", "Inestabilidad extrema que obligue a control de daños mínimo"],
    preparacion: ["Reanimación con fluidos y ATB de amplio espectro", "Inhibidor de bomba de protones IV", "Sonda nasogástrica", "Corrección hidroelectrolítica", "Régimen cero y consentimiento urgente"],
    tecnica: ["Abordaje laparoscópico o abierto según estabilidad", "Aspiración del contenido y exploración", "Identificación de la perforación", "Cierre con parche de epiplón (Graham patch) o sutura primaria reforzada", "Biopsia de los bordes en toda úlcera gástrica", "Lavado peritoneal profuso", "Drenaje subhepático según caso"],
    postoperatorio: ["ATB terapéutico y IBP", "Sonda nasogástrica hasta tránsito", "Realimentación progresiva", "Estudio y erradicación de H. pylori", "Control endoscópico diferido en úlcera gástrica"],
    complicaciones: ["Fuga del cierre / reperforación", "Absceso intraabdominal", "Sepsis", "Íleo prolongado", "Estenosis pilórica tardía", "Descompensación de comorbilidades"],
    duracion: "60-120 min", anestesia: "General"
  }
];

export const TEMAS = [
  { id: "abdomen", label: "Abdomen agudo", subtopics: ["Apendicitis aguda", "Colecistitis aguda", "Obstrucción intestinal", "Perforación de víscera"] },
  { id: "hernias", label: "Pared y hernias", subtopics: ["Hernia inguinal", "Hernia umbilical", "Hernia incisional", "Hernia hiatal"] },
  { id: "hbp", label: "Hepatobiliar y páncreas", subtopics: ["Colelitiasis", "Coledocolitiasis", "Pancreatitis aguda", "Ictericia obstructiva"] },
  { id: "colo", label: "Coloproctología", subtopics: ["Cáncer de colon", "Cáncer de recto", "Diverticulitis", "Enfermedad hemorroidal"] },
  { id: "trauma", label: "Trauma", subtopics: ["Evaluación ATLS", "Trauma abdominal", "Control de daños", "Trauma torácico"] },
  { id: "endomama", label: "Endocrino y mama", subtopics: ["Nódulo tiroideo", "Hiperparatiroidismo", "Patología mamaria", "Incidentaloma suprarrenal"] }
];

// Solo las categorías que tienen algo: así ninguna se abre vacía.
const FICHAS = [...CIRUGIAS, ...URGENCIAS, ...COMPARTIDAS];
const CATEGORIAS = ["Todas", ...new Set(FICHAS.map((p) => p.categoria))];

export default {
  scores: [...SCORES, ANESTESICO_LOCAL, INFUSION], cirugias: FICHAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "quirúrgicos",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de cirugía general", preparacion: "📋 Preparación preoperatoria", tecnica: "🔪 Técnica quirúrgica", despues: "🛌 Manejo postoperatorio" },
};
