// ============================================================
// SEGUIMIENTO — datos, esquemas de control y avisos
// Tablas: seguimiento_protocolos (las secciones), seguimiento_pacientes,
// seguimiento_avisos (migracion_v3.11.0.sql).
// ============================================================
import { supabase } from "./supabase";
import { mismoPaciente, listarCateteres, estadoCateter } from "./cateteres";

export const UNIDADES = [["dias", "días"], ["semanas", "semanas"], ["meses", "meses"], ["anios", "años"]];
const nombreUnidad = (u, n) => {
  const l = (UNIDADES.find((x) => x[0] === u) || [u, u])[1];
  return n === 1 ? { días: "día", semanas: "semana", meses: "mes", años: "año" }[l] || l : l;
};

// ─── Fechas (hora local; AAAA-MM-DD) ─────────────────────────────
export function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const partes = (s) => String(s || "").slice(0, 10).split("-").map(Number);
export function sumar(fecha, valor, unidad) {
  if (!fecha) return null;
  const [a, m, d] = partes(fecha), n = parseInt(valor) || 0;
  const f = new Date(Date.UTC(a, m - 1, d));
  if (unidad === "dias") f.setUTCDate(f.getUTCDate() + n);
  else if (unidad === "semanas") f.setUTCDate(f.getUTCDate() + n * 7);
  else if (unidad === "anios") f.setUTCFullYear(f.getUTCFullYear() + n);
  else {
    // Meses: el 31 de enero + 1 mes es el 28/29 de febrero, no el 3 de marzo.
    const dia = f.getUTCDate();
    f.setUTCDate(1); f.setUTCMonth(f.getUTCMonth() + n);
    const ultimo = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)).getUTCDate();
    f.setUTCDate(Math.min(dia, ultimo));
  }
  return f.toISOString().slice(0, 10);
}
export function diasEntre(desde, hasta) {
  const n = (s) => { const [a, m, d] = partes(s); return a && m && d ? Date.UTC(a, m - 1, d) / 86400000 : NaN; };
  return Math.round(n(hasta) - n(desde));
}
const mesesEntre = (desde, hasta) => diasEntre(desde, hasta) / 30.4375;
export const fmt = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—");

// ─── Esquemas por etapas ─────────────────────────────────────────
// esquema = [{ hasta_meses, valor, unidad }]: desde el ingreso al protocolo
// hasta el mes indicado, controlar cada valor/unidad. El último tramo puede no
// tener término. Sin esquema, vale el intervalo fijo de la sección.
const esquemaDe = (s) => (Array.isArray(s?.esquema) && s.esquema.length ? s.esquema : null);
// Holgura de 3 semanas: un control hecho unos días antes del cambio de tramo
// ya cuenta para el tramo siguiente.
const HOLGURA_MESES = 0.75;
export function tramoDe(seccion, inicio, desde) {
  const esq = esquemaDe(seccion);
  if (!esq) return { valor: seccion?.intervalo_valor || 3, unidad: seccion?.intervalo_unidad || "meses" };
  const m = inicio && desde ? mesesEntre(inicio, desde) : 0;
  return esq.find((t) => t.hasta_meses == null || t.hasta_meses === "" || m + HOLGURA_MESES < Number(t.hasta_meses)) || null;
}
// Próximo control desde un control (o desde el ingreso). null = terminó el esquema.
export function proximoControl(seccion, inicio, desde) {
  const t = tramoDe(seccion, inicio || desde, desde);
  return t ? sumar(desde, t.valor, t.unidad) : null;
}
const plazo = (m) => (m % 12 === 0 ? `${m / 12 === 1 ? "el primer año" : `el año ${m / 12}`}` : `el mes ${m}`);
export function describirIntervalo(s) {
  const esq = esquemaDe(s);
  if (!esq) return `Control cada ${s.intervalo_valor} ${nombreUnidad(s.intervalo_unidad, Number(s.intervalo_valor))}`;
  return "Control " + esq.map((t, i) => `${i ? "luego " : ""}cada ${t.valor} ${nombreUnidad(t.unidad, Number(t.valor))}${t.hasta_meses ? ` hasta ${plazo(Number(t.hasta_meses))}` : ""}`).join(", ");
}

