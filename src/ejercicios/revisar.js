import { juzgar } from '../practicas/memoria.js';
import { juzgarTabla } from '../practicas/memoria-tabla.js';
import { juzgarCola } from '../practicas/memoria-cola.js';
import { escribir, juzgarArbol } from '../practicas/memoria-arbol.js';
import { juzgarMonticulo } from '../practicas/memoria-monticulo.js';
import { juzgarGrafo } from '../practicas/memoria-grafo.js';
import { juzgarPilas } from '../practicas/memoria-pila.js';

/** Código que resulta de las decisiones del estudiante (o de la solución). */
export function armar(p, r) {
  if (p.tipo === 'completar') return p.codigo.map((l) => l.replace(/⟦(\d)⟧/g, (_, i) => p.huecos[i][r[i]]));
  if (p.tipo === 'ordenar') return [...p.antes, ...r.map((i) => p.lineas[i]), ...p.despues];
  if (p.tipo === 'error') {
    const desde = p.quitar ?? p.linea;
    return r === p.linea ? [...p.codigo.slice(0, desde), ...p.arreglo, ...p.codigo.slice(p.linea + 1)] : p.codigo;
  }
  throw new Error(p.tipo);
}

/** Orden de salida cuando se retira uno de cada `salto` en una ronda. */
export function salidas(lista, salto) {
  const ronda = [...lista];
  const orden = [];
  let i = 0;
  while (ronda.length > 1) {
    i = (i + salto - 1) % ronda.length;
    orden.push(ronda.splice(i, 1)[0]);
  }
  return orden;
}

const listar = (datos) => (datos.length ? datos.join(', ') : 'vacía');

/** Explica con hechos qué pasó al ejecutar: no solo si está bien. */
export function explicar(r) {
  const { caso } = r;
  if (caso.aristas) return explicarGrafo(r);
  if (caso.datos) return explicarMonticulo(r);
  if (caso.cola) return explicarCola(r);
  if (caso.pilas) return explicarPilas(r);
  if (caso.arbol) return explicarArbol(r);
  if (!caso.lista) return explicarTabla(r);
  const args = Object.entries(caso.args ?? {}).filter(([k]) => k !== 'dato').map(([k, v]) => ` y ${k} = ${v}`).join('');
  const con = caso.lista.length ? `Con la lista ${listar(caso.lista)}${args}` : 'Con la lista vacía';
  if (r.fallo?.tipo === 'infinito') return `${con}, el ciclo no termina nunca.`;
  if (r.fallo?.tipo === 'nulo') return `${con} hay NullPointerException: ${r.fallo.message}.`;
  if (r.fallo) return `No compila: ${r.fallo.message}.`;
  if (caso.queda && JSON.stringify(r.ida) !== JSON.stringify(caso.queda)) return `${con}, el resultado es ${listar(r.ida)}. Debería ser ${listar(caso.queda)}.`;
  if (r.vuelta && r.vuelta.join() !== [...r.ida].reverse().join()) return `${con}, de ida se lee ${listar(r.ida)}, pero de vuelta se lee ${listar(r.vuelta)}.`;
  return `${con}, devuelve ${r.devuelve ?? 'null'}. Debería devolver ${caso.devuelve}.`;
}

const describirCasillas = (queda, caso) => {
  const partes = Object.entries(queda).map(([k, v]) => (caso.cuenta ? `${k} con ${v}` : `casilla ${k}: ${v.join(', ')}`));
  return partes.join('; ') || (caso.cuenta ? 'el mapa vacío' : 'la tabla vacía');
};

function explicarTabla({ caso, fallo, queda, devuelve, encontrado }) {
  const args = Object.entries(caso.args ?? {}).map(([k, v]) => `${k} = ${Array.isArray(v) ? v.join(', ') || 'vacío' : v}`).join(' y ');
  const con = caso.cadena ? `Con la cadena ${caso.cadena.join(', ')}` : `Con ${args}`;
  if (fallo?.tipo === 'infinito') return `${con}, el ciclo no termina nunca.`;
  if (fallo?.tipo === 'nulo') return `${con} hay NullPointerException: ${fallo.message}.`;
  if (fallo?.tipo === 'limites') return `${con} hay ArrayIndexOutOfBoundsException: ${fallo.message}.`;
  if (fallo) return `No compila: ${fallo.message}.`;
  if (!encontrado) return `${con}, después no se encuentra el ${caso.busca}.`;
  if (caso.queda && JSON.stringify(queda) !== JSON.stringify(caso.queda)) return `${con} queda ${describirCasillas(queda, caso)}. Debería quedar ${describirCasillas(caso.queda, caso)}.`;
  return `${con}, devuelve ${devuelve}. Debería devolver ${caso.devuelve}.`;
}

function explicarCola({ caso, fallo, devuelve, queda }) {
  const espera = caso.cola.filter(Boolean).length;
  const con = `Con frente = ${caso.frente} y tamano = ${espera}`;
  if (fallo) return `${con} hay un error: ${fallo.message}.`;
  if (devuelve !== caso.devuelve) return `${con}, devuelve ${devuelve} aunque ${espera < caso.cola.length ? `hay ${caso.cola.length - espera} casillas libres` : 'no hay casillas libres'}.`;
  return `${con}, el arreglo queda ${queda.map((x) => x ?? 'null').join(', ')}.`;
}

