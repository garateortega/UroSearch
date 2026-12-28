// ════════════════════════════════════════════════════════════════
// ÓRDENES A UROS (v3.12.0)
//
// «Agrega pendiente a Juan Pérez: pedir urocultivo», «hospitaliza a…»,
// «agrégalo a la tabla del jueves». Uros arma la acción y la muestra en una
// tarjeta para revisar; nada se guarda hasta que el usuario confirma.
//
// Los pacientes de la lista se reconocen aquí, en el teléfono: su nombre, RUT
// o ficha se reemplazan por [PACIENTE] antes de mandar la orden a la IA, que
// solo ve qué hay que hacer.
// ════════════════════════════════════════════════════════════════
import { listarPacientes, crearPaciente } from "./pacientes";
import { crearCirugia, crearPendiente, actualizarPendiente } from "./cirugias";
import { crearCateter, CON_LADO } from "./cateteres";

export const TIPOS_ORDEN = ["pendiente", "paciente", "tabla", "seguimiento", "cateter"];

// ─── Utilidades ──────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, "0");
export const hoyLocal = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const fechaValida = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || "")) ? String(s) : "");
const horaValida = (s) => { const m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m && +m[1] < 24 ? `${pad(m[1])}:${m[2]}` : ""; };
export const fechaCorta = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join("/") : "");

// Iguales a los de la lista de pacientes: Urgencias no usa cama.
export const servicioSinCama = (s) => /\burgencias?\b/.test(norm(s));
export const camaTxt = (p, sinDato = "Cama —") => (servicioSinCama(p?.servicio) ? "" : p?.cama ? `Cama ${p.cama}` : sinDato);
export const unirPartes = (...xs) => xs.filter(Boolean).join(" · ");
export const etiquetaPaciente = (p) => (p ? unirPartes(p.iniciales, camaTxt(p, "") || p.servicio) : "");

// ─── ¿Es una orden? ──────────────────────────────────────────────
// Filtro barato antes de gastar una llamada: un verbo de hacer y algo que la
// app sabe guardar. Las preguntas («¿qué pendientes tengo?») siguen al chat.
const VERBO = /\b(agrega\w*|agregue\w*|anade\w*|anadi\w*|anota\w*|apunta\w*|crea|crear|creale|creame|ingresa\w*|hospitaliz\w*|registra\w*|pon|poner|ponle|ponlo|ponla|mete|meter|metelo|metela|programa\w*|deja|dejar|dejale|dejalo|recuerda\w*|asigna\w*|suma|sumar|sumalo|sumala|incluye|incluir|incluyelo|incluyela|instale|instalamos|instalo|quedo con)\b/;
const OBJETO = /\b(pendientes?|tareas?|paciente|hospitaliz\w*|ingres\w*|tabla|pabellon|cirugia|operar|seguimiento|vigilancia|cateter\w*|doble j|jj|nefrostomia|cistostomia|foley|sonda)\b/;
export function pareceOrden(txt) {
  const t = norm(txt).trim();
  if (t.length < 8 || t.length > 700) return false;
  if (/^(pendiente|tarea)\b/.test(t)) return true;
  const pregunta = /^(que|como|cual|cuales|cuando|donde|por que|porque|quien|quienes|cuanto|cuantos|hay)\b/.test(t);
  const pide = /^(puedes|podrias|me puedes|me podrias|podes|seria posible)\b/.test(t);
  if (pregunta && !pide) return false;
  return VERBO.test(t) && OBJETO.test(t);
}

// ─── Pacientes nombrados en la orden ────────────────────────────
// Palabras que no sirven para reconocer a nadie aunque coincidan con un nombre.
const VACIAS = new Set(("a al y o e u de del la las el los lo le les un una uno unos unas que se su sus en es hay con sin por para pa " +
  "don dona sr sra senor senora dr dra doctor doctora paciente pacientes pendiente pendientes tarea cama tabla seguimiento " +
  "hoy manana pasado lunes martes miercoles jueves viernes sabado domingo semana mes urgente alta normal baja favor porfa " +
  "agrega agregar agregale anota anotar pon ponle crea crear ingresa ingresar hospitaliza hospitalizar registra registrar " +
  "pedir solicitar revisar llamar control controlar retirar cambiar evaluar ver hacer tomar programar " +
  "derecho izquierdo derecha izquierda bilateral servicio urologia medicina cirugia urgencias pabellon").split(" "));

