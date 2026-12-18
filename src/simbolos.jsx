// ============================================================
// SÍMBOLOS — un ícono por área (próstata, vejiga, testículo…)
// Los usan las secciones de Seguimiento y las categorías de Protocolos.
// Trazo fino, mismo estilo que el resto de los íconos de la app.
// ============================================================

const TRAZOS = {
  prostata: (
    <>
      <path d="M5.6 8.6C5.6 6.1 8.4 4.6 12 4.6s6.4 1.5 6.4 4c0 4.9-3.2 9.9-6.4 9.9S5.6 13.5 5.6 8.6z" />
      <path d="M12 2v20" strokeDasharray="2.2 1.8" />
    </>
  ),
  vejiga: (
    <>
      <path d="M5.8 10c0-2.4 2.6-4 6.2-4s6.2 1.6 6.2 4c0 4-2.6 7.2-6.2 7.2S5.8 14 5.8 10z" />
      <path d="M8.4 6.6 6.4 2.6M15.6 6.6l2-4M12 17.2V22" />
    </>
  ),
  testiculo: (
    <>
      <ellipse cx="10.6" cy="14.6" rx="4.8" ry="6.1" />
      <path d="M15 9.4c2 .5 2.8 2.7 2.2 5.1-.4 1.6-1.4 2.7-2.6 3.2M13.4 8.7c.6-2.2.4-4.5-.4-6.7" />
    </>
  ),
  rinon: (
    <>
      <path d="M14.2 3.6c-3.9-1.3-8.4 1.2-8.9 6.4-.4 4.3 2.1 8.5 5.8 9 2.7.4 4.2-1.3 3.8-3.2-.3-1.3-1.5-2-1.4-3.5.1-1.5 1.6-2 2-3.4.5-1.9-.3-4.6-1.3-5.3z" />
      <path d="M14.6 12.4c1.9.4 3.1 1.8 3.4 4.1L18.4 22" />
    </>
  ),
  litiasis: (
    <>
      <path d="M6.2 9.2 10.6 4.8l6.3 1.6 2.6 6-3.6 6.4-7.2.6-3.2-5.6z" />
      <path d="M10.6 4.8l1.6 6.2 7.3 1.4M12.2 11l-3.7 8.4M12.2 11 5.5 12.6" />
    </>
  ),
  cateter: (
    <path d="M8.2 6.8a2.6 2.6 0 1 0-2.6-2.6M8.2 6.8C12 7.2 12 10.6 12 12.6s0 5.4 3.8 5.8M15.8 18.4a2.6 2.6 0 1 1 2.6 2.6" />
  ),
  uretra: (
    <>
      <path d="M9.4 2.6v6.6c0 1.4-.9 2.3-.9 4s.9 2.6.9 4v4.2M14.6 2.6v6.6c0 1.4.9 2.3.9 4s-.9 2.6-.9 4v4.2" />
      <path d="M10.6 12.8h2.8" />
    </>
  ),
  general: (
    <>
      <rect x="3.8" y="5.4" width="16.4" height="14.8" rx="2" />
      <path d="M3.8 9.8h16.4M8.2 3v4.6M15.8 3v4.6M9 14.6l2 2 4-4" />
    </>
  ),
};

export const SIMBOLOS = [
  ["prostata", "Próstata"],
  ["vejiga", "Vejiga"],
  ["testiculo", "Testículo"],
  ["rinon", "Riñón"],
  ["litiasis", "Litiasis"],
  ["uretra", "Uretra"],
  ["cateter", "Catéteres"],
  ["general", "General"],
];

export function Simbolo({ id, size = 22, title }) {
  const t = TRAZOS[id] || TRAZOS.general;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : "true"} style={{ flexShrink: 0, display: "block" }}>
      {t}
    </svg>
  );
}

// Símbolo que corresponde a un nombre o categoría escrita a mano.
const sinTildes = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function simboloDeTexto(texto) {
  const t = sinTildes(texto);
  if (/cateter|doble ?j|\bjj\b|nefrostom|cistostom|\bsonda/.test(t)) return "cateter";
  if (/prostat|\bhpb\b|\bpsa\b/.test(t)) return "prostata";
  if (/testic|seminom|orqui|escrot/.test(t)) return "testiculo";
  if (/vejig|vesical|urotel|\brtu-?v\b|cistosc|nmibc/.test(t)) return "vejiga";
  if (/litias|calcul|piedra|\bnlp|\brirs\b|ureterosc|endour/.test(t)) return "litiasis";
  if (/uretr|estenos|hipospad|pene|androl/.test(t)) return "uretra";
  if (/rinon|renal|nefr|pielo|suprarren|trasplant/.test(t)) return "rinon";
  return "general";
}
