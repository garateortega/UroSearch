// Aviso de Camvebra a quien tiene un sitio propio (ver otrosSitios.js).
import { useState, useEffect } from "react";
import { nombreSitio } from "./marca";
import { estaInstalada } from "./push";
import { listarMisEquipos } from "./equipos";
import { sitioPropio, vaSolo, quedarse, pasarA, ultimoSitio } from "./otrosSitios";

const SEGUNDOS = 6;
const boton = { padding: 12, fontSize: "var(--fs-2)", fontWeight: 600, borderRadius: 9, cursor: "pointer", border: "none", width: "100%" };
const abrirAparte = (destino) => window.open(destino.url, "_blank", "noopener");

export default function AvisoSitio({ usuario }) {
  const destino = sitioPropio(usuario);
  const claveOculto = `cv_aviso_sitio_${usuario.id}`;
  const [modo, setModo] = useState(null);   // null | "solo" | "aviso"
  const [quedan, setQuedan] = useState(SEGUNDOS);
  const [error, setError] = useState("");
  const [yendo, setYendo] = useState(false);
  const id = destino?.id;

  useEffect(() => {
    if (!id) return;
    let vivo = true, oculto = false;
    try { oculto = localStorage.getItem(claveOculto) === "1"; } catch { /* sin almacenamiento */ }
    const aviso = oculto ? null : "aviso";
    (async () => {
      let solo = vaSolo(usuario, estaInstalada());
      if (solo) {
        // En un grupo multiespecialidad se trabaja desde Camvebra: ahí no se lleva a nadie.
        const r = await listarMisEquipos().catch(() => ({ ok: false }));
        solo = !!r.ok && !(r.equipos || []).some((e) => e.multiespecialidad);
      }
      if (vivo) { setQuedan(SEGUNDOS); setModo(solo ? "solo" : aviso); }
    })();
    return () => { vivo = false; };
    // Se decide una vez por persona y destino, no cada vez que cambia el perfil.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, usuario.id]);

  const ir = async () => {
    if (yendo) return;
    setYendo(true); setError("");
    const r = await pasarA(destino);
    if (!r.ok) { setError(r.error); setYendo(false); }
  };

  useEffect(() => {
    if (modo !== "solo" || yendo || error) return;
    const t = setTimeout(() => { if (quedan <= 1) ir(); else setQuedan(quedan - 1); }, 1000);
    return () => clearTimeout(t);
  });

  if (!destino || !modo) return null;
  if (modo === "aviso") {
    const cerrar = () => { try { localStorage.setItem(claveOculto, "1"); } catch { /* sin almacenamiento */ } setModo(null); };
    return (
      <div role="status" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "var(--hoy-bg)", borderBottom: "0.5px solid var(--borde)", flexShrink: 0 }}>
        <span style={{ flex: 1, fontSize: "var(--fs-1)", color: "var(--texto)", lineHeight: 1.4 }}>{destino.nombre} ya tiene su propio sitio, con tu misma cuenta.{estaInstalada() ? " Ábrelo e instálalo desde ahí." : ""}</span>
        <button onClick={() => abrirAparte(destino)} style={{ ...boton, width: "auto", padding: "7px 12px", fontSize: "var(--fs-1)", background: "var(--primario)", color: "var(--texto-inv)", flexShrink: 0 }}>Abrir {destino.nombre}</button>
        <button onClick={cerrar} aria-label="Cerrar aviso" style={{ background: "none", border: "none", color: "var(--texto-ter)", fontSize: 18, cursor: "pointer", padding: 4, lineHeight: 1 }}>✕</button>
      </div>
    );
  }
  return (
    <div role="dialog" aria-modal="true" aria-label={`${destino.nombre} ya tiene su propio sitio`} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ background: "var(--fondo)", border: "0.5px solid var(--borde)", borderRadius: 16, padding: 22, width: "100%", maxWidth: 340, textAlign: "center" }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "var(--texto)", marginBottom: 6 }}>{destino.nombre} ya tiene su propio sitio</div>
        <div style={{ fontSize: "var(--fs-2)", color: "var(--texto-sec)", lineHeight: 1.5, marginBottom: 16 }}>
          Es la misma cuenta, con tus pacientes y tu logbook. {error ? "" : yendo ? "Abriendo…" : `Te llevamos en ${quedan} s a ${new URL(destino.url).host}, sin volver a iniciar sesión.`}
        </div>
        {error && <div role="alert" style={{ fontSize: "var(--fs-1)", color: "var(--peligro)", marginBottom: 12 }}>{error}</div>}
        <button onClick={ir} disabled={yendo} style={{ ...boton, background: "var(--primario)", color: "var(--texto-inv)", opacity: yendo ? 0.6 : 1, marginBottom: 8 }}>Ir a {destino.nombre}</button>
        <button onClick={() => { quedarse(usuario); setModo("aviso"); }} disabled={yendo} style={{ ...boton, background: "none", color: "var(--texto-ter)", fontWeight: 500 }}>Quedarme en {nombreSitio()}</button>
      </div>
    </div>
  );
}

// Fila fija en Configuración, por si cerró el aviso.
export function FilaSitio({ usuario }) {
  const destino = sitioPropio(usuario);
  if (!destino) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", marginBottom: 16, borderRadius: 10, background: "var(--superficie)", border: "0.5px solid var(--borde)" }}>
      <span style={{ flex: 1, fontSize: "var(--fs-1)", color: "var(--texto)", lineHeight: 1.4 }}>{destino.nombre} ya tiene su propio sitio, con tu misma cuenta.</span>
      <button onClick={() => abrirAparte(destino)} style={{ ...boton, width: "auto", padding: "7px 12px", fontSize: "var(--fs-1)", background: "var(--primario)", color: "var(--texto-inv)", flexShrink: 0 }}>Abrir {destino.nombre}</button>
    </div>
  );
}

// En la entrada de Camvebra, si la última vez se fue a su sitio.
export function EnlaceSitio() {
  const destino = ultimoSitio();
  if (!destino) return null;
  return (
    <a href={destino.url} style={{ display: "block", textAlign: "center", padding: "11px 12px", margin: "4px 8px 8px", fontSize: "var(--fs-2)", fontWeight: 600, borderRadius: 10, background: "var(--hoy-bg)", color: "var(--primario-osc)", textDecoration: "none" }}>Ir a {destino.nombre}</a>
  );
}
