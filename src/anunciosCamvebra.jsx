// ============================================================
// Anuncios de Camvebra: para todos o para algunas especialidades.
// Viven en la tabla anuncios_camvebra (supabase/camvebra-anuncios.sql), aparte
// de `boletines`, que es de urosearch.com. Solo se usan si la marca tiene
// `anuncio` en marca.js.
// ============================================================
import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { MARCA } from "./marca";
import { identidadDeEspecialidad } from "./identidades";
import { uroToast, uroConfirm } from "./ui";

// ¿El anuncio le corresponde a esta especialidad? Sin lista = todo Camvebra.
// Compara también por identidad: "Residente Urología" recibe los de "Urología".
export function anuncioEsPara(anuncio, especialidad) {
  const lista = anuncio.especialidades;
  if (!lista?.length) return true;
  const mia = identidadDeEspecialidad(especialidad)?.id;
  return lista.some((e) => e === especialidad || (!!mia && identidadDeEspecialidad(e)?.id === mia));
}

// El anuncio publicado más reciente que le corresponde a la persona (o null).
export async function ultimoAnuncioPara(especialidad) {
  const { data, error } = await supabase.from("anuncios_camvebra")
    .select("id, titulo, contenido, especialidades, fecha_creacion")
    .eq("publicado", true).order("fecha_creacion", { ascending: false }).limit(100);
  if (error) return null;
  return (data || []).find((a) => anuncioEsPara(a, especialidad)) || null;
}