function explicarPilas({ caso, fallo, queda, devuelve }) {
  const pilas = (ps) => Object.entries(ps).map(([k, v]) => `${k}: ${listar(v)}`).join('; ');
  const con = caso.args?.formula ? `Con la fórmula ${caso.args.formula.join(' ')}` : `Con ${pilas(caso.pilas)}`;
  if (fallo?.tipo === 'vacia') return `${con} hay NoSuchElementException: ${fallo.message}.`;
  if (fallo) return `${con} hay un error: ${fallo.message}.`;
  if (caso.queda && JSON.stringify(queda) !== JSON.stringify(caso.queda)) return `${con}, queda ${pilas(queda)}. Debería quedar ${pilas(caso.queda)}.`;
  return `${con}, devuelve ${devuelve}. Debería devolver ${caso.devuelve}.`;
}

function explicarArbol({ caso, fallo, queda, devuelve, forma, alturas }) {
  if (fallo?.tipo === 'desborda') return `${caso.con} hay StackOverflowError: ${fallo.message}.`;
  if (fallo?.tipo === 'infinito') return `${caso.con}, el ciclo no termina nunca.`;
  if (fallo?.tipo === 'nulo') return `${caso.con} hay NullPointerException: ${fallo.message}.`;
  if (fallo?.tipo === 'compila') return `No compila: ${fallo.message}.`;
  if (fallo) return `${caso.con} hay un error: ${fallo.message}.`;
  if (caso.forma && JSON.stringify(forma) !== JSON.stringify(caso.forma)) return `${caso.con}, queda ${escribir(forma)}. Debería quedar ${escribir(caso.forma)}.`;
  if (!alturas) return `${caso.con} los nodos quedan en su lugar, pero alguna altura guardada está mal.`;
  if (caso.queda && JSON.stringify(queda) !== JSON.stringify(caso.queda)) return `${caso.con}, el orden es ${listar(queda)}. Debería ser ${listar(caso.queda)}.`;
  return `${caso.con}, devuelve ${devuelve}. Debería devolver ${caso.devuelve}.`;
}

function explicarMonticulo({ caso, fallo, queda, devuelve }) {
  if (fallo?.tipo === 'infinito') return `${caso.con}, el ciclo no termina nunca.`;
  if (fallo?.tipo === 'limites') return `${caso.con} hay ArrayIndexOutOfBoundsException: ${fallo.message}.`;
  if (fallo?.tipo === 'compila') return `No compila: ${fallo.message}.`;
  if (fallo) return `${caso.con} hay un error: ${fallo.message}.`;
  if (caso.queda && String(queda) !== String(caso.queda)) return `${caso.con}, el arreglo queda ${listar(queda)}. Debería quedar ${listar(caso.queda)}.`;
  return `${caso.con}, devuelve ${devuelve}. Debería devolver ${caso.devuelve}.`;
}

const escribirGrafo = (q) => (Array.isArray(q) ? listar(q) : Object.entries(q).map(([v, l]) => `${v}: ${listar(l)}`).join('; '));
function explicarGrafo({ caso, fallo, queda, devuelve }) {
  if (fallo?.tipo === 'desborda') return `${caso.con} hay StackOverflowError: ${fallo.message}.`;
  if (fallo?.tipo === 'infinito') return `${caso.con}, el ciclo no termina nunca.`;
  if (fallo?.tipo === 'compila') return `No compila: ${fallo.message}.`;
  if (fallo) return `${caso.con} hay un error: ${fallo.message}.`;
  if (caso.queda && JSON.stringify(queda) !== JSON.stringify(caso.queda)) return `${caso.con}, queda ${escribirGrafo(queda)}. Debería quedar ${escribirGrafo(caso.queda)}.`;
  return `${caso.con}, devuelve ${devuelve}. Debería devolver ${caso.devuelve}.`;
}

const JUECES = { grafo: juzgarGrafo, monticulo: juzgarMonticulo, tabla: juzgarTabla, pila: juzgarPilas, cola: juzgarCola, arbol: juzgarArbol };
export const revisar = (p, r) => (JUECES[p.banco] ?? juzgar)(armar(p, r), p.casos);

/** Revisa una predicción y explica la primera respuesta que no coincide. */
export function revisarPrediccion(p, valor) {
  const buena = (x, i) => (p.tipo === 'marcar' ? valor.includes(i) === x.va : valor[i] === x.correcta);
  const mal = p.items.findIndex((x, i) => !buena(x, i));
  if (mal < 0) return { bien: true, aviso: `Correcto. ${p.exito}` };
  const x = p.items[mal];
  const nombre = /[? ]/.test(x.texto) ? `«${x.texto}»` : `El ${x.texto}`;
  return { bien: false, mal, aviso: `${nombre} no está bien: ${x.porque}.` };
}
