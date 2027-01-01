// ============================================================
// MARCA DEL SITIO
// La marca la decide el dominio: cada proyecto de Vercel compila con su
// variable VITE_MARCA (urosearch, camvebra, surgicsearch). Sin la variable queda UroSearch.
//   nombre, tm:      nombre visible y símbolo de marca (™ solo si está en trámite)
//   asistente:       cómo se llama el asistente del chat
//   mascota:         si se muestran las imágenes de la mascota (public/uros/). En las
//                    marcas con identidades la decide mascotas.js, por especialidad
//   subtitulo:       bajo el nombre en la entrada y la cabecera
//   colorPdf:        color del certificado del logbook [r, g, b]
//   pack / packFijo: pack por defecto / pack obligatorio para todos
//   especialidades:  opciones del registro ("Especialidad / cargo")
//   gruposEspecialidades: las mismas, separadas por títulos en las listas (opcional)
//   version:         versión visible de la marca (sin ella, la VERSION de App.jsx)
//   anuncio:         novedades propias, en vez de los boletines de la base (que es
//                    compartida con urosearch.com). Para otro anuncio, cambia el id.
//   css:             colores que reemplazan los de UroSearch (vacío = los de siempre)
//   identidades:     si toma nombre, ícono y colores de identidades.js según el perfil
//   identidadFija:   id de identidades.js que usa siempre, con o sin sesión
// ============================================================
// Especialidades de Camvebra, en el orden en que se muestran al asignarlas.
const GRUPOS_CAMVEBRA = [
  // Las que se forman en la UACh y ya tienen contenido (src/packs). Al sumar una, se mueve aquí.
  ["Con contenido propio", [
    "Anatomía Patológica", "Anestesiología", "Cirugía General", "Ginecología y Obstetricia", "Medicina de Urgencia",
    "Medicina Familiar", "Medicina Interna", "Pediatría", "Psiquiatría", "Psiquiatría Infantil y del Adolescente",
    "Traumatología y Ortopedia", "Urología",
  ]],
  ["Otras especialidades", [
    "Cardiología", "Cirugía Plástica y Reconstructiva", "Dermatología", "Endocrinología", "Enfermedades Infecciosas",
    "Gastroenterología", "Hematología", "Nefrología", "Neumología", "Neurología", "Oftalmología", "Oncología",
    "Otorrinolaringología", "Radiología",
  ]],
  ["Otros cargos", ["Otra especialidad", "Interno/a", "Enfermería", "Otro"]],
];

