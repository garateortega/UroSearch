import json, sys
filas = json.load(open(sys.argv[1], encoding="utf-8")); salida = sys.argv[2]
# Orden para reconocer la especialidad: lo más específico primero
# (Neurocirugía es de NeuroSearch; Cirugía Plástica, de PlasticoSearch).
orden = ["urologia", "plastica", "neurologia", "cirugia"]
filas.sort(key=lambda f: (orden.index(f["id"]) if f["id"] in orden else len(orden)))
def rgb(h): h = h.lstrip("#"); return [int(h[i:i+2], 16) for i in (0, 2, 4)]
def obj(d): return "{ " + ", ".join(f'"{k}": "{v}"' for k, v in d.items()) + " }"
out = ['''// ============================================================
// Identidad de cada especialidad dentro de Camvebra
//
// Al iniciar sesión, Camvebra toma el nombre, el ícono y los colores de la
// especialidad del perfil (GineSearch, CardioSearch…). Antes de entrar, y para
// internos, enfermería u "Otro", se ve Camvebra. Solo actúa en las marcas con
// `identidades: true` (o `identidadFija`, como SurgicSearch) en marca.js:
// urosearch.com nunca cambia.
//
// Los colores y los íconos salen de tools/identidades_gen.py, que revisa el
// contraste (letra blanca en los botones, texto sobre el fondo) en claro y en
// oscuro. Para agregar una especialidad: una fila aquí (o en el generador).
// ============================================================
import { MARCA } from "./marca";
import { MASCOTAS } from "./mascotas";

const sinTildes = (t) => String(t || "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();

export const IDENTIDADES = [''']
for f in filas:
    tm = "™" if f["id"] in ("urologia", "cirugia") else ""
    svg = "null" if f["svg"] is None else "`" + f["svg"] + "`"
    out.append(f'''  {{
    id: "{f["id"]}", nombre: "{f["nombre"]}", area: "{f["area"]}", tm: "{tm}",
    patron: /{f["patron"]}/,
    colorPdf: {rgb(f["claro"]["--primario"])},
    claro: {obj(f["claro"])},
    oscuro: {obj(f["oscuro"])},
    svg: {svg},
  }},''')
out.append('''];

// Identidad de una especialidad escrita libremente ("Residente Urología",
// "Ginecología y Obstetricia"…). null si no corresponde a ninguna.
export function identidadDeEspecialidad(texto) {
  const t = sinTildes(texto);
  if (!t) return null;
  return IDENTIDADES.find((i) => i.patron.test(t)) || null;
}

const reglas = (vars) => Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(" ");
const cssDe = (i) => `:root, [data-theme="light"] { ${reglas(i.claro)} }\\n[data-theme="dark"] { ${reglas(i.oscuro)} }`;

const BASE = { ...MARCA };
const TITULO_BASE = typeof document !== "undefined" ? document.title : "";
const COLOR_BARRA_BASE = typeof document !== "undefined" ? document.querySelector('meta[name="theme-color"]')?.getAttribute("content") : null;
let actual;   // id de la identidad aplicada (null = la de la marca)

// Aplica la identidad de la especialidad del usuario (o vuelve a la de la
// marca si no tiene, o si no hay sesión). Se llama en cada render de la app y
// solo hace algo cuando la identidad cambia.
export function aplicarIdentidad(especialidad) {
  if (!BASE.identidades && !BASE.identidadFija) return null;
  const idt = BASE.identidadFija ? IDENTIDADES.find((i) => i.id === BASE.identidadFija) : identidadDeEspecialidad(especialidad);
  const clave = idt ? idt.id : null;
  if (clave === actual) return idt;
  actual = clave;
  for (const k of Object.keys(MARCA)) if (!(k in BASE)) delete MARCA[k];
  Object.assign(MARCA, BASE);
  if (idt) {
    const area = idt.area.toLowerCase();
    const mascota = MASCOTAS[idt.id];   // sin mascota propia se muestra el logo
    Object.assign(MARCA, {
      nombre: idt.nombre, tm: idt.tm, asistente: mascota ? mascota.nombre : idt.nombre,
      mascota: !!mascota,
      mascotaCarpeta: mascota ? `mascotas/${idt.id}/` : null,
      mascotaPoses: mascota ? mascota.poses : null,
      subtitulo: `Asistente Clínico de ${idt.area}`,
      asistenteDesc: `asistente clínico de ${area}`,
      descripcion: `app clínica de ${area}`,
      colorPdf: idt.colorPdf,
      logo: idt.svg ? "especialidad" : null,   // urología usa el logo de UroSearch
      iconoSvg: idt.svg,
      identidad: idt.id,
    });
  }
  if (typeof document !== "undefined") {
    let st = document.getElementById("camvebra-identidad");
    if (!st) { st = document.createElement("style"); st.id = "camvebra-identidad"; document.head.appendChild(st); }
    st.textContent = idt ? cssDe(idt) : "";
    document.title = idt ? `${idt.nombre} - Asistente Clínico de ${idt.area}` : TITULO_BASE;
    const barra = document.querySelector('meta[name="theme-color"]');
    if (barra) barra.setAttribute("content", idt ? idt.claro["--primario"] : (COLOR_BARRA_BASE || ""));
  }
  return idt;
}
''')
open(salida, "w", encoding="utf-8").write("\n".join(out))
print("identidades.js:", len(filas), "especialidades")
