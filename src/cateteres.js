// ============================================================
// CATÉTERES — quién tiene un catéter puesto y desde cuándo
// Tabla: public.cateteres (migracion_v3.9.0.sql)
//
// El problema de estas listas es que nadie registra el retiro: al año todos
// aparecen vencidos y dejan de servir. Por eso el logbook propone el ingreso
// y el retiro al guardar la cirugía, y aquí solo se confirma.
// ============================================================
import { supabase } from "./supabase";

export const TIPOS_CATETER = [["jj", "Doble J"], ["nefro", "Nefrostomía"], ["cisto", "Cistostomía"], ["foley", "Sonda Foley"]];
export const LADOS_CATETER = ["Derecho", "Izquierdo", "Bilateral"];
export const CON_LADO = ["jj", "nefro"];
// Sin fecha de retiro definida: al día hasta los 30 días, vencido después de los 90.
export const DIAS_AL_DIA = 30;
export const DIAS_MAXIMO = 90;
// Con fecha de retiro definida: avisa desde una semana antes.
export const DIAS_AVISO = 7;

const sinTildes = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
// Días de calendario entre dos fechas AAAA-MM-DD (sin horas, para que el cambio
// de horario no sume ni reste un día).
export function diasEntre(desde, hasta) {
  const n = (s) => { const [a, m, d] = String(s || "").slice(0, 10).split("-").map(Number); return a && m && d ? Date.UTC(a, m - 1, d) / 86400000 : NaN; };
  return Math.round(n(hasta) - n(desde));
}
export function sumarDias(fecha, dias) {
  const [a, m, d] = String(fecha).slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}
export const fechaCL = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "");

export function nombreCateter(c) {
  const tipo = (TIPOS_CATETER.find(([id]) => id === c.tipo) || [, "Catéter"])[1];
  if (!CON_LADO.includes(c.tipo) || !c.lado) return tipo;
  const fem = c.tipo === "nefro";
  return `${tipo} ${c.lado === "Bilateral" ? "bilateral" : c.lado.toLowerCase().replace(/o$/, fem ? "a" : "o")}`;
}

// { nivel: "verde" | "ambar" | "rojo", dias, faltan }
export function estadoCateter(c, hoy = hoyISO()) {
  const dias = diasEntre(c.fecha_instalacion, hoy);
  if (c.fecha_prevista) {
    const faltan = diasEntre(hoy, c.fecha_prevista);
    return { nivel: faltan < 0 ? "rojo" : faltan <= DIAS_AVISO ? "ambar" : "verde", dias, faltan };
  }
  return { nivel: dias > DIAS_MAXIMO ? "rojo" : dias > DIAS_AL_DIA ? "ambar" : "verde", dias, faltan: null };
}

// ─── ¿Es la misma persona? ────────────────────────────────────────
// Manda el RUT, después la ficha. Por nombre, uno debe contener al otro: dos
// nombres en común no bastan ("Juan Carlos Soto" y "Juan Carlos Vera").
const limpio = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const palabras = (s) => sinTildes(s).replace(/[.,]/g, " ").split(/\s+/).filter((t) => t.length >= 2);
export function mismoPaciente(a, b) {
  if (limpio(a.rut) && limpio(b.rut)) return limpio(a.rut) === limpio(b.rut);
  if (limpio(a.ficha_clinica) && limpio(b.ficha_clinica)) return limpio(a.ficha_clinica) === limpio(b.ficha_clinica);
  const pa = [...new Set(palabras(a.iniciales))], pb = new Set(palabras(b.iniciales));
  if (pa.length >= 2 && pb.size >= 2) {
    const comunes = pa.filter((t) => pb.has(t)).length;
    return comunes >= 2 && comunes === Math.min(pa.length, pb.size);
  }
  const x = limpio(sinTildes(a.iniciales));
  return x.length >= 3 && x === limpio(sinTildes(b.iniciales));
}
const ladoCompatible = (a, b) => !a || !b || a === "Bilateral" || b === "Bilateral" || a === b;

