import { crearLista, ejecutar, FalloJava } from '../motor/mini-java.js';
import { agotar } from './memoria-tabla.js';

export const crearNodoArbol = (dato) => ({ get nombre() { return String(this.dato); }, dato, altura: 0, izquierdo: null, derecho: null });
const alto = (nodo) => (nodo ? nodo.altura : -1);
const medir = (nodo) => { nodo.altura = 1 + Math.max(alto(nodo.izquierdo), alto(nodo.derecho)); };

/** Nodos de verdad, enlazados, a partir de [dato, izquierdo, derecho]. */
export function plantar(arbol, padre = null) {
  if (!arbol) return null;
  const nodo = Object.assign(crearNodoArbol(arbol[0]), { padre });
  nodo.izquierdo = plantar(arbol[1], nodo);
  nodo.derecho = plantar(arbol[2], nodo);
  medir(nodo);
  return nodo;
}
/** Forma del árbol. Si un nodo cuelga de sí mismo, se anota «↻» y no se sigue bajando. */
export function leerArbol(nodo, encima = []) {
  if (!nodo) return null;
  if (encima.includes(nodo)) return [`${nodo.dato}↻`, null, null];
  const camino = [...encima, nodo];
  return [nodo.dato, leerArbol(nodo.izquierdo, camino), leerArbol(nodo.derecho, camino)];
}
/** 40(30, 60(50, ·)): cada nodo con lo que cuelga de él. */
export const escribir = (x) => (!x ? '·' : !x[1] && !x[2] ? String(x[0]) : `${x[0]}(${escribir(x[1])}, ${escribir(x[2])})`);

/* Métodos que un ejercicio puede usar sin mostrarlos. Son los de RotacionesAVL. */
function rotar(nodo, baja, sube) {
  const h = nodo[baja];
  if (!h) throw new FalloJava('nulo', `se rota ${nodo.dato}, pero no tiene hijo ${baja}`);
  nodo[baja] = h[sube];
  h[sube] = nodo;
  medir(nodo);
  medir(h);
  return h;
}
const PROPIOS = {
  actualizar: medir,
  altura: alto,
  factor: (nodo) => alto(nodo.izquierdo) - alto(nodo.derecho),
  rotarDerecha: (nodo) => rotar(nodo, 'izquierdo', 'derecho'),
  rotarIzquierda: (nodo) => rotar(nodo, 'derecho', 'izquierdo'),
};
const alturasBien = (nodo) => !nodo || (nodo.altura === 1 + Math.max(alto(nodo.izquierdo), alto(nodo.derecho)) && alturasBien(nodo.izquierdo) && alturasBien(nodo.derecho));
const ciclico = (nodo) => JSON.stringify(leerArbol(nodo)).includes('↻');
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
 *   forma      árbol que debe devolver         alturas  true: también se revisan las alturas guardadas
 */
function probarArbol(lineas, caso) {
  const raiz = plantar(caso.arbol);
  const salida = crearLista('salida');
  const parametros = [...lineas[0].match(/\((.*)\) \{$/)[1].matchAll(/(\w+)(?:,|$)/g)].map((m) => m[1]);
  let hondo = 0;
  const propio = lineas[0].match(/(\w+)\(/)[1];
  const llamar = (nombre, args) => {
    if (nombre !== propio) return PROPIOS[nombre](...args);
    hondo += 1;
    if (hondo > HONDO) throw new FalloJava('desborda', 'las llamadas no terminan');
    const r = agotar(ejecutar(lineas, { campos: {}, locales: Object.fromEntries(parametros.map((p, i) => [p, args[i]])), llamar, entrar, crear: crearNodoArbol }))?.valor;
    hondo -= 1;
    return r;
  };
  // Una llamada sin resultado se ejecuta de una vez.
  function* entrar(nombre, args) { llamar(nombre, args); }
  const dados = {
    ...caso.args,
    ...(caso.raiz ? { [caso.raiz]: raiz } : {}),
    ...Object.fromEntries(Object.entries(caso.nodoArg ?? {}).map(([p, d]) => [p, hallar(raiz, d)])),
    ...(caso.salida ? { [caso.salida]: salida } : {}),
  };
  try {
    const r = llamar(propio, parametros.map((p) => dados[p]));
    return { fallo: null, devuelve: r?.nombre ? r.dato : r, queda: salida.datos, forma: caso.forma && leerArbol(r), alturas: !caso.alturas || ciclico(r) || alturasBien(r) };
  } catch (e) {
    if (!(e instanceof FalloJava)) throw e;
    return { fallo: e, queda: salida.datos };
  }
}

export function juzgarArbol(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const r = { caso, ...probarArbol(lineas, caso) };
    const forma = caso.forma === undefined || JSON.stringify(r.forma) === JSON.stringify(caso.forma);
    r.bien = !r.fallo && forma && r.alturas
      && (caso.queda === undefined || JSON.stringify(r.queda) === JSON.stringify(caso.queda))
      && (caso.devuelve === undefined || r.devuelve === caso.devuelve);
    if (!r.bien) return r;
    primero ??= r;
  }
  return primero;
}
