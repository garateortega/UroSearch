// ============================================================
// TURNO DE URGENCIA (datos y textos)
// Pacientes que ve el turno, los que van a pabellón y la entrega de turno.
// Tablas: turno_pacientes y turno_entregas (supabase/turno-urgencia.sql).
// Aparece en las especialidades cuyo pack trae `turno: true`.
// ============================================================
import { supabase } from "./supabase";
import { packDelUsuario } from "./packs";

export const tieneTurno = (usuario) => !!packDelUsuario(usuario).turno;

// [id, etiqueta, título en la entrega]. El orden es el de la lista.
export const CONDUCTAS = [
  ["pabellon", "🔪 Va a pabellón", "VAN A PABELLÓN"],
  ["evaluacion", "🔎 En evaluación", "EN EVALUACIÓN"],
  ["observacion", "👁 En observación", "EN OBSERVACIÓN"],
  ["operado", "✅ Operado", "OPERADOS"],
  ["hospitalizado", "🛏 Hospitalizado", "HOSPITALIZADOS"],
  ["alta", "🏠 Alta", "ALTAS"],
];
export const PRIORIDADES = [["inmediata", "Inmediata", "peligro"], ["urgente", "Urgente", "alerta"], ["puede_esperar", "Puede esperar", "exito"]];
const nombrePrioridad = (id) => PRIORIDADES.find((p) => p[0] === id)?.[1] || "";

// Lo que se revisa antes de llevarlo a pabellón. Los ids se guardan en la base.
export const PREPARACION = [
  ["consentimiento", "Consentimiento firmado"], ["ayuno", "Ayuno confirmado"], ["anestesia", "Evaluado por anestesia"],
  ["examenes", "Exámenes revisados"], ["sangre", "Grupo sanguíneo y reserva de sangre"], ["antibiotico", "Profilaxis antibiótica indicada"],
  ["sitio", "Sitio y lado marcados"], ["cama", "Cama postoperatoria coordinada"], ["pabellon", "Pabellón avisado"],
];
export const faltaPreparacion = (p) => PREPARACION.filter(([id]) => !p.preparacion?.[id]).map(([, n]) => n);

