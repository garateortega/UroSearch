// ============================================================
// ANESTESIOLOGÍA — DOSIS MÁXIMA DE ANESTÉSICO LOCAL Y EMERGENCIAS PEDIÁTRICAS
// Datos de las calculadoras; el formato se explica en ../calculoDosis.js. Aprobadas
// por Sebastián el 31-dic-2026: no cambiarlas sin citar una fuente nueva.
// ============================================================
import { calcularDosis } from "../calculoDosis";

const maxima = "Dosis máxima total, sumando todos los sitios";
export const ANESTESICO_LOCAL = {
  id: "anestesicolocal", nombre: "Dosis máxima de anestésico local", desc: "Adultos: mg y mL según el peso", tipo: "dosis",
  pesoMin: 40, pesoMax: 200, calcular: calcularDosis,
  dosis: [
    { grupo: "Acción intermedia", items: [
      { nombre: "Lidocaína sin adrenalina", via: maxima, porKg: 4.5, unidad: "mg", max: 300, conc: 20, solucion: "2 % (20 mg/mL). Al 1 %, el doble de volumen" },
      { nombre: "Lidocaína con adrenalina", via: maxima, porKg: 7, unidad: "mg", max: 500, conc: 20, solucion: "2 % (20 mg/mL). Al 1 %, el doble de volumen" },
      { nombre: "Mepivacaína", via: maxima, porKg: 4.4, unidad: "mg", max: 400, conc: 20, solucion: "2 % (20 mg/mL). Al 1 %, el doble de volumen" },
    ] },
    { grupo: "Acción prolongada", items: [
      { nombre: "Bupivacaína", via: maxima, porKg: 2, unidad: "mg", max: 175, conc: 5, solucion: "0,5 % (5 mg/mL). Al 0,25 %, el doble de volumen" },
      { nombre: "Levobupivacaína", via: maxima, porKg: 2, unidad: "mg", max: 150, conc: 5, solucion: "0,5 % (5 mg/mL). Al 0,25 %, el doble de volumen" },
      { nombre: "Ropivacaína", via: maxima, porKg: 2, unidad: "mg", max: 200, conc: 5, solucion: "0,5 % (5 mg/mL)", nota: "Otras fuentes aceptan hasta 3 mg/kg: aquí se usa el valor más bajo" },
    ] },
  ],
  fuente: "Las fuentes difieren mucho entre sí (Reg Anesth Pain Med 2026): son topes, no metas. Usa la menor dosis que sirva, y menos en adulto mayor, embarazo, falla hepática o cardíaca. Si mezclas dos anestésicos, su toxicidad se suma: no des el máximo de cada uno. Aspirar y fraccionar siempre. Monografías de lidocaína, bupivacaína, levobupivacaína, ropivacaína y mepivacaína.",
};