export function estadoControl(p, seccion) {
  const prox = p.proximo_control;
  if (!prox) {
    if (esquemaDe(seccion) && p.ultimo_control) return { id: "termino", label: "Terminó el esquema", color: "var(--exito)", bg: "var(--exito-bg)", orden: 3, dias: null };
    return { id: "sinfecha", label: "Sin fecha", color: "var(--texto-ter)", bg: "var(--fondo-suave)", orden: 4, dias: null };
  }
  const d = diasEntre(hoyISO(), prox), aviso = Number(seccion?.aviso_dias ?? 14);
  if (d < 0) return { id: "atrasado", label: `Atrasado ${-d} d`, color: "var(--peligro)", bg: "var(--peligro-bg)", orden: 0, dias: d };
  if (d <= aviso) return { id: "proximo", label: d === 0 ? "Hoy" : `En ${d} d`, color: "var(--alerta)", bg: "var(--alerta-bg)", orden: 1, dias: d };
  return { id: "aldia", label: `En ${d} d`, color: "var(--exito)", bg: "var(--exito-bg)", orden: 2, dias: d };
}

// ─── Plantillas ──────────────────────────────────────────────────
// Puntos de partida editables. Cada una dice de dónde sale su esquema.
export const PLANTILLAS = [
  { nombre: "Vigilancia activa cáncer de próstata", icono: "prostata", intervalo_valor: 6, intervalo_unidad: "meses", aviso_dias: 30, esquema: null,
    descripcion: "PSA cada 6 meses y tacto rectal cada 12 meses; RM y biopsia según protocolo (guía EAU)." },
  { nombre: "Post prostatectomía radical", icono: "prostata", intervalo_valor: 6, intervalo_unidad: "meses", aviso_dias: 21,
    esquema: [{ hasta_meses: 36, valor: 6, unidad: "meses" }, { hasta_meses: null, valor: 12, unidad: "meses" }],
    descripcion: "PSA cada 6 meses por 3 años y luego anual (guía EAU). Se espera indetectable a los 2 meses de la cirugía." },
  { nombre: "Vigilancia activa seminoma", icono: "testiculo", intervalo_valor: 6, intervalo_unidad: "meses", aviso_dias: 21,
    esquema: [{ hasta_meses: 36, valor: 6, unidad: "meses" }, { hasta_meses: 60, valor: 12, unidad: "meses" }],
    descripcion: "Examen físico y marcadores (AFP, β-hCG, LDH) en cada control; TAC de abdomen y pelvis cada 6 meses los años 1–2 y luego a los 3 y 5 años. Esquema del protocolo de vigilancia activa del HBV: ajústalo al de tu centro." },
  { nombre: "Vigilancia activa no seminoma", icono: "testiculo", intervalo_valor: 3, intervalo_unidad: "meses", aviso_dias: 21,
    esquema: [{ hasta_meses: 24, valor: 3, unidad: "meses" }, { hasta_meses: 48, valor: 6, unidad: "meses" }, { hasta_meses: 60, valor: 12, unidad: "meses" }],
    descripcion: "Examen físico y marcadores en cada control; Rx de tórax cada 6 meses los años 1–2; TAC cada 6 meses los años 1–2 y luego anual hasta el año 5. Esquema del protocolo de vigilancia activa del HBV: ajústalo al de tu centro." },
  { nombre: "Post RTU vesical, riesgo bajo", icono: "vejiga", intervalo_valor: 3, intervalo_unidad: "meses", aviso_dias: 21,
    esquema: [{ hasta_meses: 3, valor: 3, unidad: "meses" }, { hasta_meses: 12, valor: 9, unidad: "meses" }, { hasta_meses: 60, valor: 12, unidad: "meses" }],
    descripcion: "Cistoscopía a los 3 meses, 9 meses después y luego anual hasta los 5 años (guía EAU)." },
  { nombre: "Post RTU vesical, riesgo intermedio", icono: "vejiga", intervalo_valor: 3, intervalo_unidad: "meses", aviso_dias: 21,
    esquema: [{ hasta_meses: 3, valor: 3, unidad: "meses" }, { hasta_meses: 24, valor: 6, unidad: "meses" }, { hasta_meses: 120, valor: 12, unidad: "meses" }],
    descripcion: "Cistoscopía a los 3 meses, cada 6 meses por 2 años y luego anual (guía EAU)." },
  { nombre: "Post RTU vesical, riesgo alto", icono: "vejiga", intervalo_valor: 3, intervalo_unidad: "meses", aviso_dias: 21,
    esquema: [{ hasta_meses: 24, valor: 3, unidad: "meses" }, { hasta_meses: 60, valor: 6, unidad: "meses" }, { hasta_meses: null, valor: 12, unidad: "meses" }],
    descripcion: "Cistoscopía y citología cada 3 meses por 2 años, cada 6 meses hasta los 5 años y luego anual de por vida (guía EAU)." },
  { nombre: "Control de litiasis", icono: "litiasis", intervalo_valor: 6, intervalo_unidad: "meses", aviso_dias: 30, esquema: null,
    descripcion: "Imagen de control y estudio metabólico." },
];

