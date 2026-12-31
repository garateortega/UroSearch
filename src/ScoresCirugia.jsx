// ============================================================
// SCORES DE LOS PACKS (calculadoras): cirugía, anestesiología, medicina interna, ginecología, traumatología, pediatría, urgencia, medicina familiar, psiquiatría y anatomía patológica
// Los datos están en packs/<especialidad>/contenido.js. ASA y Tokyo parten sin
// resultado: no se muestra una clase que nadie ha marcado.
// ============================================================
import { useState } from "react";

const caja = { background: "var(--fondo-suave)", border: "0.5px solid var(--borde)", borderRadius: 10, padding: 14, textAlign: "center", marginTop: 14 };
const pendiente = { fontSize: "var(--fs-2)", color: "var(--texto-sec)" };

// Con coma decimal y signo: +1,5 · −2 (Wells).
const coma = (n) => String(n).replace("-", "−").replace(".", ",");
const conSigno = (n) => (n > 0 ? "+" : "") + coma(n);

function Casilla({ activa, onClick, children, peso }) {
  return (
    <button type="button" role="checkbox" aria-checked={activa} onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", textAlign: "left", padding: "10px 11px", borderRadius: 8, cursor: "pointer", background: activa ? "var(--exito-bg)" : "var(--superficie)", border: "0.5px solid " + (activa ? "var(--exito-borde)" : "var(--borde)") }}>
      <span aria-hidden="true" style={{ width: 17, height: 17, borderRadius: 4, flexShrink: 0, border: "1px solid " + (activa ? "var(--exito)" : "var(--borde)"), background: activa ? "var(--exito)" : "transparent", color: "var(--texto-inv)", fontSize: "var(--fs-1)", display: "flex", alignItems: "center", justifyContent: "center" }}>{activa ? "✓" : ""}</span>
      <span style={{ flex: 1, fontSize: "var(--fs-2)", color: "var(--texto)" }}>{children}</span>
      {peso != null && <span style={{ fontSize: "var(--fs-0)", fontWeight: 600, color: "var(--texto-ter)" }}>{conSigno(peso)}</span>}
    </button>
  );
}
const alternar = (lista, i) => lista.map((v, k) => (k === i ? !v : v));

// Un tercer dato en el ítem nombra factores que se excluyen (tramos de IMC):
// marcar uno quita los otros del mismo grupo.
export function ScorePesos({ score }) {
  const [on, setOn] = useState(() => score.items.map(() => false));
  const total = score.items.reduce((a, [, w], i) => a + (on[i] ? w : 0), 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {score.items.map(([texto, peso, grupo], i) => <Casilla key={texto} activa={on[i]} peso={peso} onClick={() => setOn((p) => alternar(p, i).map((v, k) => (k !== i && !p[i] && grupo && score.items[k][2] === grupo ? false : v)))}>{texto}</Casilla>)}
      <div style={caja}>
        <div style={{ fontSize: 28, fontWeight: 700, color: "var(--primario)" }}>{coma(total)}{score.max && <span style={{ fontSize: 16, color: "var(--texto-sec)" }}> / {score.max}</span>}</div>
        <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)", marginTop: 2 }}>{score.interpretar(total)}</div>
      </div>
    </div>
  );
}

const CLASES_ASA = [
  ["ASA I", "Paciente sano, sin comorbilidad"],
  ["ASA II", "Enfermedad sistémica leve (HTA/DM controladas, tabaquismo, obesidad leve)"],
  ["ASA III", "Enfermedad sistémica grave que limita la actividad"],
  ["ASA IV", "Enfermedad sistémica grave con amenaza vital constante"],
  ["ASA V", "Paciente moribundo, sin cirugía no sobrevive"],
  ["ASA VI", "Muerte cerebral, donante de órganos"],
];
export function ScoreASA() {
  const [clase, setClase] = useState(null);
  const [urgencia, setUrgencia] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div role="radiogroup" aria-label="Clase ASA" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {CLASES_ASA.map(([t, d]) => (
          <button key={t} type="button" role="radio" aria-checked={clase === t} onClick={() => setClase(t)}
            style={{ textAlign: "left", padding: "11px 13px", borderRadius: 8, cursor: "pointer", background: clase === t ? "var(--exito-bg)" : "var(--superficie)", border: "0.5px solid " + (clase === t ? "var(--exito-borde)" : "var(--borde)") }}>
            <span style={{ display: "block", fontSize: "var(--fs-2)", fontWeight: 600, color: clase === t ? "var(--exito)" : "var(--texto)" }}>{t}</span>
            <span style={{ display: "block", fontSize: "var(--fs-1)", color: "var(--texto-sec)", marginTop: 2 }}>{d}</span>
          </button>
        ))}
      </div>
      <Casilla activa={urgencia} onClick={() => setUrgencia((v) => !v)}>Cirugía de urgencia (sufijo «E»)</Casilla>
      <div style={caja}>
        {clase ? <div style={{ fontSize: 24, fontWeight: 700, color: "var(--primario)" }}>{clase}{urgencia ? "E" : ""}</div> : <div style={pendiente}>Elige una clase</div>}
      </div>
    </div>
  );
}

