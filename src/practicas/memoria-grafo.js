import { crearLista, crearMonticulo, ejecutar, FalloJava } from '../motor/mini-java.js';
import { LEJOS, V, vecinosDe } from '../escenas/grafo.js';
import { agotar } from './memoria-tabla.js';

/** Un Grafo de Java: vértices de 0 a 6 y vecinos de menor a mayor. */
export const crearGrafo = (aristas, dirigido = false) => ({
  nombre: 'grafo',
  vertices: () => V,
  vecinos: (v) => vecinosDe(aristas, v, dirigido),
});
/** Objeto Arista o Entrada: se compara por su último número. */
const comparable = (nombre, campos) => ({ nombre, prioridad: Object.values(campos).at(-1), ...Object.fromEntries(Object.entries(campos).map(([k, x]) => [k, () => x])) });
export const crearArista = (desde, hacia, peso) => comparable(`${desde}–${hacia} (${peso})`, { desde, hacia, peso });
export const crearEntrada = (vertice, total) => comparable(`${vertice} (${total})`, { vertice, total });
/** Un GrafoPesos de Java: cada lista guarda las aristas en el orden en que se agregaron. */
export function crearGrafoPesos(aristas, pesos, dirigido = false) {
  const listas = Array.from({ length: V }, () => crearLista('vecinos'));
  const todas = aristas.map(([a, b], i) => crearArista(a, b, pesos[i]));
  for (const x of todas) {
    listas[x.desde()].add(x);
    if (!dirigido) listas[x.hacia()].add(crearArista(x.hacia(), x.desde(), x.peso()));
  }
  return { nombre: 'grafo', vertices: () => V, vecinos: (v) => listas[v], aristas: () => crearLista('aristas', todas) };
}
/** Las matrices que deja el constructor de FloydWarshall. */
export function crearDistancias(aristas, pesos, dirigido) {
  const grafo = crearGrafoPesos(aristas, pesos, dirigido);
  const distancia = Array.from({ length: V }, (_, i) => Array.from({ length: V }, (__, j) => (i === j ? 0 : LEJOS)));
  const siguiente = distancia.map((fila) => fila.map((d, j) => (d === 0 ? j : -1)));
  for (let v = 0; v < V; v += 1) for (const x of grafo.vecinos(v)) { distancia[v][x.hacia()] = x.peso(); siguiente[v][x.hacia()] = x.hacia(); }
  return { distancia, siguiente, INFINITO: LEJOS };
}
/** UnionFind para los ejercicios, sin mostrar cómo lo hace. */
function crearPartes(n) {
  const grupo = Array.from({ length: n }, (_, v) => v);
  return { nombre: 'partes', raiz: (v) => grupo[v], unir(a, b) { const [x, y] = [grupo[a], grupo[b]]; grupo.forEach((g, v) => { if (g === y) grupo[v] = x; }); return x !== y; } };
}
export const CLASES = { Arista: crearArista, Entrada: crearEntrada, UnionFind: crearPartes };
export const ESTADOS = { SIN_VISITAR: 0, EN_CURSO: 1, TERMINADO: 2 };
/** Campos de las clases del capítulo, como quedan al construir el objeto. */
export const camposGrafo = () => ({
  distancia: Array(V).fill(0),
  anterior: Array(V).fill(0),
  visitado: Array(V).fill(false),
  orden: crearLista('orden'),
  componente: Array(V).fill(0),
  cuantas: 0,
  estado: Array(V).fill(0),
  listo: Array(V).fill(false),
  INFINITO: 2147483647,
  cola: crearMonticulo(),
  arbol: crearLista('arbol'),
  total: 0,
  ...ESTADOS,
});
/** Listas de adyacencia de verdad, en el orden en que se agregaron las aristas. */
export function crearListas(aristas, dirigido) {
  const listas = Array.from({ length: V }, () => crearLista('lista'));
  for (const [a, b] of aristas) { listas[a].add(b); if (!dirigido) listas[b].add(a); }
  return crearLista('listas', listas);
}

const HONDO = 40;
/**
 * Ejecuta un método completo del estudiante, que puede llamarse a sí mismo.
 *
 * Caso:
 *   aristas, dirigido   el grafo          con    cómo se nombra al explicar
 *   args     parámetros, sin contar el grafo     queda  orden de visita, o { vértice: lista }
 *   devuelve resultado            pesos  uno por arista: el método recibe un GrafoPesos
 *   campos   función que da los campos distintos de los usuales
 */
function probar(lineas, caso) {
  const campos = { ...camposGrafo(), listas: crearListas(caso.aristas, caso.dirigido), dirigido: Boolean(caso.dirigido), ...caso.campos?.() };
  const parametros = [...lineas[0].match(/\((.*)\) \{$/)[1].matchAll(/(\w+)(?:,|$)/g)].map((m) => m[1]);
  let hondo = 0;
  const llamar = (_, args) => {
    hondo += 1;
    if (hondo > HONDO) throw new FalloJava('desborda', 'las llamadas no terminan');
    const r = agotar(ejecutar(lineas, { campos, locales: Object.fromEntries(parametros.map((p, i) => [p, args[i]])), llamar, entrar, clases: CLASES }))?.valor;
    hondo -= 1;
    return r;
  };
  function* entrar(nombre, args) { llamar(nombre, args); }
  const dados = { grafo: caso.pesos ? crearGrafoPesos(caso.aristas, caso.pesos, caso.dirigido) : crearGrafo(caso.aristas, caso.dirigido), ...caso.args };
  let r = { fallo: null };
  try { r.devuelve = llamar('', parametros.map((p) => dados[p])); } catch (e) {
    if (!(e instanceof FalloJava)) throw e;
    r = { fallo: e };
  }
  const listas = campos.listas.datos.map((l) => l.datos);
  const queda = Array.isArray(caso.queda) ? campos.orden.datos : Object.fromEntries(Object.keys(caso.queda ?? {}).map((v) => [v, listas[v]]));
  return { ...r, queda, listas };
}

export function juzgarGrafo(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const r = { caso, ...probar(lineas, caso) };
    r.bien = !r.fallo
      && (caso.queda === undefined || JSON.stringify(r.queda) === JSON.stringify(caso.queda))
      && (caso.devuelve === undefined || r.devuelve === caso.devuelve);
    if (!r.bien) return r;
    primero ??= r;
  }
  return primero;
}
