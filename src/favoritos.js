// ============================================================
// FAVORITOS de la Biblioteca (fichas «f:id» y calculadoras «s:id»).
// Van en el perfil (onboarding_visto.favoritos), así siguen a la persona en todos
// sus dispositivos, sin tablas nuevas. `leer` y `guardar` son leerFlagsVistos y
// marcarFlagVisto de App.jsx.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { SITIO } from "./marca";

// Checklist, favoritos y enlaces: apagados en urosearch.com, que no cambia.
export const BIBLIOTECA_EXTRA = SITIO !== "urosearch";

const lista = (v) => (Array.isArray(v?.favoritos) ? v.favoritos : []);
let cola = Promise.resolve();   // dos toques seguidos no se pisan
export function useFavoritos(usuarioId, leer, guardar) {
  const [favoritos, setFavoritos] = useState(null);   // null = cargando: aún no se muestran estrellas
  useEffect(() => {
    if (!BIBLIOTECA_EXTRA || !usuarioId) return;
    let vivo = true;
    cola.then(() => leer(usuarioId)).then((v) => { if (vivo) setFavoritos(lista(v)); });
    return () => { vivo = false; };
  }, [usuarioId, leer]);
  const alternar = useCallback((id) => {
    const agregar = !favoritos.includes(id);
    const aplicar = (l) => (agregar ? [...new Set([...l, id])] : l.filter((x) => x !== id));
    setFavoritos(aplicar);
    cola = cola.then(async () => { await guardar(usuarioId, "favoritos", aplicar(lista(await leer(usuarioId)))); }).catch(() => {});
  }, [favoritos, usuarioId, leer, guardar]);
  const ordenar = (items, idDe) => (favoritos?.length ? [...items].sort((a, b) => favoritos.includes(idDe(b)) - favoritos.includes(idDe(a))) : items);
  return { favoritos, alternar, ordenar };
}