export const EMERGENCIA_PEDIATRICA = {
  id: "emergenciapediatrica", nombre: "Emergencias pediátricas en pabellón", desc: "Niños de 3 a 50 kg: dosis según el peso", tipo: "dosis",
  pesoMin: 3, pesoMax: 50, calcular: calcularDosis,
  dosis: [
    { grupo: "Paro", items: [
      { nombre: "Adrenalina en paro", via: "EV o intraósea, cada 3 a 5 minutos", porKg: 0.01, unidad: "mg", max: 1, conc: 0.1, solucion: "0,1 mg/mL: 1 ampolla de 1 mg más 9 mL de suero" },
      { nombre: "Desfibrilación, primera descarga", via: "FV o TV sin pulso", porKg: 2, unidad: "J" },
      { nombre: "Desfibrilación, siguientes", via: "FV o TV sin pulso", porKg: 4, unidad: "J", max: 200, nota: "Se puede subir, sin pasar de 10 J/kg ni de la dosis de adulto del equipo" },
      { nombre: "Amiodarona en paro", via: "EV o intraósea, en bolo", porKg: 5, unidad: "mg", max: 300, conc: 50, solucion: "50 mg/mL" },
    ] },
    { grupo: "Laringoespasmo", items: [
      { nombre: "Propofol", via: "EV. Antes: O₂ al 100 %, presión positiva y tracción mandibular", porKg: [1, 3], unidad: "mg", conc: 10, solucion: "10 mg/mL" },
      { nombre: "Suxametonio endovenoso", via: "EV, si no cede", porKg: [0.1, 2], unidad: "mg", nota: "No usar con hiperkalemia, miopatía, denervación, quemadura de días ni antecedente de hipertermia maligna" },
      { nombre: "Suxametonio intramuscular", via: "Solo sin vía venosa", porKg: [2, 4], unidad: "mg", max: 150, nota: "Demora 2 a 3 minutos en hacer efecto" },
      { nombre: "Atropina", via: "EV, si aparece bradicardia", porKg: 0.02, unidad: "mg", min: 0.1, max: 0.5, conc: 1, solucion: "1 mg/mL", nota: "La bradicardia suele ser por hipoxia: primero oxigenar" },
    ] },
    { grupo: "Anafilaxia", items: [
      { nombre: "Adrenalina endovenosa", via: "EV, partir por la menor y repetir según respuesta", porKg: [1, 10], unidad: "mcg", max: 200, nota: "Sin paro. El tope es la dosis de adulto de la ficha de anafilaxia" },
      { nombre: "Adrenalina intramuscular", via: "Cara lateral del muslo, cada 5 a 15 minutos", porKg: 0.01, unidad: "mg", max: 0.5, conc: 1, solucion: "1 mg/mL, ampolla sin diluir" },
      { nombre: "Cristaloide", via: "EV rápido. Reevaluar después de cada bolo", porKg: [10, 30], unidad: "mL", max: 1000 },
    ] },
    { grupo: "Broncoespasmo grave", items: [
      { nombre: "Adrenalina en broncoespasmo", via: "EV, si no cede con salbutamol y profundizar la anestesia", porKg: [1, 2], unidad: "mcg", nota: "Es una dosis mucho menor que la del paro" },
      { nombre: "Sulfato de magnesio", via: "EV en 20 minutos", porKg: [50, 75], unidad: "mg", max: 2000, conc: 250, solucion: "250 mg/mL, ampolla al 25 %", nota: "Diluir y controlar la presión. Si la ampolla es al 50 %, el volumen es la mitad" },
    ] },
    { grupo: "Hiperkalemia", items: [
      { nombre: "Gluconato de calcio", via: "EV, mirando el sitio de punción", porKg: [60, 100], unidad: "mg", max: 3000, conc: 100, solucion: "10 % (100 mg/mL)" },
      { nombre: "Insulina rápida", via: "EV, siempre junto con glucosa", porKg: 0.1, unidad: "UI", max: 10 },
      { nombre: "Glucosa", via: "EV, junto con la insulina. Controlar glicemia", porKg: [0.5, 1], unidad: "g", conc: 0.1, solucion: "10 % (0,1 g/mL)" },
    ] },
    { grupo: "Toxicidad por anestésico local", items: [
      { nombre: "Emulsión lipídica al 20 %, bolo", via: "EV en 1 minuto. Se puede repetir cada 3 a 5 minutos", porKg: 1.5, unidad: "mL" },
      { nombre: "Emulsión lipídica al 20 %, infusión", via: "EV continua, después del bolo", infusion: [0.25], porKilo: true, unidad: "mL", conc: 1, solucion: "20 %", nota: "Si la presión sigue baja, duplicar" },
      { nombre: "Emulsión lipídica, máximo en 30 minutos", via: "Suma de bolos e infusión", porKg: 10, unidad: "mL" },
    ] },
    { grupo: "Hipertermia maligna", items: [
      { nombre: "Dantroleno", via: "EV rápido, cada 5 minutos hasta que ceda", porKg: 2.5, unidad: "mg", conc: 20 / 60, solucion: "20 mg en 60 mL de agua estéril", nota: "Puede necesitar hasta 10 mg/kg en total. Sin respuesta a esa dosis, pensar en otro diagnóstico" },
    ] },
  ],
  fuente: "Society for Pediatric Anesthesia, listas Pedi Crisis (enero de 2025), y AHA 2025 para el paro. Topes de suxametonio intramuscular: monografía; de adrenalina y gluconato de calcio: dosis de adulto de las fichas. Sobre 50 kg, usar las dosis de adulto.",
};