// ─── Base de datos ────────────────────────────────────────────────
const delContexto = (q, userId, contexto) => (contexto && contexto !== "personal" ? q.eq("equipo_id", contexto) : q.is("equipo_id", null).eq("creado_por", userId));
export const faltaTabla = (e) => {
  const m = String(e?.message || e || "");
  return e?.code === "42P01" || e?.code === "PGRST205" || /cateteres.*(does not exist|schema cache)|schema cache.*cateteres/i.test(m);
};
const avisarCambio = () => { _activos.clear(); try { window.dispatchEvent(new Event("uro-cateteres")); } catch {} };

export async function listarCateteres(userId, contexto, { archivados = false } = {}) {
  try {
    let q = delContexto(supabase.from("cateteres").select("*"), userId, contexto);
    q = archivados
      ? q.in("cierre", ["retirado", "recambio", "otro"]).order("fecha_cierre", { ascending: false, nullsFirst: false }).limit(300)
      : q.is("cierre", null).order("fecha_instalacion", { ascending: true });
    const { data, error } = await q;
    if (error) return { ok: false, error: error.message, sinTabla: faltaTabla(error) };
    return { ok: true, cateteres: data || [] };
  } catch (e) { return { ok: false, error: e.message }; }
}

// Activos con memoria de un minuto: los usan la ficha del paciente y el submenú,
// que se abren muchas veces seguidas.
const _activos = new Map();
export async function activosEnMemoria(userId, contexto) {
  const k = `${userId}|${contexto}`, v = _activos.get(k);
  if (v && Date.now() - v.en < 60000) return v.p;
  const p = listarCateteres(userId, contexto).then((r) => (r.ok ? r.cateteres : null));
  _activos.set(k, { en: Date.now(), p });
  return p;
}

const CAMPOS = ["equipo_id", "iniciales", "rut", "ficha_clinica", "tipo", "lado", "fecha_instalacion", "fecha_prevista", "nota", "logbook_id", "cierre", "fecha_cierre", "cerrado_por"];
const soloCampos = (d) => Object.fromEntries(CAMPOS.filter((k) => k in d).map((k) => [k, d[k] === "" || d[k] === undefined ? null : d[k]]));

