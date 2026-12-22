import { ejecutar, FalloJava } from '../motor/mini-java.js';
import { agotar } from './memoria-tabla.js';

/** Caso: { cola: [elemento o null por casilla], frente, args, queda?, devuelve? } */
export function juzgarCola(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const campos = { elementos: [...caso.cola], frente: caso.frente, tamano: caso.cola.filter(Boolean).length };
    const r = { caso, fallo: null };
    try {
      r.devuelve = agotar(ejecutar(lineas, { campos, locales: { ...caso.args } }))?.valor;
    } catch (e) {
      if (!(e instanceof FalloJava)) throw e;
      r.fallo = e;
    }
    r.queda = campos.elementos;
    r.frente = campos.frente;
    r.bien = !r.fallo && r.devuelve === caso.devuelve && JSON.stringify(r.queda) === JSON.stringify(caso.queda);
    if (!r.bien) return r;
    primero ??= r;
  }
  return primero;
}