// ─── Base de datos ───────────────────────────────────────────────
const esEquipo = (c) => !!c && c !== "personal";
const delContexto = (q, userId, contexto) => (esEquipo(contexto) ? q.eq("equipo_id", contexto) : q.eq("user_id", userId).is("equipo_id", null));
// Columnas de la v3.11.0. Si la migración no está, se guarda sin ellas.
const NUEVAS = ["icono", "esquema", "avisos", "fecha_inicio"];
const faltaColumna = (e) => /column|schema cache/i.test(String(e?.message || "")) && NUEVAS.some((c) => String(e.message).includes(c));
let _avisoMigracion = false;
export const faltaMigracion = () => _avisoMigracion;

async function escribir(tabla, payload, id) {
  const hacer = (p) => (id ? supabase.from(tabla).update(p).eq("id", id) : supabase.from(tabla).insert(p)).select().single();
  let { data, error } = await hacer(payload);
  if (error && faltaColumna(error)) {
    _avisoMigracion = true;
    const sin = Object.fromEntries(Object.entries(payload).filter(([k]) => !NUEVAS.includes(k)));
    ({ data, error } = await hacer(sin));
  }
  if (error) throw error;
  return data;
}

export async function cargarSeguimiento(userId, contexto) {
  const [pr, pa] = await Promise.all([
    delContexto(supabase.from("seguimiento_protocolos").select("*"), userId, contexto).order("nombre"),
    delContexto(supabase.from("seguimiento_pacientes").select("*"), userId, contexto),
  ]);
  if (pr.error) throw pr.error;
  if (pa.error) throw pa.error;
  return { secciones: pr.data || [], pacientes: pa.data || [] };
}

export async function guardarSeccion(f, userId, contexto) {
  const payload = {
    user_id: f.user_id || userId,
    equipo_id: esEquipo(contexto) ? contexto : null,
    nombre: f.nombre.trim(),
    descripcion: f.descripcion?.trim() || null,
    intervalo_valor: parseInt(f.esquema?.[0]?.valor ?? f.intervalo_valor) || 3,
    intervalo_unidad: f.esquema?.[0]?.unidad || f.intervalo_unidad || "meses",
    aviso_dias: parseInt(f.aviso_dias) >= 0 ? parseInt(f.aviso_dias) : 14,
    color: f.color || "azul",
    icono: f.icono || "general",
    esquema: Array.isArray(f.esquema) && f.esquema.length ? f.esquema.map((t) => ({ hasta_meses: t.hasta_meses === "" || t.hasta_meses == null ? null : parseInt(t.hasta_meses), valor: parseInt(t.valor) || 1, unidad: t.unidad || "meses" })) : null,
    avisos: f.avisos === "interesados" ? "interesados" : "equipo",
  };
  if (f.id) delete payload.user_id;   // el creador no cambia al editar
  return escribir("seguimiento_protocolos", payload, f.id);
}

export async function eliminarSeccion(id) {
  const a = await supabase.from("seguimiento_pacientes").delete().eq("protocolo_id", id);
  if (a.error) throw a.error;
  const b = await supabase.from("seguimiento_protocolos").delete().eq("id", id);
  if (b.error) throw b.error;
}