const MARCAS = {
  urosearch: {
    nombre: "UroSearch",
    tm: "™",
    asistente: "Uros",
    mascota: true,
    subtitulo: "Asistente Clínico de Urología",
    descripcion: "app clínica de urología",
    asistenteDesc: "asistente clínico de urología",
    comoEspecialista: "como urólogo",
    etiquetaEspecialista: "Urólogo/a",   // cómo se muestra el rol "urologo"
    accesoRestringido: "urológico autorizado",
    equipoAutorizado: "del equipo de urología autorizados",
    dominioCorreo: "hbv.cl",
    colorPdf: [26, 58, 92],
    logo: null,            // el logo de siempre (riñones)
    css: "",
    pack: "urologia",
    packFijo: "urologia",  // urosearch.com es de urología: todos usan ese pack
    // Íconos de las notificaciones (los mismos que /push/marca.js de este sitio).
    push: {
      iconos: ["/uros/cabeza-192.png", "/uros/cabeza.png", "/uros/cabeza-192.webp", "/uros/cabeza.webp", "/icons/icon-192.png"],
      badges: ["/uros/cabeza-badge-72.png", "/uros/cabeza-72.png", "/uros/cabeza.png", "/icons/badge-72.png"],
    },
    especialidades: ["Urología", "Medicina General", "Cirugía", "Nefrología", "Trasplantología", "Residente Urología", "Interno", "Otro"],
  },
  camvebra: {
    nombre: "Camvebra",
    tm: "",                // agregar "™" cuando la marca esté en trámite en INAPI
    asistente: "Camvebra",
    mascota: false,
    subtitulo: "Plataforma clínica para residentes y equipos",
    descripcion: "app clínica multiespecialidad",
    asistenteDesc: "asistente clínico",
    comoEspecialista: "como especialista",
    etiquetaEspecialista: "Médico/a especialista",
    accesoRestringido: "autorizado",
    equipoAutorizado: "de equipos clínicos autorizados",
    dominioCorreo: "hospital.cl",
    colorPdf: [17, 94, 89],   // verde azulado; ajústalo al color final del logo
    logo: "camvebra",
    css: `
:root, [data-theme="light"] {
  --fondo: #e9f5f3; --header-bg: #d3ece8; --fondo-suave: #f1f9f8;
  --primario: #12807a; --primario-osc: #0f4f4b; --primario-claro: #7fcfc6;
  --navy-fijo: #0f3f3c; --hoy-bg: #e6f6f4; --est-prog-bg: #e7f4f2;
  --borde: #bfe0da; --texto: #163f3c; --texto-sec: #3f7f78; --texto-ter: #79a9a3;
}
[data-theme="dark"] {
  --fondo: #0d1b1a; --header-bg: #132826; --fondo-suave: #152422; --superficie: #1a2e2c;
  --primario: #45b8ad; --primario-osc: #7fcfc6; --primario-claro: #2f8a82;
  --navy-fijo: #0f2624; --hoy-bg: #1a3b38; --est-prog-bg: #1b3634;
  --borde: #2c4a47; --texto: #dcf2ee; --texto-sec: #9fd0c8; --texto-ter: #6f9e98;
}`,
    pack: "general",
    // Íconos de las notificaciones (los mismos que marcas/camvebra/push/marca.js).
    push: { iconos: ["/icon-192.png"], badges: ["/push/badge-96.png"] },
    // Al iniciar sesión toma el nombre, el ícono y los colores de la especialidad (identidades.js).
    identidades: true,
    version: "v1.0.0",
    anuncio: {
      id: "camvebra-1.0",
      titulo: "Bienvenido a Camvebra 1.0",
      fecha_creacion: "2026-12-26T12:00:00",
      contenido: [
        "• Una app para 26 especialidades: al iniciar sesión verás el nombre, el ícono y los colores de la tuya.",
        "• Si tu especialidad no está bien, pídele a un administrador que la cambie.",
        "• Estamos en etapa inicial: el contenido de cada especialidad se irá sumando por etapas.",
      ].join("\n"),
    },
    gruposEspecialidades: GRUPOS_CAMVEBRA,
    especialidades: GRUPOS_CAMVEBRA.flatMap(([, nombres]) => nombres),
  },
  // surgicsearch.com. El logo y los colores salen de la identidad "cirugia".
  surgicsearch: {
    nombre: "SurgicSearch",
    tm: "™",
    asistente: "SurgicSearch",
    mascota: false,
    subtitulo: "Asistente Clínico de Cirugía",
    descripcion: "app clínica de cirugía",
    asistenteDesc: "asistente clínico de cirugía",
    comoEspecialista: "como cirujano",
    etiquetaEspecialista: "Cirujano/a",
    accesoRestringido: "quirúrgico autorizado",
    equipoAutorizado: "del equipo de cirugía autorizados",
    dominioCorreo: "hospital.cl",
    colorPdf: [31, 134, 73],
    logo: "especialidad",
    css: "",
    identidadFija: "cirugia",
    pack: "cirugia",
    packFijo: "cirugia",   // surgicsearch.com es de cirugía: todos usan ese pack
    push: { iconos: ["/icon-192.png"], badges: ["/push/badge-96.png"] },
    version: "v3.0.0",
    anuncio: {
      id: "surgicsearch-3.0",
      claveVisto: "anuncio_surgicsearch",   // aparte de Camvebra: la cuenta es la misma
      titulo: "Bienvenido al nuevo SurgicSearch",
      fecha_creacion: "2026-12-26T12:00:00",
      contenido: [
        "• SurgicSearch ahora comparte plataforma con Camvebra y UroSearch: la misma cuenta sirve en los tres sitios.",
        "• El logbook ya viene con categorías y procedimientos de cirugía general.",
        "• Estamos en etapa inicial: el resto de los contenidos de cirugía se irá sumando por etapas.",
      ].join("\n"),
    },
    especialidades: ["Cirugía General", "Residente Cirugía", "Medicina General", "Anestesiología", "Interno/a", "Enfermería", "Otro"],
  },
};

const clave = (import.meta.env.VITE_MARCA || "urosearch").toLowerCase();

export const MARCA = MARCAS[clave] || MARCAS.urosearch;
export const SITIO = MARCAS[clave] ? clave : "urosearch";   // id del sitio: "urosearch", "camvebra"…
// Nombre propio de cada sitio. Se guarda al cargar porque en Camvebra MARCA.nombre
// pasa a ser el de la especialidad (GineSearch, SurgicSearch…).
const NOMBRES = Object.fromEntries(Object.entries(MARCAS).map(([id, m]) => [id, m.nombre]));
export const nombreSitio = (id = SITIO) => NOMBRES[id] || "otro sitio";

// Logo de Camvebra: una "C" que envuelve una cruz clínica.
// `osc` y `claro` son colores CSS (variables en la app, hexadecimales en el PDF).
export function svgLogoCamvebra(osc, claro, extra = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" ${extra} viewBox="0 0 50 50">
  <circle cx="25" cy="25" r="23.5" fill="#ffffff" stroke="${osc}" stroke-width="2"/>
  <path d="M 35 15.5 A 13.5 13.5 0 1 0 35 34.5" fill="none" stroke="${osc}" stroke-width="5" stroke-linecap="round"/>
  <rect x="22.5" y="18" width="5" height="14" rx="1.2" fill="${claro}"/>
  <rect x="18" y="22.5" width="14" height="5" rx="1.2" fill="${claro}"/>
</svg>`;
}