export async function crearCateter(datos, userId, contexto) {
  try {
    const fila = { ...soloCampos(datos), creado_por: userId, equipo_id: contexto && contexto !== "personal" ? contexto : null };
    const { data, error } = await supabase.from("cateteres").insert(fila).select().single();
    if (error) return { ok: false, error: error.message, sinTabla: faltaTabla(error) };
    avisarCambio();
    return { ok: true, cateter: data };
  } catch (e) { return { ok: false, error: e.message }; }
}
export async function actualizarCateter(id, datos) {
  try {
    const { data, error } = await supabase.from("cateteres").update(soloCampos(datos)).eq("id", id).select().single();
    if (error) return { ok: false, error: error.message };
    avisarCambio();
    return { ok: true, cateter: data };
  } catch (e) { return { ok: false, error: e.message }; }
}
export async function eliminarCateter(id) {
  try {
    const { error } = await supabase.from("cateteres").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    avisarCambio();
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}
export async function obtenerCateter(id) {
  try { const { data } = await supabase.from("cateteres").select("*").eq("id", id).maybeSingle(); return data || null; } catch { return null; }
}
export const cerrarCateter = (id, cierre, fecha, userId) => actualizarCateter(id, { cierre, fecha_cierre: fecha || null, cerrado_por: userId });

// ─── Leer el catéter de una cirugía ───────────────────────────────
const RE_TIPO = {
  jj: /\bdoble\s*j\b|\bjj\b|\bdj\b|\bpig\s*tails?\b|\bdouble\s*j\b|\bstents?\b|\bcateter(es)?\s+ureteral(es)?\b/,
  nefro: /\bnefrostomias?\b/,
  cisto: /\bcistostomias?\b/,
};
// En la técnica, "catéter ureteral" suele ser el de trabajo, que se saca al terminar.
const RE_JJ_TECNICA = /\bdoble\s*j\b|\bjj\b|\bdj\b|\bpig\s*tails?\b|\bdouble\s*j\b|\bstents?\b/;
// "Retiro de JJ en 2 semanas": todavía lo tiene puesto.
const RE_A_FUTURO = /\b(en|a las|tras|luego de)\s+\d+|\b\d+\s*(a|-)?\s*\d*\s*(dias|semanas|sem|meses)\b|\b(program|pendiente|planific|citar|para)\w*/;
const RE_PONE = /\b(re)?(instal|coloc|posicion|inser|ascien|ascend|avanz)\w*|\bdej(a|o|an|ado|ando|ar)\b|\bqueda(n|ndo)?\b|\b(re)?cambi(o|a|os|ar|ado)\b|\bponer?\b/g;
const RE_SACA = /\b(retir|extra[ec]|extrai|remoc|remuev|remov)\w*/g;
const RE_NIEGA = /\bno\s+(se\s+)?(deja|instala|coloca|requiere|queda|pone|fue)|\bsin\s+(necesidad|dejar|instalar|colocar|cateter|doble|jj|pig|stent|nefrost|cistost)/;
const RE_YA_TENIA = /\b(portador|usuari|previ[oa]|antigu|in situ)\w*/;
const ultimo = (re, s) => { let m, u = null; re.lastIndex = 0; while ((m = re.exec(s))) u = m; re.lastIndex = 0; return u; };
const primero = (re, s) => { re.lastIndex = 0; const m = re.exec(s); re.lastIndex = 0; return m; };

// Qué dice un texto sobre un tipo de catéter: { pone, saca, lado }
function leerTexto(texto, tipo, re = RE_TIPO[tipo]) {
  const r = { pone: false, saca: false, lado: "" };
  // "Se retira guía y se deja JJ" son dos acciones: se lee por trozos.
  const trozos = sinTildes(texto).split(/([.;\n+,/]|\s[ye]\s)/);
  let heredado = "";
  for (let i = 0; i < trozos.length; i += 2) {
    const t = trozos[i], m = t.match(re);
    const accionSuelta = ultimo(RE_SACA, t) ? "saca" : ultimo(RE_PONE, t) ? "pone" : "";
    if (!m) {
      // "Se retira JJ y se instala uno nuevo"
      if (r.saca && /\b(instala|deja|coloca)\w*\s+(otr[oa]|un[oa]?\s+nuev[oa]|nuev[oa])\b/.test(t)) r.pone = true;
      heredado = accionSuelta;
      continue;
    }
    const antes = t.slice(0, m.index), despues = t.slice(m.index);
    if (RE_NIEGA.test(t)) { heredado = ""; continue; }
    const s = ultimo(RE_SACA, antes), p = ultimo(RE_PONE, antes);
    let accion = s || p ? ((s?.index ?? -1) > (p?.index ?? -1) ? "saca" : "pone") : "";
    if (!accion) { const s2 = primero(RE_SACA, despues), p2 = primero(RE_PONE, despues); if (s2 || p2) accion = (s2?.index ?? 1e9) < (p2?.index ?? 1e9) ? "saca" : "pone"; }
    // "Retiro de sonda y JJ": el verbo quedó en el trozo anterior.
    if (!accion && i > 0 && /^\s[ye]\s$/.test(trozos[i - 1])) accion = heredado;
    if (!accion && RE_YA_TENIA.test(t)) { heredado = ""; continue; }
    if (accion === "pone" && RE_YA_TENIA.test(t) && !p) { heredado = ""; continue; }
    if (/\b(re)?cambio\b/.test(t)) { r.pone = r.saca = true; }
    else if (accion === "saca" && RE_A_FUTURO.test(t)) r.pone = true;
    else if (accion === "saca") r.saca = true;
    else r.pone = true;
    heredado = accion;
    const bi = /\bbilateral|ambos\b/.test(t), d = /\b(derech[oa]|der)\b/.test(t), z = /\b(izquierd[oa]|izq)\b/.test(t);
    if (bi || (d && z)) r.lado = "Bilateral"; else if (d) r.lado = "Derecho"; else if (z) r.lado = "Izquierdo";
  }
  return r;
}
const ladoRegistro = (l) => (/^der/i.test(l || "") ? "Derecho" : /^izq/i.test(l || "") ? "Izquierdo" : /^bil/i.test(l || "") ? "Bilateral" : "");

// Catéteres que una cirugía puso o sacó. El doble J se busca en todo el texto;
// nefrostomía y cistostomía solo en el nombre del procedimiento, porque en la
// técnica se nombran como acceso y preguntarían de más.
export function leerCateteres(reg) {
  const nombre = [...new Set([reg.procedimiento, reg.intervencion].filter(Boolean).map((x) => x.trim()))].join(". ");
  return Object.keys(RE_TIPO).map((tipo) => {
    const n = leerTexto(nombre, tipo);
    let { pone, saca, lado } = n;
    if (tipo === "jj" && !(n.pone || n.saca)) {
      const t = leerTexto([reg.tecnica, reg.observaciones].filter(Boolean).join(". "), tipo, RE_JJ_TECNICA);
      pone = t.pone; saca = t.saca; lado = t.lado;
    } else if (tipo === "jj" && n.saca && !n.pone) {
      // "Retiro de JJ + URS" que en la técnica deja uno nuevo.
      const t = leerTexto([reg.tecnica, reg.observaciones].filter(Boolean).join(". "), tipo, RE_JJ_TECNICA);
      if (t.pone) { pone = true; lado = t.lado || lado; }
    }
    return { tipo, pone, saca, lado: CON_LADO.includes(tipo) ? lado || ladoRegistro(reg.lateralidad) : "" };
  }).filter((x) => x.pone || x.saca);
}

const identificado = (r) => !!(limpio(r.rut) || limpio(r.ficha_clinica) || limpio(sinTildes(r.iniciales)).length >= 2);

// Al guardar una cirugía: propone agregar el catéter que quedó, o cerrar el que
// se retiró. No hace nada si la migración no está, si no hay con qué identificar
// al paciente, o si un compañero ya registró el mismo catéter.
export async function proponerDesdeCirugia({ datos, logbookId, userId, contexto, nombreLista, confirmar, avisar }) {
  const hallados = leerCateteres(datos);
  if (!hallados.length || !identificado(datos) || !datos.fecha) return;
  const r = await listarCateteres(userId, contexto);
  if (!r.ok) return;
  const quien = datos.iniciales || "el paciente";
  for (const h of hallados) {
    const suyos = r.cateteres.filter((c) => c.tipo === h.tipo && mismoPaciente(c, datos) && ladoCompatible(c.lado, h.lado));
    const anteriores = suyos.filter((c) => diasEntre(c.fecha_instalacion, datos.fecha) > 1);
    const nuevo = { ...h, iniciales: datos.iniciales || "Sin nombre", rut: datos.rut, ficha_clinica: datos.ficha_clinica, fecha_instalacion: datos.fecha, logbook_id: logbookId ? String(logbookId) : null };
    if (h.pone) {
      if (suyos.some((c) => Math.abs(diasEntre(c.fecha_instalacion, datos.fecha)) <= 1)) continue;
      const pregunta = `¿${quien} queda con ${nombreCateter(h).toLowerCase().replace("doble j", "doble J")}?\n\nSe agrega a Catéteres (${nombreLista}) para controlar cuándo retirarlo.${anteriores.length ? `\nEl anterior, del ${fechaCL(anteriores[0].fecha_instalacion)}, queda como recambiado.` : ""}`;
      if (!(await confirmar(pregunta, { confirmar: "Sí, agregar" }))) continue;
      const c = await crearCateter(nuevo, userId, contexto);
      if (!c.ok) { avisar(`⚠️ No se pudo agregar el catéter: ${c.error}`); continue; }
      for (const a of anteriores) await cerrarCateter(a.id, "recambio", datos.fecha, userId);
      avisar(`✓ ${nombreCateter(h)} agregado a Catéteres`);
    } else if (anteriores.length) {
      const a = anteriores[0];
      if (!(await confirmar(`¿Se retiró ${a.tipo === "nefro" || a.tipo === "cisto" ? "la" : "el"} ${nombreCateter(a).toLowerCase().replace("doble j", "doble J")} de ${a.iniciales}, del ${fechaCL(a.fecha_instalacion)}?`, { confirmar: "Sí, se retiró" }))) continue;
      let mal = "";
      for (const x of anteriores) { const c = await cerrarCateter(x.id, "retirado", datos.fecha, userId); if (!c.ok) mal = c.error; }
      avisar(mal ? `⚠️ No se pudo cerrar el catéter: ${mal}` : "✓ Catéter marcado como retirado");
    }
  }
}

// ─── Cirugías de mi logbook ───────────────────────────────────────
async function leerLogbook(userId, columnas) {
  const filas = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await supabase.from("logbook_cirugias").select(columnas).eq("user_id", userId).order("fecha", { ascending: true }).order("id", { ascending: true }).range(i, i + 999);
    if (error) throw error;
    filas.push(...(data || []));
    if (!data || data.length < 1000) return filas;
  }
}