export async function guardarPacienteSeg(f, userId, contexto) {
  const payload = {
    user_id: f.user_id || userId,
    equipo_id: esEquipo(contexto) ? contexto : null,
    protocolo_id: f.protocolo_id,
    paciente: f.paciente?.trim() || null,
    ficha_clinica: f.ficha_clinica?.trim() || null,
    rut: f.rut?.trim() || null,
    edad: f.edad !== "" && f.edad != null ? parseInt(f.edad) : null,
    sexo: f.sexo || null,
    diagnostico: f.diagnostico?.trim() || null,
    hallazgos: f.hallazgos?.trim() || null,
    notas: f.notas?.trim() || null,
    fecha_inicio: f.fecha_inicio || null,
    ultimo_control: f.ultimo_control || null,
    proximo_control: f.proximo_control || null,
    estado: f.estado || "activo",
    texto_extraido: f.texto_extraido?.trim() || null,
  };
  if (f.id) delete payload.user_id;
  return escribir("seguimiento_pacientes", payload, f.id);
}

// Registra un control: fecha, próximo según el esquema y, si hay, hallazgos
// nuevos al comienzo (los anteriores se conservan).
export async function registrarControl(p, seccion, fecha, hallazgos) {
  const cambios = { ultimo_control: fecha, proximo_control: proximoControl(seccion, p.fecha_inicio || p.ultimo_control || fecha, fecha) };
  if (hallazgos) cambios.hallazgos = `${fmt(fecha)}: ${hallazgos}${p.hallazgos ? `\n${p.hallazgos}` : ""}`.slice(0, 2000);
  const { data, error } = await supabase.from("seguimiento_pacientes").update(cambios).eq("id", p.id).select().single();
  if (error) throw error;
  return data;
}

export async function eliminarPacienteSeg(id) {
  const { error } = await supabase.from("seguimiento_pacientes").delete().eq("id", id);
  if (error) throw error;
}

// ─── Avisos por persona ──────────────────────────────────────────
// seccion = id de la sección, o "cateteres:<equipo|personal>".
export const claveCateteres = (contexto) => `cateteres:${esEquipo(contexto) ? contexto : "personal"}`;
export async function leerAvisos(userId) {
  const { data, error } = await supabase.from("seguimiento_avisos").select("seccion, activo").eq("user_id", userId);
  if (error) return { ok: false, mapa: {} };
  return { ok: true, mapa: Object.fromEntries((data || []).map((r) => [r.seccion, r.activo])) };
}
export async function ponerAviso(userId, seccion, activo) {
  const { error } = await supabase.from("seguimiento_avisos").upsert({ user_id: userId, seccion: String(seccion), activo, updated_at: new Date().toISOString() }, { onConflict: "user_id,seccion" });
  return { ok: !error, error: error?.message };
}
// ¿A esta persona le llegan los avisos? Lo que marcó manda; si no marcó nada,
// en el equipo depende de la sección y en la lista personal, sí.
export function recibeAvisos(mapa, seccion, { contexto, modo = "equipo" } = {}) {
  const v = mapa[String(seccion)];
  if (v === true || v === false) return v;
  return !esEquipo(contexto) || modo !== "interesados";
}

// ─── Cuántos hay atrasados (para el menú) ────────────────────────
export async function contarAtrasados(userId, contexto) {
  let n = 0;
  try {
    const s = await cargarSeguimiento(userId, contexto);
    const porId = new Map(s.secciones.map((x) => [x.id, x]));
    n += s.pacientes.filter((p) => p.estado === "activo" && porId.has(p.protocolo_id) && estadoControl(p, porId.get(p.protocolo_id)).id === "atrasado").length;
  } catch { /* sin tabla */ }
  const c = await listarCateteres(userId, contexto);
  if (c.ok) n += c.cateteres.filter((x) => estadoCateter(x).nivel === "rojo").length;
  return n;
}

