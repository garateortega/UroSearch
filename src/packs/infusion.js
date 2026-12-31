// ============================================================
// CALCULADORA DE INFUSIÓN: pasa de dosis a mL/h y al revés.
// Es solo aritmética: no propone fármacos, dosis ni diluciones. La persona
// escribe lo que preparó y lo que indicó.
// ============================================================
export const INFUSION = { id: "infusion", nombre: "Infusión endovenosa", desc: "Convierte la dosis en mL por hora, y al revés", tipo: "infusion" };

// Cuánto vale cada unidad en la base de su familia (mcg o mU).
export const CANTIDADES = { mg: ["masa", 1000], mcg: ["masa", 1], g: ["masa", 1e6], U: ["unidades", 1000] };
// [familia, factor a la base, por kilo, minutos que abarca]
export const DOSIS = {
  "mcg/kg/min": ["masa", 1, true, 1], "mcg/min": ["masa", 1, false, 1], "mcg/kg/h": ["masa", 1, true, 60], "mcg/h": ["masa", 1, false, 60],
  "mg/kg/h": ["masa", 1000, true, 60], "mg/min": ["masa", 1000, false, 1], "mg/h": ["masa", 1000, false, 60],
  "U/h": ["unidades", 1000, false, 60], "U/kg/h": ["unidades", 1000, true, 60], "U/min": ["unidades", 1000, false, 1], "mU/min": ["unidades", 1, false, 1], "mU/kg/min": ["unidades", 1, true, 1],
};
export const dosisDe = (uCantidad) => Object.keys(DOSIS).filter((d) => DOSIS[d][0] === CANTIDADES[uCantidad][0]);

// "12,5" y "12.5" → 12.5. "1.000" puede ser mil o uno: no se adivina.
export function leerNumero(texto) {
  const t = String(texto ?? "").trim();
  if (!t) return { vacio: true };
  if (/^[1-9]\d{0,2}[.,]\d{3}$/.test(t)) return { error: "Puede leerse de dos formas. Escribe los miles sin punto (1000)." };
  if (!/^\d+([.,]\d+)?$/.test(t)) return { error: "Escribe solo un número." };
  const n = Number(t.replace(",", "."));
  return n > 0 ? { n } : { error: "Debe ser mayor que cero." };
}

// `sentido`: "dosis" (de dosis a mL/h) o "velocidad" (de mL/h a dosis).
export function calcularInfusion({ cantidad, uCantidad, volumen, peso, valor, uDosis, sentido }) {
  const [familia, fCant] = CANTIDADES[uCantidad], [fam, fDosis, porKilo, minutos] = DOSIS[uDosis];
  if (familia !== fam || (porKilo && !peso)) return null;
  const conc = (cantidad * fCant) / volumen;                       // base por mL
  const porHora = (fDosis * (porKilo ? peso : 1) * 60) / minutos;  // base por hora, por cada unidad de dosis
  const mLh = sentido === "dosis" ? (valor * porHora) / conc : valor;
  return { conc: cantidad / volumen, mLh, dosis: sentido === "dosis" ? valor : (valor * conc) / porHora, horas: volumen / mLh };
}
