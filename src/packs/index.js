// ============================================================
// PACKS DE ESPECIALIDAD
// El núcleo (Camvebra) no nombra ninguna especialidad: todo lo propio de
// una especialidad vive en su pack. Para agregar una, se crea su carpeta
// con la misma forma que packs/urologia y se registra en PACKS.
// ============================================================
import urologia from "./urologia";
import general from "./general";
import anestesia from "./anestesia";
import cirugia from "./cirugia";
import medicina_interna from "./medicina_interna";
import ginecologia from "./ginecologia";
import traumatologia from "./traumatologia";
import pediatria from "./pediatria";
import urgencia from "./urgencia";
import familiar from "./familiar";
import psiquiatria from "./psiquiatria";
import psiquiatria_infantil from "./psiquiatria_infantil";
import patologia from "./patologia";
import { MARCA } from "../marca";

export const PACKS = { urologia, general, anestesia, cirugia, medicina_interna, ginecologia, traumatologia, pediatria, urgencia, familiar, psiquiatria, psiquiatria_infantil, patologia };

// Pack que usa LogbookPanel si nadie le pasa uno.
export const PACK_POR_DEFECTO = urologia;

const sinTildes = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Especialidad escrita en el perfil → id de pack. Devuelve null cuando la
// especialidad no define un pack (interno, enfermería, medicina general…):
// en ese caso manda la marca del sitio. Un id sin pack todavía
// también cae en la marca, hasta que se cree su carpeta.
export function packIdDeEspecialidad(texto) {
  const t = sinTildes(texto);
  if (/\burolog/.test(t)) return "urologia";   // \b: "neurología" también contiene "urolog"
  // Antes que cirugía: "cirugía ortopédica" es traumatología. La ortopedia dental no.
  if (/traumatolog|ortoped/.test(t) && !/maxil|dent/.test(t)) return "traumatologia";
  // Cirugía y psiquiatría infantil no son pediatría: siguen su propio camino.
  if (/pediatr|neonatolog/.test(t) && !/cirug|cirujan|psiquiatr/.test(t)) return "pediatria";
  // Otras cirugías (plástica, cardíaca, infantil…) no son cirugía general: siguen con el pack del sitio.
  if (/cirug|cirujan/.test(t) && !/plastic|reconstruc|cardi|torac|vascular|neuro|pediatr|infantil|maxilo|dental/.test(t)) return "cirugia";
  if (/ginec|obstet/.test(t)) return "ginecologia";
  if (/anestes/.test(t)) return "anestesia";
  if (/medicina interna/.test(t)) return "medicina_interna";
  if (/medicina de (urgencia|emergencia)|(urgencio|emergencio)log/.test(t)) return "urgencia";
  if (/medicina (general )?familiar|medicin[ao] de familia|medico familiar|familiar y comunitari/.test(t)) return "familiar";
  if (/psiquiatr/.test(t) && !/enferm/.test(t)) return /infan|adolesc|pediat|nin[oa]s/.test(t) ? "psiquiatria_infantil" : "psiquiatria";
  if (/anatomia patol|anatomopatolog|\bpatolog(o|a|ia)\b/.test(t) && !/patologia (de|del|cervical|mamaria|bucal|oral)\b/.test(t)) return "patologia";
  return null;
}

export function packPorId(id) {
  return PACKS[id] || PACKS[MARCA.pack] || PACK_POR_DEFECTO;
}

// Pack del usuario. En un sitio con pack fijo (urosearch.com) es siempre ese.
// En camvebra.cl, el de su especialidad si existe; si no, el general.
export function packDelUsuario(usuario) {
  if (MARCA.packFijo) return packPorId(MARCA.packFijo);
  return packPorId(packIdDeEspecialidad(usuario?.especialidad));
}

// Id del pack según el perfil, para lo que se busca por especialidad (enlaces).
export const packIdDelUsuario = (usuario) => MARCA.packFijo || packIdDeEspecialidad(usuario?.especialidad) || "general";

// ─── Especialidad activa (textos y prompts de App.jsx) ───
// App.jsx la fija en cada render con el usuario conectado; las funciones que
// arman prompts fuera de los componentes la leen con esp().
//   esUrologia:   si se muestran los contenidos de urología (scores, mapas…)
//   Nombre:       "Urología", "Medicina Interna"… o "" si no hay una clara
//   de:           " de urología", " de medicina interna"… o ""
//   contenido (opcional): scores, cirugías y temas de la Biblioteca
//   preguntas, ejemploAbrir (opcionales): ejemplos de la portada del chat
//   especialista: "médico urólogo", "médico especialista en …"
let usuarioActivo = null;
export function fijarUsuarioActivo(usuario) { usuarioActivo = usuario || null; }
const SIN_ESPECIALIDAD = /^(interno|interna|enfermer|otro|otra |medicina general|residente$)/;
export function esp() {
  const pack = packDelUsuario(usuarioActivo);
  if (pack.textosApp) return pack.textosApp;
  const nombre = String(usuarioActivo?.especialidad || "").trim();
  const valida = !!nombre && !SIN_ESPECIALIDAD.test(sinTildes(nombre));
  return {
    esUrologia: false,
    Nombre: valida ? nombre : "",
    de: valida ? " de " + nombre.toLowerCase() : "",
    contenido: pack.contenido,   // el general: urgencias comunes
    especialista: valida ? "médico especialista en " + nombre.toLowerCase() : "médico especialista",
  };
}
