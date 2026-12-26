// Pack de especialidad: urología.
// Cada sección de la app que cambia según la especialidad lee su parte de aquí.
// Por ahora solo el logbook; el resto se irá moviendo en los pasos siguientes.
import logbook from "./logbook";

export default {
  id: "urologia",
  nombre: "Urología",
  logbook,
  // Textos de App.jsx (prompts, certificados): los de siempre.
  textosApp: { esUrologia: true, Nombre: "Urología", de: " de urología", especialista: "médico urólogo" },
};