const DISFUNCION = ["Cardiovascular (hipotensión con vasoactivos)", "Neurológica (compromiso de conciencia)", "Respiratoria (PaO₂/FiO₂ < 300)", "Renal (oliguria o creatinina > 2,0 mg/dL)", "Hepática (INR > 1,5)", "Hematológica (plaquetas < 100.000/mm³)"];
const LOCALES = ["Leucocitos > 18.000/mm³", "Masa palpable y sensible en hipocondrio derecho", "Síntomas por más de 72 h", "Inflamación local marcada (gangrena, enfisema, absceso, peritonitis biliar)"];
const GRADOS = {
  III: ["var(--peligro)", "Severa: disfunción orgánica. Soporte en unidad crítica y drenaje biliar precoz si no es candidato a cirugía. La colecistectomía laparoscópica es posible en casos seleccionados: disfunción favorable, CCI ≤ 3, ASA ≤ 2 y centro avanzado."],
  II: ["var(--alerta)", "Moderada: mayor dificultad quirúrgica. Colecistectomía precoz por cirujano con experiencia si CCI ≤ 5 y ASA ≤ 2; si no, tratamiento médico y/o drenaje."],
  I: ["var(--exito)", "Leve: colecistectomía laparoscópica precoz si CCI ≤ 5 y ASA ≤ 2."],
};
export function ScoreTokyo() {
  const [disf, setDisf] = useState(() => DISFUNCION.map(() => false));
  const [loc, setLoc] = useState(() => LOCALES.map(() => false));
  const [ninguno, setNinguno] = useState(false);
  const grado = disf.some(Boolean) ? "III" : loc.some(Boolean) ? "II" : ninguno ? "I" : null;
  const marcar = (setter, i) => { setNinguno(false); setter((p) => alternar(p, i)); };
  const titulo = (color) => ({ fontSize: "var(--fs-1)", fontWeight: 700, color, marginTop: 6 });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <div style={titulo("var(--peligro)")}>Grado III: disfunción orgánica (basta una)</div>
      {DISFUNCION.map((t, i) => <Casilla key={t} activa={disf[i]} onClick={() => marcar(setDisf, i)}>{t}</Casilla>)}
      <div style={titulo("var(--alerta)")}>Grado II (basta uno)</div>
      {LOCALES.map((t, i) => <Casilla key={t} activa={loc[i]} onClick={() => marcar(setLoc, i)}>{t}</Casilla>)}
      <div style={titulo("var(--exito)")}>Grado I</div>
      <Casilla activa={ninguno} onClick={() => { setNinguno((v) => !v); setDisf((p) => p.map(() => false)); setLoc((p) => p.map(() => false)); }}>Ninguno de los anteriores</Casilla>
      <div style={caja}>
        {grado ? (
          <>
            <div style={{ fontSize: 24, fontWeight: 700, color: GRADOS[grado][0] }}>Grado {grado}</div>
            <div style={{ fontSize: "var(--fs-1)", color: "var(--texto)", marginTop: 4, lineHeight: 1.5 }}>{GRADOS[grado][1]}</div>
          </>
        ) : <div style={pendiente}>Marca los criterios presentes</div>}
        <div style={{ fontSize: "var(--fs-0)", color: "var(--texto-ter)", marginTop: 6 }}>Requiere diagnóstico de colecistitis aguda. Tokyo Guidelines 2018. CCI: índice de comorbilidad de Charlson.</div>
      </div>
    </div>
  );
}