const pad = (n) => String(n).padStart(2, "0");
export const fechaLocal = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const sumarDias = (n, d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() + n); return fechaLocal(x); };
export const fechaCorta = (f) => (f ? f.split("-").reverse().slice(0, 2).join("/") : "");
export const fechaHora = (iso) => { const d = new Date(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };

// Antes de las 14 h se entrega la noche que empezó ayer; después, el día de hoy.
export function turnoSugerido(d = new Date()) {
  const noche = d.getHours() < 14;
  return `${noche ? "Noche" : "Día"} del ${(noche ? sumarDias(-1, d) : fechaLocal(d)).split("-").reverse().join("/")}`;
}

// "JUAN PÉREZ MORA" → "JPM". Si ya son iniciales, quedan igual.
export function soloIniciales(nombre) {
  const partes = String(nombre || "").trim().split(/[\s.]+/).filter(Boolean);
  if (partes.length < 2) return (partes[0] || "").length <= 4 ? partes[0] || "" : partes[0][0].toUpperCase();
  return partes.filter((x) => !/^(de|del|la|las|los|y)$/i.test(x)).map((x) => x[0].toUpperCase()).join("");
}

// Si su cirugía está en la tabla quirúrgica, mandan la hora y el estado de allá.
export function conCirugia(p, cirugias) {
  const c = p.cirugia_id ? cirugias.find((x) => String(x.id) === String(p.cirugia_id)) : null;
  if (!c) return { ...p, cirugia: null };
  return {
    ...p, cirugia: c,
    conducta: p.conducta === "pabellon" && c.estado === "completada" ? "operado" : p.conducta,
    procedimiento: c.procedimiento || p.procedimiento, lateralidad: c.lateralidad,
    fecha_pabellon: c.fecha, hora_pabellon: (c.hora || "").slice(0, 5), pabellon: c.pabellon, cirujano: c.cirujano,
  };
}

const peso = (p) => PRIORIDADES.findIndex((x) => x[0] === p.prioridad);
export const ordenar = (lista) => [...lista].sort((a, b) =>
  peso(a) - peso(b)
  || `${a.fecha_pabellon || "9"}${a.hora_pabellon || "99"}`.localeCompare(`${b.fecha_pabellon || "9"}${b.hora_pabellon || "99"}`)
  || String(a.creado_en).localeCompare(String(b.creado_en)));
export const porConducta = (lista) => CONDUCTAS.map(([id, etiqueta, titulo]) => ({ id, etiqueta, titulo, pacientes: ordenar(lista.filter((p) => p.conducta === id)) })).filter((g) => g.pacientes.length);

// Lo que conviene completar antes de entregar. Las altas no cuentan.
export function faltaEnEntrega(p) {
  if (p.conducta === "alta") return [];
  return [!p.diagnostico && "diagnóstico", !p.plan && "plan", !p.vigilar && "a qué estar atento",
    p.conducta === "pabellon" && !p.procedimiento && "cirugía"].filter(Boolean);
}

export const datosPabellon = (p) => [[p.procedimiento, p.lateralidad && p.lateralidad !== "N/A" ? `(${p.lateralidad.toLowerCase()})` : ""].filter(Boolean).join(" "), [p.fecha_pabellon && p.fecha_pabellon !== fechaLocal() ? fechaCorta(p.fecha_pabellon) : "", p.hora_pabellon].filter(Boolean).join(" "),
  p.pabellon ? (/^\d/.test(p.pabellon) ? `Pabellón ${p.pabellon}` : p.pabellon) : "", p.cirujano].filter(Boolean).join(" · ");

// Entrega en bloques, para copiarla o llevarla a PDF. Mismo orden que I-PASS:
// gravedad, resumen, pendientes, a qué estar atento. `conNombres` decide si sale
// quién es el paciente: por defecto van solo las iniciales.
export function bloquesEntrega({ turno, autor, recibe, novedades, pacientes, conNombres }) {
  const b = [{ tipo: "titulo", texto: `ENTREGA DE TURNO · ${turno}` }];
  const cabeza = [autor && `Entrega: ${autor}`, recibe && `Recibe: ${recibe}`, `${pacientes.length} paciente${pacientes.length === 1 ? "" : "s"}`].filter(Boolean).join(" · ");
  b.push({ tipo: "linea", texto: cabeza });
  if (novedades?.trim()) b.push({ tipo: "grupo", texto: "NOVEDADES" }, { tipo: "linea", texto: novedades.trim() });
  for (const g of porConducta(pacientes)) {
    b.push({ tipo: "grupo", texto: `${g.titulo} (${g.pacientes.length})` });
    g.pacientes.forEach((p, i) => {
      const quien = conNombres ? [p.iniciales, p.rut && `RUT ${p.rut}`, p.ficha_clinica && `Ficha ${p.ficha_clinica}`] : [soloIniciales(p.iniciales)];
      b.push({ tipo: "paciente", texto: `${i + 1}. ${[...quien, p.edad != null && p.edad !== "" && `${p.edad} años`, p.ubicacion].filter(Boolean).join(" · ")}${g.id === "alta" ? "" : ` [${nombrePrioridad(p.prioridad)}]`}` });
      const dato = (rotulo, v) => { if (v) b.push({ tipo: "dato", texto: `${rotulo}: ${v}` }); };
      dato("Diagnóstico", p.diagnostico);
      dato("Alergias y antecedentes", p.antecedentes);
      if (g.id === "pabellon" || g.id === "operado") dato("Cirugía", datosPabellon(p));
      if (g.id === "pabellon") {
        const f = faltaPreparacion(p);
        dato("Falta para pabellón", f.length === PREPARACION.length ? "todo, no hay pasos marcados" : f.join(", ") || "nada, está listo");
      }
      dato("Plan", p.plan);
      dato("Pendiente", (p.acciones || []).filter((a) => !a.ok).map((a) => a.t).join("; "));
      dato("Atento a", p.vigilar);
    });
  }
  return b;
}
export const textoEntrega = (datos) => bloquesEntrega(datos)
  .map((x) => ({ titulo: `*${x.texto}*`, grupo: `\n*${x.texto}*`, paciente: `\n${x.texto}`, dato: `   ${x.texto}` }[x.tipo] || x.texto)).join("\n").trim();

// ─── Base de datos ───
const sinTabla = (e) => e?.code === "42P01" || e?.code === "PGRST205" || e?.code === "PGRST202" || /turno_\w+.*(does not exist|schema cache)/i.test(e?.message || "");
const falla = (error) => ({ ok: false, error: error.message, sinTabla: sinTabla(error) });
const equipoDe = (contexto) => (contexto && contexto !== "personal" ? contexto : null);
const delContexto = (q, autor, userId, contexto) => (equipoDe(contexto) ? q.eq("equipo_id", contexto) : q.eq(autor, userId).is("equipo_id", null));

// Los del turno, más los que salieron en las últimas 24 horas (para devolverlos).
export async function listarTurno(userId, contexto) {
  const desde = new Date(Date.now() - 864e5).toISOString();
  const { data, error } = await delContexto(supabase.from("turno_pacientes").select("*"), "creado_por", userId, contexto)
    .or(`cerrado_en.is.null,cerrado_en.gt.${desde}`).order("creado_en", { ascending: true });
  if (error) return falla(error);
  return { ok: true, pacientes: data || [] };
}
// Cirugías de hoy y mañana, y las de los pacientes del turno aunque sean de otro día.
export async function cirugiasDelTurno(userId, contexto, ids) {
  const base = () => delContexto(supabase.from("cirugias").select("*"), "cirujano_id", userId, contexto);
  const [a, b] = await Promise.all([
    base().gte("fecha", fechaLocal()).lte("fecha", sumarDias(1)),
    ids.length ? supabase.from("cirugias").select("*").in("id", ids) : { data: [] },
  ]);
  if (a.error || b.error) return null;
  return [...new Map([...(a.data || []), ...(b.data || [])].map((c) => [c.id, c])).values()];
}

export async function agregarAlTurno(datos, userId, contexto) {
  const { data, error } = await supabase.from("turno_pacientes").insert({ ...datos, creado_por: userId, equipo_id: equipoDe(contexto) }).select().single();
  return error ? falla(error) : { ok: true, paciente: data };
}
export async function cambiarEnTurno(id, cambios) {
  const { data, error } = await supabase.from("turno_pacientes").update(cambios).eq("id", id).select().maybeSingle();
  if (error) return falla(error);
  return data ? { ok: true, paciente: data } : { ok: false, error: "Ese paciente ya no está en el turno." };
}
// Marcar un paso parte de lo último guardado: si otra persona marcó otro recién, no se pierde.
export async function cambiarUltimo(id, campo, cambiar) {
  const { data, error } = await supabase.from("turno_pacientes").select(campo).eq("id", id).maybeSingle();
  if (error) return falla(error);
  return data ? cambiarEnTurno(id, { [campo]: cambiar(data[campo]) }) : { ok: false, error: "Ese paciente ya no está en el turno." };
}
export async function borrarDelTurno(id) {
  const { data, error } = await supabase.from("turno_pacientes").delete().eq("id", id).select("id");
  if (error) return falla(error);
  return data?.length ? { ok: true } : { ok: false, error: "Solo lo puede borrar quien lo agregó. Puedes sacarlo del turno." };
}

export async function listarEntregas(userId, contexto) {
  const { data, error } = await delContexto(supabase.from("turno_entregas").select("*"), "autor_id", userId, contexto).order("creado_en", { ascending: false }).limit(20);
  return error ? falla(error) : { ok: true, entregas: data || [] };
}
export async function guardarEntrega(datos, userId, contexto) {
  const { data, error } = await supabase.from("turno_entregas").insert({ ...datos, autor_id: userId, equipo_id: equipoDe(contexto) }).select().single();
  return error ? falla(error) : { ok: true, entrega: data };
}
export async function recibirEntrega(id) {
  const { data, error } = await supabase.rpc("turno_recibir", { p_entrega: id });
  return error ? falla(error) : { ok: true, entrega: Array.isArray(data) ? data[0] : data };
}
export async function borrarEntrega(id) {
  const { data, error } = await supabase.from("turno_entregas").delete().eq("id", id).select("id");
  if (error) return falla(error);
  return data?.length ? { ok: true } : { ok: false, error: "Ya fue recibida: no se puede borrar." };
}
