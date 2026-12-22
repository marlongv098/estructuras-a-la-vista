import { ejecutar, FalloJava } from '../motor/mini-java.js';
import { agotar } from './memoria-tabla.js';

/** Pila con los métodos que usan los ejercicios. */
function crearPila(nombre, elementos) {
  const datos = [...elementos];
  const tope = () => {
    if (!datos.length) throw new FalloJava('vacia', `${nombre} está vacía`);
    return datos.at(-1);
  };
  return { datos, push: (x) => { datos.push(x); }, pop: () => { const x = tope(); datos.pop(); return x; }, peek: tope, isEmpty: () => !datos.length };
}

/**
 * Caso: { pilas: { parámetro: [del fondo al tope] }, args, queda?, devuelve? }
 */
export function juzgarPilas(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const pilas = Object.fromEntries(Object.entries(caso.pilas).map(([k, v]) => [k, crearPila(k, v)]));
    const r = { caso, fallo: null };
    try {
      r.devuelve = agotar(ejecutar(lineas, { campos: {}, locales: { ...caso.args, ...pilas } }))?.valor;
    } catch (e) {
      if (!(e instanceof FalloJava)) throw e;
      r.fallo = e;
    }
    r.queda = Object.fromEntries(Object.entries(pilas).map(([k, p]) => [k, p.datos]));
    r.bien = !r.fallo
      && (caso.queda === undefined || JSON.stringify(r.queda) === JSON.stringify(caso.queda))
      && (caso.devuelve === undefined || r.devuelve === caso.devuelve);
    if (!r.bien) return r;
    primero ??= r;
  }
  return primero;
}
