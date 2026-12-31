// ============================================================
// PEDIATRÍA — DOSIS POR PESO
// Datos de la calculadora. Las aprueba el equipo antes de publicarse: no
// cambiarlas sin citar una fuente nueva.
//   porKg     dosis por kilo; [desde, hasta] si es un rango
//   fija      kg → dosis, para las que van por tramos de peso
//   max, min  tope y mínimo por dosis, en la misma unidad
//   conc      cuánto trae cada mL de la solución escrita en `solucion`
//   minKg     bajo ese peso no se calcula
// ============================================================
const tramo = (corte1, corte2, a, b, c) => (kg) => (kg <= corte1 ? a : kg <= corte2 ? b : c);

export const PESO_MIN = 3, PESO_MAX = 100;

export const DOSIS = [
  { grupo: "Paro y arritmias", items: [
    { nombre: "Adrenalina en paro", via: "EV o intraósea, cada 3 a 5 minutos", porKg: 0.01, unidad: "mg", max: 1, conc: 0.1, solucion: "0,1 mg/mL: 1 ampolla de 1 mg más 9 mL de suero" },
    { nombre: "Desfibrilación, primera descarga", via: "FV o TV sin pulso", porKg: 2, unidad: "J", max: 200 },
    { nombre: "Desfibrilación, siguientes", via: "FV o TV sin pulso", porKg: 4, unidad: "J", max: 200, nota: "Se puede subir, sin pasar de 10 J/kg ni de la dosis de adulto del equipo" },
    { nombre: "Amiodarona en paro", via: "EV o intraósea, bolo tras la tercera descarga", porKg: 5, unidad: "mg", max: 300, conc: 50, solucion: "50 mg/mL" },
    { nombre: "Adenosina, primera dosis", via: "EV rápida y bolo de suero", porKg: 0.1, unidad: "mg", max: 6, conc: 3, solucion: "3 mg/mL" },
    { nombre: "Adenosina, segunda dosis", via: "EV rápida y bolo de suero", porKg: 0.2, unidad: "mg", max: 12, conc: 3, solucion: "3 mg/mL" },
    { nombre: "Cardioversión sincronizada", via: "Taquicardia con pulso e inestable", porKg: [0.5, 1], unidad: "J", max: 100, nota: "Si no responde, 2 J/kg" },
    { nombre: "Atropina", via: "EV, bradicardia vagal", porKg: 0.02, unidad: "mg", min: 0.1, max: 0.5, conc: 1, solucion: "1 mg/mL" },
  ] },
  { grupo: "Anafilaxia", items: [
    { nombre: "Adrenalina intramuscular", via: "Cara lateral del muslo, repetir cada 5 a 15 minutos", porKg: 0.01, unidad: "mg", max: 0.5, conc: 1, solucion: "1 mg/mL, ampolla sin diluir" },
  ] },
  { grupo: "Convulsión", items: [
    { nombre: "Lorazepam", via: "EV, se puede repetir una vez", porKg: 0.1, unidad: "mg", max: 4 },
    { nombre: "Midazolam sin vía venosa", via: "Intramuscular o intranasal", porKg: 0.2, unidad: "mg", max: 10, conc: 5, solucion: "5 mg/mL" },
    { nombre: "Levetiracetam", via: "EV en 5 minutos o más", porKg: 60, unidad: "mg", max: 4500, conc: 100, solucion: "100 mg/mL, antes de diluir", nota: "Diluir a 50 mg/mL o menos" },
    { nombre: "Fenitoína", via: "EV lenta, con monitor", porKg: 20, unidad: "mg", max: 1500, conc: 50, solucion: "50 mg/mL, antes de diluir", nota: "Máximo 1 mg/kg por minuto, sin pasar de 50 mg por minuto. Solo en suero fisiológico. No usar en síndrome de Dravet" },
    { nombre: "Ácido valproico", via: "EV en 10 minutos", porKg: 40, unidad: "mg", max: 3000, conc: 100, solucion: "100 mg/mL, antes de diluir", nota: "Evitar en menores de 3 años, daño hepático o sospecha de enfermedad metabólica" },
    { nombre: "Fenobarbital", via: "EV en 20 a 30 minutos", porKg: 20, unidad: "mg", max: 1000, nota: "Riesgo de apnea, sobre todo después de una benzodiazepina" },
  ] },
  { grupo: "Asma y laringitis", items: [
    { nombre: "Salbutamol inhalador", via: "Con aerocámara, cada 20 minutos por 3 veces", fija: tramo(10, 20, 4, 6, 8), unidad: "puff", minKg: 5 },
    { nombre: "Salbutamol nebulizado", via: "Cada 20 minutos por 3 veces", fija: tramo(10, 20, 2.5, 3.75, 5), unidad: "mg", conc: 5, solucion: "5 mg/mL", minKg: 5, nota: "Completar con suero fisiológico hasta 3 a 4 mL" },
    { nombre: "Ipratropio nebulizado", via: "Con las primeras dosis de salbutamol", fija: tramo(10, 20, 250, 500, 500), unidad: "mcg", conc: 250, solucion: "250 mcg/mL", minKg: 5 },
    { nombre: "Dexametasona en asma", via: "Oral, IM o EV. Repetir a las 24 a 48 horas", fija: tramo(8, 12, 4, 6, 8), unidad: "mg", minKg: 5, conc: 4, solucion: "4 mg/mL" },
    { nombre: "Sulfato de magnesio", via: "EV en 20 a 30 minutos", porKg: 50, unidad: "mg", max: 2000, conc: 250, solucion: "250 mg/mL, ampolla al 25 %", nota: "Diluir y controlar presión. Si la ampolla es al 50 %, el volumen es la mitad" },
    { nombre: "Dexametasona, laringitis leve o moderada", via: "Oral, dosis única", porKg: 0.15, unidad: "mg", max: 12, conc: 4, solucion: "4 mg/mL" },
    { nombre: "Dexametasona, laringitis severa", via: "Oral, IM o EV", porKg: 0.6, unidad: "mg", max: 12, conc: 4, solucion: "4 mg/mL" },
    { nombre: "Adrenalina nebulizada", via: "Laringitis severa. Misma dosis en todos los pesos", fija: () => 5, unidad: "mg", conc: 1, solucion: "1 mg/mL, sin diluir", nota: "Observar al menos 3 horas" },
  ] },
  { grupo: "Volumen, glucosa y cerebro", items: [
    { nombre: "Bolo de cristaloide", via: "Shock. Reevaluar después de cada bolo", porKg: 10, unidad: "mL", max: 1000, nota: "En shock séptico, de 10 a 20 mL/kg por bolo" },
    { nombre: "Glucosa al 10 %", via: "EV, hipoglicemia sintomática", porKg: 2, unidad: "mL" },
    { nombre: "Insulina en cetoacidosis", via: "EV continua, por hora, sin bolo", porKg: [0.05, 0.1], unidad: "UI/h", nota: "Empezar 1 hora después de la hidratación. La menor en menores de 5 años" },
    { nombre: "Manitol al 20 %", via: "EV en 20 minutos, edema cerebral", porKg: 0.5, unidad: "g", conc: 0.2, solucion: "20 %" },
    { nombre: "Cloruro de sodio al 3 %", via: "EV en 15 minutos, edema cerebral", porKg: 3, unidad: "mL" },
  ] },
  { grupo: "Infección y vómitos", items: [
    { nombre: "Ceftriaxona, meningitis o sepsis", via: "EV cada 24 horas", porKg: 100, unidad: "mg", max: 4000, nota: "No usar hasta los 28 días de vida" },
    { nombre: "Dexametasona en meningitis", via: "EV cada 6 horas por 4 días", porKg: 0.15, unidad: "mg", max: 10, conc: 4, solucion: "4 mg/mL", nota: "Antes o junto con el primer antibiótico. No en recién nacidos" },
    { nombre: "Ondansetrón", via: "Oral, dosis única. Desde los 6 meses", fija: tramo(15, 30, 2, 4, 8), unidad: "mg", minKg: 8 },
  ] },
];

// Devuelve null bajo el peso mínimo. `valores` trae uno o dos números (rango).
export function calcularDosis(item, kg) {
  if (item.minKg && kg < item.minKg) return null;
  const crudos = item.fija ? [item.fija(kg)] : [].concat(item.porKg).map((d) => d * kg);
  const valores = crudos.map((v) => Math.min(Math.max(v, item.min || 0), item.max || Infinity));
  return {
    valores,
    tope: !!item.max && crudos.some((v) => v > item.max),
    piso: !!item.min && crudos.some((v) => v < item.min),
    mL: item.conc ? valores.map((v) => v / item.conc) : null,
  };
}