// ─── Una evolución de un paciente en seguimiento ─────────────────
// Si el texto corresponde a un control de su sección, propone registrarlo con
// los hallazgos. Nunca escribe sin confirmación: una hospitalización por otra
// causa no debe correr el calendario del protocolo.
async function leerControl(texto, secciones) {
  const res = await fetch(import.meta.env.VITE_CHAT_FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 400,
      system: "Eres un asistente de urología que clasifica notas clínicas. Respondes solo con JSON válido.",
      messages: [{ role: "user", content: `El paciente está en estos seguimientos: ${secciones.map((s, i) => `[${i}] ${s.nombre}${s.descripcion ? ` (${s.descripcion})` : ""}`).join("; ")}.

¿La nota siguiente documenta un control o un examen propio de alguno de esos seguimientos (por ejemplo PSA, marcadores, cistoscopía, imagen de control)? Una hospitalización o evolución por otra causa NO cuenta.

Responde: {"indice": número o null, "hallazgos": "resultado relevante para el seguimiento en una frase, sin datos identificatorios, o null"}

Nota:
${String(texto).slice(0, 6000)}` }],
    }),
  });
  const data = await res.json();
  const t = (data.content?.find((b) => b.type === "text")?.text || "").replace(/```json|```/g, "").trim();
  return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
}

export async function proponerDesdeTexto({ paciente, texto, fecha, userId, contexto, confirmar, avisar }) {
  if (!paciente || !texto || String(texto).trim().length < 30) return;
  let datos;
  try { datos = await cargarSeguimiento(userId, contexto); } catch { return; }
  const suyos = datos.pacientes.filter((p) => p.estado === "activo" && mismoPaciente({ iniciales: p.paciente, rut: p.rut, ficha_clinica: p.ficha_clinica }, paciente));
  if (!suyos.length) return;
  const secciones = suyos.map((p) => datos.secciones.find((s) => s.id === p.protocolo_id)).filter(Boolean);
  if (!secciones.length) return;
  let r;
  try { r = await leerControl(texto, secciones); } catch { return; }
  const s = Number.isInteger(r?.indice) ? secciones[r.indice] : null;
  if (!s) return;
  const p = suyos.find((x) => x.protocolo_id === s.id);
  const prox = proximoControl(s, p.fecha_inicio || p.ultimo_control || fecha, fecha);
  const hall = r.hallazgos && r.hallazgos !== "null" ? String(r.hallazgos).slice(0, 300) : "";
  const ok = await confirmar(`${p.paciente || "Este paciente"} está en «${s.nombre}».\n\n¿Registrar esta evolución como control del ${fmt(fecha)}?${hall ? `\nHallazgos: ${hall}` : ""}\n${prox ? `El próximo quedaría para el ${fmt(prox)}.` : "Con este control termina el esquema."}`, { confirmar: "Sí, registrar" });
  if (!ok) return;
  try { await registrarControl(p, s, fecha, hall); avisar(`✓ Control registrado en ${s.nombre}`); }
  catch (e) { avisar(`⚠️ No se pudo registrar el control: ${e.message || e}`); }
}

// ─── Resumen para el chat ────────────────────────────────────────
export async function resumenSeguimientoParaIA(userId, contexto) {
  try {
    const { secciones, pacientes } = await cargarSeguimiento(userId, contexto);
    const activos = pacientes.filter((p) => p.estado === "activo");
    if (!secciones.length || !activos.length) return "";
    const lineas = ["PACIENTES EN SEGUIMIENTO (datos reales del usuario):"];
    let atrasados = 0;
    secciones.forEach((s) => {
      const suyos = activos.filter((x) => x.protocolo_id === s.id);
      if (!suyos.length) return;
      lineas.push(`\n• Sección "${s.nombre}" (${describirIntervalo(s).toLowerCase()}) — ${suyos.length} paciente(s):`);
      suyos.sort((a, b) => (a.proximo_control || "9999").localeCompare(b.proximo_control || "9999")).forEach((p) => {
        const e = estadoControl(p, s);
        if (e.id === "atrasado") atrasados++;
        lineas.push(`   - ${p.paciente || "Sin nombre"}${p.edad ? `, ${p.edad}a` : ""}${p.ficha_clinica ? ` (FC ${p.ficha_clinica})` : ""}: ${p.diagnostico || "sin diagnóstico registrado"}. Último control ${fmt(p.ultimo_control)}, próximo ${fmt(p.proximo_control)} → ${e.label}.` + (p.hallazgos ? ` Hallazgos: ${p.hallazgos.slice(0, 300)}` : ""));
      });
    });
    if (atrasados) lineas.push(`\nHay ${atrasados} paciente(s) con el control ATRASADO.`);
    return lineas.join("\n");
  } catch { return ""; }
}
