// ============================================================
// PACK DE ANATOMÍA PATOLÓGICA — CONTENIDO DE LA BIBLIOTECA
// Scores, fichas y temas, cada uno con su fuente. No cambiar un corte sin citar una
// fuente nueva. «CAP» son los protocolos del Colegio Americano de Patólogos vigentes
// en diciembre de 2026. Fuera por licencia: las tablas de etapa TNM de la AJCC, que
// cobra por usarlas en programas.
// ============================================================
const PAB = "Pabellón y urgencias", MUE = "Muestras y macroscopía", ORG = "Informe por órgano", CIT = "Citología", TEC = "Técnicas", AUT = "Autopsia y seguridad";
const PIEZA = ["✂️ Macroscopía", "🔬 Microscopía", "📝 Informe"];
const PASOS = ["🔎 Revisar", "✅ Qué hacer", "📝 Informar y registrar"];
const CATEG = ["🔎 Antes de mirar", "🗂️ Categorías", "📝 Informe"];

const con = (n, d) => Number(n.toFixed(d)).toString().replace(".", ",");
const areaCampo = (diametro) => 3.1416 * (diametro / 2) ** 2;

// ─── Nottingham ───
// Cortes de mitosis en 10 campos según el diámetro del campo, de 0,40 a 0,69 mm:
// [máximo para 1 punto, mínimo para 3 puntos]. Tabla del protocolo CAP de mama.
const MITOSIS_MAMA = [
  [4, 10], [4, 10], [5, 11], [5, 11], [5, 12], [5, 12], [6, 13], [6, 13], [6, 14], [6, 14],
  [7, 15], [7, 15], [7, 16], [8, 17], [8, 17], [8, 18], [8, 18], [9, 19], [9, 20], [9, 20],
  [10, 21], [10, 22], [11, 23], [11, 23], [11, 24], [12, 25], [12, 25], [12, 26], [13, 27], [13, 28],
];
const cortesMama = (diametro) => MITOSIS_MAMA[Math.min(29, Math.max(0, Math.round(diametro * 100) - 40))];
const puntosMitosis = ({ mitosis, diametro }) => { const [uno, tres] = cortesMama(diametro); return mitosis <= uno ? 1 : mitosis >= tres ? 3 : 2; };
const primero = (t) => Number(t[0]);   // las opciones parten con su puntaje: «2: 10 a 75 %»

// ─── GIST ───
// [riesgo, % de progresión]. null: la tabla no tiene datos suficientes.
const SITIOS = ["gastrico", "duodeno", "yeyuno", "recto"];
const RIESGO_GIST = [
  { // Hasta 5 mitosis por 5 mm²
    gastrico: [["Ninguno", "0"], ["Muy bajo", "1,9"], ["Bajo", "3,6"], ["Moderado", "12"]],
    duodeno: [["Ninguno", "0"], ["Bajo", "8,3"], null, ["Alto", "34"]],
    yeyuno: [["Ninguno", "0"], ["Bajo", "4,3"], ["Moderado", "24"], ["Alto", "52"]],
    recto: [["Ninguno", "0"], ["Bajo", "8,5"], null, ["Alto", "57"]],
  },
  { // Más de 5
    gastrico: [["Ninguno", null], ["Moderado", "16"], ["Alto", "55"], ["Alto", "86"]],
    duodeno: [null, ["Alto", "50"], null, ["Alto", "86"]],
    yeyuno: [["Alto", null], ["Alto", "73"], ["Alto", "85"], ["Alto", "90"]],
    recto: [["Alto", "54"], ["Alto", "52"], null, ["Alto", "71"]],
  },
];
const riesgoGist = (sel) => RIESGO_GIST[sel[0]][SITIOS[sel[2]]][sel[1]];

// ─── Gleason ───
const PATRONES = [["3", 3], ["4", 4], ["5", 5]];
const grupoGleason = (a, b) => (a + b === 6 ? 1 : a + b === 7 ? (a === 3 ? 2 : 3) : a + b === 8 ? 4 : 5);

// ─── HER2 ───
// Índices: tinción 0, 0+, 1+, 2+, 3+; ISH no hecha y grupos 1 a 5.
const her2 = ([ihq, ish]) => {
  if (ihq === 4) return ish >= 2 ? ["Positivo", "La tinción 3+ define positivo. La hibridación no lo acompaña: revisar ambas técnicas, controles y zona contada"] : ["Positivo", "Tinción 3+: no necesita hibridación"];
  if (ish === 1) return ihq < 3 ? ["Positivo", "Hibridación del grupo 1. La tinción no lo acompaña: revisar ambas técnicas antes de firmar"] : ["Positivo", "Tinción 2+ con amplificación"];
  if (ish === 3 && ihq === 3) return ["Positivo", "Grupo 3 con tinción 2+. Exige que un segundo observador, sin conocer el primer recuento, cuente al menos 20 células"];
  if (ihq === 3 && ish === 0) return ["Dudoso", "Tinción 2+: pedir hibridación en la misma muestra, o repetir en otra"];
  if (ihq === 3) return ["Negativo", `Tinción 2+ sin amplificación: entra en «HER2 bajo»${ish === 5 ? "" : ". Exige recuento por un segundo observador"}`];
  const cola = ish >= 2 && ish <= 4 ? ". Con esta tinción, los grupos 2, 3 y 4 son negativos: agregar comentario" : "";
  return ["Negativo", ["Sin tinción (0)", "0+: tinción tenue en 10 % o menos, llamado «HER2 ultrabajo»", "1+: entra en «HER2 bajo»"][ihq] + cola];
};

// ─── Reparación de ADN ───
const MMR_OPS = [["Conservada", 0], ["Perdida", 0], ["No valorable", 0]];
const mmr = (sel) => {
  const [mlh1, pms2, msh2, msh6] = sel.map((v) => v === 1);
  if (sel.includes(2)) return ["Incompleta", "Sin control interno positivo no se puede informar pérdida. Repetir, probar otro bloque o pedir inestabilidad de microsatélites"];
  if (!mlh1 && !pms2 && !msh2 && !msh6) return ["Conservada", "Sin pérdida. Cerca de 5 % de las familias con Lynch conserva la expresión: con historia sugerente, seguir el estudio"];
  if ((mlh1 || pms2) && (msh2 || msh6)) return ["Deficiente", "Pérdida en ambos pares, patrón raro: repetir con controles y derivar a genética"];
  if (mlh1 && pms2) return ["Deficiente", "MLH1 y PMS2: buscar metilación de MLH1, o BRAF V600E si es de colon. Si ambos son negativos, estudio de línea germinal"];
  if (msh2 && msh6) return ["Deficiente", "MSH2 y MSH6: sugiere síndrome de Lynch. Derivar a genética"];
  if (msh6) return ["Deficiente", "MSH6 sola: sugiere síndrome de Lynch. Puede perderse tras quimio o radioterapia: comparar con la biopsia previa"];
  if (pms2) return ["Deficiente", "PMS2 sola: sugiere síndrome de Lynch. Derivar a genética"];
  return ["Deficiente", `${mlh1 ? "MLH1" : "MSH2"} sola, patrón raro: repetir con controles antes de concluir`];
};

// ─── Carga tumoral residual ───
const primarioRcb = ({ d1, d2, celularidad, insitu }) => Math.sqrt(d1 * d2) * (celularidad / 100) * (1 - insitu / 100);
export const cargaResidual = (d) => 1.4 * primarioRcb(d) ** 0.17 + (4 * (1 - 0.75 ** d.ganglios) * d.metastasis) ** 0.17;

const gradoNet = ({ mitosis, ki67 }) => Math.max(mitosis < 2 ? 1 : mitosis <= 20 ? 2 : 3, ki67 < 3 ? 1 : ki67 <= 20 ? 2 : 3);
const yemasNormales = (d) => Math.round((d.yemas * 0.785) / areaCampo(d.diametro));