function palabrasDe(texto) {
  const out = [];
  const re = /[\p{L}\p{N}]+/gu;
  let m;
  while ((m = re.exec(String(texto || "")))) out.push({ i: m.index, f: m.index + m[0].length, n: norm(m[0]) });
  return out;
}
const soloDigitos = (s) => String(s || "").toLowerCase().replace(/[^0-9k]/g, "");

// Devuelve los pacientes que la orden nombra, de más a menos seguro, y los
// tramos del texto que los identifican (para ocultarlos antes de la IA).
export function buscarPacientes(texto, lista) {
  const pal = palabrasDe(texto);
  const puntaje = new Map();
  const tramos = [];
  const sumar = (p, n, tramo) => {
    if (n > (puntaje.get(p.id) || 0)) puntaje.set(p.id, n);
    if (tramo) tramos.push(tramo);
  };
  const t = String(texto || "");
  // RUT y ficha: se comparan solo dígitos.
  for (const m of t.matchAll(/\b\d{1,2}\.?\d{3}\.?\d{3}\s*-\s*[\dkK]\b|\b\d{7,8}-?[\dkK]\b/g)) {
    const d = soloDigitos(m[0]);
    lista.forEach((p) => { if (p.rut && soloDigitos(p.rut) === d) sumar(p, 10, [m.index, m.index + m[0].length]); });
  }
  for (const m of t.matchAll(/\b(?:ficha|fc)\s*[:#]?\s*(\d{3,})/gi)) {
    lista.forEach((p) => { if (p.ficha_clinica && soloDigitos(p.ficha_clinica) === m[1]) sumar(p, 9, [m.index, m.index + m[0].length]); });
  }
  // «cama 12»: solo si es una cama única de la lista.
  for (const m of norm(t).matchAll(/\bcama\s+([a-z0-9-]{1,5})\b/g)) {
    const enCama = lista.filter((p) => !servicioSinCama(p.servicio) && norm(p.cama) === m[1]);
    if (enCama.length === 1) sumar(enCama[0], 3);
  }
  // Nombre: el tramo más largo de palabras seguidas que forman parte del nombre.
  const nombres = lista.map((p) => ({ p, set: new Set(palabrasDe(p.iniciales).map((x) => x.n)) }));
  const cuantos = new Map();
  nombres.forEach(({ set }) => set.forEach((w) => cuantos.set(w, (cuantos.get(w) || 0) + 1)));
  nombres.forEach(({ p, set }) => {
    let mejor = 0, tramo = null;
    for (let a = 0; a < pal.length; a++) {
      let b = a;
      while (b < pal.length && set.has(pal[b].n)) b++;
      const run = pal.slice(a, b);
      const utiles = run.filter((w) => !VACIAS.has(w.n));
      let n = utiles.length;
      if (n === 1) {
        // Un solo nombre o apellido: vale menos, y si lo comparten varios
        // pacientes quedan todos como opciones (se elige en la tarjeta).
        const w = utiles[0].n;
        n = w.length < 4 ? 0 : cuantos.get(w) === 1 ? 1 : 0.5;
      }
      if (n > mejor) { mejor = n; tramo = [run[0].i, run[run.length - 1].f]; }
    }
    if (mejor > 0) sumar(p, mejor + 1, tramo);
  });
  const candidatos = lista.filter((p) => puntaje.has(p.id)).sort((x, y) => puntaje.get(y.id) - puntaje.get(x.id));
  const tope = candidatos.length ? puntaje.get(candidatos[0].id) : 0;
  const empatados = candidatos.filter((p) => puntaje.get(p.id) === tope);
  return { mejor: empatados.length === 1 ? empatados[0] : null, candidatos, tramos };
}

export function ocultarTramos(texto, tramos) {
  let t = String(texto || "");
  const orden = [...tramos].sort((a, b) => b[0] - a[0]);
  let corte = Infinity;
  for (const [i, f] of orden) {
    if (f > corte) continue;              // tramos superpuestos: basta uno
    t = t.slice(0, i) + "[PACIENTE]" + t.slice(f);
    corte = i;
  }
  return t;
}

// ─── Lo que pide la orden ────────────────────────────────────────
async function interpretar(texto, token) {
  const d = new Date();
  const hoy = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()} (${hoyLocal(d)})`;
  const res = await fetch(import.meta.env.VITE_CHAT_FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || import.meta.env.VITE_SUPABASE_ANON_KEY}` },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 500,
      system: "Conviertes órdenes de un equipo de urología en JSON para una app clínica. Respondes solo con JSON válido, sin texto alrededor.",
      messages: [{ role: "user", content: `Hoy es ${hoy}.

Acciones posibles:
- "pendiente": anotar una tarea pendiente, de un paciente o general del servicio.
- "paciente": hospitalizar o ingresar a un paciente a la lista de hospitalizados.
- "tabla": agregar un paciente a la tabla quirúrgica (programar una cirugía).
- "seguimiento": agregar un paciente a una sección de seguimiento (vigilancia activa, controles post operatorios, etc.).
- "cateter": registrar un catéter instalado (doble J, nefrostomía, cistostomía o sonda Foley).
- "ninguna": si es una pregunta, una consulta clínica o no calza con ninguna.

"[PACIENTE]" marca a un paciente ya identificado: si aparece, responde "paciente": "[PACIENTE]".

Responde con este formato, solo con la clave de la acción elegida y solo lo que la orden dice (no inventes datos):
{"accion": "...",
 "paciente": "[PACIENTE]" | "nombre tal como se dijo" | null,
 "pendiente": {"texto": "la tarea, breve, en infinitivo, sin el nombre del paciente", "prioridad": "alta" | "normal" | "baja", "fecha": "AAAA-MM-DD" | null, "encargados": ["nombres de quienes deben hacerlo"]},
 "paciente_nuevo": {"rut": "", "edad": número, "sexo": "M" | "F", "servicio": "", "cama": "", "diagnostico": "", "plan": ""},
 "cirugia": {"procedimiento": "", "fecha": "AAAA-MM-DD", "hora": "HH:MM", "lateralidad": "Derecha" | "Izquierda" | "Bilateral", "pabellon": "", "observaciones": ""},
 "seguimiento": {"seccion": "nombre o tipo de seguimiento", "diagnostico": ""},
 "cateter": {"tipo": "jj" | "nefro" | "cisto" | "foley", "lado": "Derecho" | "Izquierdo" | "Bilateral", "fecha_instalacion": "AAAA-MM-DD", "fecha_retiro": "AAAA-MM-DD"}}

Prioridad "alta" solo si dice urgente, prioritario o equivalente; si no, "normal". Las fechas relativas («mañana», «el jueves») se calculan desde hoy.

Orden: «${String(texto).slice(0, 1500)}»` }],
    }),
  });
  const data = await res.json();
  const t = (data.content?.find((b) => b.type === "text")?.text || "").replace(/```json|```/g, "").trim();
  return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
}

