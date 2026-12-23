import { crearLista, ejecutar, FalloJava } from '../motor/mini-java.js';
import { agotar } from './memoria-tabla.js';

export const crearNodoArbol = (dato) => ({ nombre: String(dato), dato, izquierdo: null, derecho: null });

/** Nodos de verdad, enlazados, a partir de [dato, izquierdo, derecho]. */
export function plantar(arbol, padre = null) {
  if (!arbol) return null;
  const nodo = { ...crearNodoArbol(arbol[0]), padre };
  nodo.izquierdo = plantar(arbol[1], nodo);
  nodo.derecho = plantar(arbol[2], nodo);
  return nodo;
}
export const leerArbol = (nodo) => (nodo ? [nodo.dato, leerArbol(nodo.izquierdo), leerArbol(nodo.derecho)] : null);
export const hallar = (nodo, dato) => (!nodo || nodo.dato === dato ? nodo : hallar(nodo.izquierdo, dato) ?? hallar(nodo.derecho, dato));

const HONDO = 60;

/**
 * Ejecuta un método completo del estudiante, que puede llamarse a sí mismo.
 *
 * Caso:
 *   arbol      árbol de partida      con       cómo se nombra al explicar
 *   raiz       parámetro que recibe la raíz    args  parámetros simples
 *   nodoArg    { parámetro: dato del nodo }    salida  parámetro que recibe una lista vacía
 *   queda      contenido de esa lista          devuelve  resultado (de un nodo, su dato)
 */
function probarArbol(lineas, caso) {
  const raiz = plantar(caso.arbol);
  const salida = crearLista('salida');
  const parametros = [...lineas[0].match(/\((.*)\) \{$/)[1].matchAll(/(\w+)(?:,|$)/g)].map((m) => m[1]);
  let hondo = 0;
  const llamar = (_, args) => {
    hondo += 1;
    if (hondo > HONDO) throw new FalloJava('desborda', 'las llamadas no terminan');
    const r = agotar(ejecutar(lineas, { campos: {}, locales: Object.fromEntries(parametros.map((p, i) => [p, args[i]])), llamar, crear: crearNodoArbol }))?.valor;
    hondo -= 1;
    return r;
  };
  const dados = {
    ...caso.args,
    ...(caso.raiz ? { [caso.raiz]: raiz } : {}),
    ...Object.fromEntries(Object.entries(caso.nodoArg ?? {}).map(([p, d]) => [p, hallar(raiz, d)])),
    ...(caso.salida ? { [caso.salida]: salida } : {}),
  };
  try {
    const r = llamar(null, parametros.map((p) => dados[p]));
    return { fallo: null, devuelve: r?.nombre ? r.dato : r, queda: salida.datos };
  } catch (e) {
    if (!(e instanceof FalloJava)) throw e;
    return { fallo: e, queda: salida.datos };
  }
}

export function juzgarArbol(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const r = { caso, ...probarArbol(lineas, caso) };
    r.bien = !r.fallo
      && (caso.queda === undefined || JSON.stringify(r.queda) === JSON.stringify(caso.queda))
      && (caso.devuelve === undefined || r.devuelve === caso.devuelve);
    if (!r.bien) return r;
    primero ??= r;
  }
  return primero;
}
