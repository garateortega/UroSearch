// ============================================================
// ENLACES ÚTILES de la Biblioteca, por especialidad (id del pack).
// [nombre, qué es, dirección]. Revisados el 31-dic-2026. Solo sitios oficiales
// o de uso habitual; ninguno recibe datos de la app.
// ============================================================
const NSQIP = ["Calculadora de riesgo quirúrgico", "Riesgo postoperatorio según procedimiento (ACS NSQIP). En inglés.", "https://riskcalculator.facs.org/RiskCalculator/"];
const SEPSIS = ["Surviving Sepsis Campaign", "Guías de sepsis de adultos y niños. En inglés.", "https://www.sccm.org/survivingsepsiscampaign"];
const NICE = ["NICE", "Guías del sistema de salud británico. En inglés.", "https://www.nice.org.uk/guidance"];
const CITUC = ["CITUC", "Centro de información toxicológica de la U. Católica.", "https://cituc.uc.cl"];

const PROPIOS = {
  urologia: [
    ["Guías EAU", "Asociación Europea de Urología. En inglés.", "https://uroweb.org/guidelines"],
    ["Guías AUA", "Asociación Americana de Urología. En inglés.", "https://www.auanet.org/guidelines-and-quality/guidelines"],
    ["Sociedad Chilena de Urología", "Cursos, congresos y noticias.", "https://www.schu.cl"],
  ],
  anestesia: [
    ["NYSORA", "Anestesia regional y bloqueos con ecografía.", "https://www.nysora.com"],
    ["OpenAnesthesia", "Revisiones y preguntas de anestesiología. En inglés.", "https://www.openanesthesia.org"],
    ["OrphanAnesthesia", "Anestesia en enfermedades raras.", "https://www.orphananesthesia.eu"],
    ["Difficult Airway Society", "Guías de vía aérea difícil. En inglés.", "https://das.uk.com"],
    ["ASRA Pain Medicine", "Guías de anestesia regional y dolor. En inglés.", "https://www.asra.com"],
    ["Hipertermia maligna (EMHG)", "Grupo europeo: guías y manejo. En inglés.", "https://www.emhg.org"],
    NSQIP,
    ["Sociedad de Anestesiología de Chile", "Cursos, recomendaciones y revista.", "https://www.sachile.cl"],
    ["WFSA", "Federación mundial de anestesiología: educación.", "https://wfsahq.org"],
  ],
  cirugia: [
    ["WSES", "Guías de cirugía de urgencia. En inglés.", "https://www.wses.org.uk"],
    ["Guías SAGES", "Cirugía laparoscópica y endoscópica. En inglés.", "https://www.sages.org/publications/guidelines/"],
    ["European Hernia Society", "Guías de pared abdominal. En inglés.", "https://europeanherniasociety.eu"],
    ["ERAS Society", "Recuperación acelerada después de cirugía. En inglés.", "https://erassociety.org"],
    ["ASCRS", "Cirugía de colon y recto. En inglés.", "https://fascrs.org"],
    NSQIP,
    ["Sociedad Chilena de Cirugía", "Cursos, congresos y revista.", "https://www.socich.cl"],
  ],
  medicina_interna: [
    ["Guías ESC", "Sociedad Europea de Cardiología. En inglés.", "https://www.escardio.org/Guidelines"],
    ["KDIGO", "Guías de enfermedad renal. En inglés.", "https://kdigo.org/guidelines/"],
    ["GOLD", "Informe anual de EPOC. En inglés.", "https://goldcopd.org"],
    ["Guías IDSA", "Enfermedades infecciosas. En inglés.", "https://www.idsociety.org/practice-guideline/"],
    ["Diabetes Care", "Estándares anuales de la ADA. En inglés.", "https://diabetesjournals.org/care"],
    SEPSIS,
    ["Sociedad Médica de Santiago", "Sociedad Chilena de Medicina Interna.", "https://www.smschile.cl"],
  ],
  ginecologia: [
    ["ACOG", "Guías clínicas del colegio americano. En inglés.", "https://www.acog.org/clinical"],
    ["Guías RCOG", "Colegio británico de obstetricia y ginecología. En inglés.", "https://www.rcog.org.uk/guidance/"],
    ["Fetal Medicine Foundation", "Calculadoras y cursos de medicina fetal.", "https://fetalmedicine.org"],
    ["FIGO", "Federación internacional: clasificaciones y guías. En inglés.", "https://www.figo.org"],
    ["SOCHOG", "Sociedad Chilena de Obstetricia y Ginecología.", "https://www.sochog.cl"],
  ],
  traumatologia: [
    ["AO Surgery Reference", "Fracturas paso a paso: clasificación y abordajes.", "https://surgeryreference.aofoundation.org"],
    ["Orthobullets", "Resúmenes y preguntas de ortopedia. En inglés.", "https://www.orthobullets.com"],
    ["Estándares BOAST", "Trauma ortopédico, asociación británica. En inglés.", "https://www.boa.ac.uk/standards-guidance/boasts.html"],
    ["SCHOT", "Sociedad Chilena de Ortopedia y Traumatología.", "https://www.schot.cl"],
  ],
  pediatria: [
    ["Guías RCH Melbourne", "Manejo pediátrico de urgencia y sala. En inglés.", "https://www.rch.org.au/clinicalguide/"],
    ["Curvas de crecimiento OMS", "Tablas y gráficos de 0 a 5 años. En inglés.", "https://www.who.int/tools/child-growth-standards"],
    ["BiliTool", "Bilirrubina del recién nacido según horas de vida. En inglés.", "https://bilitool.org"],
    ["Publicaciones AAP", "Academia Americana de Pediatría. En inglés.", "https://publications.aap.org"],
    CITUC,
    ["SOCHIPE", "Sociedad Chilena de Pediatría.", "https://www.sochipe.cl"],
  ],
  urgencia: [
    ["Guías de reanimación AHA", "RCP y atención cardiovascular de urgencia.", "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines"],
    CITUC,
    ["IBCC (EMCrit)", "Libro de cuidados críticos en línea. En inglés.", "https://emcrit.org/ibcc/toc/"],
    ["WikEM", "Enciclopedia de medicina de urgencia. En inglés.", "https://wikem.org"],
    SEPSIS,
    ["SOCHIMU", "Sociedad Chilena de Medicina de Urgencia.", "https://www.sochimu.cl"],
  ],
  familiar: [
    ["USPSTF", "Recomendaciones de prevención y tamizaje. En inglés.", "https://www.uspreventiveservicestaskforce.org/uspstf/"],
    NICE,
    ["Calculadora PREVENT", "Riesgo cardiovascular, versión oficial de la AHA. En inglés.", "https://professional.heart.org/en/guidelines-and-statements/prevent-calculator"],
    ["Sociedad Chilena de Medicina Familiar", "Cursos, congresos y revista.", "https://www.medicinafamiliar.cl"],
  ],
  psiquiatria: [
    ["CANMAT", "Guías de depresión, ansiedad y bipolaridad. En inglés.", "https://www.canmat.org"],
    ["Guías APA", "Asociación Americana de Psiquiatría. En inglés.", "https://www.psychiatry.org/psychiatrists/practice/clinical-practice-guidelines"],
    NICE,
    ["mhGAP (OMS)", "Salud mental en atención no especializada. En inglés.", "https://www.who.int/teams/mental-health-and-substance-use/treatment-care/mental-health-gap-action-programme"],
    ["SONEPSYN", "Sociedad de Neurología, Psiquiatría y Neurocirugía.", "https://www.sonepsyn.cl"],
  ],
  psiquiatria_infantil: [
    ["AACAP", "Academia Americana de Psiquiatría Infantil. En inglés.", "https://www.aacap.org"],
    ["IACAPAP", "Libro gratuito de salud mental infantil.", "https://iacapap.org"],
    NICE,
    ["SOPNIA", "Sociedad de Psiquiatría y Neurología de la Infancia y Adolescencia.", "https://www.sopnia.com"],
  ],
  patologia: [
    ["Protocolos CAP", "Informes sinópticos de cáncer. En inglés.", "https://www.cap.org/protocols-and-guidelines/cancer-reporting-tools/cancer-protocol-templates"],
    ["ICCR", "Informes de cáncer con estándar internacional.", "https://www.iccr-cancer.org"],
    ["Pathology Outlines", "Consulta rápida por órgano. En inglés.", "https://www.pathologyoutlines.com"],
    ["Clasificación OMS de tumores", "Libros azules en línea. Requiere suscripción.", "https://tumourclassification.iarc.who.int"],
    ["Sociedad Chilena de Anatomía Patológica", "Cursos, congresos y noticias.", "https://www.schap.cl"],
  ],
};

const COMUNES = [
  ["PubMed", "Buscador de artículos médicos. En inglés.", "https://pubmed.ncbi.nlm.nih.gov"],
  ["Biblioteca Cochrane", "Revisiones sistemáticas, con resúmenes en español.", "https://www.cochranelibrary.com/es/"],
  ["MDCalc", "Calculadoras y scores. En inglés.", "https://www.mdcalc.com"],
  ["E-Lactancia", "Compatibilidad de fármacos con la lactancia.", "https://www.e-lactancia.org"],
  ["Registro de medicamentos (ISP)", "Productos registrados en Chile y sus folletos.", "https://registrosanitario.ispch.gob.cl"],
  ["DailyMed", "Insertos oficiales de Estados Unidos. En inglés.", "https://dailymed.nlm.nih.gov/dailymed/"],
  ["DIPRECE (MINSAL)", "Guías y garantías GES.", "https://diprece.minsal.cl"],
  ["Facultad de Medicina UACh", "Universidad Austral de Chile.", "https://medicina.uach.cl"],
];

export const enlacesDe = (packId) => ({ propios: PROPIOS[packId] || [], comunes: COMUNES });