const CAMPOS_PAC = ["id", "iniciales", "rut", "ficha_clinica", "edad", "sexo", "cama", "servicio", "diagnostico", "equipo_id", "estado"];
const resumirPac = (p) => Object.fromEntries(CAMPOS_PAC.map((k) => [k, p[k] ?? null]));
const CLAVE = { pendiente: "pendiente", paciente: "paciente_nuevo", tabla: "cirugia", seguimiento: "seguimiento", cateter: "cateter" };

// Arma la acción para la tarjeta, o null si no hay nada que hacer (el chat
// sigue como siempre).
export async function prepararOrden(texto, { userId, contexto, token }) {
  let lista = [];
  try {
    const r = await listarPacientes(userId, contexto);
    if (r?.ok) lista = (r.pacientes || []).filter((p) => p.estado !== "alta").map(resumirPac);
  } catch { /* sin lista: se elige a mano */ }
  const hall = buscarPacientes(texto, lista);
  let r;
  try { r = await interpretar(ocultarTramos(texto, hall.tramos), token); } catch { return null; }
  if (!r || !TIPOS_ORDEN.includes(r.accion)) return null;
  const dicho = r.paciente && !/^\[?paciente\]?$/i.test(String(r.paciente).trim()) ? String(r.paciente).trim().slice(0, 100) : "";
  let pac = hall.mejor, candidatos = hall.candidatos;
  if (!pac && !candidatos.length && dicho) { const h = buscarPacientes(dicho, lista); pac = h.mejor; candidatos = h.candidatos; }
  const datos = r[CLAVE[r.accion]] && typeof r[CLAVE[r.accion]] === "object" ? r[CLAVE[r.accion]] : {};
  return {
    id: `o${Date.now().toString(36)}`,
    tipo: r.accion,
    estado: "borrador",
    contexto,
    lista,
    pacienteId: pac?.id || null,
    candidatos: candidatos.map((p) => p.id).slice(0, 5),
    nombreDicho: dicho,
    datos: limpiarDatos(r.accion, datos),
  };
}