// Una opción por grupo (ARISCAT, Aldrete, NEWS2). No da resultado hasta responder
// todo. `interpretar` recibe el total, los puntos de cada grupo y la opción elegida.
// Con `resultado` no hay puntos: muestra una categoría (monitoreo fetal). Un tercer
// dato en el grupo es una aclaración bajo el título (Phoenix, PECARN).
export function ScoreGrupos({ score }) {
  const [sel, setSel] = useState(() => score.grupos.map(() => null));
  const faltan = sel.filter((v) => v === null).length;
  const total = score.grupos.reduce((a, [, ops], i) => a + (sel[i] === null ? 0 : ops[sel[i]][1]), 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {score.grupos.map(([titulo, ops, nota], i) => (
        <div key={titulo} role="radiogroup" aria-label={titulo}>
          <div style={{ fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 5 }}>{titulo}{nota && <span style={{ display: "block", fontSize: "var(--fs-0)", fontWeight: 400, color: "var(--texto-ter)", marginTop: 2, lineHeight: 1.45 }}>{nota}</span>}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {ops.map(([texto, puntos], k) => (
              <button key={texto} type="button" role="radio" aria-checked={sel[i] === k} onClick={() => setSel((p) => p.map((v, j) => (j === i ? k : v)))}
                style={{ padding: "9px 12px", fontSize: "var(--fs-2)", borderRadius: 8, cursor: "pointer", color: "var(--texto)", background: sel[i] === k ? "var(--exito-bg)" : "var(--superficie)", border: "0.5px solid " + (sel[i] === k ? "var(--exito)" : "var(--borde)") }}>
                {texto}{!score.resultado && !score.sinPuntos && <span style={{ fontSize: "var(--fs-0)", color: "var(--texto-ter)" }}> ({puntos})</span>}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div style={caja}>
        {faltan > 0 ? <div style={pendiente}>{faltan === 1 ? "Falta 1 respuesta" : `Faltan ${faltan} respuestas`}</div> : (
          <>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--primario)" }}>{score.resultado ? score.resultado(sel) : total}{score.max && <span style={{ fontSize: 16, color: "var(--texto-sec)" }}> / {score.max}</span>}</div>
            <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)", marginTop: 2 }}>{score.interpretar(total, score.grupos.map(([, ops], i) => ops[sel[i]][1]), sel)}</div>
          </>
        )}
      </div>
    </div>
  );
}

// Score con fórmula (MELD 3.0, HELLP): campos numéricos con coma o punto. No calcula si
// falta un dato o si está fuera de un rango posible.
export function ScoreNumeros({ score }) {
  const [val, setVal] = useState(() => Object.fromEntries(score.campos.map((c) => [c.id, ""])));
  const [ops, setOps] = useState(() => Object.fromEntries((score.opciones || []).map((o) => [o.id, false])));
  const [elec, setElec] = useState(() => Object.fromEntries((score.elegir || []).map((e) => [e.id, e.inicial])));   // listas: de un fármaco a otro
  const leer = (c) => {
    const t = val[c.id].trim().replace(",", ".");
    if (!t) return null;
    const n = /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
    return n >= c.min && n <= c.max ? n : NaN;
  };
  const datos = { ...elec, ...Object.fromEntries(score.campos.map((c) => [c.id, leer(c)])) };
  const faltan = score.campos.filter((c) => datos[c.id] === null).length;
  const listo = score.campos.every((c) => datos[c.id] !== null && !Number.isNaN(datos[c.id]));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {(score.elegir || []).map((e) => (
        <label key={e.id} style={{ display: "block" }}>
          <span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 4 }}>{e.label}</span>
          <select value={elec[e.id]} onChange={(ev) => { const v = ev.target.value; setElec((p) => ({ ...p, [e.id]: v })); }}
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", fontSize: 16, borderRadius: 8, color: "var(--texto)", background: "var(--superficie)", border: "0.5px solid var(--borde)" }}>
            {e.opciones.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
      ))}
      {score.campos.map((c) => {
        const malo = Number.isNaN(datos[c.id]);
        return (
          <label key={c.id} style={{ display: "block" }}>
            <span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 4 }}>{c.label}{c.unidad && ` (${c.unidad})`}</span>
            <input type="text" inputMode="decimal" autoComplete="off" value={val[c.id]} aria-invalid={malo} onChange={(e) => { const v = e.target.value; setVal((p) => ({ ...p, [c.id]: v })); }}
              style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", fontSize: 16, borderRadius: 8, color: "var(--texto)", background: "var(--superficie)", border: "0.5px solid " + (malo ? "var(--peligro)" : "var(--borde)") }} />
            {malo && <span style={{ display: "block", fontSize: "var(--fs-0)", color: "var(--peligro)", marginTop: 3 }}>Revisa el valor: se espera entre {coma(c.min)} y {coma(c.max)}</span>}
          </label>
        );
      })}
      {(score.opciones || []).map((o) => <Casilla key={o.id} activa={ops[o.id]} onClick={() => setOps((p) => ({ ...p, [o.id]: !p[o.id] }))}>{o.label}</Casilla>)}
      <div style={caja}>
        {listo ? (
          <>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--primario)" }}>{coma(score.calcular({ ...datos, ...ops }))}</div>
            <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)", marginTop: 2 }}>{score.interpretar(score.calcular({ ...datos, ...ops }), { ...datos, ...ops })}</div>
          </>
        ) : <div style={pendiente}>{faltan === 0 ? "Revisa los valores marcados" : faltan === 1 ? "Falta 1 dato" : `Faltan ${faltan} datos`}</div>}
      </div>
    </div>
  );
}