export const SCORES = [
  {
    id: "nottingham", nombre: "Nottingham", desc: "Grado del carcinoma invasor de mama", tipo: "numeros",
    elegir: [
      { id: "tubulos", label: "Formación de túbulos", inicial: "1: más de 75 % del tumor", opciones: ["1: más de 75 % del tumor", "2: 10 a 75 %", "3: menos de 10 %"] },
      { id: "nucleo", label: "Núcleo", inicial: "1: pequeño, regular y uniforme", opciones: ["1: pequeño, regular y uniforme", "2: más grande, con variación moderada", "3: variación marcada, vesicular, con nucléolos"] },
    ],
    campos: [{ id: "mitosis", label: "Mitosis en 10 campos de la zona más activa", min: 0, max: 300 }, { id: "diametro", label: "Diámetro del campo de 40x", unidad: "mm", min: 0.4, max: 0.69 }],
    calcular: (d) => primero(d.tubulos) + primero(d.nucleo) + puntosMitosis(d),
    interpretar: (n, d) => `Grado ${n <= 5 ? 1 : n <= 7 ? 2 : 3}. Túbulos ${primero(d.tubulos)}, núcleo ${primero(d.nucleo)}, mitosis ${puntosMitosis(d)}. Con ese campo: 1 punto hasta ${cortesMama(d.diametro)[0]} mitosis y 3 puntos desde ${cortesMama(d.diametro)[1]}`,
    fuente: "CAP, mama 5.0.0.0 (diciembre de 2026), leído en el original. Grado 1: 3 a 5 puntos; 2: 6 o 7; 3: 8 o 9. Diámetro del campo = número de campo del ocular dividido por el aumento del objetivo. Los túbulos se miran en todo el tumor.",
  },
  {
    id: "mitosis", nombre: "Mitosis por mm²", desc: "Pasa un recuento por campos a superficie real", tipo: "numeros",
    campos: [{ id: "mitosis", label: "Mitosis contadas", min: 0, max: 2000 }, { id: "campos", label: "Campos contados", min: 1, max: 200 }, { id: "diametro", label: "Diámetro del campo de 40x", unidad: "mm", min: 0.3, max: 1.3 }],
    calcular: (d) => Number((d.mitosis / (d.campos * areaCampo(d.diametro))).toFixed(2)),
    interpretar: (_, d) => {
      const a = areaCampo(d.diametro), mm = d.mitosis / (d.campos * a);
      return `mitosis por mm². Un campo mide ${con(a, 3)} mm² y contaste ${con(a * d.campos, 2)} mm². Equivale a ${con(mm * 2, 1)} por 2 mm², ${con(mm * 5, 1)} por 5 mm² y ${con(mm * 1.734, 1)} por 10 campos antiguos (sarcomas). Campos por contar: ${Math.ceil(2 / a)} para 2 mm², ${Math.ceil(5 / a)} para 5 mm² y ${Math.ceil(10 / a)} para 10 mm²`;
    },
    fuente: "Área del círculo, como la usa CAP. Superficies pedidas: neuroendocrino por 2 mm², contando 10 mm²; GIST en 5 mm²; tiroides por 2 mm²; melanoma por mm² en número entero; sarcomas en 10 campos de 0,1734 mm². Extrapolar desde poca superficie es poco fiable.",
  },
  {
    id: "gleason", nombre: "Gleason y grupo de grado", desc: "Adenocarcinoma de próstata", tipo: "grupos", sinPuntos: true,
    grupos: [["Patrón primario", PATRONES, "El más extenso"], ["Patrón secundario", PATRONES, "En biopsia: el más alto, aunque sea poco. En pieza: el patrón 5 cuenta desde 5 %; si es menos, va como terciario menor. Si hay un solo patrón, repetirlo"]],
    resultado: (sel) => `Grupo ${grupoGleason(sel[0] + 3, sel[1] + 3)}`,
    interpretar: (total, [a, b]) => `Gleason ${a} + ${b} = ${total}.${total === 7 ? " Informar el porcentaje de patrón 4." : ""}${a === 4 || b === 4 ? " Decir si hay glándulas cribiformes." : ""} Decir si hay carcinoma intraductal`,
    fuente: "CAP, próstata 4.4.0.0 y biopsia 1.2.0.0 (diciembre de 2026), leídos en el original. No graduar con efecto de hormonas o radiación, ni el intraductal puro.",
  },
  {
    id: "her2", nombre: "HER2 en mama", desc: "Une la tinción y la hibridación", tipo: "grupos", sinPuntos: true,
    grupos: [
      ["Inmunohistoquímica", [["0: sin tinción", 0], ["0+: incompleta y tenue, hasta 10 %", 0], ["1+: incompleta y tenue, más de 10 %", 0], ["2+: completa débil a moderada en más de 10 %, o intensa en 10 % o menos", 0], ["3+: completa e intensa, más de 10 %", 0]]],
      ["Hibridación (ISH)", [["No hecha", 0], ["Grupo 1: razón 2 o más y 4 o más señales", 0], ["Grupo 2: razón 2 o más y menos de 4 señales", 0], ["Grupo 3: razón menor de 2 y 6 o más señales", 0], ["Grupo 4: razón menor de 2 y de 4 a menos de 6 señales", 0], ["Grupo 5: razón menor de 2 y menos de 4 señales", 0]], "Razón HER2/CEP17 y promedio de señales de HER2 por célula"],
    ],
    resultado: (sel) => her2(sel)[0],
    interpretar: (_, p, sel) => her2(sel)[1],
    fuente: "CAP, biomarcadores de mama 1.6.2.0 (septiembre de 2026), leído en el original, y guía ASCO y CAP 2023 (doi.org/10.1200/JCO.22.02864). Solo carcinoma invasor de mama: estómago y endometrio usan otros criterios. «Bajo» y «ultrabajo» orientan tratamiento, no son un resultado positivo.",
  },
  {
    id: "rcb", nombre: "Carga tumoral residual (RCB)", desc: "Mama después de quimioterapia", tipo: "numeros",
    campos: [
      { id: "d1", label: "Lecho tumoral, diámetro mayor", unidad: "mm", min: 0, max: 200 }, { id: "d2", label: "Lecho tumoral, diámetro menor", unidad: "mm", min: 0, max: 200 },
      { id: "celularidad", label: "Celularidad tumoral total del lecho", unidad: "%", min: 0, max: 100 }, { id: "insitu", label: "De esa celularidad, parte in situ", unidad: "%", min: 0, max: 100 },
      { id: "ganglios", label: "Ganglios positivos", min: 0, max: 60 }, { id: "metastasis", label: "Metástasis ganglionar mayor", unidad: "mm", min: 0, max: 100 },
    ],
    calcular: (d) => (d.ganglios > 0) !== (d.metastasis > 0) ? "Revisar" : Number(cargaResidual(d).toFixed(2)),
    interpretar: (n, d) => {
      if (n === "Revisar") return "Si hay ganglios positivos, escribe el tamaño de la metástasis. Si no hay, ambos van en 0";
      const r = cargaResidual(d);
      return r === 0 ? "RCB-0: respuesta patológica completa" : r <= 1.36 ? "RCB-I: enfermedad residual mínima" : r <= 3.28 ? "RCB-II: enfermedad residual moderada" : "RCB-III: enfermedad residual extensa";
    },
    fuente: "Symmans y colaboradores 2007 (doi.org/10.1200/JCO.2007.10.6823), resumen en PubMed; fórmula y cortes 1,36 y 3,28 leídos en protocolos de ensayos clínicos. Antes de informar, confirmar con la calculadora oficial de MD Anderson. No usar tras tratamiento hormonal. Los ganglios con células aisladas cuentan.",
  },
  {
    id: "mmr", nombre: "Reparación de ADN (MMR)", desc: "Qué significa cada pérdida y qué sigue", tipo: "grupos", sinPuntos: true,
    grupos: [["MLH1", MMR_OPS, "Conservada: cualquier núcleo tumoral teñido. Perdida: solo si el control interno es positivo"], ["PMS2", MMR_OPS], ["MSH2", MMR_OPS], ["MSH6", MMR_OPS]],
    resultado: (sel) => mmr(sel)[0],
    interpretar: (_, p, sel) => mmr(sel)[1],
    fuente: "CAP, biomarcadores colorrectales 1.3.0.0, leído en el original, y guía CAP 2022 (doi.org/10.5858/arpa.2021-0632-CP), leída en resumen. Conducta en patrones raros y pérdida de MSH6 tras tratamiento: conocimiento general.",
  },
  {
    id: "yemas", nombre: "Yemas tumorales", desc: "Colon: células sueltas o grupos de hasta 4", tipo: "numeros",
    campos: [{ id: "yemas", label: "Yemas en el campo más activo de 20x", min: 0, max: 300 }, { id: "diametro", label: "Diámetro del campo de 20x", unidad: "mm", min: 0.8, max: 1.4 }],
    calcular: yemasNormales,
    interpretar: (n) => `yemas en 0,785 mm². ${n <= 4 ? "Bajo (Bd1), 0 a 4" : n <= 9 ? "Intermedio (Bd2), 5 a 9" : "Alto (Bd3), 10 o más"}`,
    fuente: "Consenso ITBCC 2016 (doi.org/10.1038/modpathol.2017.46) y CAP, colon 1.0.0.0 (diciembre de 2026), leído en el original. Contar en hematoxilina-eosina, en el frente invasor. No aplicar a mucinoso, anillo de sello ni poco diferenciado.",
  },
  {
    id: "gist", nombre: "Riesgo de GIST", desc: "Tumor primario, sin tratamiento previo", tipo: "grupos", sinPuntos: true,
    grupos: [
      ["Mitosis en 5 mm²", [["5 o menos", 0], ["Más de 5", 0]], "5 mm² son 20 a 25 campos de un microscopio moderno"],
      ["Tamaño", [["Hasta 2 cm", 0], ["Más de 2 hasta 5 cm", 0], ["Más de 5 hasta 10 cm", 0], ["Más de 10 cm", 0]]],
      ["Sitio", [["Estómago", 0], ["Duodeno", 0], ["Yeyuno o íleon", 0], ["Recto", 0]], "Otros sitios: usar yeyuno o íleon"],
    ],
    resultado: (sel) => riesgoGist(sel)?.[0] || "Sin datos",
    interpretar: (_, p, sel) => {
      const r = riesgoGist(sel);
      if (!r) return `Datos insuficientes en ese sitio. CAP sugiere usar el riesgo de yeyuno e íleon: ${RIESGO_GIST[sel[0]].yeyuno[sel[1]][0].toLowerCase()}`;
      return r[1] === null ? "Riesgo de progresión, estimado con pocos casos" : `Progresión en ${r[1]} % de los casos`;
    },
    fuente: "CAP, GIST 4.4.0.0 (septiembre de 2026), leído en el original, con datos de Miettinen y Lasota 2006, antes del imatinib. Progresión: metástasis o muerte por tumor. No predice bien en los deficientes en SDH. La ruptura empeora el pronóstico y no está en la tabla.",
  },
  {
    id: "neuroendocrino", nombre: "Grado neuroendocrino digestivo", desc: "Estómago, intestino y páncreas", tipo: "numeros",
    elegir: [{ id: "dif", label: "Diferenciación", inicial: "Bien diferenciado", opciones: ["Bien diferenciado", "Pobremente diferenciado"] }],
    campos: [{ id: "mitosis", label: "Mitosis por 2 mm²", min: 0, max: 400 }, { id: "ki67", label: "Ki-67", unidad: "%", min: 0, max: 100 }],
    calcular: (d) => (d.dif === "Bien diferenciado" ? `G${gradoNet(d)}` : "Carcinoma"),
    interpretar: (n, d) => n === "Carcinoma" ? `Carcinoma neuroendocrino: alto grado por definición. Decir si es de células pequeñas o grandes${gradoNet(d) < 3 ? ". Con esta proliferación, revisar la diferenciación" : ""}` : `Tumor neuroendocrino bien diferenciado, grado ${gradoNet(d)}. Vale el mayor entre mitosis y Ki-67${gradoNet(d) === 3 ? ". Distinguir de carcinoma por la morfología, no por el número" : ""}`,
    fuente: "CAP, neuroendocrino de colon y recto 5.0.0.0, con la clasificación OMS, leído en el original. Contar mitosis en 10 mm² y dividir por 5. Ki-67: al menos 500 células en la zona más teñida, contando y no a ojo.",
  },
  {
    id: "fnclcc", nombre: "FNCLCC", desc: "Grado de sarcomas de partes blandas", tipo: "grupos", max: 8,
    grupos: [
      ["Diferenciación", [["Parecido a tejido adulto normal", 1], ["Tipo histológico definido", 2], ["Indiferenciado, sinovial, pleomórfico o de tipo incierto", 3]], "Cada tipo tiene un puntaje fijo en la tabla de CAP: revisarla"],
      ["Mitosis en 10 campos de 0,1734 mm²", [["0 a 9", 1], ["10 a 19", 2], ["20 o más", 3]], "Con otro campo, convertir con el score de mitosis"],
      ["Necrosis", [["Sin necrosis", 0], ["Menos de 50 %", 1], ["50 % o más", 2]]],
    ],
    interpretar: (t) => t <= 3 ? "Grado 1" : t <= 5 ? "Grado 2. Para la etapa cuenta como alto grado" : "Grado 3",
    fuente: "CAP, partes blandas 4.0.2.0, leído en el original. No graduar: angiosarcoma, epitelioide, alveolar, células claras, condrosarcoma mixoide extraesquelético, rabdomiosarcoma ni el maligno de vaina nerviosa. En biopsia, el grado puede quedar corto.",
  },
  {
    id: "endometrio", nombre: "Grado FIGO de endometrio", desc: "Carcinoma endometrioide", tipo: "grupos", sinPuntos: true,
    grupos: [
      ["Tipo", [["Endometrioide", 0], ["Otro tipo", 0]]],
      ["Crecimiento sólido, sin contar el escamoso", [["5 % o menos", 0], ["6 a 50 %", 0], ["Más de 50 %", 0]]],
      ["Atipia nuclear severa en más de 50 % del tumor", [["No", 0], ["Sí", 0]]],
    ],
    resultado: (sel) => (sel[0] === 1 ? "Alto grado" : `Grado ${Math.min(3, sel[1] + 1 + sel[2])}`),
    interpretar: (_, p, sel) => sel[0] === 1 ? "Seroso, células claras, carcinosarcoma, indiferenciado y otros no se gradúan: son de alto grado" : `${sel[1] + sel[2] >= 2 ? "Alto grado" : "Bajo grado"}.${sel[2] ? " La atipia sube el grado en uno: antes, descartar carcinoma seroso." : ""} Agregar MMR y p53, y POLE si está disponible`,
    fuente: "CAP, útero 5.1.0.0, leído en el original, y FIGO 2023 (doi.org/10.3802/jgo.2023.34.e85).",
  },
  {
    id: "pulmon", nombre: "Grado IASLC", desc: "Adenocarcinoma de pulmón invasor no mucinoso", tipo: "grupos", sinPuntos: true,
    grupos: [
      ["Patrón predominante", [["Lepídico", 0], ["Acinar o papilar", 0], ["Sólido, micropapilar o glándulas complejas", 0]]],
      ["Patrones de alto grado sumados", [["Menos de 20 %", 0], ["20 % o más", 0]], "Sólido, micropapilar, cribiforme y glándulas complejas"],
    ],
    resultado: (sel) => (sel[1] === 1 || sel[0] === 2 ? "Grado 3" : `Grado ${sel[0] + 1}`),
    interpretar: (_, p, sel) => sel[1] === 1 || sel[0] === 2 ? "Pobremente diferenciado" : sel[0] === 0 ? "Bien diferenciado" : "Moderadamente diferenciado",
    fuente: "CAP, pulmón 5.1.0.0, leído en el original. Informar el porcentaje de cada patrón, de 5 en 5. No aplicar a mucinosos ni después de tratamiento.",
  },
  {
    id: "nas", nombre: "Actividad del hígado graso (NAS)", desc: "Biopsia hepática", tipo: "grupos", max: 8,
    grupos: [
      ["Esteatosis", [["Menos de 5 %", 0], ["5 a 33 %", 1], ["Más de 33 hasta 66 %", 2], ["Más de 66 %", 3]]],
      ["Inflamación lobulillar, por campo de 20x", [["Sin focos", 0], ["Menos de 2 focos", 1], ["2 a 4 focos", 2], ["Más de 4 focos", 3]]],
      ["Balonización", [["Ninguna", 0], ["Pocas células", 1], ["Muchas o prominente", 2]]],
    ],
    interpretar: (t) => `${t >= 5 ? "5 o más se asoció a esteatohepatitis" : t >= 3 ? "Zona intermedia" : "Menos de 3 se asoció a no tener esteatohepatitis"}. El diagnóstico es por el patrón, no por el puntaje. Informar aparte la fibrosis, de 0 a 4: es lo que más pesa en el pronóstico`,
    fuente: "Kleiner y colaboradores 2005 (doi.org/10.1002/hep.20701), resumen en PubMed. Cortes de cada ítem y peso de la fibrosis: conocimiento general.",
  },
];