function limpiarDatos(tipo, d) {
  const s = (v, n = 300) => (v == null ? "" : String(v).trim().slice(0, n));
  if (tipo === "pendiente") return {
    texto: s(d.texto, 500),
    prioridad: ["alta", "normal", "baja"].includes(d.prioridad) ? d.prioridad : "normal",
    fecha_objetivo: fechaValida(d.fecha),
    encargados: Array.isArray(d.encargados) ? d.encargados.map((x) => s(x, 60)).filter(Boolean).slice(0, 4) : [],
  };
  if (tipo === "paciente") return {
    rut: s(d.rut, 15), edad: Number.isFinite(+d.edad) && +d.edad > 0 && +d.edad < 120 ? String(Math.round(+d.edad)) : "",
    sexo: /^[MF]$/.test(d.sexo || "") ? d.sexo : "", servicio: s(d.servicio, 60), cama: s(d.cama, 10),
    diagnostico: s(d.diagnostico), plan_manejo: s(d.plan, 500),
  };
  if (tipo === "tabla") return {
    procedimiento: s(d.procedimiento, 200), fecha: fechaValida(d.fecha), hora: horaValida(d.hora),
    lateralidad: ["Derecha", "Izquierda", "Bilateral"].includes(d.lateralidad) ? d.lateralidad : "",
    pabellon: s(d.pabellon, 10), observaciones: s(d.observaciones, 500),
  };
  if (tipo === "seguimiento") return { seccion: s(d.seccion, 120), diagnostico: s(d.diagnostico) };
  if (tipo === "cateter") return {
    tipo: ["jj", "nefro", "cisto", "foley"].includes(d.tipo) ? d.tipo : "jj",
    lado: ["Derecho", "Izquierdo", "Bilateral"].includes(d.lado) ? d.lado : "",
    fecha_instalacion: fechaValida(d.fecha_instalacion) || hoyLocal(), fecha_prevista: fechaValida(d.fecha_retiro), nota: "",
  };
  return {};
}

// ─── Sección de seguimiento que más se parece a lo dicho ────────
export function elegirSeccion(dicho, secciones) {
  const q = palabrasDe(dicho).map((w) => w.n).filter((w) => w.length >= 3 && !VACIAS.has(w));
  if (!q.length) return null;
  let mejor = null, puntos = 0;
  secciones.forEach((s) => {
    const n = new Set(palabrasDe(`${s.nombre} ${s.descripcion || ""}`).map((w) => w.n));
    const p = q.filter((w) => n.has(w) || [...n].some((x) => x.length >= 5 && (x.startsWith(w) || w.startsWith(x)))).length;
    if (p > puntos) { puntos = p; mejor = s; }
  });
  return mejor;
}