// Catéteres que el logbook dice que se pusieron y no tienen retiro posterior ni
// están ya en la lista. Son preguntas, no datos: cada uno se confirma a mano.
export async function buscarEnLogbook(userId, contexto) {
  try {
    const regs = await leerLogbook(userId, "id, fecha, iniciales, rut, ficha_clinica, procedimiento, intervencion, lateralidad, tecnica, observaciones");
    const { data: previos, error } = await delContexto(supabase.from("cateteres").select("*"), userId, contexto);
    if (error) return { ok: false, error: error.message, sinTabla: faltaTabla(error) };
    const leidos = regs.filter((r) => r.fecha).map((r) => ({ r, c: leerCateteres(r) })).filter((x) => x.c.length);
    const candidatos = [];
    let sinNombre = 0;
    leidos.forEach(({ r, c }, i) => c.filter((x) => x.pone).forEach((x) => {
      if (!identificado(r)) { sinNombre++; return; }
      const yaEsta = (previos || []).some((p) => p.tipo === x.tipo && (p.logbook_id === String(r.id) || (mismoPaciente(p, r) && ladoCompatible(p.lado, x.lado) && Math.abs(diasEntre(p.fecha_instalacion, r.fecha)) <= 1)));
      const resuelto = leidos.slice(i + 1).some((y) => y.r.fecha >= r.fecha && mismoPaciente(y.r, r) && y.c.some((z) => z.tipo === x.tipo && ladoCompatible(z.lado, x.lado) && (z.saca || y.r.fecha > r.fecha)));
      if (!yaEsta && !resuelto) candidatos.push({ ...x, iniciales: r.iniciales || "Sin nombre", rut: r.rut, ficha_clinica: r.ficha_clinica, fecha_instalacion: String(r.fecha).slice(0, 10), logbook_id: String(r.id), procedimiento: r.procedimiento });
    }));
    return { ok: true, candidatos, sinNombre };
  } catch (e) { return { ok: false, error: e.message || String(e), sinTabla: faltaTabla(e) }; }
}

// Cirugías del paciente en mi logbook, para el resumen del caso.
export async function cirugiasDelPaciente(userId, paciente) {
  try {
    const regs = await leerLogbook(userId, "id, fecha, iniciales, rut, ficha_clinica, procedimiento, lateralidad, rol");
    return regs.filter((r) => mismoPaciente(r, paciente));
  } catch { return []; }
}
