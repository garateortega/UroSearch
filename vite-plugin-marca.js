// ============================================================
// vite-plugin-marca — título, color, íconos y manifest según VITE_MARCA
//
// Cada sitio de Vercel compila con su variable VITE_MARCA (urosearch,
// camvebra…). Sin la variable, o con "urosearch", no cambia nada.
//
// Para las demás marcas:
//   - index.html: cambia el título de la pestaña, la descripción, el color
//     de la barra del celular y el nombre de la app en iPhone.
//   - public/: arma una copia de public/ con los archivos de marcas/<marca>/
//     encima (íconos, favicon, manifest), y Vite publica esa copia. Así el
//     service worker offline precachea los íconos correctos y en el sitio no
//     queda ninguna carpeta "marcas".
//   - Mascotas: copia las de marcas/mascotas/<especialidad>/ a /mascotas/, y las
//     de Uros (public/uros/) a /mascotas/urologia/, según `mascotas`.
//   - Quita de la copia lo que es solo de UroSearch (la verificación de la
//     app de Android y la carpeta uros/).
//
// Para agregar una marca: una entrada en MARCAS y su carpeta marcas/<marca>/
// con archivos de los mismos nombres que los de public/.
// ============================================================
import fs from "fs";
import path from "path";
import { loadEnv } from "vite";

const MARCAS = {
  camvebra: {
    titulo: "Camvebra",
    tituloPestana: "Camvebra - Plataforma clínica para residentes y equipos",
    descripcion: "Camvebra - Plataforma clínica para residentes y equipos",
    color: "#12807a",
    mascotas: "todas",
    excluir: [".well-known", ".well-know", "uros"],
  },
  surgicsearch: {
    titulo: "SurgicSearch",
    tituloPestana: "SurgicSearch - Asistente Clínico de Cirugía",
    descripcion: "SurgicSearch - Asistente Clínico de Cirugía",
    color: "#1f8649",
    mascotas: ["cirugia"],
    excluir: [".well-known", ".well-know", "uros"],
  },
};

export default function marca() {
  let clave = "urosearch";
  return {
    name: "marca",
    config(config, { mode }) {
      const raiz = path.resolve(config.root || process.cwd());
      const dirEnv = typeof config.envDir === "string" ? path.resolve(raiz, config.envDir) : raiz;
      const env = loadEnv(mode, dirEnv, "");
      clave = String(process.env.VITE_MARCA || env.VITE_MARCA || "urosearch").trim().toLowerCase();
      const m = MARCAS[clave];
      const propios = path.join(raiz, "marcas", clave);
      if (!m || !fs.existsSync(propios)) return;   // UroSearch: public/ tal cual

      const publico = path.resolve(raiz, typeof config.publicDir === "string" ? config.publicDir : "public");
      const copia = path.join(raiz, "node_modules", ".marca-public", clave);
      fs.rmSync(copia, { recursive: true, force: true });
      fs.mkdirSync(copia, { recursive: true });
      if (fs.existsSync(publico)) {
        const fuera = new Set(m.excluir || []);
        for (const nombre of fs.readdirSync(publico)) {
          if (fuera.has(nombre)) continue;
          fs.cpSync(path.join(publico, nombre), path.join(copia, nombre), { recursive: true });
        }
      }
      const lleva = (id) => m.mascotas === "todas" || (m.mascotas || []).includes(id);
      const uros = path.join(publico, "uros");
      if (lleva("urologia") && fs.existsSync(uros)) fs.cpSync(uros, path.join(copia, "mascotas", "urologia"), { recursive: true });
      const mascotas = path.join(raiz, "marcas", "mascotas");
      if (fs.existsSync(mascotas)) for (const id of fs.readdirSync(mascotas)) {
        if (lleva(id)) fs.cpSync(path.join(mascotas, id), path.join(copia, "mascotas", id), { recursive: true });
      }
      fs.cpSync(propios, copia, { recursive: true });   // los de la marca reemplazan a los de public/
      console.log(`[marca] ${m.titulo}: archivos públicos de marcas/${clave}/`);
      return { publicDir: copia };
    },
    transformIndexHtml(html) {
      const m = MARCAS[clave];
      if (!m) return html;
      const meta = (nombre, valor) => (h) =>
        h.replace(new RegExp(`(<meta\\s+name=["']${nombre}["']\\s+content=["'])[^"']*(["'])`, "gi"), `$1${valor}$2`);
      return [
        (h) => h.replace(/<title>[\s\S]*?<\/title>/i, `<title>${m.tituloPestana || m.titulo}</title>`),
        meta("description", m.descripcion),
        meta("theme-color", m.color),
        meta("apple-mobile-web-app-title", m.titulo),
        meta("application-name", m.titulo),
      ].reduce((h, f) => f(h), html);
    },
  };
}