// Personas del equipo nombradas como encargadas.
export function elegirMiembros(nombres, miembros) {
  const ids = [];
  (nombres || []).forEach((dicho) => {
    const q = palabrasDe(dicho).map((w) => w.n).filter((w) => w.length >= 3 && !VACIAS.has(w));
    if (!q.length) return;
    const hall = miembros.filter((m) => {
      const n = new Set(palabrasDe(m.nombre).map((w) => w.n));
      return q.every((w) => n.has(w));
    });
    if (hall.length === 1 && !ids.includes(hall[0].id)) ids.push(hall[0].id);
  });
  return ids;
}

// ─── Guardar ─────────────────────────────────────────────────────
export const avisarPendientes = () => { try { window.dispatchEvent(new Event("uro-pendientes")); } catch { /* sin ventana */ } };
const equipoDe = (contexto) => (contexto && contexto !== "personal" ? contexto : null);

export async function guardarPendiente(f, { userId, contexto, paciente }) {
  const texto = f.texto.trim();
  const r = await crearPendiente({
    autor_id: userId,
    equipo_id: equipoDe(contexto),
    paciente_id: paciente?.id || null,
    // Mismo formato que la ficha: el paciente va al comienzo entre corchetes.
    texto: paciente ? `[${unirPartes(paciente.iniciales, camaTxt(paciente, "").toLowerCase() || paciente.servicio)}] ${texto}` : texto,
    prioridad: f.prioridad || "normal",
    fecha_objetivo: f.fecha_objetivo || null,
    encargados: f.encargados || [],
  });
  if (r?.ok) avisarPendientes();
  return r;
}

export async function cambiarEstadoPendiente(p, estado) {
  const r = await actualizarPendiente(p.id, { estado });
  if (r?.ok) avisarPendientes();
  return r;
}

export function validarPaciente(f) {
  if (!f.iniciales.trim()) return "Falta el nombre o las iniciales.";
  if (!f.servicio.trim()) return "Falta el servicio.";
  if (!f.cama.trim() && !servicioSinCama(f.servicio)) return "Falta la cama.";
  if (!f.diagnostico.trim()) return "Falta el diagnóstico.";
  return "";
}
export async function guardarPaciente(f, { userId, contexto }) {
  return crearPaciente({
    medico_id: userId,
    equipo_id: equipoDe(contexto),
    iniciales: f.iniciales.trim().toUpperCase(),
    ficha_clinica: f.ficha_clinica.trim() || null,
    rut: f.rut.trim() || null,
    edad: f.edad ? parseInt(f.edad, 10) : null,
    sexo: f.sexo || "M",
    cama: servicioSinCama(f.servicio) ? "" : f.cama.trim(),
    servicio: f.servicio.trim(),
    diagnostico: f.diagnostico.trim(),
    plan_manejo: f.plan_manejo.trim() || null,
    historia: null,
    fecha_ingreso: f.fecha_ingreso || hoyLocal(),
    estado: "activo",
  });
}

export async function guardarCirugia(f, { userId, contexto }) {
  return crearCirugia({
    cirujano_id: userId,
    equipo_id: equipoDe(contexto),
    fecha: f.fecha,
    hora: f.hora || "08:00",
    iniciales: f.iniciales.trim().toUpperCase(),
    ficha_clinica: f.ficha_clinica.trim() || null,
    rut: f.rut.trim() || null,
    edad: f.edad ? parseInt(f.edad, 10) : null,
    procedimiento: f.procedimiento.trim(),
    lateralidad: f.lateralidad || null,
    cirujano: f.cirujano.trim() || null,
    primer_ayudante: null,
    pabellon: f.pabellon.trim() || null,
    estado: "programada",
    observaciones: f.observaciones.trim() || null,
  });
}

export async function guardarCateter(f, { userId, contexto }) {
  return crearCateter({
    iniciales: f.iniciales.trim(), rut: f.rut.trim(), ficha_clinica: f.ficha_clinica.trim(),
    tipo: f.tipo, lado: CON_LADO.includes(f.tipo) ? f.lado : "",
    fecha_instalacion: f.fecha_instalacion, fecha_prevista: f.fecha_prevista || "", nota: f.nota.trim(),
  }, userId, contexto);
}