// Edad gestacional: por última regla o por una ecografía. El día del cálculo
// parte en hoy, con la fecha local del teléfono.
const hoyLocal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export function ScoreGestacion({ score }) {
  const [modo, setModo] = useState("fur");
  const [fecha, setFecha] = useState("");
  const [sem, setSem] = useState("");
  const [dias, setDias] = useState("");
  const [hoy, setHoy] = useState(hoyLocal);
  const entero = (t, max) => (/^\d{1,2}$/.test(t.trim()) && Number(t) <= max ? Number(t) : null);
  const s = entero(sem, 42), d = dias.trim() === "" ? 0 : entero(dias, 6);
  const falta = !fecha || !hoy || (modo === "eco" && (s === null || d === null));
  const r = falta ? null : score.calcular({ fecha, hoy, dias0: modo === "eco" ? s * 7 + d : 0 });
  const entrada = { width: "100%", boxSizing: "border-box", padding: "10px 12px", fontSize: 16, borderRadius: 8, color: "var(--texto)", background: "var(--superficie)", border: "0.5px solid var(--borde)" };
  const campo = (texto, input) => <label style={{ display: "block", flex: 1, minWidth: 0 }}><span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 4 }}>{texto}</span>{input}</label>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div role="radiogroup" aria-label="Forma de calcular" style={{ display: "flex", gap: 6 }}>
        {[["fur", "Última regla"], ["eco", "Ecografía"]].map(([id, t]) => (
          <button key={id} type="button" role="radio" aria-checked={modo === id} onClick={() => setModo(id)}
            style={{ flex: 1, padding: "9px 12px", fontSize: "var(--fs-2)", borderRadius: 8, cursor: "pointer", color: "var(--texto)", background: modo === id ? "var(--exito-bg)" : "var(--superficie)", border: "0.5px solid " + (modo === id ? "var(--exito)" : "var(--borde)") }}>{t}</button>
        ))}
      </div>
      {campo(modo === "fur" ? "Primer día de la última regla" : "Fecha de la ecografía", <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} style={entrada} />)}
      {modo === "eco" && (
        <div style={{ display: "flex", gap: 8 }}>
          {campo("Semanas ese día (0 a 42)", <input type="text" inputMode="numeric" autoComplete="off" value={sem} onChange={(e) => setSem(e.target.value)} style={entrada} />)}
          {campo("Días (0 a 6)", <input type="text" inputMode="numeric" autoComplete="off" value={dias} onChange={(e) => setDias(e.target.value)} style={entrada} />)}
        </div>
      )}
      {campo("Calcular al día", <input type="date" value={hoy} onChange={(e) => setHoy(e.target.value)} style={entrada} />)}
      <div style={caja}>
        {!r ? <div style={pendiente}>Completa los datos</div> : r.error ? <div style={{ ...pendiente, color: "var(--peligro)" }}>{r.error}</div> : (
          <>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--primario)" }}>{r.texto}</div>
            <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)", marginTop: 2 }}>Fecha probable de parto: {r.fpp}</div>
          </>
        )}
      </div>
    </div>
  );
}

