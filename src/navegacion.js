// ============================================================
// IR A LO QUE DICE UNA NOTIFICACIÓN
// La campana y el aviso del teléfono llaman a irA(destino). App.jsx cambia de
// pestaña, sección y equipo; el panel que corresponde (paciente, cirugía,
// catéter) toma su parte con tomarApertura() cuando ya tiene sus datos.
//
// destino = { tab, sub?, contexto?, paciente?, cirugia?, cateter?, filtro?,
//             seccion?, item?, nuevoDesde?, compartido?, pacienteEnTexto? }
// ============================================================
const VIGENCIA = 60000;
let pendiente = null;

// Catéteres vivía en su propia sección (v3.9–v3.10); ahora es una sección de Seguimiento.
const normalizar = (d) => (d.tab === "hospital" && d.sub === "cateteres" ? { ...d, sub: "seguimiento", seccion: "cateteres" } : d);

export function irA(destino) {
  if (!destino || typeof destino !== "object" || !destino.tab) return false;
  destino = normalizar(destino);
  pendiente = { ...destino, en: Date.now() };
  try {
    window.dispatchEvent(new CustomEvent("uro-ir", { detail: destino }));
    // Después de que la app cambió de pestaña: el panel ya está montado.
    setTimeout(() => window.dispatchEvent(new Event("uro-apertura")), 0);
  } catch { /* sin ventana */ }
  return true;
}

export function mirarApertura(clave) {
  if (!pendiente || Date.now() - pendiente.en > VIGENCIA) return null;
  return pendiente[clave] ?? null;
}
export function tomarApertura(clave) {
  const v = mirarApertura(clave);
  if (v !== null && pendiente) delete pendiente[clave];
  return v;
}
// ¿Lo pedido es de este equipo (o de la lista personal)? Mientras la app cambia
// de equipo, el panel todavía tiene los datos del anterior.
export function aperturaPara(contexto) {
  const c = mirarApertura("contexto");
  return !c || c === (contexto || "personal");
}

// Destino de una notificación. Las nuevas lo traen guardado; para las
// anteriores se deduce del tipo y del texto.
export function destinoDeNotificacion(n) {
  if (!n) return null;
  if (n.destino && typeof n.destino === "object" && n.destino.tab) return n.destino;
  const t = String(n.texto || ""), s = t.toLowerCase();
  if (n.tipo === "cateter") return { tab: "hospital", sub: "seguimiento", seccion: "cateteres" };
  if (n.tipo === "seguimiento") return { tab: "hospital", sub: "seguimiento" };
  if (n.tipo === "cirugia") return { tab: "hospital", sub: "tabla" };
  if (n.tipo === "paciente" || n.tipo === "pendiente") return { tab: "hospital", sub: "pacientes", pacienteEnTexto: t };
  if (n.tipo === "logbook" || /\blogbook\b/.test(s)) return { tab: "logbook", sub: "lista", ...(/compartió/.test(s) ? { compartido: true } : {}) };
  if (/^ahora eres administrador/.test(s)) return { tab: "admin" };
  if (/nota del equipo/.test(s)) return { tab: "hospital", sub: "notas" };
  if (/interconsulta/.test(s)) return { tab: "hospital", sub: "interconsultas" };
  if (/seguimiento/.test(s)) return { tab: "hospital", sub: "seguimiento" };
  if (/cat[eé]ter/.test(s)) return { tab: "hospital", sub: "seguimiento", seccion: "cateteres" };
  return null;
}

// La notificación que se tocó en el teléfono, entre las últimas del usuario.
// El aviso trae el texto que se mostró (y el id si el servidor lo manda).
const norm = (x) => String(x || "").replace(/\s+/g, " ").trim();
export function buscarNotificacion(lista, aviso) {
  if (!aviso || !Array.isArray(lista)) return null;
  if (aviso.id) { const n = lista.find((x) => String(x.id) === String(aviso.id)); if (n) return n; }
  const b = norm(aviso.texto).replace(/(…|\.\.\.)$/, "");
  if (!b) return null;
  return lista.find((x) => norm(x.texto) === b)
    || (b.length >= 20 ? lista.find((x) => { const t = norm(x.texto); return t.startsWith(b) || b.startsWith(t); }) : null)
    || null;
}

// Paciente nombrado en el texto de una notificación antigua: solo si hay uno.
const sinTildes = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function pacienteEnTexto(lista, texto) {
  const t = ` ${sinTildes(texto).replace(/[^a-z0-9ñ]+/g, " ")} `;
  const hallados = (lista || []).filter((p) => {
    const n = sinTildes(p.iniciales).replace(/[^a-z0-9ñ]+/g, " ").trim();
    return n.length >= 5 && n.includes(" ") && t.includes(` ${n} `);
  });
  return hallados.length === 1 ? hallados[0] : null;
}