// ════════════════════════════════════════════════════════════════
// «ABRE…» (v3.13.0)
//
// «Abre el protocolo de cólico renal», «ponme el video de RIRS», «abre el
// IPSS», «abre la ficha de Juan Pérez». Se resuelve aquí, sin IA: se busca por
// título y, si hay uno claro, la app va a esa sección y lo abre. Abrir no
// guarda nada, así que no pide confirmación.
// ════════════════════════════════════════════════════════════════
const CORTESIA = /^(?:(?:oye|uros|hola|ya|ok|porfa|por favor|please|me)[\s,.:!]+)+/;
const VERBO_ABRIR = /^(?:(?:me |puedes |podrias |me puedes |me podrias |quiero |necesito )?(?:abre\w*|abrir\w*|abri|muestra\w*|mostrar\w*|ensena\w*|busca\w*|ver|revisar|pon|ponme|poner|lleva\w*|anda a|ir a|vamos a|dame|ve a))\b/;
const DESTINOS = [
  { sub: "videos", re: /\b(videos?|vids?)\b/ },
  { sub: "scores", re: /\b(scores?|escalas?|calculadoras?|puntajes?|nefrometria)\b/ },
  { sub: "protocolos", re: /\b(protocolos?|guias?|normas?|flujogramas?|algoritmos?|tecnicas?)\b/ },
  { sub: "cirugias", re: /\bcirugias?\b/ },
  { sub: "tabla", re: /\btabla\b/ },
  { sub: "seguimiento", re: /\b(seguimientos?|vigilancia|cateteres?)\b/ },
  { sub: "logbook", re: /\b(logbook|bitacora)\b/ },
  { sub: "paciente", re: /\b(ficha|paciente)\b/ },
];
const RELLENO = new Set(("a al y o de del la las el los lo un una unos unas sobre acerca para con en mi mis tu su sus que hay tenemos " +
  "esta este ese esa del de la por favor porfa me te nos el ver abre abrir muestra muestrame ponme pon busca buscame " +
  "protocolo protocolos guia guias norma normas flujograma algoritmo algoritmos tecnica tecnicas video videos vid " +
  "score scores escala escalas calculadora calculadoras puntaje cirugia cirugias tabla seguimiento seguimientos " +
  "seccion logbook bitacora ficha paciente quirurgica quirurgico quirurgicos servicio hoy").split(" "));
// Siglas de uso diario que en los títulos aparecen escritas completas.
const SIGLAS = {
  rtu: ["rtu", "rtuv", "rtup", "transuretral"], rtuv: ["rtuv", "rtu", "transuretral", "vesical"], rtup: ["rtup", "rtu", "transuretral", "prostata"],
  rirs: ["rirs", "ureteroscopia", "ureterorrenoscopia", "flexible"], urs: ["urs", "ureteroscopia"],
  nlpc: ["nlpc", "pcnl", "percutanea", "nefrolitotomia"], pcnl: ["pcnl", "nlpc", "percutanea", "nefrolitotomia"],
  hpb: ["hpb", "hiperplasia", "prostatica"], ca: ["ca", "cancer"], ivu: ["ivu", "infeccion", "urinaria"], itu: ["itu", "infeccion", "urinaria"],
  prl: ["prl", "prostatectomia", "radical"], jj: ["jj", "doble", "cateter"],
};
const compacto = (s) => norm(s).replace(/[^a-z0-9]/g, "");

export function pareceApertura(txt) {
  const original = String(txt || "").trim();
  let t = norm(original).replace(/[¿?¡!]/g, "").trim().replace(CORTESIA, "");
  const v = t.match(VERBO_ABRIR);
  if (!v || original.length > 200) return null;
  const resto = t.slice(v[0].length);
  const destinos = DESTINOS.filter((d) => d.re.test(resto)).map((d) => d.sub);
  const q = palabrasDe(resto).map((w) => w.n).filter((w) => w.length >= 2 && !RELLENO.has(w));
  const textoConsulta = palabrasDe(original).filter((w) => q.includes(w.n)).map((w) => original.slice(w.i, w.f)).join(" ");
  // Sin una sección nombrada ni nada que buscar, no es una apertura.
  if (!destinos.length && !q.length) return null;
  return { destinos, consulta: q, textoConsulta };
}

