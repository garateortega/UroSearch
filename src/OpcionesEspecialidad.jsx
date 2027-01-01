// Opciones de un <select> de especialidad, en el orden de marca.js. Si el sitio define
// `gruposEspecialidades`, van separadas: primero las que ya tienen contenido.
//   lista: nombres que se ofrecen · valor: qué se guarda de cada uno (por defecto, el nombre)
import { MARCA } from "./marca";

export default function OpcionesEspecialidad({ lista = MARCA.especialidades, valor = (e) => e }) {
  const opcion = (e) => <option key={e} value={valor(e)}>{e}</option>;
  if (!MARCA.gruposEspecialidades) return lista.map(opcion);
  return MARCA.gruposEspecialidades.map(([titulo, nombres]) => {
    const suyas = nombres.filter((e) => lista.includes(e));
    return suyas.length ? <optgroup key={titulo} label={titulo}>{suyas.map(opcion)}</optgroup> : null;
  });
}
