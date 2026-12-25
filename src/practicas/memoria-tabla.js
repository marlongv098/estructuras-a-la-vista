import { ejecutar, FalloJava } from '../motor/mini-java.js';
import { rangoMetodo } from '../codigo.js';

/** Consume un generador y devuelve su resultado. */
export function agotar(pasos) {
  let r;
  do r = pasos.next(); while (!r.done);
  return r.value;
}

export const crearNodo = (codigo, valor) => ({ nombre: String(codigo), codigo, clave: codigo, valor, siguiente: null });

/** Códigos de cada casilla. Una casilla guarda un número, la cabeza de una cadena o nada. */
export const leerCasillas = (casillas) => casillas.map((c) => {
  if (c === null || c === -1) return [];
  if (typeof c === 'number') return [{ clave: c }];
  const cadena = [];
  for (let n = c; n && !cadena.some((x) => x.clave === n.clave); n = n.siguiente) cadena.push({ clave: n.clave, valor: n.valor });
  return cadena;
});

/**
 * Un objeto de una clase del libro. Sus métodos se ejecutan desde el código
 * Java que se muestra: `llamar` da el resultado y `entrar`, los pasos.
 * `lineas` acumula las que se ejecutaron, menos las de `sinResaltar`; `rastro`, las casillas que revisó `i`;
 * `llamadas`, las variables de los métodos que no han terminado, y `visitas`, los nodos que recibió cada uno.
 */
export function crearObjeto(java, clase, campos, { sinResaltar = [], crear = crearNodo, clases, profundo = false } = {}) {
  const objeto = { campos, lineas: new Set(), rastro: [], llamadas: [], visitas: [] };
  objeto.entrar = function* entrar(nombre, args) {
    const [a, b] = rangoMetodo(java, `${clase}.${nombre}`);
    const parametros = [...java[a].match(/\((.*)\)/)[1].matchAll(/(\w+)(?:,|$)/g)].map((m) => m[1]);
    const locales = Object.fromEntries(parametros.map((p, i) => [p, args[i]]));
    const pasos = ejecutar(java.slice(a, b + 1), { campos, locales, profundo, crear, clases, llamar: objeto.llamar, entrar: objeto.entrar });
    objeto.llamadas.push(locales);
    if (locales.nodo) objeto.visitas.push(locales.nodo);
    for (;;) {
      const { done, value } = pasos.next();
      if (done) { objeto.llamadas.pop(); return value?.valor; }
      if (!value.locales) {
        Object.assign(value, { linea: a + value.linea, locales, metodo: nombre });
        if (!sinResaltar.includes(nombre)) objeto.lineas.add(value.linea);
        if ('i' in locales) objeto.rastro.push({ metodo: nombre, i: locales.i });
      }
      yield value;
    }
  };
  objeto.llamar = (nombre, args) => agotar(objeto.entrar(nombre, args));
  return objeto;
}

export const camposTabla = (capacidad) => ({ casillas: Array(capacidad).fill(null), tamano: 0, BORRADA: -1 });

/* Ejercicios: el código del estudiante se ejecuta sobre una tabla ya armada. */

const encadenar = (codigos) => codigos.reduceRight((siguiente, c) => ({ ...crearNodo(c), siguiente }), null);

/** Tabla de conteo como la que recibe el ejercicio de préstamos. */
function crearCuenta() {
  const datos = new Map();
  return { datos, put: (k, v) => { datos.set(k, v); }, getOrDefault: (k, otro) => datos.get(k) ?? otro };
}

/**
 * Caso:
 *   capacidad, casillas {i: código}   tabla de partida
 *   cadena   códigos de la cadena que recibe el método en `actual`
 *   args     parámetros simples       cuenta  true: recibe un mapa vacío
 *   queda    {i: [códigos]} o {clave: valor}       devuelve  resultado
 *   busca    código que se debe poder encontrar después
 */
function preparar(caso) {
  const campos = camposTabla(caso.capacidad ?? 7);
  for (const [i, c] of Object.entries(caso.casillas ?? {})) { campos.casillas[i] = c; campos.tamano += 1; }
  const n = campos.casillas.length;
  const propios = {
    indice: (c) => ((c % n) + n) % n,
    buscar(c) {
      for (let k = 0, i = propios.indice(c); k < n && campos.casillas[i] !== null; k += 1, i = (i + 1) % n) if (campos.casillas[i] === c) return i;
      return -1;
    },
  };
  const locales = { ...caso.args, ...(caso.cadena ? { actual: encadenar(caso.cadena) } : {}), ...(caso.cuenta ? { cuenta: crearCuenta() } : {}) };
  return { campos, locales, propios, crear: crearNodo, llamar: (nombre, args) => propios[nombre](...args) };
}

const comoObjeto = (casillas) => Object.fromEntries(leerCasillas(casillas).map((c, i) => [i, c.map((x) => x.clave)]).filter(([, c]) => c.length));

function leer(e, caso) {
  if (caso.cuenta) return Object.fromEntries(e.locales.cuenta?.datos ?? []);
  return comoObjeto(e.campos.casillas);
}

export function probarTabla(lineas, caso) {
  const e = preparar(caso);
  const { cuenta } = e.locales;
  let devuelve;
  let fallo = null;
  try {
    devuelve = agotar(ejecutar(lineas, e))?.valor;
  } catch (error) {
    if (!(error instanceof FalloJava)) throw error;
    fallo = error;
  }
  return {
    fallo,
    devuelve,
    casillas: e.campos.casillas,
    queda: leer({ ...e, locales: { cuenta } }, caso),
    encontrado: caso.busca === undefined || e.propios.buscar(caso.busca) >= 0,
  };
}

const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function juzgarTabla(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const r = { caso, ...probarTabla(lineas, caso) };
    const bien = !r.fallo && r.encontrado
      && (caso.queda === undefined || iguales(r.queda, caso.queda))
      && (caso.devuelve === undefined || r.devuelve === caso.devuelve);
    if (!bien) return { ...r, bien };
    primero ??= { ...r, bien };
  }
  return primero;
}