function puntuar(q, ...textos) {
  if (!q.length) return 0;
  const w = textos.flatMap((x) => palabrasDe(x).map((y) => y.n));
  const pegado = compacto(textos.join(" "));
  let s = 0;
  q.forEach((t) => {
    const alts = SIGLAS[t] || [t];
    const p = Math.max(...alts.map((a) => (w.includes(a) ? 1
      : a.length >= 4 && w.some((x) => x.startsWith(a) || (x.length >= 5 && a.startsWith(x))) ? 0.8
      : a.length >= 4 && pegado.includes(a) ? 0.7 : 0)));
    s += p;
  });
  return s / q.length;
}

const ETIQUETA = { protocolos: "Protocolos", cirugias: "Cirugías", videos: "Videos", scores: "Scores", paciente: "Pacientes", seguimiento: "Seguimiento", tabla: "Tabla quirúrgica", logbook: "Logbook" };
export const DESTINO_SECCION = {
  protocolos: { tab: "conocimiento", sub: "protocolos" }, cirugias: { tab: "conocimiento", sub: "cirugias" },
  videos: { tab: "conocimiento", sub: "videos" }, scores: { tab: "conocimiento", sub: "scores" },
  paciente: { tab: "hospital", sub: "pacientes" }, seguimiento: { tab: "hospital", sub: "seguimiento" },
  tabla: { tab: "hospital", sub: "tabla" }, logbook: { tab: "logbook" },
};
let cacheProtocolos = null;

