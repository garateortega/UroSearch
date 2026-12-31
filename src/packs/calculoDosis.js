// ============================================================
// CÁLCULO DE DOSIS POR PESO — compartido por pediatría y urgencia
// Los fármacos están en packs/<especialidad>/dosis.js. Cada uno usa:
//   porKg     dosis por kilo; [desde, hasta] si es un rango
//   fija      kg → dosis (o rango), para las que no van por kilo
//   max, min  tope y mínimo por dosis, en la misma unidad
//   conc      cuánto trae cada mL de la solución escrita en `solucion`
//   minKg     bajo ese peso no se calcula
//   infusion  [inicio, habitual máximo] por minuto; con `porKilo`, por kilo y minuto.
//             El resultado va en mL por hora, y `conc` en la misma unidad por mL.
// ============================================================

// Devuelve null bajo el peso mínimo. `valores` trae uno o dos números (rango).
export function calcularDosis(item, kg) {
  if (item.minKg && kg < item.minKg) return null;
  if (item.infusion) return { valores: item.infusion, mL: item.infusion.map((d) => (d * (item.porKilo ? kg : 1) * 60) / item.conc) };
  const crudos = [].concat(item.fija ? item.fija(kg) : [].concat(item.porKg).map((d) => d * kg));
  const valores = crudos.map((v) => Math.min(Math.max(v, item.min || 0), item.max || Infinity));
  return {
    valores,
    tope: !!item.max && crudos.some((v) => v > item.max),
    piso: !!item.min && crudos.some((v) => v < item.min),
    mL: item.conc ? valores.map((v) => v / item.conc) : null,
  };
}
