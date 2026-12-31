// ============================================================
// MEDICINA DE URGENCIA — DOSIS E INFUSIONES DEL ADULTO
// Datos de la calculadora; el formato se explica en ../calculoDosis.js. Las
// aprueba el equipo antes de publicarse: no cambiarlas sin citar una fuente nueva.
// ============================================================
export const PESO_MIN = 40, PESO_MAX = 200;

export const DOSIS = [
  { grupo: "Secuencia rápida de intubación", items: [
    { nombre: "Ketamina", via: "EV en bolo", porKg: [1, 2], unidad: "mg", conc: 50, solucion: "50 mg/mL", nota: "En shock, la dosis menor o menos" },
    { nombre: "Etomidato", via: "EV en bolo", porKg: 0.3, unidad: "mg", conc: 2, solucion: "2 mg/mL" },
    { nombre: "Rocuronio", via: "EV en bolo, por peso ideal", porKg: 1.2, unidad: "mg", max: 150, conc: 10, solucion: "10 mg/mL", nota: "En shock demora más en hacer efecto. No reducir la dosis" },
    { nombre: "Suxametonio", via: "EV en bolo, por peso real", porKg: 1.5, unidad: "mg", nota: "No usar con hiperkalemia, denervación, quemadura o aplastamiento de días, ni con antecedente de hipertermia maligna" },
  ] },
  { grupo: "Sedación para procedimientos", items: [
    { nombre: "Propofol", via: "EV lento, repetir de a poco", porKg: [0.5, 1], unidad: "mg", conc: 10, solucion: "10 mg/mL", nota: "Hipotensión y apnea. Adulto mayor: 10 a 20 mg" },
    { nombre: "Ketamina", via: "EV en 1 minuto o más", porKg: [1, 1.5], unidad: "mg", conc: 50, solucion: "50 mg/mL", nota: "Adulto mayor: 10 a 30 mg" },
    { nombre: "Ketamina con propofol", via: "EV. Esta dosis de cada uno", porKg: 0.5, unidad: "mg", nota: "Jeringas separadas" },
    { nombre: "Etomidato", via: "EV en bolo", porKg: 0.15, unidad: "mg", conc: 2, solucion: "2 mg/mL", nota: "Puede dar mioclonías" },
    { nombre: "Midazolam", via: "EV lento, repetir cada 2 a 5 minutos", fija: () => [1, 2], unidad: "mg", conc: 1, solucion: "1 mg/mL: 1 mL de 5 mg/mL más 4 mL de suero", nota: "Adulto mayor: 0,5 mg" },
    { nombre: "Fentanilo", via: "EV lento, fraccionado", porKg: 1, unidad: "mcg", max: 100, conc: 50, solucion: "50 mcg/mL", nota: "Mitad de la dosis en adulto mayor o si se combina" },
  ] },
  { grupo: "Infusiones vasoactivas", items: [
    { nombre: "Noradrenalina", via: "Primera línea en shock séptico", infusion: [0.05, 0.5], porKilo: true, unidad: "mcg", conc: 64, solucion: "64 mcg/mL: 16 mg en 250 mL de glucosa al 5 %", nota: "Por vía periférica, usar 8 mg en 250 mL y el doble de mL por hora" },
    { nombre: "Adrenalina", via: "Shock refractario o anafilaxia", infusion: [0.05, 0.5], porKilo: true, unidad: "mcg", conc: 16, solucion: "16 mcg/mL: 4 mg en 250 mL" },
    { nombre: "Adrenalina en bradicardia", via: "Si falla la atropina", infusion: [2, 10], unidad: "mcg", conc: 16, solucion: "16 mcg/mL: 4 mg en 250 mL" },
    { nombre: "Dopamina en bradicardia", via: "Alternativa si falla la atropina", infusion: [5, 20], porKilo: true, unidad: "mcg", conc: 1600, solucion: "1.600 mcg/mL: 400 mg en 250 mL" },
    { nombre: "Dobutamina", via: "Bajo gasto con presión conservada", infusion: [2.5, 20], porKilo: true, unidad: "mcg", conc: 2000, solucion: "2.000 mcg/mL: 500 mg en 250 mL" },
    { nombre: "Vasopresina", via: "Agregar a noradrenalina", infusion: [0.03], unidad: "UI", conc: 0.2, solucion: "0,2 UI/mL: 20 UI en 100 mL" },
    { nombre: "Nitroglicerina", via: "Edema pulmonar hipertensivo o isquemia", infusion: [5, 200], unidad: "mcg", conc: 200, solucion: "200 mcg/mL: 50 mg en 250 mL", nota: "No usar con sistólica menor de 90, infarto de ventrículo derecho o sildenafil reciente" },
    { nombre: "Amiodarona, mantención", via: "1 mg/min por 6 horas, luego 0,5 mg/min", infusion: [0.5, 1], unidad: "mg", conc: 1.8, solucion: "1,8 mg/mL: 900 mg en 500 mL de glucosa al 5 %", nota: "Antes, 150 mg en 10 minutos" },
  ] },
  { grupo: "Trombólisis y anticoagulación", items: [
    { nombre: "Tenecteplasa en ACV isquémico", via: "EV, bolo único, dentro de 4,5 horas", porKg: 0.25, unidad: "mg", max: 25, conc: 5, solucion: "5 mg/mL", nota: "No es la dosis del infarto" },
    { nombre: "Alteplasa en ACV: bolo", via: "EV en 1 minuto (10 % del total)", porKg: 0.09, unidad: "mg", max: 9, conc: 1, solucion: "1 mg/mL" },
    { nombre: "Alteplasa en ACV: resto", via: "EV en 60 minutos (90 % del total)", porKg: 0.81, unidad: "mg", max: 81, conc: 1, solucion: "1 mg/mL", nota: "Dosis total: 0,9 mg/kg, máximo 90 mg" },
    { nombre: "Tenecteplasa en infarto", via: "EV, bolo único", fija: (kg) => (kg < 60 ? 30 : kg < 70 ? 35 : kg < 80 ? 40 : kg < 90 ? 45 : 50), unidad: "mg", conc: 5, solucion: "5 mg/mL", nota: "Mayor de 75 años: la mitad. No es la dosis del ACV" },
    { nombre: "Enoxaparina", via: "Subcutánea cada 12 horas", porKg: 1, unidad: "mg", conc: 100, solucion: "100 mg/mL", nota: "Clearance menor de 30: cada 24 horas. Con trombólisis: bolo EV de 30 mg antes y máximo 100 mg en las 2 primeras dosis. Desde los 75 años: sin bolo, 0,75 mg/kg y máximo 75 mg" },
    { nombre: "Heparina en infarto: bolo", via: "EV", porKg: 60, unidad: "UI", max: 4000, conc: 5000, solucion: "5.000 UI/mL" },
    { nombre: "Heparina en infarto: infusión", via: "EV continua, por hora. Ajustar con TTPA", porKg: 12, unidad: "UI/h", max: 1000, conc: 100, solucion: "100 UI/mL: 25.000 UI en 250 mL" },
  ] },
  { grupo: "Convulsión y cerebro", items: [
    { nombre: "Lorazepam", via: "EV, repetir una vez a los 5 minutos", porKg: 0.1, unidad: "mg", max: 4 },
    { nombre: "Midazolam sin vía venosa", via: "Intramuscular, dosis única", fija: () => 10, unidad: "mg", conc: 5, solucion: "5 mg/mL" },
    { nombre: "Levetiracetam", via: "EV en 10 minutos", porKg: 60, unidad: "mg", max: 4500, conc: 100, solucion: "100 mg/mL, antes de diluir" },
    { nombre: "Ácido valproico", via: "EV en 10 minutos", porKg: 40, unidad: "mg", max: 3000, conc: 100, solucion: "100 mg/mL, antes de diluir", nota: "No usar en embarazo ni daño hepático" },
    { nombre: "Fenitoína", via: "EV lenta, con monitor", porKg: 20, unidad: "mg", max: 1500, conc: 50, solucion: "50 mg/mL, antes de diluir", nota: "Máximo 50 mg por minuto. Solo en suero fisiológico" },
    { nombre: "Manitol al 20 %", via: "EV en 20 minutos, herniación", porKg: [0.25, 1], unidad: "g", conc: 0.2, solucion: "20 %", nota: "Evitar con hipotensión" },
  ] },
  { grupo: "Antídotos y anestésicos locales", items: [
    { nombre: "Acetilcisteína, bolsa 1", via: "EV en 1 hora", porKg: 150, unidad: "mg", max: 15000 },
    { nombre: "Acetilcisteína, bolsa 2", via: "EV en 4 horas", porKg: 50, unidad: "mg", max: 5000 },
    { nombre: "Acetilcisteína, bolsa 3", via: "EV en 16 horas", porKg: 100, unidad: "mg", max: 10000 },
    { nombre: "Emulsión lipídica al 20 %", via: "EV en 2 a 3 minutos, toxicidad por anestésico local", porKg: 1.5, unidad: "mL", max: 100 },
    { nombre: "Lidocaína sin adrenalina", via: "Infiltración, dosis máxima", porKg: 4.5, unidad: "mg", max: 300, conc: 20, solucion: "2 % (20 mg/mL). Al 1 %, el doble de volumen" },
    { nombre: "Lidocaína con adrenalina", via: "Infiltración, dosis máxima", porKg: 7, unidad: "mg", max: 500, conc: 20, solucion: "2 % (20 mg/mL). Al 1 %, el doble de volumen" },
    { nombre: "Bupivacaína sin adrenalina", via: "Infiltración, dosis máxima", porKg: 2, unidad: "mg", max: 175, conc: 5, solucion: "0,5 % (5 mg/mL)" },
  ] },
];