// fuentes: { listarProtocolos, videos, cirugias, scores, puede(sub) }
export async function resolverApertura(ap, { userId, contexto, fuentes }) {
  const { destinos, consulta: q } = ap;
  const puede = fuentes.puede || (() => true);
  const conCtx = (d) => (d.tab === "hospital" ? { ...d, contexto } : d);
  const res = [];
  const agregar = (sub, items, campos, aDestino) => items.forEach((it) => {
    const [titulo, ...resto] = campos(it);
    const s = Math.max(puntuar(q, titulo), 0.75 * puntuar(q, titulo, ...resto));
    // El título idéntico a lo pedido gana: «abre el IPSS» es IPSS, no IPSS-QoL.
    const exacto = compacto(titulo) === compacto(q.join(""));
    if (s >= 0.5) res.push({ id: String(it.id), titulo, detalle: resto[0] || "", sub, seccion: (sub === "cirugias" && fuentes.nombreCirugias) || ETIQUETA[sub], puntaje: s + (exacto ? 0.05 : 0), exacto, destino: aDestino(it) });
  });
  // Dónde buscar: lo que se nombró; «protocolo» también abarca las técnicas de
  // Cirugías, y sin nada nombrado se prueba con scores y pacientes.
  const donde = new Set(destinos.includes("protocolos") ? [...destinos, "cirugias"] : destinos.length ? destinos : ["scores", "paciente"]);
  const bloqueados = [...donde].filter((s) => !puede(s));
  bloqueados.forEach((s) => donde.delete(s));

  if (q.length) {
    if (donde.has("protocolos")) {
      try {
        if (!cacheProtocolos || Date.now() - cacheProtocolos.en > 300000) {
          const r = await fuentes.listarProtocolos();
          if (r?.ok) cacheProtocolos = { en: Date.now(), lista: r.protocolos || [] };
        }
      } catch { /* sin conexión: solo lo demás */ }
      agregar("protocolos", cacheProtocolos?.lista || [], (p) => [p.titulo, p.categoria, p.archivo_nombre], (p) => ({ ...DESTINO_SECCION.protocolos, protocolo: String(p.id) }));
    }
    if (donde.has("cirugias")) agregar("cirugias", fuentes.cirugias || [], (p) => [p.titulo, p.categoria, p.descripcion], (p) => ({ ...DESTINO_SECCION.cirugias, tecnica: String(p.id) }));
    if (donde.has("videos")) agregar("videos", fuentes.videos || [], (v) => [v.titulo, v.categoria, v.descripcion, v.keywords, v.autor], (v) => ({ ...DESTINO_SECCION.videos, video: String(v.id) }));
    if (donde.has("scores")) agregar("scores", fuentes.scores || [], (s) => [s.nombre, s.desc], (s) => ({ ...DESTINO_SECCION.scores, score: s.id }));
    if (donde.has("paciente") || donde.has("seguimiento")) {
      let lista = [];
      try { const r = await listarPacientes(userId, contexto); if (r?.ok) lista = (r.pacientes || []).filter((p) => p.estado !== "alta"); } catch { /* sin lista */ }
      if (donde.has("paciente")) {
        const h = buscarPacientes(ap.textoConsulta || q.join(" "), lista);
        h.candidatos.forEach((p, i) => res.push({ id: String(p.id), titulo: p.iniciales, detalle: unirPartes(camaTxt(p, ""), p.servicio), sub: "paciente", seccion: ETIQUETA.paciente, puntaje: h.mejor?.id === p.id ? 1 : 0.6 - i * 0.01, destino: conCtx({ ...DESTINO_SECCION.paciente, paciente: p.id }) }));
      }
    }
    if (donde.has("seguimiento") && fuentes.secciones) {
      let secs = [];
      try { secs = await fuentes.secciones(userId, contexto); } catch { /* sin secciones */ }
      agregar("seguimiento", [{ id: "cateteres", nombre: "Catéteres", descripcion: "doble J nefrostomía cistostomía sonda" }, ...secs], (s) => [s.nombre, s.descripcion || ""], (s) => conCtx({ ...DESTINO_SECCION.seguimiento, seccion: String(s.id) }));
    }
  }
  res.sort((a, b) => b.puntaje - a.puntaje);
  // Si alguno calza entero, lo que calza a medias («renal» en «Trasplante
  // renal» cuando se pidió «cólico renal») sobra como alternativa.
  if (res.length && res[0].puntaje >= 0.99) res.splice(0, res.length, ...res.filter((r) => r.puntaje >= 0.75));
  const nombrados = destinos.filter((s) => s !== "cirugias" || !destinos.includes("protocolos"));
  // Nada que buscar («abre la tabla», «abre los videos»): ir a la sección.
  if (!q.length || (!res.length && ["tabla", "logbook"].includes(nombrados[0]))) {
    const sub = nombrados[0];
    if (!sub) return null;
    if (!puede(sub)) return { tipo: "abrir", id: `a${Date.now().toString(36)}`, estado: "sinAcceso", seccion: ETIQUETA[sub], textoConsulta: ap.textoConsulta, resultados: [] };
    const r = { id: sub, titulo: ETIQUETA[sub], sub, seccion: ETIQUETA[sub], destino: conCtx(DESTINO_SECCION[sub]) };
    return { tipo: "abrir", id: `a${Date.now().toString(36)}`, estado: "abierto", elegido: r, resultados: [r], textoConsulta: "", soloSeccion: true };
  }
  // Sin sección nombrada y sin un resultado claro: era una consulta, sigue al chat.
  const top = res[0], seg = res[1];
  // Uno claro: calza entero y ningún otro calza entero, o le saca ventaja.
  const claro = !!top && ((top.exacto && !seg?.exacto) || (top.puntaje >= 0.99 && (!seg || seg.puntaje < 0.99)) || (top.puntaje >= 0.7 && (!seg || top.puntaje - seg.puntaje >= 0.2)));
  if (!destinos.length && !claro) return null;
  const base = { tipo: "abrir", id: `a${Date.now().toString(36)}`, textoConsulta: ap.textoConsulta, seccion: ETIQUETA[nombrados[0]] || "", destinoSeccion: nombrados[0] && puede(nombrados[0]) ? conCtx(DESTINO_SECCION[nombrados[0]]) : null };
  if (!res.length) return { ...base, estado: bloqueados.length && !donde.size ? "sinAcceso" : "nada", resultados: [] };
  if (claro || res.length === 1) return { ...base, estado: "abierto", elegido: top, resultados: res.slice(0, 5) };
  return { ...base, estado: "elegir", resultados: res.slice(0, 6) };
}