// Dosis por peso (pediatría y urgencia). Redondea lo justo para poder medirlo en la jeringa y
// muestra siempre la regla usada, para que se pueda comprobar a mano.
const cifra = (v, decimales) => {
  const [ent, dec] = String(Number(v.toFixed(decimales))).split(".");
  return ent.replace(/\B(?=(\d{3})+$)/g, ".") + (dec ? "," + dec : "");
};
const enDosis = (v) => cifra(v, v < 1 ? 3 : v < 10 ? 2 : v < 100 ? 1 : 0);
const enML = (v) => cifra(v, v < 10 ? 2 : v < 100 ? 1 : 0);
const rango = (valores, f) => [...new Set(valores.map(f))].join(" a ");
const regla = (d) => d.infusion ? (d.infusion.length > 1 ? "Del inicio al máximo habitual" : "Dosis fija")
  : d.porKg == null ? "Dosis fija o por tramo de peso"
  : `${rango([].concat(d.porKg), (v) => cifra(v, 2))} ${d.unidad.replace("/h", "")}/kg${d.unidad.endsWith("/h") ? " por hora" : ""}${d.min ? `, mínimo ${cifra(d.min, 2)} ${d.unidad}` : ""}${d.max ? `, máximo ${cifra(d.max, 2)} ${d.unidad}` : ""}`;
export function ScoreDosis({ score }) {
  const [texto, setTexto] = useState("");
  const t = texto.trim().replace(",", ".");
  const n = /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  const kg = n >= score.pesoMin && n <= score.pesoMax ? n : null;
  const malo = t !== "" && kg === null;
  const chico = { fontSize: "var(--fs-0)", color: "var(--texto-ter)", lineHeight: 1.45 };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <label style={{ display: "block" }}>
        <span style={{ display: "block", fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto-sec)", marginBottom: 4 }}>Peso (kg)</span>
        <input type="text" inputMode="decimal" autoComplete="off" placeholder="Ej: 12,5" value={texto} aria-invalid={malo} onChange={(e) => setTexto(e.target.value)}
          style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", fontSize: 16, borderRadius: 8, color: "var(--texto)", background: "var(--superficie)", border: "0.5px solid " + (malo ? "var(--peligro)" : "var(--borde)") }} />
        {malo && <span style={{ display: "block", fontSize: "var(--fs-0)", color: "var(--peligro)", marginTop: 3 }}>Revisa el peso: se espera entre {score.pesoMin} y {score.pesoMax} kg</span>}
      </label>
      {kg === null ? <div style={{ ...caja, ...pendiente, marginTop: 0 }}>Escribe el peso para ver las dosis</div> : score.dosis.map((g) => (
        <section key={g.grupo}>
          <div style={{ fontSize: "var(--fs-1)", fontWeight: 700, color: "var(--primario)", margin: "8px 0 6px" }}>{g.grupo}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {g.items.map((d) => {
              const r = score.calcular(d, kg);
              return (
                <div key={d.nombre} style={{ border: "0.5px solid var(--borde)", borderRadius: 8, padding: "10px 12px", background: "var(--superficie)" }}>
                  <div style={{ fontSize: "var(--fs-2)", fontWeight: 600, color: "var(--texto)" }}>{d.nombre}</div>
                  <div style={{ fontSize: "var(--fs-1)", color: "var(--texto-sec)", marginTop: 1 }}>{d.via}</div>
                  {!r ? <div style={{ ...pendiente, marginTop: 5 }}>Solo desde {cifra(d.minKg, 1)} kg</div> : (
                    <div style={{ fontSize: 18, fontWeight: 700, color: "var(--texto)", margin: "5px 0 3px" }}>
                      {rango(r.valores, enDosis)} {d.infusion ? `${d.unidad}${d.porKilo ? "/kg" : ""}/min` : d.unidad.replace("/h", " por hora")}
                      {r.mL && <span style={{ color: "var(--primario)" }}> = {rango(r.mL, enML)} mL{(d.infusion || d.unidad.endsWith("/h")) && " por hora"}</span>}
                      {(r.tope || r.piso) && <span style={{ marginLeft: 8, padding: "2px 7px", borderRadius: 6, fontSize: "var(--fs-0)", fontWeight: 600, color: "var(--alerta)", border: "0.5px solid var(--alerta)", whiteSpace: "nowrap" }}>{r.tope ? "Dosis máxima" : "Dosis mínima"}</span>}
                    </div>
                  )}
                  <div style={chico}>{regla(d)}{d.solucion && `. Solución de ${d.solucion}`}</div>
                  {d.nota && <div style={{ ...chico, color: "var(--texto-sec)", marginTop: 2 }}>{d.nota}</div>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <div style={{ ...chico, color: "var(--texto-sec)", marginTop: 4 }}>Los mL dependen de la concentración: compárala con la de tu ampolla y confirma la dosis con otra persona antes de administrar.</div>
    </div>
  );
}