export const CIRUGIAS = [
  // ─── Pabellón y urgencias ───
  {
    id: "ap-rapida", tipo: "crisis", rotulos: PASOS, titulo: "Biopsia Rápida", categoria: PAB,
    descripcion: "Se justifica si la respuesta cambia lo que el cirujano hará en ese momento.",
    reconocer: ["Qué pregunta el cirujano: malignidad, margen, ganglio, o si hay tejido suficiente", "Antecedentes, imágenes y biopsias previas antes de que llegue la muestra", "Identidad: nombre, número y sitio en frasco y solicitud", "Buenas razones: margen, metástasis inesperada, tejido para diagnóstico, paratiroides", "Malas razones: curiosidad, muestra mínima que se agotará, lesión pigmentada, hueso", "Sospecha de tuberculosis u otra infección: evitar el criostato si no cambia la conducta"],
    actuar: ["Ver y palpar la pieza completa; entintar antes de cortar si importa el margen", "Congelar poco tejido, sin grasa, y dejar siempre una parte para fijar", "Sumar improntas: ayudan en ganglio, tiroides y sistema nervioso", "Meta usual: 90 % de los bloques en 20 minutos o menos desde que se reciben", "Diferir está bien: decir «benigno», «maligno» o «diferido al definitivo»", "Diferir en linfoma, lesiones foliculares de tiroides, melanocíticas y papilares de mama", "Pedir segunda opinión si la respuesta lleva a una cirugía mayor"],
    despues: ["Decirlo directamente al cirujano, confirmar que se entendió y anotar hora y nombre", "Dejarlo escrito, con las mismas palabras", "Fijar el tejido congelado y comparar con el definitivo", "Si difiere: avisar de inmediato y registrar la causa: muestreo, interpretación o técnica", "Limpiar y desinfectar el criostato según norma local"],
    fuente: "Tiempo: estudio Q-Probes del CAP en 700 hospitales, 1997 (Novis y Zarbo), resumen en PubMed. En melanoma, CAP desaconseja la rápida, leído en el original. Resto: práctica habitual, confirmar con el protocolo de tu servicio.",
  },
  {
    id: "ap-urgente", tipo: "crisis", rotulos: PASOS, titulo: "Diagnóstico Urgente o Inesperado", categoria: PAB,
    descripcion: "El informe firmado no basta: hay hallazgos que se avisan de persona a persona.",
    reconocer: ["Urgente: cambia la conducta en horas o días", "Ejemplos: rechazo de trasplante, vasculitis, glomerulonefritis con medias lunas, arteritis temporal", "Infección grave: hongos invasores, bacilos ácido alcohol resistentes, herpes en inmunosuprimido", "Legrado sin vellosidades: posible embarazo ectópico", "Grasa en un legrado o pólipo endoscópico: posible perforación", "Inesperado: cáncer donde nadie lo sospechaba, o cambio mayor de un informe previo"],
    actuar: ["Llamar lo antes posible, aunque falten técnicas", "Hablar con el médico tratante o quien esté a cargo hoy, no dejar recado", "Pedir que repita el mensaje", "Si no contesta: jefe de turno del servicio o urgencia, según la política local", "Cáncer inesperado: además, activar la vía de casos críticos y notificación"],
    despues: ["En el informe: a quién, cuándo, por quién y qué se dijo", "Rápida o informe corregido: decir qué cambió y por qué, sin borrar el anterior", "Seguir el caso hasta confirmar que el paciente fue citado", "El servicio debe tener su propia lista y plazos por escrito"],
    fuente: "Consenso CAP y ADASP 2012 (doi.org/10.5858/arpa.2011-0400-SA), leído en resumen: separa «urgente» de «significativo e inesperado» y pide que cada institución defina su política. Ejemplos: práctica habitual.",
  },
  {
    id: "ap-fresco", tipo: "crisis", rotulos: ["🔎 Al recibir", "🧪 Cómo repartir", "📝 Cuidados"], titulo: "Muestras en Fresco", categoria: PAB,
    descripcion: "La formalina no se puede deshacer. Ante la duda, recibir en fresco y decidir en el laboratorio.",
    reconocer: ["Pedir en fresco: sospecha de linfoma, sarcoma, tumor infantil, biopsia renal, de músculo o nervio", "En gasa húmeda con suero, sin que flote, en frasco cerrado y frío", "Trasladar de inmediato y avisar al laboratorio", "Si no se puede llevar hoy: preguntar qué medio usar, no improvisar"],
    actuar: ["Linfoma: improntas, una parte en medio de cultivo para citometría y el resto en formalina, en cortes finos", "Sarcoma: congelar cerca de 1 cm³ para estudio molecular", "Riñón: luz en formalina, inmunofluorescencia en medio de Michel o congelado, microscopía electrónica en glutaraldehído", "Músculo: congelar en isopentano enfriado. No fijar todo", "Sospecha de infección: enviar una parte estéril a cultivo antes de fijar", "Piel con ampollas: piel vecina sana para inmunofluorescencia, en medio de Michel", "Poco tejido: priorizar la histología"],
    despues: ["Anotar hora de extracción, de llegada y de fijación", "Registrar qué se guardó, dónde y cuánto", "Linfoma: el diagnóstico une morfología, inmuno, citometría y genética", "No firmar un linfoma por congelación"],
    fuente: "CAP, linfoma 1.0.0.2 (septiembre de 2026) y partes blandas 4.0.2.0, leídos en el original. Medios para riñón, músculo y piel: práctica habitual, confirmar con el laboratorio que procesa.",
  },
  // ─── Muestras y macroscopía ───
  {
    id: "ap-fijacion", tipo: "crisis", rotulos: PASOS, titulo: "Fijación e Isquemia Fría", categoria: MUE,
    descripcion: "Muchos resultados malos de inmuno y molecular se deciden en la primera hora.",
    reconocer: ["Isquemia fría: desde que sale del paciente hasta que entra en formalina", "Fijador: formalina al 10 % tamponada, pH 7,0 a 7,4", "Volumen: unas 10 veces el de la muestra", "La formalina avanza cerca de 1 mm por hora: una pieza cerrada se fija solo por fuera", "Órganos huecos llenos y mama entera son los más afectados"],
    actuar: ["Mama: máximo 1 hora de isquemia fría y 6 a 72 horas de fijación", "Próstata: 18 a 24 horas, con volumen abundante", "Abrir órganos huecos y cortar en láminas las piezas sólidas, después de entintar", "Pieza grande que espera: refrigerar en fresco, nunca congelar", "Hueso: EDTA si se necesita inmuno o molecular. Los ácidos dañan proteína y ADN", "Evitar Bouin y otros fijadores en mama"],
    despues: ["Anotar hora de extracción y hora de formalina en la solicitud y el informe", "Si no se cumplió: decirlo, sobre todo con un receptor negativo", "Más de 1 semana en formalina: puede fallar la hibridación", "Control interno negativo: informar «indeterminado» y repetir en otra muestra"],
    fuente: "CAP, biomarcadores de mama 1.6.2.0 (septiembre de 2026) y próstata 4.4.0.0, leídos en el original. Volumen, velocidad de fijación y manejo de hueso: práctica habitual.",
  },
  {
    id: "ap-trazabilidad", tipo: "crisis", rotulos: PASOS, titulo: "Trazabilidad y Rechazo de Muestras", categoria: MUE,
    descripcion: "Una biopsia perdida o cambiada es un evento grave: no se puede repetir.",
    reconocer: ["Frasco rotulado al lado del paciente: nombre, RUT, sitio y lado. En el frasco, no en la tapa", "Solicitud con los mismos datos, diagnóstico clínico, hora y médico", "Frascos numerados: que coincidan con la lista", "Alerta: frasco vacío, sin líquido, derramado, sin nombre, o lado distinto al de la solicitud", "Toda lesión extirpada en cirugía menor se envía a biopsia"],
    actuar: ["Registrar la muestra apenas se obtiene y en cada traspaso: quién entrega, quién recibe, fecha y hora", "Guardar en lugar cerrado hasta el traslado", "No la trasladan pacientes, familiares ni alumnos", "No desechar una muestra irrepetible: retenerla, llamar y que quien la tomó la identifique en persona", "Frasco vacío: avisar antes de abrir más frascos, revisar tapa y solicitud, con testigo", "Laboratorio: un caso a la vez en la mesa, y revisar número en cassette, lámina e informe", "Sospecha de cambio o contaminación: comparar bloques; si sigue la duda, estudio de identidad por ADN"],
    despues: ["El ciclo cierra cuando el paciente fue informado, no cuando se firma", "Dejar en el informe toda discrepancia y cómo se resolvió", "Notificar el incidente, sin buscar culpables", "Notificar el cáncer: es obligatorio"],
    fuente: "Indicador GCL 1.8 de trazabilidad de biopsias, Superintendencia de Salud (2026), y Ley 21.258, leídos en el original. Manejo de frasco vacío, muestra mal rotulada y contaminación: práctica habitual.",
  },
  {
    id: "ap-centinela", tipo: "crisis", rotulos: PIEZA, titulo: "Ganglio Centinela", categoria: MUE,
    descripcion: "El tamaño de la metástasis decide la conducta: medir siempre.",
    reconocer: ["Contar los ganglios y anotar color azul o radiactividad", "Cortar cada 2 mm, a lo largo del eje mayor, e incluir todo", "No mezclar ganglios distintos en un cassette sin identificarlos", "Melanoma: no se aconseja la biopsia rápida"],
    actuar: ["Mama: macrometástasis, más de 2 mm", "Mama: micrometástasis, más de 0,2 y hasta 2 mm", "Mama: células aisladas, hasta 0,2 mm o menos de 200 células. No cuentan como ganglio positivo", "Melanoma: cualquier célula tumoral cuenta. Cortes seriados con S100, SOX10 o Melan-A", "Útero: definir protocolo de ultraestadificación. Cortes extra e inmuno si la hematoxilina es negativa", "No confundir con nevo capsular, endosalpingiosis, células dendríticas o arrastre"],
    despues: ["Número de ganglios, positivos y tamaño de la metástasis mayor en mm", "Extensión fuera de la cápsula y su tamaño", "Decir qué técnica se usó y cuántos niveles", "Tras neoadyuvancia: informar también fibrosis, y las células aisladas cuentan como enfermedad residual"],
    fuente: "CAP, mama 5.0.0.0, melanoma 1.2.0.0 y útero 5.1.0.0, leídos en el original. Marcadores y simuladores: práctica habitual.",
  },
  {
    id: "ap-placenta", tipo: "crisis", rotulos: PIEZA, titulo: "Placenta", categoria: MUE,
    descripcion: "Pedir si hubo mortinato, prematuro, restricción de crecimiento, asfixia o infección.",
    reconocer: ["Edad gestacional, peso al nacer y motivo: sin eso el informe pierde valor", "Peso sin cordón ni membranas, y comparar con lo esperado para la edad", "Cordón: largo, inserción, vueltas, nudos, número de vasos", "Membranas: color, olor, sitio de ruptura", "Disco: tamaño, si está completo, infartos, hematomas. Cortar cada 1 cm", "Muestras: rollo de membranas, 2 cortes de cordón y 3 de placenta de aspecto normal, de espesor completo, más las lesiones", "Gemelos: tabique y conexiones entre vasos"],
    actuar: ["Malperfusión vascular materna: infartos, vellosidades pequeñas, más nudos sinciciales, arteriopatía decidual", "Malperfusión vascular fetal: trombos, vellosidades sin vasos", "Maduración vellositaria retardada", "Infección ascendente: separar respuesta materna y fetal, con etapa y grado", "Vellositis de causa desconocida: grado bajo o alto. Buscar citomegalovirus y sífilis", "Intervillositis crónica y depósito masivo de fibrina: raros, pero se repiten"],
    despues: ["Usar los términos de Ámsterdam", "Decir si el hallazgo explica el cuadro y si puede repetirse", "Avisar por teléfono: sífilis, listeria, herpes, intervillositis crónica", "Guardar la placenta unos días si el recién nacido está grave"],
    fuente: "Consenso de Ámsterdam (doi.org/10.5858/arpa.2015-0225-CC), leído en resumen. Muestreo, criterios y avisos: conocimiento general, revisar antes de usar como protocolo.",
  },
  // ─── Informe por órgano ───
  {
    id: "ap-colon", tipo: "crisis", rotulos: PIEZA, titulo: "Colon y Recto", categoria: ORG,
    descripcion: "Margen radial, ganglios, invasión vascular y reparación de ADN son los datos que más cambian la conducta.",
    reconocer: ["Entintar el margen radial, no la serosa: la serosa no es margen", "Recto: evaluar el mesorrecto entero y fotografiar antes de abrir", "Medir tumor y distancia a cada margen. Buscar perforación", "Tumor: varios cortes con la zona más profunda y la serosa más cercana", "Buscar 12 o más ganglios. Si faltan, volver a la grasa", "Tras neoadyuvancia: si no se ve tumor, incluir todo el lecho"],
    actuar: ["Grado por glándulas: 1 más de 95 %, 2 de 50 a 95 %, 3 menos de 50 %, 4 indiferenciado", "Yemas tumorales: usar el score", "Venas grandes aparte de vasos pequeños: la tinción elástica duplica o triplica la detección", "Invasión perineural y depósitos tumorales", "Respuesta al tratamiento: 0 sin células viables, 1 células sueltas, 2 regresión evidente con más tumor, 3 sin regresión", "La mucina sin células no cuenta como tumor", "Enfermedad inflamatoria: buscar displasia en los márgenes"],
    despues: ["Tipo, grado, profundidad, márgenes con distancia, ganglios y depósitos", "Reparación de ADN o microsatélites en todos", "Enfermedad avanzada: RAS, BRAF y HER2", "Etapa con la tabla TNM vigente de tu servicio"],
    fuente: "CAP, colon y recto 1.0.0.0 (diciembre de 2026) y biomarcadores 1.3.0.0, leídos en el original. Los 12 ganglios, el manejo del mesorrecto y HER2: conocimiento general.",
  },
  {
    id: "ap-polipo", tipo: "crisis", rotulos: PIEZA, titulo: "Pólipo con Carcinoma", categoria: ORG,
    descripcion: "La pregunta es una: ¿basta con haberlo sacado o necesita cirugía?",
    reconocer: ["Entero o fragmentado: en fragmentos, el margen suele no ser evaluable", "Pediculado o plano, tamaño, y buscar la base quemada", "Entintar la base y cortar en vertical, por el eje del tallo", "Incluir todo y pedir niveles si falta la base"],
    actuar: ["Carcinoma es cuando atraviesa la muscular de la mucosa. Antes de eso: displasia de alto grado", "Medir profundidad en la submucosa", "Distancia al margen profundo, en mm", "Grado, invasión de vasos y yemas", "Cuidado con el falso invasor: glándulas empujadas, con lámina propia, hemosiderina y bordes redondos"],
    despues: ["Alto riesgo: margen a 1 mm o menos, grado 3, vasos invadidos, yemas intermedias o altas, invasión profunda", "Decir si cada factor está, no está o no se pudo ver", "Sin factores de alto riesgo y resección completa: suele bastar con control", "Reparación de ADN", "Presentar en comité y confirmar el sitio con el endoscopista"],
    fuente: "Yemas: consenso ITBCC 2016 (doi.org/10.1038/modpathol.2017.46). Factores de alto riesgo y resto: conocimiento general, coincide con lo que piden las guías pero sin leer el original.",
  },
  {
    id: "ap-gastrico", tipo: "crisis", rotulos: PIEZA, titulo: "Estómago", categoria: ORG,
    descripcion: "En Chile el cáncer gástrico es frecuente: la atrofia y la metaplasia también son un diagnóstico.",
    reconocer: ["Gastritis: idealmente 5 biopsias, 2 de antro, 2 de cuerpo y 1 de incisura, en frascos separados", "Úlcera: varias muestras del borde y del fondo", "Gastrectomía: abrir por la curvatura contraria al tumor, extender y fijar", "Márgenes: proximal, distal y radial. Los epiplones son el margen radial", "Centro del tumor a más de 2 cm de la unión: protocolo de estómago. Más cerca y con compromiso de la unión: el de esófago"],
    actuar: ["Helicobacter: buscar en hematoxilina y con tinción si hay inflamación activa. Los inhibidores de bomba lo esconden en el cuerpo", "Atrofia y metaplasia: grado y si está en antro, cuerpo o ambos", "Displasia: bajo o alto grado, confirmada por un segundo patólogo", "Carcinoma: grado 1 más de 95 % de glándulas, 2 de 50 a 95 %, 3 menos de 50 %. Anillo de sello es grado 3", "Células sueltas en la mucosa: citoqueratina si hay duda. No confundir con macrófagos", "Linfoma MALT: infiltrado denso con lesión linfoepitelial"],
    despues: ["Gastritis: actividad, Helicobacter, atrofia, metaplasia y etapa OLGA si las muestras lo permiten", "Tumor: tipo, grado, profundidad, márgenes, vasos, nervios y ganglios", "Respuesta al tratamiento, de 0 a 3", "Avanzado: HER2, reparación de ADN, PD-L1 y claudina 18.2, según disponibilidad"],
    fuente: "Tumor: CAP, estómago 4.5.0.0 (diciembre de 2026), leído en el original. Biopsias de gastritis, OLGA y biomarcadores: conocimiento general.",
  },
  {
    id: "ap-vesicula", tipo: "crisis", rotulos: PIEZA, titulo: "Vesícula Biliar", categoria: ORG,
    descripcion: "Chile tiene una de las tasas más altas de cáncer de vesícula. La mayoría se descubre en el microscopio.",
    reconocer: ["Abrir a lo largo, lavar y mirar toda la mucosa", "Buscar zonas engrosadas, ásperas, placas o pólipos. Decir si hay cálculos", "Rutina: fondo, cuerpo, cuello y margen cístico", "Entintar la cara que iba pegada al hígado si hay algo sospechoso", "Preguntar si se rompió o si hubo derrame de bilis"],
    actuar: ["Displasia de bajo grado: 4 a 6 cassettes más", "Displasia de alto grado: incluir toda la vesícula. El margen cístico, siempre", "Carcinoma: profundidad y si está en la cara hepática o en la peritoneal", "No confundir con senos de Rokitansky-Aschoff con displasia: buscar conexión y bordes redondos", "Adenomiomatosis: puede haber glándulas junto a nervios sin ser cáncer", "Colangitis esclerosante: displasia en 37 % y carcinoma en 14 %"],
    despues: ["Grado 1 más de 95 % de glándulas, 2 de 50 a 95 %, 3 menos de 50 %", "Profundidad, cara, margen cístico, margen hepático, vasos, nervios y ganglio cístico", "Carcinoma incidental: avisar por teléfono. Puede requerir una segunda cirugía", "Cirugía laparoscópica: recurrencia en los puertos en hasta 17 %"],
    fuente: "CAP, vesícula 4.4.0.0 (diciembre de 2026), leído en el original. En una serie, los cortes extra hallaron cáncer en 10 % con alto grado y en ninguno con bajo grado (doi.org/10.1016/j.anndiagpath.2018.08.003). Frecuencia en Chile y muestreo de rutina: conocimiento general.",
  },
  {
    id: "ap-mama", tipo: "crisis", rotulos: PIEZA, titulo: "Pieza de Mama", categoria: ORG,
    descripcion: "Sin radiografía, orientación y hora de fijación, la macroscopía parte coja.",
    reconocer: ["Hora de extracción y de formalina. Máximo 1 hora entre ambas", "Orientar con el cirujano, entintar cada margen de un color y cortar cada 5 mm", "Correlacionar con la imagen: clip, arpón, calcificaciones", "Medir al milímetro y tomar el tumor con el margen más cercano", "Tras quimioterapia: ubicar el lecho por el clip y mapear una cara completa", "Mastectomía: pezón, piel, cada cuadrante y ganglios"],
    actuar: ["Grado con Nottingham, y el tamaño del foco invasor mayor", "Vasos: solo contar los que están fuera del tumor si es posible", "Ductal in situ: grado, necrosis, extensión y margen", "Lobulillar: cadherina E si hay duda", "Mioepitelio con p63 y otro marcador, si se duda de invasión", "Tras quimioterapia: carga tumoral residual con el score", "Paget: buscar tumor debajo"],
    despues: ["Tipo, grado con sus tres puntajes, tamaño, focos, márgenes en mm, vasos, ganglios", "Margen positivo del invasor: tumor en la tinta", "Receptores y HER2: en la biopsia, y repetir en la pieza si eran negativos o no concuerdan", "Si quedó tumor tras quimioterapia: repetir los receptores negativos"],
    fuente: "CAP, mama 5.0.0.0 y biomarcadores 1.6.2.0 (2026), leídos en el original. Grosor de cortes, marcadores y manejo de Paget: práctica habitual.",
  },
  {
    id: "ap-prostata", tipo: "crisis", rotulos: PIEZA, titulo: "Próstata", categoria: ORG,
    descripcion: "Biopsia y pieza tienen reglas distintas para el patrón menor.",
    reconocer: ["Biopsia: un informe por frasco. Anotar número y largo de los cilindros", "Lesión de resonancia: un solo puntaje global por lesión", "Pieza: fijar 18 a 24 horas, pesar sin vesículas y entintar con 2 colores o más", "Incluir ápex, cuello vesical y unión con vesículas seminales, siempre", "Inclusión parcial: seguir un protocolo escrito"],
    actuar: ["Gleason y grupo de grado: usar el score", "Porcentaje de patrón 4 en Gleason 7", "Cribiforme e intraductal: decir siempre si están", "Duda de invasión: p63 o citoqueratina de alto peso, con AMACR. Ausencia de basales en pocas glándulas no basta", "Extensión fuera de la próstata: focal o no focal. Focal es menos de 1 campo mayor en 1 o 2 cortes", "Margen positivo: tumor en la tinta. No equivale a extensión extraprostática", "No graduar con efecto de hormonas o radiación"],
    despues: ["Biopsia: cilindros positivos, porcentaje o mm, Gleason, grupo y nervios", "Pieza: Gleason, grupo, patrón terciario, extensión, vesículas, ganglios", "Margen positivo: sitio, largo en mm (corte útil: 3 mm) y Gleason en el margen", "Intraductal puro: no graduar y sugerir estudio genético"],
    fuente: "CAP, próstata 4.4.0.0 y biopsia 1.2.0.0 (diciembre de 2026), leídos en el original, e ISUP 2019 (doi.org/10.1097/PAS.0000000000001497). Inmuno y consejo genético: conocimiento general.",
  },
  {
    id: "ap-rinon", tipo: "crisis", rotulos: PIEZA, titulo: "Tumor Renal", categoria: ORG,
    descripcion: "El seno renal es la vía de salida más frecuente y la que más se omite.",
    reconocer: ["Entintar grasa y margen. Revisar vena renal antes de cortar", "Abrir por el plano que muestra tumor, seno y pelvis", "Tomar varios cortes de la unión con el seno renal: está invadido en más de 90 % de los de 7 cm o más", "Un corte por cm, más zonas distintas: blancas, duras o necróticas", "Parcial: margen del parénquima, perpendicular", "Incluir riñón sano y suprarrenal si viene"],
    actuar: ["Grado de nucléolo OMS e ISUP, por el peor campo. Validado en células claras y papilar", "Cromófobo: no graduar", "Sarcomatoide o rabdoide: grado 4", "Necrosis tumoral: decir si está", "Seno invadido: tumor en grasa, tejido laxo o vasos del seno", "Llegar a la cápsula sin pasarla no sube la etapa", "Panel inicial: PAX8, CAIX, CK7, CD117 y AMACR"],
    despues: ["Tipo, grado, tamaño, necrosis, sarcomatoide o rabdoide, seno, grasa, vena, márgenes", "Suprarrenal: invasión directa y metástasis se informan distinto", "Riñón no tumoral: diabetes, hipertensión, glomérulos", "Menor de 46 años, varios tumores o tipo poco común: sugerir estudio genético"],
    fuente: "CAP, riñón 4.3.1.0 (diciembre de 2026), leído en el original. Panel de inmuno y edad para estudio genético: conocimiento general.",
  },
  {
    id: "ap-vejiga", tipo: "crisis", rotulos: PIEZA, titulo: "Vejiga: Resección Transuretral", categoria: ORG,
    descripcion: "Dos respuestas que el urólogo busca primero: ¿hay músculo propio? ¿está invadido?",
    reconocer: ["Pesar o medir el conjunto e incluir todo si cabe", "Frascos separados: tumor y base", "Si se incluyó una parte y hay invasión sin músculo invadido: incluir el resto", "Anotar cauterio y aplastamiento"],
    actuar: ["Bajo o alto grado según OMS. Con menos de 5 % de alto grado: bajo grado, y describirlo", "Muscular propia: haces gruesos y compactos", "Muscular de la mucosa: fibras finas junto a vasos. No es músculo propio", "Invasión de lámina propia: medir la extensión en mm", "Carcinoma in situ: buscar en la mucosa plana. CK20, p53 y CD44 ayudan", "Subtipos: micropapilar, plasmocitoide, nidos, sarcomatoide, células pequeñas", "Grasa en la muestra no significa que salió de la vejiga"],
    despues: ["Decir: «músculo propio presente, no invadido», «invadido» o «no hay músculo»", "Grado, profundidad, in situ, vasos y porcentaje de cada subtipo", "Si el cauterio impide evaluar, decirlo", "Invasión sin músculo en la muestra: sugerir nueva resección"],
    fuente: "CAP, biopsia y resección transuretral de vejiga 4.3.0.0 (2025), leído en el original. Inmuno, inclusión del resto y nueva resección: práctica habitual.",
  },
  {
    id: "ap-endometrio", tipo: "crisis", rotulos: PIEZA, titulo: "Endometrio", categoria: ORG,
    descripcion: "La clasificación molecular ya forma parte del informe. Conviene hacerla en la biopsia.",
    reconocer: ["Abrir por los costados y cortar cada 5 mm", "Tumor: 1 corte por cm o al menos 4 bloques, con la zona más profunda", "Sin lesión visible: incluir todo el endometrio", "Segmento inferior, cuello, parametrios y serosa", "Trompas: si no es endometrioide, completas con SEE-FIM. Si lo es, al menos las fimbrias", "Epiplón sin lesión: 4 cortes o más. Con 10 se detecta 95 %"],
    actuar: ["Grado FIGO: usar el score", "Medir la invasión desde la unión con el miometrio. No contar adenomiosis ni vasos", "Vasos: ninguno, focal o sustancial. FIGO 2023 y OMS: 5 o más vasos", "CAP sugiere 4 o más si se usa FIGO 2009: indicar el número si son menos de 5", "Molecular, en orden: POLE, reparación de ADN, p53", "p53 anormal: difuso en 80 % o más, ausente o citoplasmático", "Cuello: solo cuenta la invasión del estroma"],
    despues: ["Tipo, grado, clase molecular, invasión sobre grosor total, vasos, cuello, anexos y ganglios", "Decir qué versión de FIGO se usa: 2009 o 2023", "MLH1 y PMS2 perdidas: metilación. MSH2, MSH6 o PMS2 sola: genética", "HER2 en seroso y carcinosarcoma"],
    fuente: "CAP, útero 5.1.0.0, leído en el original, y FIGO 2023 (doi.org/10.3802/jgo.2023.34.e85). Forma de abrir la pieza y HER2: conocimiento general.",
  },
  {
    id: "ap-cuello", tipo: "crisis", rotulos: PIEZA, titulo: "Cuello Uterino y Cono", categoria: ORG,
    descripcion: "En el cono importan tres cosas: grado, márgenes y si hay invasión, con su medida.",
    reconocer: ["Orientación: ideal con un punto a las 12. Si no viene, asignar el reloj y decir que es arbitrario", "Entintar endocérvix, exocérvix y margen profundo con colores distintos", "Fijar abierto, cortar cada 2 a 3 mm como reloj e incluir todo", "Numerar los bloques en orden: sirve para medir"],
    actuar: ["Lesión de alto grado: p16 en bloque si se duda con metaplasia o atrofia", "Invasión: medir desde la base del epitelio de origen, de superficie o de glándula, hasta el punto más profundo", "Si no se puede medir la profundidad: dar el grosor del tumor y decir por qué", "Varios focos: con un bloque sano entre medio, a más de 2 mm en el mismo bloque, o en labios distintos. Vale el mayor", "Adenocarcinoma por VPH: patrón de Silva", "Silva A: glándulas redondas, sin destruir estroma ni invadir vasos. B: destrucción focal. C: destrucción difusa", "Tipo: por VPH o independiente. Confirmar con p16 o VPH"],
    despues: ["Tipo, grado de la lesión, profundidad en mm, vasos y márgenes con distancia", "El ancho del tumor ya no cambia la etapa FIGO 2018, pero conviene anotarlo", "Silva A: sin ganglios positivos ni recurrencias en la serie original. C: ganglios en 24 %", "Lesión en el margen: decir cuál y con qué grado"],
    fuente: "CAP, cuello uterino 5.1.1.0, leído en el original. Grosor de los cortes y uso de p16 en bloque: práctica habitual.",
  },
  {
    id: "ap-ovario", tipo: "crisis", rotulos: PIEZA, titulo: "Ovario y Trompa", categoria: ORG,
    descripcion: "Mirar la superficie antes de cortar. La mayoría de los serosos de alto grado parte en la fimbria.",
    reconocer: ["Decir si la cápsula está íntegra o rota, y si la ruptura fue en pabellón", "Superficie: tomar las zonas donde el tumor se acerca", "Tumor: 1 corte por cm. Limítrofe seroso o mucinoso: 2 por cm", "Cirugía de reducción de riesgo (BRCA y otros): incluir todo el ovario y toda la trompa", "SEE-FIM: cortar los 2 cm finales, abrir la fimbria a lo largo e incluir todo", "Fijar 1 a 2 horas antes de cortar la trompa", "Epiplón normal: 5 a 10 cortes. Tras quimioterapia: 4 a 6 de lo más alterado"],
    actuar: ["Seroso de alto y de bajo grado son tumores distintos: no se gradúan", "Endometrioide: grado FIGO", "No se gradúan: células claras, carcinosarcoma, indiferenciado", "Panel: WT1, p53, p16, PAX8, receptores de estrógeno y napsina A", "Mucinoso: descartar metástasis digestiva, sobre todo si es bilateral, menor de 10 cm o con superficie comprometida", "Rápida en limítrofe: decir «al menos limítrofe»", "Respuesta a quimioterapia en epiplón: 1 mínima, 2 parcial, 3 completa o focos de hasta 2 mm"],
    despues: ["Tipo, sitio de origen, integridad, superficie, implantes y su tamaño mayor", "Implantes de limítrofe: invasores o no. Los invasores se informan como carcinoma de bajo grado", "Lesión intraepitelial de la trompa: siempre informar", "Seroso de alto grado: sugerir BRCA y recombinación homóloga"],
    fuente: "CAP, ovario y trompa 1.5.0.0, leído en el original. Panel de inmuno, sospecha de metástasis y estudio genético: conocimiento general.",
  },
  {
    id: "ap-melanoma", tipo: "crisis", rotulos: PIEZA, titulo: "Melanoma", categoria: ORG,
    descripcion: "El Breslow manda. Cada décima de milímetro puede cambiar la conducta.",
    reconocer: ["Ideal: escisión completa. Una biopsia parcial puede quedarse corta", "Medir la lesión y su distancia a los bordes, y describir color y forma", "Entintar, cortar cada 2 a 3 mm e incluir toda la lesión", "No usar biopsia rápida en lesiones pigmentadas"],
    actuar: ["Breslow: desde el borde superior de la capa granulosa, o la base de la úlcera, a la célula más profunda. A 0,1 mm", "No medir satélites, vasos ni nervios", "Si la base está cortada: «al menos __ mm»", "Úlcera: solo la no traumática", "Mitosis por mm² desde el punto más activo, en número entero. No pedir más cortes solo para esto", "Satélites, vasos, nervios, regresión y linfocitos", "Marcadores: SOX10, S100, Melan-A, HMB45. PRAME ayuda, no decide"],
    despues: ["Tipo, Breslow, úlcera, mitosis, satélites, vasos, nervios y márgenes en mm, in situ e invasor", "Cambios de conducta: 0,8 mm o úlcera, y 1 mm", "Clark: opcional", "Etapa III o más, o irresecable: BRAF", "Lesión difícil: segunda opinión antes de firmar"],
    fuente: "CAP, melanoma 1.2.0.0 (2025), leído en el original. Marcadores, cortes y BRAF: conocimiento general.",
  },
  {
    id: "ap-pulmon", tipo: "crisis", rotulos: PIEZA, titulo: "Pulmón", categoria: ORG,
    descripcion: "En biopsia, cuidar el tejido: primero el tipo con pocos marcadores, después los estudios moleculares.",
    reconocer: ["Biopsia: cortar de una vez las láminas para inmuno y molecular", "Pieza: entintar pleura, revisar bronquio y vasos, y sacar los corchetes de la cuña", "Tumor hasta 3 cm: incluir completo. Mayor: 1 corte por cm", "Tomar tumor con pleura y tinción elástica", "Tras tratamiento: lecho hasta 3 cm completo. Si es mayor, una cara completa mapeada"],
    actuar: ["Mínimo: TTF1 y p40. Sumar neuroendocrinos solo si la forma lo sugiere", "Adenocarcinoma: porcentaje de cada patrón y grado con el score", "Medir el componente invasor aparte del lepídico: en no mucinoso define el tamaño para la etapa", "Pleura: PL0 no pasa la elástica externa, PL1 la pasa, PL2 llega a la superficie", "Hasta 3 cm con PL1 o PL2: sube a T2a", "Diseminación por espacios aéreos: decir si está", "Tras tratamiento: porcentaje de tumor viable, necrosis y estroma, que sumen 100"],
    despues: ["Tipo, grado, tamaño total e invasor, pleura, márgenes, vasos y ganglios por estación", "Adenocarcinoma: EGFR, ALK, ROS1, BRAF, KRAS, MET, RET, NTRK, HER2 y PD-L1", "Evitar «no células pequeñas» sin más si dos marcadores lo resuelven", "Tejido insuficiente: decirlo claro y sugerir nueva muestra o biopsia líquida"],
    fuente: "CAP, pulmón 5.1.0.0, leído en el original. Panel mínimo, lista molecular y muestreo de la pieza: conocimiento general.",
  },
  {
    id: "ap-tiroides", tipo: "crisis", rotulos: PIEZA, titulo: "Tiroides", categoria: ORG,
    descripcion: "En lesiones foliculares el diagnóstico está en la cápsula.",
    reconocer: ["Pesar, orientar y entintar. Buscar paratiroides y ganglios", "Cortar cada 3 a 5 mm: hay microcarcinomas pequeños", "Nódulo encapsulado: incluir toda la cápsula, no el centro", "Sospecha de tipo hereditario medular: incluir los tercios superior y medio"],
    actuar: ["Papilar: decir el subtipo. Células altas, columnar y tachuelas son más agresivos", "Folicular: mínimamente invasor, encapsulado con invasión de vasos, o ampliamente invasor", "Vasos: contar cuántos. 4 o más se considera extenso", "NIFTP: encapsulado, folicular, menos de 1 % de papilas, sin psamomas, menos de 30 % sólido, menos de 3 mitosis en 2 mm², sin invasión ni necrosis, con toda la cápsula vista", "Alto grado diferenciado: necrosis o 5 mitosis o más en 2 mm²", "Poco diferenciado: sólido, trabecular o insular, con 3 mitosis o más en 2 mm², necrosis o núcleos convolutos", "Medular de alto grado: necrosis, 5 mitosis o más en 2 mm², o Ki-67 de 5 % o más"],
    despues: ["Tipo, subtipo, tamaño, focos, vasos, márgenes, extensión fuera del tiroides y ganglios", "La extensión solo microscópica no sube la etapa: anotarla igual", "Ganglios: número, tamaño del foco mayor y extensión fuera de la cápsula", "Anaplásico: BRAF V600E urgente, y avisar por teléfono", "Medular: calcitonina y RET"],
    fuente: "CAP, tiroides 4.4.0.0 (julio de 2026), leído en el original, y OMS 2022 (doi.org/10.1007/s12022-022-09707-3), leída en resumen. Muestreo y número de vasos: conocimiento general.",
  },
  {
    id: "ap-gist-net", tipo: "crisis", rotulos: PIEZA, titulo: "GIST y Neuroendocrinos Digestivos", categoria: ORG,
    descripcion: "En ambos, contar bien las mitosis y decir en qué superficie se contó.",
    reconocer: ["Tamaño exacto, sitio y si hubo ruptura", "Buscar otros focos: en intestino delgado suelen ser varios", "1 corte por cm y márgenes", "Neuroendocrino: buscar ganglios en el mesenterio. En GIST no es de rutina"],
    actuar: ["GIST: CD117 y DOG1. Fusiforme, epitelioide o mixto", "GIST: mitosis en 5 mm². Hasta 5, bajo grado; más de 5, alto", "GIST gástrico epitelioide, en varios nódulos o con ganglios: pedir SDHB", "GIST: KIT y PDGFRA si se piensa en tratamiento", "Neuroendocrino: sinaptofisina, cromogranina e INSM1", "Neuroendocrino: Ki-67 en la zona más teñida, 500 células o más. Mitosis por 2 mm²", "Neuroendocrino de alto grado: distinguir tumor G3 de carcinoma por la forma, con p53 y RB1"],
    despues: ["GIST: sitio, tamaño, mitosis, grado, riesgo con el score, ruptura y márgenes", "Neuroendocrino: grado con ambos valores, tamaño, profundidad, vasos, nervios, ganglios", "Neuroendocrino digestivo de más de 2 cm: mayor riesgo de ganglios", "Decir la superficie contada en mm²"],
    fuente: "CAP, GIST 4.4.0.0 (septiembre de 2026) y neuroendocrino de colon y recto 5.0.0.0, leídos en el original. Marcadores y estudio de SDH: conocimiento general.",
  },
  {
    id: "ap-sarcoma", tipo: "crisis", rotulos: PIEZA, titulo: "Sarcoma de Partes Blandas", categoria: ORG,
    descripcion: "Mejor en un centro con experiencia. La biopsia inicial y el tejido guardado deciden mucho.",
    reconocer: ["Recibir en fresco y congelar cerca de 1 cm³", "Edad, sitio, profundidad respecto de la fascia y velocidad de crecimiento", "Orientar, entintar y cortar en láminas", "1 corte por cm, más las zonas distintas", "Estimar la necrosis a simple vista y confirmarla", "Márgenes perpendiculares: informar todos los que estén a menos de 2 cm"],
    actuar: ["Primero la forma: fusiforme, redonda, epitelioide, pleomórfica o mixoide", "Panel inicial: citoqueratina, S100, SOX10, desmina, actina, CD34, ERG", "Descartar carcinoma sarcomatoide, melanoma y linfoma", "Grasa atípica: MDM2 y CDK4, o hibridación de MDM2", "Fusiones: sinovial SS18, Ewing EWSR1, liposarcoma mixoide DDIT3", "Grado con el score FNCLCC", "No graduar los tipos que lo excluyen: ver el score"],
    despues: ["Tipo, grado con sus puntajes, tamaño, profundidad, necrosis en %, márgenes en cm", "Tras tratamiento: porcentaje de tumor viable", "Biopsia pequeña: decir que el grado es provisorio", "Presentar en comité antes de operar"],
    fuente: "CAP, partes blandas 4.0.2.0, leído en el original. Paneles y fusiones: conocimiento general.",
  },
  // ─── Citología ───
  {
    id: "ap-cito-cervical", tipo: "crisis", rotulos: CATEG, titulo: "Citología Cervical", categoria: CIT,
    descripcion: "Bethesda separa tres partes: calidad de la muestra, categoría y qué se vio.",
    reconocer: ["Edad, última regla, embarazo, DIU, hormonas, tratamientos y resultado de VPH", "Calidad: unas 8.000 células escamosas en extendido y 5.000 en medio líquido", "Zona de transformación: decir si está. Su ausencia no hace mala la muestra", "Más de 75 % tapado por sangre o inflamación: insatisfactoria", "Células anormales: nunca es insatisfactoria"],
    actuar: ["Negativa para lesión: incluye infecciones y cambios reactivos", "ASC-US: atipia de significado incierto. ASC-H: no se descarta alto grado", "Bajo grado: coilocitos, núcleo más de 3 veces el de una célula intermedia", "Alto grado: células chicas, núcleo grande, membrana irregular", "Glandular atípica: decir si es endocervical o endometrial", "Adenocarcinoma in situ, adenocarcinoma y carcinoma escamoso", "Endometriales en 45 años o más: informar"],
    despues: ["Categoría y calidad, siempre", "Sospecha de cáncer: avisar por teléfono", "Comparar con la biopsia: si no concuerda, revisar ambas", "Revisión de una parte de las negativas, como control de calidad", "Una citología negativa no descarta cáncer si hay lesión visible"],
    fuente: "Sistema Bethesda de citología cervical 2014: conocimiento general, no se leyó el original. Revisar con el manual antes de usar como protocolo.",
  },
  {
    id: "ap-cito-tiroides", tipo: "crisis", rotulos: CATEG, titulo: "Punción de Tiroides (Bethesda)", categoria: CIT,
    descripcion: "Desde 2023 cada categoría tiene un solo nombre. El número va siempre con el nombre.",
    reconocer: ["Ecografía: tamaño, sitio y categoría de sospecha", "TSH, anticuerpos, yodo o cirugía previos", "Adecuada: 6 grupos de 10 células foliculares o más", "Excepciones: coloide abundante, atipia o tiroiditis", "Evaluación en el momento, si se puede: baja las muestras inútiles"],
    actuar: ["I, no diagnóstica: riesgo de cáncer 13 % (5 a 20). Repetir con ecografía", "II, benigna: 4 % (2 a 7). Control", "III, atipia de significado incierto: 22 % (13 a 30). Repetir, molecular u operar", "IV, neoplasia folicular: 30 % (23 a 34). Molecular o lobectomía", "V, sospechosa de malignidad: 74 % (67 a 83). Cirugía", "VI, maligna: 97 % (97 a 100). Cirugía", "En III, decir si la atipia es nuclear o de otro tipo: la nuclear tiene más riesgo"],
    despues: ["Número, nombre y una frase de qué se vio", "Oncocítica: decirlo. Ya no se usa «Hürthle»", "Sospecha de medular: calcitonina y pedir nivel en sangre", "Ganglio: medir tiroglobulina en el lavado de la aguja", "No usar los riesgos de adultos en niños", "Comparar con la pieza y revisar las cifras propias del servicio"],
    fuente: "Bethesda 2023 (doi.org/10.1089/thy.2023.0141): nombres leídos en resumen; riesgos y conducta, en tablas que lo citan. Criterio de muestra adecuada y estudios agregados: conocimiento general.",
  },
  {
    id: "ap-cito-orina", tipo: "crisis", rotulos: CATEG, titulo: "Citología de Orina (París)", categoria: CIT,
    descripcion: "Sirve para encontrar carcinoma de alto grado. No para descartar uno de bajo grado.",
    reconocer: ["Cómo se obtuvo: espontánea, sonda, lavado o vía alta", "Volumen en espontánea: 25 a 30 mL o más, según la técnica", "Cálculos, sonda, BCG, quimioterapia, tumor previo y cistoscopía", "No usar la primera orina de la mañana: células degeneradas"],
    actuar: ["Insatisfactoria", "Negativa para alto grado: riesgo de alto grado 8 a 24 %. Incluye las neoplasias de bajo grado", "Atípica: relación núcleo y citoplasma de 0,5 o más, y un criterio más: oscuro, membrana irregular o cromatina gruesa. Riesgo 24 a 53 %", "Sospechosa: pocas células, relación mayor de 0,7 y oscuras, con membrana irregular o cromatina gruesa. Riesgo 59 a 94 %", "Positiva para alto grado: muchas, más de 10, con los mismos cambios. Riesgo 76 a 100 %", "Células degeneradas: no usarlas para sospechosa ni positiva", "Hay variantes con poca relación núcleo y citoplasma o núcleos claros"],
    despues: ["Meta del servicio: 5 a 15 % de atípicas", "Grupos tras sonda o cálculo: no son sospechosos solo por ser papilares", "Virus polioma: imita alto grado. Buscar inclusión en vidrio esmerilado", "Positiva con cistoscopía normal: buscar in situ, vía alta y uretra prostática"],
    fuente: "Sistema de París, 2.ª edición, según la revisión de Wojcik 2026 (doi.org/10.1111/his.70038), leída completa en PubMed. Condiciones de la toma, polioma y estudio posterior: conocimiento general.",
  },
  {
    id: "ap-cito-liquidos", tipo: "crisis", rotulos: CATEG, titulo: "Líquidos Pleural y Ascítico", categoria: CIT,
    descripcion: "El bloque celular vale tanto como el extendido: ahí se hace la inmuno.",
    reconocer: ["Volumen: ideal 50 a 100 mL o más, en frasco limpio. Refrigerar si hay demora", "Primario conocido, imagen y cirugías previas", "Hacer siempre bloque celular", "Mesoteliales reactivas: el gran imitador, sobre todo en cirrosis, embolia y diálisis"],
    actuar: ["No diagnóstica: malignidad en 24 %", "Negativa para malignidad: 16 %", "Atipia de significado incierto: 51 %", "Sospechosa de malignidad: 91 %", "Maligna: 98 %", "Carcinoma: claudina 4, BerEP4 o MOC31. Mesotelial: calretinina y WT1", "Origen: TTF1, GATA3, PAX8, CDX2, según sospecha", "Mesotelioma: pérdida de BAP1 o MTAP lo apoya"],
    despues: ["Categoría, tipo de células y origen probable", "Primera vez maligno: avisar por teléfono", "Guardar bloque para molecular y PD-L1", "Muchos linfocitos: citometría", "Negativa con sospecha alta: repetir, y si sigue, biopsia"],
    fuente: "Sistema Internacional de líquidos serosos (doi.org/10.1016/j.jasc.2020.05.015) y revisión de 20 estudios 2024 (doi.org/10.1159/000540414), leídos en resumen en PubMed. Volumen y marcadores: conocimiento general.",
  },
  // ─── Técnicas ───
  {
    id: "ap-receptores", tipo: "crisis", rotulos: ["🔎 Antes de leer", "🔬 Cómo leer", "📝 Informe"], titulo: "Receptores y HER2 en Mama", categoria: TEC,
    descripcion: "Un falso negativo le quita un tratamiento a la paciente. Mirar los controles antes que el tumor.",
    reconocer: ["Isquemia fría hasta 1 hora y fijación de 6 a 72 horas", "Preferir la biopsia con aguja. Si hay varios focos, el mayor, y otro si es distinto o de más grado", "Control externo y conductos normales de la misma lámina", "Leer solo el carcinoma invasor", "Ductal in situ puro: receptor de estrógeno. HER2 no se recomienda"],
    actuar: ["Estrógeno: menos de 1 % negativo, 1 a 10 % bajo positivo, más de 10 % positivo", "Informar porcentaje e intensidad", "Negativo sin control interno teñido: indeterminado, repetir", "HER2: usar el score. 2+ obliga a hibridación", "Alerta: grado 1 con estrógeno negativo o HER2 positivo. Tubular, mucinoso y lobulillar clásico: igual. Repetir", "Ki-67: opcional. No es de rutina"],
    despues: ["Porcentaje, intensidad, controles, anticuerpo, horas de fijación e isquemia, y bloque usado", "HER2: puntaje exacto. «Bajo»: 1+, o 2+ sin amplificación. «Ultrabajo»: 0+", "Bajo positivo de estrógeno: agregar comentario sobre la poca evidencia de beneficio", "Metástasis o recurrencia: repetir los tres"],
    fuente: "CAP, biomarcadores de mama 1.6.2.0 (septiembre de 2026), leído en el original, y guía ASCO y CAP 2023 (doi.org/10.1200/JCO.22.02864).",
  },
  {
    id: "ap-mmr", tipo: "crisis", rotulos: ["🔎 A quién", "🔬 Cómo leer", "📝 Qué sigue"], titulo: "Reparación de ADN y Lynch", categoria: TEC,
    descripcion: "Sirve para dos cosas: encontrar familias con Lynch y elegir inmunoterapia.",
    reconocer: ["Todos los cánceres de colon, recto y endometrio", "Estómago, intestino delgado, vía urinaria alta y tumores sebáceos", "Tumor avanzado que podría recibir inmunoterapia", "Preferir la biopsia si habrá radioterapia"],
    actuar: ["Cuatro proteínas: MLH1, PMS2, MSH2 y MSH6. Usar el score", "Conservada: cualquier núcleo tumoral teñido", "Perdida: ningún núcleo tumoral, con linfocitos o estroma teñidos", "Sin control interno: no informar pérdida", "Tinción débil, en parches o puntos: repetir o pedir microsatélites", "Fuera del tubo digestivo y endometrio, la inmuno es una opción aceptable"],
    despues: ["MLH1 y PMS2 perdidas: metilación de MLH1, o BRAF V600E en colon. BRAF no sirve en endometrio", "Metilación presente: lo más probable es que sea esporádico", "Otra pérdida: genética, con consejo previo", "Conservada no descarta: 5 % de las familias. Con historia fuerte, seguir", "Escribir una conclusión clara, no solo «positivo» o «negativo»: se confunde"],
    fuente: "CAP, biomarcadores colorrectales 1.3.0.0, leído en el original, y guía CAP 2022 (doi.org/10.5858/arpa.2021-0632-CP), leída en resumen. Otros tumores a estudiar: conocimiento general.",
  },
  {
    id: "ap-primario", tipo: "crisis", rotulos: ["🔎 Partir por", "🧪 Paneles", "📝 Informe"], titulo: "Primario Desconocido", categoria: TEC,
    descripcion: "Ir por pasos. Primero la forma y la clínica: gastar el bloque en 20 marcadores deja sin tejido a lo molecular.",
    reconocer: ["Pedir historia, sexo, imágenes, marcadores en sangre y biopsias antiguas", "Primero el linaje: citoqueratina, CD45 y SOX10 o S100. La vimentina no ayuda", "No perder lo tratable: linfoma, germinal, neuroendocrino, próstata, mama, tiroides", "Cortar láminas de reserva desde el inicio"],
    actuar: ["CK7+ y CK20-: pulmón, mama, ovario, endometrio, tiroides, vía biliar", "CK7- y CK20+: colon. Merkel, con punto junto al núcleo", "CK7+ y CK20+: urotelio, páncreas, estómago, ovario mucinoso", "CK7- y CK20-: próstata, riñón, hígado, células escamosas", "Pulmón: TTF1 y napsina A. Mama: GATA3 y TRPS1. Urotelio: GATA3 y p63", "Próstata: NKX3.1. Riñón y ginecológico: PAX8. Tubo digestivo: CDX2 y SATB2", "Hígado: arginasa 1. Escamoso: p40. Germinal: SALL4 y OCT4. Neuroendocrino: INSM1", "Ganglio del cuello, escamoso: p16 y virus de Epstein-Barr"],
    despues: ["Decir lo más probable y qué lo apoya, sin forzar", "Ningún marcador es exclusivo: GATA3 y TTF1 aparecen en otros tumores", "Sugerir el estudio que más rinde: mamografía, colonoscopía, resonancia", "Si no se aclara: reparación de ADN, PD-L1 y panel genómico", "Llevar a comité"],
    fuente: "Conocimiento general de la especialidad: no se leyó una guía original. Usar como punto de partida y confirmar con el panel de tu laboratorio.",
  },
  // ─── Autopsia y seguridad ───
  {
    id: "ap-autopsia", tipo: "crisis", rotulos: ["🔎 Antes", "✂️ Durante", "📝 Después"], titulo: "Autopsia Hospitalaria", categoria: AUT,
    descripcion: "Partir por la pregunta del equipo clínico. Muerte violenta o sospechosa: Servicio Médico Legal, no se toca.",
    reconocer: ["Autorización escrita y sus límites, según el procedimiento de tu hospital", "Confirmar identidad con dos datos antes de empezar", "Leer ficha, protocolo operatorio, anestesia, fármacos y cultivos", "Hablar con el médico tratante: qué quiere saber", "Riesgo de infección, marcapasos o desfibrilador: desactivar antes, y retirar si habrá cremación", "Si aparece algo violento o sospechoso: detenerse y avisar"],
    actuar: ["Examen externo completo, con medidas, peso y fotos", "Tras cirugía: no sacar tubos, drenajes ni catéteres antes de documentar dónde están", "Mirar las anastomosis en su sitio y sin tirar: se rompen al disecar", "Buscar lo frecuente: sepsis, embolia pulmonar, filtración, hemorragia, infarto", "Revisar bajo el diafragma y retroperitoneo", "Cultivos antes de abrir los órganos", "Muerte en pabellón de cadera o fractura: pulmón congelado con tinción de grasa", "Sospecha de anafilaxia: triptasa, en sangre periférica"],
    despues: ["Avisar el resultado preliminar al médico tratante pronto", "Informe: causa de muerte en orden, hallazgos y qué quedó sin explicar", "Responder la pregunta inicial en una frase", "Muerte súbita de causa genética posible: guardar bazo o sangre congelados y derivar a la familia", "Registrar todo tejido u órgano que se guarda", "Llevar el caso a reunión clínica"],
    fuente: "Royal College of Pathologists: autopsia postoperatoria 2019, muerte súbita cardíaca 2022 y anafilaxia 2026, leídas en el original. No se confirmó en la ley chilena quién autoriza la autopsia hospitalaria: consultar al equipo jurídico.",
  },
  {
    id: "ap-autopsia-infecciosa", tipo: "crisis", rotulos: ["🔎 Antes", "🧤 Durante", "📝 Después"], titulo: "Autopsia con Riesgo Infeccioso", categoria: AUT,
    descripcion: "Precauciones universales en todas. La tuberculosis es la que más contagia en la sala.",
    reconocer: ["Revisar VIH, hepatitis B y C, tuberculosis, priones, viajes y drogas inyectables", "¿Es necesaria? Una biopsia dirigida puede bastar", "Vacuna de hepatitis B al día en todo el equipo", "Poca gente en la sala, y todos informados", "Sospecha de fiebre hemorrágica: no hacerla, avisar a epidemiología"],
    actuar: ["Delantal impermeable, visor, guantes anticorte bajo guantes de látex y botas", "Tuberculosis: respirador FFP3 o N95 ajustado", "Una sola persona con las manos en la cavidad", "Tijeras de punta roma. Cortar órganos apoyados en una esponja", "Sierra con aspiración", "Nunca volver a tapar agujas", "Cultivos antes de fijar: pulmón, bazo, sangre, líquido cefalorraquídeo", "Histología: pulmón, corazón, bazo, hígado, ganglio, médula y riñón"],
    despues: ["Fijar 48 horas antes de cortar si el riesgo es alto", "Priones: la formalina no los inactiva. Ácido fórmico al 96 %", "Limpiar, desinfectar y rotular el riesgo en el cuerpo y las muestras", "Pinchazo o corte: dejar sangrar, lavar con agua y jabón, cubrir y avisar de inmediato", "Profilaxis para VIH: lo antes posible, por un mes. Hepatitis C: PCR a las 4 a 6 semanas", "Notificar las enfermedades de declaración obligatoria"],
    fuente: "Royal College of Pathologists, autopsia e infección (enero de 2025), leída en el original. Equivalencia con N95 y notificación: práctica local.",
  },
  {
    id: "ap-formalina", tipo: "crisis", titulo: "Accidentes con Formalina o Corte", categoria: AUT,
    descripcion: "La formalina irrita, sensibiliza y es cancerígena. Olerla ya indica que hay exposición.",
    reconocer: ["Ardor de ojos, tos o dolor de cabeza en la sala: medir y ventilar", "Asma o dermatitis que mejora en vacaciones: sensibilización", "Límite chileno: 0,3 ppm, que no se debe pasar en ningún momento", "Corte o pinchazo: saber de qué paciente venía", "Derrame: cuánto, dónde y si hay ventilación"],
    actuar: ["Ojos: lavar con agua 15 minutos o más, retirar lentes de contacto y consultar", "Piel: sacar la ropa mojada y lavar con agua abundante", "Inhalación: salir al aire libre. Con dificultad para respirar, urgencia", "Ingestión: no provocar vómito, urgencia de inmediato", "Derrame grande: evacuar, ventilar, cerrar la puerta y llamar al equipo", "Derrame chico: guantes de nitrilo, respirador para formaldehído y neutralizante", "Corte: dejar sangrar, lavar, cubrir y evaluar profilaxis"],
    despues: ["Es accidente del trabajo: denunciar ante el organismo administrador el mismo día", "Corte: serología basal y control según salud ocupacional", "Prevenir: campana con extracción en la mesa de corte, frascos cerrados y ducha de ojos cerca", "Embarazo: informar pronto para cambiar de tarea", "Medir el aire de la sala cada cierto tiempo"],
    fuente: "Corte: Royal College of Pathologists 2025, leída en el original. Límite de 0,3 ppm: Decreto 594, según el Instituto de Salud Pública, leído en resumen; confirmar en la norma vigente. Primeros auxilios y derrames: conocimiento general, manda la ficha de seguridad del producto.",
  },
];

