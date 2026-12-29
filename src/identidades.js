// ============================================================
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

const sinTildes = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const IDENTIDADES = [
  {
    id: "urologia", nombre: "UroSearch", area: "Urología", tm: "™",
    patron: /\burolog/,
    colorPdf: [20, 92, 158],
    claro: { "--fondo": "#e9f1f9", "--header-bg": "#d5e5f3", "--fondo-suave": "#f3f8fc", "--primario": "#145c9e", "--primario-osc": "#154775", "--primario-claro": "#7cb0de", "--navy-fijo": "#112d45", "--hoy-bg": "#e5eff8", "--est-prog-bg": "#e5eef5", "--borde": "#bdd2e5", "--borde-suave": "#d7e4ef", "--texto": "#142c43", "--texto-sec": "#386894", "--texto-ter": "#648eb4" },
    oscuro: { "--fondo": "#0d1319", "--header-bg": "#121b24", "--fondo-suave": "#141e26", "--superficie": "#1a242e", "--borde": "#2e3e4c", "--borde-suave": "#24313c", "--primario-osc": "#90b9df", "--primario-claro": "#2c6396", "--navy-fijo": "#131c25", "--hoy-bg": "#1f2f3d", "--est-prog-bg": "#1e2c38", "--texto": "#dee9f2", "--primario": "#388edc", "--texto-sec": "#94b4d1", "--texto-ter": "#6086a9" },
    svg: null,
  },
  {
    id: "plastica", nombre: "PlasticSearch", area: "Cirugía Plástica y Reconstructiva", tm: "",
    patron: /plastic|reconstruc/,
    colorPdf: [182, 88, 23],
    claro: { "--fondo": "#f9f0e9", "--header-bg": "#f3e2d5", "--fondo-suave": "#fcf7f3", "--primario": "#b65817", "--primario-osc": "#753c15", "--primario-claro": "#dea47c", "--navy-fijo": "#452711", "--hoy-bg": "#f8ede5", "--est-prog-bg": "#f5ece5", "--borde": "#e5cdbd", "--borde-suave": "#efe1d7", "--texto": "#432714", "--texto-sec": "#945e38", "--texto-ter": "#b48564" },
    oscuro: { "--fondo": "#19120d", "--header-bg": "#241912", "--fondo-suave": "#261c14", "--superficie": "#2e221a", "--borde": "#4c3a2e", "--borde-suave": "#3c2e24", "--primario-osc": "#dfb090", "--primario-claro": "#96572c", "--navy-fijo": "#251a13", "--hoy-bg": "#3d2b1f", "--est-prog-bg": "#38291e", "--texto": "#f2e6de", "--primario": "#d97026", "--texto-sec": "#d1ad94", "--texto-ter": "#a97e60" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#ee6c12" stroke-width="2"/><path d="M18.4 40.2 C18.8 36.6 17.6 34.4 15.4 31.4 C10.6 24.6 12.6 10.8 24.4 10.8 C31.4 10.8 34.6 15 34.6 19.2 C34.6 21.4 34.4 22.4 35.6 24.4 L37.8 27.8 C38.4 28.9 37.6 29.5 36 29.7 L36.3 31.5 L35.2 32.3 L35.6 33.8 C35.8 36.2 33.6 36.8 29.6 36.2 L29.2 40.2 Z" fill="#ee6c12"/><path d="M24.4 10.8 C12.6 10.8 10.6 24.6 15.4 31.4 C17.4 28.6 18.4 27 18.2 23.6 C22.4 23.2 28.6 20.6 30.4 13 C28.8 11.6 26.8 10.8 24.4 10.8 Z" fill="#f5aa76"/><path d="M29.2 22.6 Q30.8 21.4 32.4 22.6" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.4 26.8 C20.8 31.4 24.6 34.2 32.6 34" stroke="#fff" stroke-width="1.6" stroke-dasharray="2.2 2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M27.2 25 C26.6 27.4 28.4 29.8 31.6 30.2" stroke="#fff" stroke-width="1.5" stroke-dasharray="1.8 2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "neurologia", nombre: "NeuroSearch", area: "Neurología", tm: "",
    patron: /neurol|neurocir/,
    colorPdf: [16, 130, 133],
    claro: { "--fondo": "#e9f8f9", "--header-bg": "#d5f2f3", "--fondo-suave": "#f3fbfc", "--primario": "#108285", "--primario-osc": "#157275", "--primario-claro": "#7cdbde", "--navy-fijo": "#114445", "--hoy-bg": "#e5f7f8", "--est-prog-bg": "#e5f5f5", "--borde": "#bde4e5", "--borde-suave": "#d7efef", "--texto": "#144243", "--texto-sec": "#2e787a", "--texto-ter": "#51a6a8" },
    oscuro: { "--fondo": "#0d1919", "--header-bg": "#122324", "--fondo-suave": "#142626", "--superficie": "#1a2d2e", "--borde": "#2e4b4c", "--borde-suave": "#243c3c", "--primario-osc": "#90dcdf", "--primario-claro": "#2c9396", "--navy-fijo": "#132525", "--hoy-bg": "#1f3c3d", "--est-prog-bg": "#1e3838", "--texto": "#def2f2", "--primario": "#1da1a5", "--texto-sec": "#94cfd1", "--texto-ter": "#60a7a9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#02999e" stroke-width="2"/><path d="M24.3 13.6 C19.2 13.2 14.6 15.8 14 20.4 C11.8 22.6 12.2 27.2 14.4 28.8 C14.4 32.8 18.4 35.8 22 34.8 C22.9 35.8 23.8 36.2 24.3 36.2 Z" fill="#02999e"/><path d="M18.2 18.8 C20.4 18.8 21.4 21 20.4 23" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.8 25.4 C18.4 24.8 20.6 26.4 20 29.4" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.4 27.6 C21 30.2 19.4 31.4 17.6 31.4" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(50 0) scale(-1 1)"><path d="M24.3 13.6 C19.2 13.2 14.6 15.8 14 20.4 C11.8 22.6 12.2 27.2 14.4 28.8 C14.4 32.8 18.4 35.8 22 34.8 C22.9 35.8 23.8 36.2 24.3 36.2 Z" fill="#02999e"/><path d="M18.2 18.8 C20.4 18.8 21.4 21 20.4 23" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.8 25.4 C18.4 24.8 20.6 26.4 20 29.4" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.4 27.6 C21 30.2 19.4 31.4 17.6 31.4" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  },
  {
    id: "cirugia", nombre: "SurgicSearch", area: "Cirugía", tm: "™",
    patron: /cirug/,
    colorPdf: [31, 134, 73],
    claro: { "--fondo": "#e9f9f0", "--header-bg": "#d5f3e1", "--fondo-suave": "#f3fcf7", "--primario": "#1f8649", "--primario-osc": "#1a703d", "--primario-claro": "#7cdea4", "--navy-fijo": "#114526", "--hoy-bg": "#e5f8ed", "--est-prog-bg": "#e5f5ec", "--borde": "#bde5cd", "--borde-suave": "#d7efe1", "--texto": "#144327", "--texto-sec": "#2e7a4d", "--texto-ter": "#51a875" },
    oscuro: { "--fondo": "#0d1912", "--header-bg": "#122419", "--fondo-suave": "#14261c", "--superficie": "#1a2e22", "--borde": "#2e4c3a", "--borde-suave": "#243c2e", "--primario-osc": "#90dfb0", "--primario-claro": "#2c9657", "--navy-fijo": "#13251a", "--hoy-bg": "#1f3d2b", "--est-prog-bg": "#1e3829", "--texto": "#def2e6", "--primario": "#27a55b", "--texto-sec": "#94d1ad", "--texto-ter": "#60a97e" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="24" fill="#f0faf7"/><clipPath id="cv-surgic-clip"><circle cx="25" cy="25" r="24"/></clipPath><g clip-path="url(#cv-surgic-clip)"><path d="M0 40 C16 44 26 33 50 35 V50 H0 Z" fill="#0b783e"/><path d="M0 42 C18 45 28 36 50 37" stroke="#f0faf7" stroke-width=".4" fill="none"/><path d="M0 45 C20 47 26 39 50 40.4 V50 H0 Z" fill="#82b98f" stroke="#f0faf7" stroke-width=".6"/></g><circle cx="25" cy="25" r="24.1" fill="none" stroke="#0b783e" stroke-width="1.6"/><path d="M22 25 L24.2 27 C22.8 28 22.3 28.9 22.2 30.2 L17.2 35.4 C15 37.6 12.6 38.1 9.6 37.7 L20.9 27.5 Z" fill="#82b98f"/><path d="M17.2 32.2 L21.2 28.1" stroke="#f0faf7" stroke-width=".9" stroke-linecap="round"/><path d="M24.6 24 L37 11.3" stroke="#0b783e" stroke-width="4.3" stroke-linecap="round"/><path d="M25.8 19.4 L29.2 22.6 M27.8 17.4 L31.1 20.6 M29.7 15.5 L32.8 18.6" stroke="#f0faf7" stroke-width=".6"/></svg>`,
  },
  {
    id: "ginecologia", nombre: "GineSearch", area: "Ginecología", tm: "",
    patron: /ginec|obstet/,
    colorPdf: [227, 28, 85],
    claro: { "--fondo": "#f9e9ee", "--header-bg": "#f3d5de", "--fondo-suave": "#fcf3f6", "--primario": "#e31c55", "--primario-osc": "#751530", "--primario-claro": "#de7c98", "--navy-fijo": "#451120", "--hoy-bg": "#f8e5eb", "--est-prog-bg": "#f5e5ea", "--borde": "#e5bdc8", "--borde-suave": "#efd7de", "--texto": "#431421", "--texto-sec": "#943852", "--texto-ter": "#b4647b" },
    oscuro: { "--fondo": "#190d10", "--header-bg": "#241217", "--fondo-suave": "#26141a", "--superficie": "#2e1a1f", "--borde": "#4c2e37", "--borde-suave": "#3c242b", "--primario-osc": "#df90a7", "--primario-claro": "#962c4a", "--navy-fijo": "#251318", "--hoy-bg": "#3d1f27", "--est-prog-bg": "#381e26", "--texto": "#f2dee4", "--primario": "#e1567d", "--texto-sec": "#d194a5", "--texto-ter": "#a96075" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#f94d7e" stroke-width="2"/><path d="M20.5 20.5 Q25 18.2 29.5 20.5 L28.4 30.5 Q27.4 33.8 25 33.8 Q22.6 33.8 21.6 30.5 Z" fill="#f94d7e"/><path d="M23 23.2 L27 23.2 L25 28.6 Z" fill="#fff"/><rect x="23.5" y="33" width="3" height="5.2" rx="1.3" fill="#f94d7e"/><path d="M21 22 C17.5 19.2 14.2 18.6 13.2 22.2" stroke="#f94d7e" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 22 C32.5 19.2 35.8 18.6 36.8 22.2" stroke="#f94d7e" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.4" cy="25.6" r="2.8" fill="#fc98b4"/><circle cx="36.6" cy="25.6" r="2.8" fill="#fc98b4"/></svg>`,
  },
  {
    id: "oftalmologia", nombre: "OftalmoSearch", area: "Oftalmología", tm: "",
    patron: /oftalm/,
    colorPdf: [182, 89, 22],
    claro: { "--fondo": "#f9f0e9", "--header-bg": "#f3e2d5", "--fondo-suave": "#fcf7f3", "--primario": "#b65916", "--primario-osc": "#753d15", "--primario-claro": "#dea57c", "--navy-fijo": "#452711", "--hoy-bg": "#f8ede5", "--est-prog-bg": "#f5ece5", "--borde": "#e5cebd", "--borde-suave": "#efe1d7", "--texto": "#432714", "--texto-sec": "#945f38", "--texto-ter": "#b48664" },
    oscuro: { "--fondo": "#19120d", "--header-bg": "#241912", "--fondo-suave": "#261c14", "--superficie": "#2e221a", "--borde": "#4c3b2e", "--borde-suave": "#3c2e24", "--primario-osc": "#dfb190", "--primario-claro": "#96582c", "--navy-fijo": "#251b13", "--hoy-bg": "#3d2b1f", "--est-prog-bg": "#38291e", "--texto": "#f2e6de", "--primario": "#d97126", "--texto-sec": "#d1ae94", "--texto-ter": "#a97f60" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#f36702" stroke-width="2"/><path d="M9.5 25 Q25 12 40.5 25 Q25 38 9.5 25 Z" fill="#fff" stroke="#f36702" stroke-width="2.4" stroke-linejoin="round"/><circle cx="25" cy="25" r="6.6" fill="#fea96c" stroke="#f36702" stroke-width="1.6"/><circle cx="25" cy="25" r="3" fill="#f36702"/><circle cx="23.6" cy="23.6" r="1.1" fill="#fff"/></svg>`,
  },
  {
    id: "cardiologia", nombre: "CardioSearch", area: "Cardiología", tm: "",
    patron: /cardio/,
    colorPdf: [198, 40, 40],
    claro: { "--fondo": "#f9e9e9", "--header-bg": "#f3d5d5", "--fondo-suave": "#fcf3f3", "--primario": "#c62828", "--primario-osc": "#731717", "--primario-claro": "#de7c7c", "--navy-fijo": "#451111", "--hoy-bg": "#f8e5e5", "--est-prog-bg": "#f5e5e5", "--borde": "#e5bdbd", "--borde-suave": "#efd7d7", "--texto": "#431414", "--texto-sec": "#943838", "--texto-ter": "#b46464" },
    oscuro: { "--fondo": "#190d0d", "--header-bg": "#241212", "--fondo-suave": "#261414", "--superficie": "#2e1a1a", "--borde": "#4c2e2e", "--borde-suave": "#3c2424", "--primario-osc": "#df9090", "--primario-claro": "#962c2c", "--navy-fijo": "#251313", "--hoy-bg": "#3d1f1f", "--est-prog-bg": "#381e1e", "--texto": "#f2dede", "--primario": "#de5e5e", "--texto-sec": "#d19494", "--texto-ter": "#a96060" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#c62828" stroke-width="2"/><path d="M25 37.5 C14 29.5 10.8 23.6 13.4 18.6 C15.9 14 21.6 14.4 25 18.6 C28.4 14.4 34.1 14 36.6 18.6 C39.2 23.6 36 29.5 25 37.5 Z" fill="#c62828"/><path d="M13.8 25.2 H19.6 L21.8 21 L25 30.2 L27.6 22.2 L29.2 25.2 H36.2" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "traumatologia", nombre: "TraumaSearch", area: "Traumatología y Ortopedia", tm: "",
    patron: /traumat|ortop/,
    colorPdf: [31, 122, 61],
    claro: { "--fondo": "#e9f9ee", "--header-bg": "#d5f3df", "--fondo-suave": "#f3fcf6", "--primario": "#1f7a3d", "--primario-osc": "#1c6e37", "--primario-claro": "#7dde9d", "--navy-fijo": "#124523", "--hoy-bg": "#e5f8eb", "--est-prog-bg": "#e5f5ea", "--borde": "#bde5ca", "--borde-suave": "#d7efdf", "--texto": "#144323", "--texto-sec": "#2e7a47", "--texto-ter": "#51a86f" },
    oscuro: { "--fondo": "#0d1911", "--header-bg": "#122418", "--fondo-suave": "#14261a", "--superficie": "#1a2e20", "--borde": "#2e4c38", "--borde-suave": "#243c2c", "--primario-osc": "#90dfaa", "--primario-claro": "#2c964f", "--navy-fijo": "#132519", "--hoy-bg": "#1f3d29", "--est-prog-bg": "#1e3827", "--texto": "#def2e5", "--primario": "#2aa753", "--texto-sec": "#94d1a8", "--texto-ter": "#60a978" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#1f7a3d" stroke-width="2"/><rect x="22.4" y="9.2" width="5.2" height="11" rx="1.2" fill="#1f7a3d"/><circle cx="21.4" cy="22.4" r="4.2" fill="#1f7a3d"/><circle cx="28.6" cy="22.4" r="4.2" fill="#1f7a3d"/><rect x="18.4" y="27.6" width="13.2" height="3.6" rx="1.6" fill="#1f7a3d"/><rect x="22.4" y="30.4" width="5.2" height="10.6" rx="1.2" fill="#1f7a3d"/><rect x="29.4" y="31.4" width="1.8" height="8.8" rx="0.9" fill="#7db28e"/><path d="M24.8 24.6 C24.8 25.4 25.2 25.4 25.2 24.6" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="33.4" cy="24.2" rx="2.1" ry="2.7" fill="#7db28e"/></svg>`,
  },
  {
    id: "dermatologia", nombre: "DermaSearch", area: "Dermatología", tm: "",
    patron: /dermat/,
    colorPdf: [156, 103, 19],
    claro: { "--fondo": "#f9f3e9", "--header-bg": "#f3e7d5", "--fondo-suave": "#fcf8f3", "--primario": "#9c6713", "--primario-osc": "#754f15", "--primario-claro": "#deb87c", "--navy-fijo": "#453111", "--hoy-bg": "#f8f0e5", "--est-prog-bg": "#f5efe5", "--borde": "#e5d6bd", "--borde-suave": "#efe6d7", "--texto": "#433114", "--texto-sec": "#896834", "--texto-ter": "#b29361" },
    oscuro: { "--fondo": "#19150d", "--header-bg": "#241d12", "--fondo-suave": "#261f14", "--superficie": "#2e261a", "--borde": "#4c412e", "--borde-suave": "#3c3324", "--primario-osc": "#dfc090", "--primario-claro": "#966d2c", "--navy-fijo": "#251e13", "--hoy-bg": "#3d311f", "--est-prog-bg": "#382e1e", "--texto": "#f2eade", "--primario": "#bf8122", "--texto-sec": "#d1b994", "--texto-ter": "#a98d60" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#d08209" stroke-width="2"/><path d="M32.2 32.2 L39.6 39.6" stroke="#d08209" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22.6" cy="22.6" r="12.4" fill="#fff" stroke="#d08209" stroke-width="2.8"/><path d="M17 19.6 C17.6 16.4 21.4 15.6 24 16.8 C27 16.4 29.2 18.8 28.4 21.6 C29.6 24.4 27.8 27.6 24.8 27.4 C22.6 29.4 18.6 28.6 18 25.8 C15.8 24.4 15.6 21.4 17 19.6 Z" fill="#f9c472"/><path d="M20 21.4 C20.6 19.2 23.6 18.8 25 20.4 C26.6 21.6 26 24.6 23.8 25 C21.6 25.8 19.2 23.8 20 21.4 Z" fill="#d08209"/></svg>`,
  },
  {
    id: "psiquiatria_infantil", nombre: "InfantSearch", area: "Psiquiatría Infantil y del Adolescente", tm: "",
    patron: /psiqui.*(infan|adolesc|pediat|nin[oa]s)/,
    colorPdf: [163, 71, 186],
    claro: { "--fondo": "#f5ebf7", "--header-bg": "#ecd8f0", "--fondo-suave": "#f9f4fb", "--primario": "#a347ba", "--primario-osc": "#582664", "--primario-claro": "#c488d2", "--navy-fijo": "#37183f", "--hoy-bg": "#f3e7f6", "--est-prog-bg": "#f1e7f4", "--borde": "#dbc0e2", "--borde-suave": "#e9d9ed", "--texto": "#37183f", "--texto-sec": "#823894", "--texto-ter": "#a464b4" },
    oscuro: { "--fondo": "#160e18", "--header-bg": "#1f1322", "--fondo-suave": "#221625", "--superficie": "#291c2c", "--borde": "#45314a", "--borde-suave": "#36273a", "--primario-osc": "#cb97d8", "--primario-claro": "#7b358d", "--navy-fijo": "#211424", "--hoy-bg": "#35213a", "--est-prog-bg": "#322136", "--texto": "#eedef2", "--primario": "#b46bc7", "--texto-sec": "#c594d1", "--texto-ter": "#9b60a9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#a347ba" stroke-width="2"/><circle cx="25" cy="25.6" r="13" fill="#fff" stroke="#a347ba" stroke-width="2.1"/><path d="M24.2 12.8 C22 8.8 28.6 7.8 27.4 12" stroke="#a347ba" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.2 24 C9.6 23.6 9.6 28.6 12.4 28.2" stroke="#a347ba" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M37.8 24 C40.4 23.6 40.4 28.6 37.6 28.2" stroke="#a347ba" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 33.4 C18.6 29 17 25.8 18.6 23 C20.1 20.5 23.3 20.8 25 23.2 C26.7 20.8 29.9 20.5 31.4 23 C33 25.8 31.4 29 25 33.4 Z" fill="#ca94d7" stroke="#a347ba" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "pediatria", nombre: "PediSearch", area: "Pediatría", tm: "",
    patron: /pediat|neonat/,
    colorPdf: [151, 110, 19],
    claro: { "--fondo": "#f9f4e9", "--header-bg": "#f3ead5", "--fondo-suave": "#fcf9f3", "--primario": "#976e13", "--primario-osc": "#755715", "--primario-claro": "#dec07c", "--navy-fijo": "#453511", "--hoy-bg": "#f8f2e5", "--est-prog-bg": "#f5f0e5", "--borde": "#e5d9bd", "--borde-suave": "#efe8d7", "--texto": "#433514", "--texto-sec": "#826931", "--texto-ter": "#af955a" },
    oscuro: { "--fondo": "#19160d", "--header-bg": "#241e12", "--fondo-suave": "#262114", "--superficie": "#2e271a", "--borde": "#4c432e", "--borde-suave": "#3c3524", "--primario-osc": "#dfc790", "--primario-claro": "#96752c", "--navy-fijo": "#252013", "--hoy-bg": "#3d341f", "--est-prog-bg": "#38301e", "--texto": "#f2ecde", "--primario": "#b68820", "--texto-sec": "#d1be94", "--texto-ter": "#a99360" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#c48904" stroke-width="2"/><circle cx="14.3" cy="26.5" r="2.4" fill="#fcd16f" stroke="#c48904" stroke-width="1.5"/><circle cx="35.7" cy="26.5" r="2.4" fill="#fcd16f" stroke="#c48904" stroke-width="1.5"/><circle cx="25" cy="26.5" r="10.8" fill="#fcd16f" stroke="#c48904" stroke-width="1.9"/><path d="M24.4 16 C22.6 12.8 27.8 11.6 27 15.2" stroke="#c48904" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="21.2" cy="25.4" r="1.25" fill="#c48904"/><circle cx="28.8" cy="25.4" r="1.25" fill="#c48904"/><path d="M21.4 29.6 Q25 33.2 28.6 29.6" stroke="#c48904" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.6" cy="29.2" r="1.7" fill="#c48904" opacity="0.3"/><circle cx="31.4" cy="29.2" r="1.7" fill="#c48904" opacity="0.3"/></svg>`,
  },
  {
    id: "anestesia", nombre: "AnestheSearch", area: "Anestesiología", tm: "",
    patron: /anestes/,
    colorPdf: [219, 54, 27],
    claro: { "--fondo": "#f9ebe9", "--header-bg": "#f3dad5", "--fondo-suave": "#fcf4f3", "--primario": "#db361b", "--primario-osc": "#752215", "--primario-claro": "#de8a7c", "--navy-fijo": "#451911", "--hoy-bg": "#f8e8e5", "--est-prog-bg": "#f5e7e5", "--borde": "#e5c3bd", "--borde-suave": "#efdad7", "--texto": "#431a14", "--texto-sec": "#944538", "--texto-ter": "#b46f64" },
    oscuro: { "--fondo": "#190f0d", "--header-bg": "#241412", "--fondo-suave": "#261714", "--superficie": "#2e1d1a", "--borde": "#4c322e", "--borde-suave": "#3c2824", "--primario-osc": "#df9b90", "--primario-claro": "#963a2c", "--navy-fijo": "#251513", "--hoy-bg": "#3d231f", "--est-prog-bg": "#38221e", "--texto": "#f2e1de", "--primario": "#e0624d", "--texto-sec": "#d19c94", "--texto-ter": "#a96a60" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#fe5f45" stroke-width="2"/><g transform="rotate(-45 25 25)"><rect x="17" y="21.6" width="15.5" height="6.8" rx="1.2" fill="#fff" stroke="#fe5f45" stroke-width="2"/><rect x="17.9" y="22.5" width="6.6" height="5" fill="#fea596"/><path d="M32.5 25 H37.6" stroke="#fe5f45" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="37.4" y="21" width="2.4" height="8" rx="0.8" fill="#fe5f45"/><rect x="14.6" y="23.4" width="2.6" height="3.2" rx="0.6" fill="#fe5f45"/><path d="M14.6 25 H8.6" stroke="#fe5f45" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.5 21.8 V24.2" stroke="#fe5f45" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M23.5 21.8 V24.2" stroke="#fe5f45" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M26.5 21.8 V24.2" stroke="#fe5f45" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M29.5 21.8 V24.2" stroke="#fe5f45" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  },
  {
    id: "psiquiatria", nombre: "PsiquiSearch", area: "Psiquiatría", tm: "",
    patron: /psiqui/,
    colorPdf: [48, 118, 193],
    claro: { "--fondo": "#e9f1f9", "--header-bg": "#d5e4f3", "--fondo-suave": "#f3f7fc", "--primario": "#3076c1", "--primario-osc": "#1b446f", "--primario-claro": "#7cacde", "--navy-fijo": "#112b45", "--hoy-bg": "#e5eef8", "--est-prog-bg": "#e5edf5", "--borde": "#bdd0e5", "--borde-suave": "#d7e3ef", "--texto": "#142b43", "--texto-sec": "#386594", "--texto-ter": "#648bb4" },
    oscuro: { "--fondo": "#0d1319", "--header-bg": "#121b24", "--fondo-suave": "#141d26", "--superficie": "#1a232e", "--borde": "#2e3d4c", "--borde-suave": "#24303c", "--primario-osc": "#90b6df", "--primario-claro": "#2c5f96", "--navy-fijo": "#131c25", "--hoy-bg": "#1f2d3d", "--est-prog-bg": "#1e2b38", "--texto": "#dee8f2", "--primario": "#4b8dd3", "--texto-sec": "#94b2d1", "--texto-ter": "#6083a9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#5090d4" stroke-width="2"/><path d="M30.6 39.4 V34.6 C32.6 34.6 34.6 34.1 34.9 32.1 L35.1 29.6 L37.2 29.1 L35.4 25.6 C35.6 18 30.2 12.4 23.2 12.4 C16.6 12.4 12 17.5 12 23.6 C12 28.1 14.5 31.1 17 33.1 V39.4" stroke="#5090d4" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.6 23.5 C17.1 22.5 17.6 19.5 19.6 19.3 C19.9 17 22.9 16.3 24.1 17.8 C25.6 16.2 28.7 17.2 28.5 19.6 C30.5 20.2 30.4 23.6 28.5 24.2 C28.5 26.4 25.7 27.3 24.3 25.8 C22.9 27.2 19.8 26.4 19.9 24.4 Z" fill="#9abfe6" stroke="#5090d4" stroke-width="1.3" stroke-linejoin="round"/><path d="M23.9 19.6 C23.2 21 24.8 22 24 23.6" stroke="#5090d4" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "neumologia", nombre: "NeumoSearch", area: "Neumología", tm: "",
    patron: /neumol|broncopulm|respirat/,
    colorPdf: [16, 129, 132],
    claro: { "--fondo": "#e9f8f9", "--header-bg": "#d5f2f3", "--fondo-suave": "#f3fbfc", "--primario": "#108184", "--primario-osc": "#157375", "--primario-claro": "#7cdcde", "--navy-fijo": "#114445", "--hoy-bg": "#e5f7f8", "--est-prog-bg": "#e5f5f5", "--borde": "#bde4e5", "--borde-suave": "#d7efef", "--texto": "#144243", "--texto-sec": "#2e787a", "--texto-ter": "#51a6a8" },
    oscuro: { "--fondo": "#0d1919", "--header-bg": "#122324", "--fondo-suave": "#142626", "--superficie": "#1a2d2e", "--borde": "#2e4c4c", "--borde-suave": "#243c3c", "--primario-osc": "#90dddf", "--primario-claro": "#2c9396", "--navy-fijo": "#132525", "--hoy-bg": "#1f3c3d", "--est-prog-bg": "#1e3838", "--texto": "#def2f2", "--primario": "#1da1a5", "--texto-sec": "#94d0d1", "--texto-ter": "#60a7a9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#01999d" stroke-width="2"/><path d="M25 10.8 V22.2" stroke="#01999d" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M21.6 17.4 C17 17.9 13 23.4 12.5 30.4 C12.2 34.9 14.5 37.9 18 37.7 C21 37.5 22.6 35.9 22.6 32.4 V18.9 C22.6 18 22.3 17.4 21.6 17.4 Z" fill="#01999d"/><path d="M24.6 21.8 C23.6 24 21.6 25 19.6 26.8" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 25.4 C19.6 28 18.4 30.2 18.2 33" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(50 0) scale(-1 1)"><path d="M21.6 17.4 C17 17.9 13 23.4 12.5 30.4 C12.2 34.9 14.5 37.9 18 37.7 C21 37.5 22.6 35.9 22.6 32.4 V18.9 C22.6 18 22.3 17.4 21.6 17.4 Z" fill="#01999d"/><path d="M24.6 21.8 C23.6 24 21.6 25 19.6 26.8" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 25.4 C19.6 28 18.4 30.2 18.2 33" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  },
  {
    id: "gastro", nombre: "GastroSearch", area: "Gastroenterología", tm: "",
    patron: /gastro/,
    colorPdf: [227, 29, 82],
    claro: { "--fondo": "#f9e9ed", "--header-bg": "#f3d5dd", "--fondo-suave": "#fcf3f5", "--primario": "#e31d52", "--primario-osc": "#75152e", "--primario-claro": "#de7c96", "--navy-fijo": "#45111f", "--hoy-bg": "#f8e5ea", "--est-prog-bg": "#f5e5e9", "--borde": "#e5bdc8", "--borde-suave": "#efd7dd", "--texto": "#431420", "--texto-sec": "#943851", "--texto-ter": "#b46479" },
    oscuro: { "--fondo": "#190d10", "--header-bg": "#241217", "--fondo-suave": "#261419", "--superficie": "#2e1a1f", "--borde": "#4c2e36", "--borde-suave": "#3c242b", "--primario-osc": "#df90a5", "--primario-claro": "#962c48", "--navy-fijo": "#251318", "--hoy-bg": "#3d1f27", "--est-prog-bg": "#381e25", "--texto": "#f2dee3", "--primario": "#e1567a", "--texto-sec": "#d194a4", "--texto-ter": "#a96073" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#f85a84" stroke-width="2"/><path d="M15.8 32.2 C15.8 29.8 34.2 29.8 34.2 32.2 C34.2 34.6 15.8 34.6 15.8 37 C15.8 39.4 34.2 39.4 34.2 37" stroke="#fb9fb8" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 10.6 V15.4 C22 18 17.4 18.6 16.4 22.6 C15.4 26.6 19 29.6 23.6 28.6 C28.6 27.6 31.6 23 31.1 18.4 C30.8 15.4 28 14.4 26.5 15.9 C25.6 16.8 25.6 18.4 25.6 18.9 V10.6 Z" fill="#f85a84"/></svg>`,
  },
  {
    id: "nefrologia", nombre: "NefroSearch", area: "Nefrología", tm: "",
    patron: /nefrol/,
    colorPdf: [138, 113, 17],
    claro: { "--fondo": "#f9f5e9", "--header-bg": "#f3edd5", "--fondo-suave": "#fcfaf3", "--primario": "#8a7111", "--primario-osc": "#756115", "--primario-claro": "#deca7c", "--navy-fijo": "#453b11", "--hoy-bg": "#f8f4e5", "--est-prog-bg": "#f5f2e5", "--borde": "#e5ddbd", "--borde-suave": "#efead7", "--texto": "#433914", "--texto-sec": "#7e6e30", "--texto-ter": "#a89751" },
    oscuro: { "--fondo": "#19170d", "--header-bg": "#242012", "--fondo-suave": "#262314", "--superficie": "#2e291a", "--borde": "#4c462e", "--borde-suave": "#3c3724", "--primario-osc": "#dfcf90", "--primario-claro": "#96802c", "--navy-fijo": "#252113", "--hoy-bg": "#3d371f", "--est-prog-bg": "#38331e", "--texto": "#f2eede", "--primario": "#ad901f", "--texto-sec": "#d1c494", "--texto-ter": "#a99a60" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#b18d04" stroke-width="2"/><path d="M19 12.8 C13.4 12.8 10.9 17.9 11.4 23 C11.9 28.6 15.4 31.6 19 30.6 C21.5 29.9 21.6 27 20.6 25 C19.8 23.3 20.1 21.5 21.1 20.3 C22.7 18.3 22.6 12.8 19 12.8 Z" fill="#b18d04"/><path d="M20.8 24.6 C24.4 27 24.2 33 24.4 39.6" stroke="#b18d04" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(50 0) scale(-1 1)"><path d="M19 12.8 C13.4 12.8 10.9 17.9 11.4 23 C11.9 28.6 15.4 31.6 19 30.6 C21.5 29.9 21.6 27 20.6 25 C19.8 23.3 20.1 21.5 21.1 20.3 C22.7 18.3 22.6 12.8 19 12.8 Z" fill="#efd46e"/><path d="M20.8 24.6 C24.4 27 24.2 33 24.4 39.6" stroke="#efd46e" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  },
  {
    id: "orl", nombre: "ORLSearch", area: "Otorrinolaringología", tm: "",
    patron: /otorrino|\borl\b/,
    colorPdf: [112, 83, 160],
    claro: { "--fondo": "#f0edf5", "--header-bg": "#e2dced", "--fondo-suave": "#f7f5fa", "--primario": "#7053a0", "--primario-osc": "#3f2f5b", "--primario-claro": "#a794c7", "--navy-fijo": "#281e39", "--hoy-bg": "#ede9f4", "--est-prog-bg": "#ece9f2", "--borde": "#cec5dd", "--borde-suave": "#e1dcea", "--texto": "#281e39", "--texto-sec": "#5e4686", "--texto-ter": "#8368b1" },
    oscuro: { "--fondo": "#120f17", "--header-bg": "#1a1620", "--fondo-suave": "#1c1822", "--superficie": "#221e29", "--borde": "#3b3446", "--borde-suave": "#2f2a37", "--primario-osc": "#b2a1ce", "--primario-claro": "#594280", "--navy-fijo": "#1b1721", "--hoy-bg": "#2c2537", "--est-prog-bg": "#292433", "--texto": "#e6e1ef", "--primario": "#947cbb", "--texto-sec": "#ad9acb", "--texto-ter": "#7c60a9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#7053a0" stroke-width="2"/><path d="M30.6 39.4 V34.6 C32.6 34.6 34.6 34.1 34.9 32.1 L35.1 29.6 L37.2 29.1 L35.4 25.6 C35.6 18 30.2 12.4 23.2 12.4 C16.6 12.4 12 17.5 12 23.6 C12 28.1 14.5 31.1 17 33.1 V39.4 Z" fill="#7053a0"/><path d="M35.4 25.6 C31.2 24.8 27.8 26.2 27.3 29.6 C26.9 32.4 28.2 34.8 28.4 39.4 H30.6 V34.6 C32.6 34.6 34.6 34.1 34.9 32.1 L35.1 29.6 L37.2 29.1 Z" fill="#ac9bc8"/><path d="M22.2 20.4 C18.4 19.8 17.6 26 20.6 27.4" stroke="#ac9bc8" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M21.6 22.6 C20.4 22.6 20.2 24.6 21.2 25" stroke="#ac9bc8" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "endocrino", nombre: "EndoSearch", area: "Endocrinología", tm: "",
    patron: /endocrin/,
    colorPdf: [141, 111, 77],
    claro: { "--fondo": "#f5f1ed", "--header-bg": "#ece5dc", "--fondo-suave": "#faf7f5", "--primario": "#8d6f4d", "--primario-osc": "#594631", "--primario-claro": "#c5ae95", "--navy-fijo": "#382c1f", "--hoy-bg": "#f3efea", "--est-prog-bg": "#f1ede9", "--borde": "#dcd2c6", "--borde-suave": "#eae3dc", "--texto": "#382c1f", "--texto-sec": "#846748", "--texto-ter": "#ae8e6b" },
    oscuro: { "--fondo": "#161310", "--header-bg": "#1f1b16", "--fondo-suave": "#221e19", "--superficie": "#29241e", "--borde": "#453e35", "--borde-suave": "#37312a", "--primario-osc": "#cdb8a3", "--primario-claro": "#7d6244", "--navy-fijo": "#211c17", "--hoy-bg": "#362e26", "--est-prog-bg": "#322c24", "--texto": "#efe8e1", "--primario": "#a98561", "--texto-sec": "#c9b39c", "--texto-ter": "#a88661" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#a17e58" stroke-width="2"/><path d="M23.6 26 C22.2 20 18.2 13.6 15.2 15 C12.2 16.4 12.6 24 14.1 29 C15.6 34 19.1 37 21.6 34.6 C23.1 33.1 24.1 30 23.6 26 Z" fill="#a17e58"/><circle cx="17.4" cy="22" r="1.1" fill="#c8b49e"/><circle cx="18.6" cy="28.6" r="1.1" fill="#c8b49e"/><circle cx="16" cy="26" r="0.9" fill="#c8b49e"/><g transform="translate(50 0) scale(-1 1)"><path d="M23.6 26 C22.2 20 18.2 13.6 15.2 15 C12.2 16.4 12.6 24 14.1 29 C15.6 34 19.1 37 21.6 34.6 C23.1 33.1 24.1 30 23.6 26 Z" fill="#a17e58"/><circle cx="17.4" cy="22" r="1.1" fill="#c8b49e"/><circle cx="18.6" cy="28.6" r="1.1" fill="#c8b49e"/><circle cx="16" cy="26" r="0.9" fill="#c8b49e"/></g><rect x="21.6" y="26.4" width="6.8" height="5" rx="2.2" fill="#a17e58"/></svg>`,
  },
  {
    id: "hematologia", nombre: "HematoSearch", area: "Hematología", tm: "",
    patron: /hematol/,
    colorPdf: [175, 22, 48],
    claro: { "--fondo": "#f9e9ec", "--header-bg": "#f3d5db", "--fondo-suave": "#fcf3f5", "--primario": "#af1630", "--primario-osc": "#751525", "--primario-claro": "#de7c8d", "--navy-fijo": "#45111a", "--hoy-bg": "#f8e5e8", "--est-prog-bg": "#f5e5e8", "--borde": "#e5bdc4", "--borde-suave": "#efd7db", "--texto": "#43141c", "--texto-sec": "#943848", "--texto-ter": "#b46472" },
    oscuro: { "--fondo": "#190d0f", "--header-bg": "#241215", "--fondo-suave": "#261418", "--superficie": "#2e1a1d", "--borde": "#4c2e33", "--borde-suave": "#3c2429", "--primario-osc": "#df909e", "--primario-claro": "#962c3e", "--navy-fijo": "#251316", "--hoy-bg": "#3d1f24", "--est-prog-bg": "#381e23", "--texto": "#f2dee1", "--primario": "#e25a72", "--texto-sec": "#d1949f", "--texto-ter": "#a9606d" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#b3122e" stroke-width="2"/><path d="M25 8.8 C25 8.8 13.8 22 13.8 29.6 C13.8 35.8 18.8 40.8 25 40.8 C31.2 40.8 36.2 35.8 36.2 29.6 C36.2 22 25 8.8 25 8.8 Z" fill="#b3122e"/><circle cx="28.6" cy="31.2" r="4.3" fill="#fff"/><circle cx="28.6" cy="31.2" r="1.9" fill="#d37686"/><circle cx="21.4" cy="33.8" r="2.7" fill="#fff"/><circle cx="21.4" cy="33.8" r="1.1" fill="#d37686"/><circle cx="23.2" cy="26.4" r="2.2" fill="#fff"/></svg>`,
  },
  {
    id: "infecto", nombre: "InfectoSearch", area: "Enfermedades Infecciosas", tm: "",
    patron: /infec/,
    colorPdf: [49, 130, 34],
    claro: { "--fondo": "#ecf9e9", "--header-bg": "#daf3d5", "--fondo-suave": "#f5fcf3", "--primario": "#318222", "--primario-osc": "#2a6d1c", "--primario-claro": "#8ddd7d", "--navy-fijo": "#1a4512", "--hoy-bg": "#e8f8e5", "--est-prog-bg": "#e8f5e5", "--borde": "#c3e5bd", "--borde-suave": "#dbefd7", "--texto": "#1b4314", "--texto-sec": "#3b7a2e", "--texto-ter": "#5fa851" },
    oscuro: { "--fondo": "#0f190d", "--header-bg": "#152412", "--fondo-suave": "#172614", "--superficie": "#1d2e1a", "--borde": "#334c2e", "--borde-suave": "#283c24", "--primario-osc": "#9ddf90", "--primario-claro": "#3d962c", "--navy-fijo": "#162513", "--hoy-bg": "#243d1f", "--est-prog-bg": "#23381e", "--texto": "#e1f2de", "--primario": "#3fa72a", "--texto-sec": "#9ed194", "--texto-ter": "#6ca960" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#3fa62b" stroke-width="2"/><path d="M31.47 27.68 L35.16 29.21" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="36.27" cy="29.67" r="1.9" fill="#3fa62b"/><path d="M27.68 31.47 L29.21 35.16" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.67" cy="36.27" r="1.9" fill="#3fa62b"/><path d="M22.32 31.47 L20.79 35.16" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20.33" cy="36.27" r="1.9" fill="#3fa62b"/><path d="M18.53 27.68 L14.84 29.21" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.73" cy="29.67" r="1.9" fill="#3fa62b"/><path d="M18.53 22.32 L14.84 20.79" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.73" cy="20.33" r="1.9" fill="#3fa62b"/><path d="M22.32 18.53 L20.79 14.84" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20.33" cy="13.73" r="1.9" fill="#3fa62b"/><path d="M27.68 18.53 L29.21 14.84" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.67" cy="13.73" r="1.9" fill="#3fa62b"/><path d="M31.47 22.32 L35.16 20.79" stroke="#3fa62b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="36.27" cy="20.33" r="1.9" fill="#3fa62b"/><circle cx="25" cy="25" r="7.6" fill="#3fa62b"/><circle cx="22.8" cy="23.2" r="1.7" fill="#90cb84"/><circle cx="27.4" cy="27" r="1.3" fill="#90cb84"/><circle cx="27" cy="22.2" r="1" fill="#90cb84"/></svg>`,
  },
  {
    id: "oncologia", nombre: "OncoSearch", area: "Oncología", tm: "",
    patron: /oncol/,
    colorPdf: [86, 127, 63],
    claro: { "--fondo": "#f0f6ec", "--header-bg": "#e2eddb", "--fondo-suave": "#f7faf5", "--primario": "#567f3f", "--primario-osc": "#3e5c2e", "--primario-claro": "#a6c992", "--navy-fijo": "#273a1d", "--hoy-bg": "#edf4e9", "--est-prog-bg": "#ecf2e8", "--borde": "#cedec5", "--borde-suave": "#e1ebdb", "--texto": "#273a1d", "--texto-sec": "#50783b", "--texto-ter": "#6ea451" },
    oscuro: { "--fondo": "#12170f", "--header-bg": "#192015", "--fondo-suave": "#1c2318", "--superficie": "#222a1e", "--borde": "#3b4734", "--borde-suave": "#2e3829", "--primario-osc": "#b1d09f", "--primario-claro": "#588240", "--navy-fijo": "#1a2216", "--hoy-bg": "#2b3725", "--est-prog-bg": "#293323", "--texto": "#e6f0e0", "--primario": "#6a9c4e", "--texto-sec": "#abcc99", "--texto-ter": "#7aa960" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#689a4c" stroke-width="2"/><circle cx="25" cy="25" r="2.7" fill="#689a4c"/><path d="M20.40 25.00 L12.40 25.00 A12.6 12.6 0 0 1 18.70 14.09 L22.70 21.02 A4.6 4.6 0 0 0 20.40 25.00 Z" fill="#689a4c"/><path d="M27.30 21.02 L31.30 14.09 A12.6 12.6 0 0 1 37.60 25.00 L29.60 25.00 A4.6 4.6 0 0 0 27.30 21.02 Z" fill="#689a4c"/><path d="M27.30 28.98 L31.30 35.91 A12.6 12.6 0 0 1 18.70 35.91 L22.70 28.98 A4.6 4.6 0 0 0 27.30 28.98 Z" fill="#689a4c"/></svg>`,
  },
  {
    id: "radiologia", nombre: "RadioSearch", area: "Radiología", tm: "",
    patron: /radiol|imagenol/,
    colorPdf: [51, 119, 189],
    claro: { "--fondo": "#e9f1f9", "--header-bg": "#d5e4f3", "--fondo-suave": "#f3f7fc", "--primario": "#3377bd", "--primario-osc": "#1d446c", "--primario-claro": "#7faddc", "--navy-fijo": "#132b44", "--hoy-bg": "#e5eef8", "--est-prog-bg": "#e5edf5", "--borde": "#bdd1e5", "--borde-suave": "#d7e3ef", "--texto": "#142b43", "--texto-sec": "#386594", "--texto-ter": "#648cb4" },
    oscuro: { "--fondo": "#0d1319", "--header-bg": "#121b24", "--fondo-suave": "#141d26", "--superficie": "#1a242e", "--borde": "#2e3d4c", "--borde-suave": "#24303c", "--primario-osc": "#90b7df", "--primario-claro": "#2c6096", "--navy-fijo": "#131c25", "--hoy-bg": "#1f2e3d", "--est-prog-bg": "#1e2b38", "--texto": "#dee8f2", "--primario": "#4f8ecf", "--texto-sec": "#94b2d1", "--texto-ter": "#6084a9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#4789cd" stroke-width="2"/><rect x="11" y="15" width="22" height="15.6" rx="2" fill="#fff" stroke="#4789cd" stroke-width="2"/><path d="M22 18.6 L16.6 26.8 A8.4 8.4 0 0 0 27.4 26.8 Z" fill="#94bbe2"/><rect x="19.6" y="30.6" width="4.8" height="3" fill="#4789cd"/><rect x="16.6" y="33.4" width="10.8" height="1.9" rx="0.95" fill="#4789cd"/><path d="M36 20.6 C38.6 20.6 39.6 22.2 39.6 24.8 L39.1 31 C39.1 32.6 37 32.6 37 31 L36.5 25.9 C35 25.4 34.5 22.2 36 20.6 Z" fill="#4789cd"/><path d="M38.1 32.4 C38.1 36.4 33.6 37.6 30.6 36.4" stroke="#4789cd" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "medicina_interna", nombre: "MediSearch", area: "Medicina Interna", tm: "",
    patron: /medicina interna|internista/,
    colorPdf: [63, 81, 181],
    claro: { "--fondo": "#eaecf8", "--header-bg": "#d7dbf1", "--fondo-suave": "#f4f5fb", "--primario": "#3f51b5", "--primario-osc": "#242e66", "--primario-claro": "#8692d5", "--navy-fijo": "#161d40", "--hoy-bg": "#e6e9f6", "--est-prog-bg": "#e6e8f4", "--borde": "#bfc5e3", "--borde-suave": "#d8dbee", "--texto": "#161d40", "--texto-sec": "#384694", "--texto-ter": "#6470b4" },
    oscuro: { "--fondo": "#0e0f19", "--header-bg": "#131523", "--fondo-suave": "#161825", "--superficie": "#1b1e2c", "--borde": "#30344b", "--borde-suave": "#26293b", "--primario-osc": "#95a0da", "--primario-claro": "#324090", "--navy-fijo": "#141624", "--hoy-bg": "#21253b", "--est-prog-bg": "#202337", "--texto": "#dee1f2", "--primario": "#7481ce", "--texto-sec": "#949dd1", "--texto-ter": "#606ba9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#3f51b5" stroke-width="2"/><path d="M17 11.6 V20.6 C17 26.6 21.4 29.4 24.4 29.4 C27.4 29.4 31.8 26.6 31.8 20.6 V11.6" stroke="#3f51b5" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="11.4" r="1.7" fill="#3f51b5"/><circle cx="31.8" cy="11.4" r="1.7" fill="#3f51b5"/><path d="M24.4 29.4 V32.4 C24.4 37.4 29 38.8 32.4 37.2" stroke="#3f51b5" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="34.6" cy="33.2" r="4.3" fill="#909ad4" stroke="#3f51b5" stroke-width="2"/><circle cx="34.6" cy="33.2" r="1.5" fill="#3f51b5"/></svg>`,
  },
  {
    id: "urgencia", nombre: "UrgenSearch", area: "Medicina de Urgencia", tm: "",
    patron: /urgenci/,
    colorPdf: [191, 83, 24],
    claro: { "--fondo": "#f9efe9", "--header-bg": "#f3e0d5", "--fondo-suave": "#fcf6f3", "--primario": "#bf5318", "--primario-osc": "#753715", "--primario-claro": "#de9f7c", "--navy-fijo": "#452411", "--hoy-bg": "#f8ece5", "--est-prog-bg": "#f5ebe5", "--borde": "#e5cbbd", "--borde-suave": "#efdfd7", "--texto": "#432414", "--texto-sec": "#945838", "--texto-ter": "#b48064" },
    oscuro: { "--fondo": "#19110d", "--header-bg": "#241812", "--fondo-suave": "#261b14", "--superficie": "#2e211a", "--borde": "#4c392e", "--borde-suave": "#3c2d24", "--primario-osc": "#dfac90", "--primario-claro": "#96512c", "--navy-fijo": "#251913", "--hoy-bg": "#3d291f", "--est-prog-bg": "#38271e", "--texto": "#f2e5de", "--primario": "#da6c2f", "--texto-sec": "#d1a994", "--texto-ter": "#a97a60" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#e65100" stroke-width="2"/><rect x="21.6" y="10.6" width="6.8" height="28.8" rx="1.4" fill="#e65100" transform="rotate(0 25 25)"/><rect x="21.6" y="10.6" width="6.8" height="28.8" rx="1.4" fill="#e65100" transform="rotate(60 25 25)"/><rect x="21.6" y="10.6" width="6.8" height="28.8" rx="1.4" fill="#e65100" transform="rotate(120 25 25)"/><path d="M15.6 25 H20.6 L22.8 20.4 L26 30 L28.2 25 H34.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "familiar", nombre: "FamilySearch", area: "Medicina Familiar", tm: "",
    patron: /familiar/,
    colorPdf: [15, 122, 111],
    claro: { "--fondo": "#e9f9f7", "--header-bg": "#d5f3f0", "--fondo-suave": "#f3fcfb", "--primario": "#0f7a6f", "--primario-osc": "#15756b", "--primario-claro": "#7cded4", "--navy-fijo": "#114540", "--hoy-bg": "#e5f8f6", "--est-prog-bg": "#e5f5f3", "--borde": "#bde5e1", "--borde-suave": "#d7efed", "--texto": "#14433e", "--texto-sec": "#2e7a73", "--texto-ter": "#50a59c" },
    oscuro: { "--fondo": "#0d1918", "--header-bg": "#122422", "--fondo-suave": "#142624", "--superficie": "#1a2e2c", "--borde": "#2e4c49", "--borde-suave": "#243c3a", "--primario-osc": "#90dfd7", "--primario-claro": "#2c968b", "--navy-fijo": "#132523", "--hoy-bg": "#1f3d3a", "--est-prog-bg": "#1e3836", "--texto": "#def2f0", "--primario": "#1da597", "--texto-sec": "#94d1cb", "--texto-ter": "#60a9a2" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#00897b" stroke-width="2"/><path d="M9.8 24.4 L25 11 L40.2 24.4" stroke="#00897b" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6 21.6 V38.6 H36.4 V21.6" stroke="#00897b" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19.4" cy="25.4" r="2.4" fill="#00897b"/><path d="M15.8 35.0 V31.9 A3.6 3.6 0 0 1 23.0 31.9 V35.0 Z" fill="#00897b"/><circle cx="30.6" cy="25.4" r="2.4" fill="#00897b"/><path d="M27.0 35.0 V31.9 A3.6 3.6 0 0 1 34.2 31.9 V35.0 Z" fill="#00897b"/><circle cx="25" cy="29.6" r="1.8" fill="#6bbbb2"/><path d="M22.3 36.8 V34.5 A2.7 2.7 0 0 1 27.7 34.5 V36.8 Z" fill="#6bbbb2"/></svg>`,
  },
  {
    id: "patologia", nombre: "PatoSearch", area: "Anatomía Patológica", tm: "",
    patron: /anatomia patol|patolog/,
    colorPdf: [91, 42, 157],
    claro: { "--fondo": "#f0e9f9", "--header-bg": "#e2d5f3", "--fondo-suave": "#f7f3fc", "--primario": "#5b2a9d", "--primario-osc": "#3f1d6d", "--primario-claro": "#a67edd", "--navy-fijo": "#281244", "--hoy-bg": "#ede5f8", "--est-prog-bg": "#ece5f5", "--borde": "#cebde5", "--borde-suave": "#e1d7ef", "--texto": "#281443", "--texto-sec": "#5f3894", "--texto-ter": "#8664b4" },
    oscuro: { "--fondo": "#120d19", "--header-bg": "#191224", "--fondo-suave": "#1c1426", "--superficie": "#221a2e", "--borde": "#3b2e4c", "--borde-suave": "#2f243c", "--primario-osc": "#b290df", "--primario-claro": "#592c96", "--navy-fijo": "#1b1325", "--hoy-bg": "#2c1f3d", "--est-prog-bg": "#291e38", "--texto": "#e7def2", "--primario": "#9e72da", "--texto-sec": "#ae94d1", "--texto-ter": "#7f60a9" },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="#5b2a9d" stroke-width="2"/><path d="M20.4 12.6 L25.6 10.6 L31.2 25 L26 27 Z" fill="#5b2a9d"/><rect x="27" y="27" width="4.2" height="3" rx="0.8" fill="#a083c6" transform="rotate(-21 29 28.5)"/><path d="M29.6 17.4 C38 19.4 39.4 30.4 32.4 36.2" stroke="#5b2a9d" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="17.4" y="31" width="13.4" height="2.2" rx="1" fill="#a083c6"/><rect x="14.6" y="36" width="21.4" height="3.2" rx="1.5" fill="#5b2a9d"/></svg>`,
  },
];

// Identidad de una especialidad escrita libremente ("Residente Urología",
// "Ginecología y Obstetricia"…). null si no corresponde a ninguna.
export function identidadDeEspecialidad(texto) {
  const t = sinTildes(texto);
  if (!t) return null;
  return IDENTIDADES.find((i) => i.patron.test(t)) || null;
}

const reglas = (vars) => Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(" ");
const cssDe = (i) => `:root, [data-theme="light"] { ${reglas(i.claro)} }\n[data-theme="dark"] { ${reglas(i.oscuro)} }`;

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
      nombre: idt.nombre, tm: idt.tm, asistente: mascota?.nombre || idt.nombre,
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