// ─── Administración: crear, publicar/ocultar y eliminar ───
export function AnunciosAdmin() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [paraTodos, setParaTodos] = useState(true);
  const [elegidas, setElegidas] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState("");

  const cargar = async () => {
    const { data, error } = await supabase.from("anuncios_camvebra").select("*").order("fecha_creacion", { ascending: false });
    setMsg(error ? `⚠️ ${error.message}. ¿Ya corriste camvebra-anuncios.sql en Supabase?` : "");
    setItems(data || []);
    setCargando(false);
  };
  useEffect(() => { cargar(); }, []);

  const listo = titulo.trim() && contenido.trim() && (paraTodos || elegidas.length > 0);
  const alternar = (e) => setElegidas((l) => l.includes(e) ? l.filter((x) => x !== e) : [...l, e]);

  const publicar = async () => {
    if (!listo || guardando) return;
    const destino = paraTodos ? "todo Camvebra" : elegidas.join(", ");
    if (!(await uroConfirm(`¿Publicar «${titulo.trim()}»?\n\nLo recibirá: ${destino}.`))) return;
    setGuardando(true);
    const { error } = await supabase.from("anuncios_camvebra")
      .insert({ titulo: titulo.trim(), contenido: contenido.trim(), especialidades: paraTodos ? null : elegidas });
    setGuardando(false);
    if (error) return setMsg("⚠️ " + error.message);
    setTitulo(""); setContenido(""); setParaTodos(true); setElegidas([]);
    uroToast("✓ Anuncio publicado: lo verán al abrir la app.");
    cargar();
  };
  // Se pide la fila de vuelta: sin permisos, la base no da error pero tampoco cambia nada.
  const alternarPublicado = async (a) => {
    const { data, error } = await supabase.from("anuncios_camvebra").update({ publicado: !a.publicado }).eq("id", a.id).select("id");
    if (error || !data?.length) return uroToast("⚠️ No se pudo cambiar el anuncio" + (error ? ": " + error.message : "."));
    setItems((l) => l.map((x) => x.id === a.id ? { ...x, publicado: !a.publicado } : x));
  };
  const eliminar = async (a) => {
    if (!(await uroConfirm(`¿Eliminar el anuncio «${a.titulo}»?`))) return;
    const { data, error } = await supabase.from("anuncios_camvebra").delete().eq("id", a.id).select("id");
    if (error || !data?.length) return uroToast("⚠️ No se pudo eliminar el anuncio" + (error ? ": " + error.message : "."));
    setItems((l) => l.filter((x) => x.id !== a.id));
  };

  const inp = { width: "100%", padding: "10px 12px", fontSize: "var(--fs-2)", border: "0.5px solid var(--borde)", borderRadius: 8, background: "var(--fondo-suave)", color: "var(--texto)", boxSizing: "border-box", marginBottom: 8 };
  const opcion = { display: "flex", alignItems: "center", gap: 7, fontSize: "var(--fs-1)", color: "var(--texto)", cursor: "pointer" };
  const boton = { padding: "6px 11px", fontSize: "var(--fs-0)", borderRadius: 6, cursor: "pointer" };
  const vacio = { textAlign: "center", padding: 16, color: "var(--texto-ter)", fontSize: "var(--fs-1)" };

  return (
    <div style={{ marginTop: 22, paddingTop: 18, borderTop: "0.5px solid var(--borde)" }}>
      <div style={{ fontSize: "var(--fs-3)", fontWeight: 600, color: "var(--texto)", marginBottom: 4 }}>📣 Anuncios de Camvebra</div>
      <div style={{ fontSize: "var(--fs-1)", color: "var(--texto-sec)", marginBottom: 12, lineHeight: 1.5 }}>Cada persona ve una vez el anuncio más reciente que le corresponde. No aparecen en UroSearch.</div>
      <input value={titulo} maxLength={200} onChange={(e) => setTitulo(e.target.value)} placeholder="Título" aria-label="Título del anuncio" style={inp} disabled={guardando} />
      <textarea value={contenido} maxLength={5000} onChange={(e) => setContenido(e.target.value)} rows={5} placeholder="Texto del anuncio" aria-label="Texto del anuncio" style={{ ...inp, resize: "vertical" }} disabled={guardando} />
      <div style={{ fontSize: "var(--fs-1)", fontWeight: 600, color: "var(--texto)", margin: "4px 0 6px" }}>¿Quién lo recibe?</div>
      <label style={{ ...opcion, marginBottom: 6 }}><input type="radio" name="destino-anuncio" checked={paraTodos} onChange={() => setParaTodos(true)} disabled={guardando} />Todo Camvebra</label>
      <label style={{ ...opcion, marginBottom: 8 }}><input type="radio" name="destino-anuncio" checked={!paraTodos} onChange={() => setParaTodos(false)} disabled={guardando} />Solo algunas especialidades{!paraTodos && ` (${elegidas.length})`}</label>
      {!paraTodos && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 7, padding: 10, marginBottom: 8, border: "0.5px solid var(--borde)", borderRadius: 8 }}>
          {MARCA.especialidades.map((e) => (
            <label key={e} style={opcion}><input type="checkbox" checked={elegidas.includes(e)} onChange={() => alternar(e)} disabled={guardando} />{e}</label>
          ))}
        </div>
      )}
      {msg && <div style={{ fontSize: "var(--fs-1)", color: "var(--peligro)", background: "var(--peligro-bg)", padding: "8px 10px", borderRadius: 6, marginBottom: 8, lineHeight: 1.45 }}>{msg}</div>}
      <button onClick={publicar} disabled={guardando || !listo} style={{ width: "100%", padding: 11, fontSize: "var(--fs-2)", fontWeight: 700, background: "var(--primario)", color: "var(--texto-inv)", border: "none", borderRadius: 9, cursor: "pointer", opacity: guardando || !listo ? 0.6 : 1, marginBottom: 14 }}>{guardando ? "Publicando…" : "Publicar anuncio"}</button>
      {cargando ? <div style={vacio}>Cargando…</div> : items.length === 0 ? <div style={vacio}>Aún no hay anuncios.</div> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {items.map((a) => (
            <div key={a.id} style={{ background: "var(--superficie)", border: "0.5px solid var(--borde)", borderRadius: 10, padding: "10px 12px" }}>
              <div style={{ fontSize: "var(--fs-2)", fontWeight: 700, color: "var(--texto)" }}>{a.titulo}</div>
              <div style={{ fontSize: "var(--fs-0)", color: "var(--texto-ter)", margin: "2px 0 6px" }}>{a.publicado ? "Publicado" : "Oculto"} · {new Date(a.fecha_creacion).toLocaleDateString("es-CL")} · Para: {a.especialidades?.length ? a.especialidades.join(", ") : "todo Camvebra"}</div>
              <div style={{ fontSize: "var(--fs-1)", color: "var(--texto-sec)", lineHeight: 1.5, whiteSpace: "pre-wrap", marginBottom: 8 }}>{a.contenido}</div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => alternarPublicado(a)} style={{ ...boton, background: "var(--fondo-suave)", color: "var(--primario)", border: "0.5px solid var(--borde)" }}>{a.publicado ? "Ocultar" : "Publicar"}</button>
                <button onClick={() => eliminar(a)} style={{ ...boton, background: "none", color: "var(--peligro)", border: "0.5px solid var(--peligro)" }}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