export const TEMAS = [
  { id: "hemato", label: "Hematopatología", subtopics: ["Hiperplasia reactiva o linfoma folicular", "Linfoma difuso de células grandes B", "Linfoma de Hodgkin", "Médula ósea: cómo informar"] },
  { id: "piel", label: "Piel e inflamatorio", subtopics: ["Dermatitis: patrones básicos", "Enfermedades ampollares", "Nevo displásico y lesiones difíciles", "Carcinomas de piel"] },
  { id: "medica", label: "Riñón, hígado y pulmón no tumoral", subtopics: ["Glomerulonefritis: patrones", "Hepatitis crónica: grado y etapa", "Rechazo de trasplante", "Fibrosis pulmonar: patrones"] },
  { id: "digestivo", label: "Digestivo", subtopics: ["Enfermedad inflamatoria intestinal en biopsia", "Esófago de Barrett y displasia", "Enfermedad celíaca", "Pólipos serrados"] },
  { id: "nervioso", label: "Sistema nervioso y otros", subtopics: ["Gliomas: clasificación integrada", "Meningioma: grados", "Tumores de glándula salival", "Tumores germinales de testículo"] },
  { id: "practica", label: "Laboratorio y calidad", subtopics: ["Control de calidad en inmunohistoquímica", "Patología digital y telepatología", "Inteligencia artificial en patología", "Discrepancias e informe corregido"] },
];

const CATEGORIAS = ["Todas", ...new Set(CIRUGIAS.map((p) => p.categoria))];

export default {
  scores: SCORES, cirugias: CIRUGIAS, categorias: CATEGORIAS, temas: TEMAS, adjetivo: "de anatomía patológica",
  seccion: { icono: "📋", nombre: "Fichas", volver: "← Volver a fichas", buscar: "Buscar ficha...", cuenta: "fichas de anatomía patológica", preparacion: "📋 Preparación", tecnica: "🔧 Técnica", despues: "🛌 Cuidados posteriores" },
};
