import { SENDEROS, sin, tablaArreglos } from '../escenas/grafo.js';

const NO = -1;
/** Estado de BFS a partir de sus dos arreglos. */
function est(distancia, anterior, cola, { nuevos = [], ...mas } = {}) {
  const visto = distancia.flatMap((d, v) => (d >= 0 ? [v] : []));
  return {
    aristas: SENDEROS,
    capas: true,
    compania: 'cola',
    cola,
    visto,
    fichas: Object.fromEntries(visto.map((v) => [v, distancia[v]])),
    arbol: visto.filter((v) => anterior[v] >= 0).map((v) => [anterior[v], v]),
    via: nuevos.map((v) => [anterior[v], v]),
    tabla: tablaArreglos({ distancia, anterior }, { on: nuevos, mira: mas.punteros?.v }),
    ...mas,
  };
}
const FIN = [[0, 1, 1, 2, 2, 3, 4], [NO, 0, 0, 1, 2, 3, 5]];

export const bfs = {
  id: 'bfs',
  titulo: 'BFS: recorrido en anchura',
  corto: 'BFS',
  escena: 'grafo',
  java: 'BFS',
  pseudocodigo: [
    'recorrer(grafo, origen):',
    '    distancia ← −1 en todos; anterior ← −1 en todos',
    '    distancia[origen] ← 0',
    '    poner origen en la cola',
    '    mientras la cola no esté vacía:',
    '        v ← sacar de la cola',
    '        para cada vecino w de v:',
    '            si distancia[w] = −1:',
    '                distancia[w] ← distancia[v] + 1',
    '                anterior[w] ← v',
    '                poner w en la cola',
    '',
    'camino(destino):',
    '    si distancia[destino] = −1: devolver vacío',
    '    seguir anterior desde destino hasta −1, agregando al comienzo',
  ],
  pasos: [
    {
      titulo: 'Primero lo que está más cerca',
      texto: ['Se sale de la Portería y se busca a cuántos senderos está cada edificio. BFS visita todos los que están a uno, luego los que están a dos, y así. En <code>distancia</code>, −1 significa «sin visitar».'],
      estado: est([0, NO, NO, NO, NO, NO, NO], Array(7).fill(NO), [0], { nuevos: [], activo: 0 }),
      codigo: ['Arrays.fill(distancia, -1);', 'Arrays.fill(anterior, -1);', 'distancia[origen] = 0;', 'cola.add(origen);'],
      pseudo: [2, 3, 4],
    },
    {
      titulo: 'recorrer: descubrir a los vecinos',
      texto: ['Portería sale de la cola. Biblioteca y Cafetería no se habían visitado: quedan a distancia 1, recuerdan que se llegó desde el 0 y entran a la cola.'],
      estado: est([0, 1, 1, NO, NO, NO, NO], [NO, 0, 0, NO, NO, NO, NO], [1, 2], { nuevos: [1, 2], activo: 0, punteros: { v: 0 } }),
      codigo: ['int v = cola.poll();', 'for (int w : grafo.vecinos(v)) {', 'distancia[w] = distancia[v] + 1;', 'anterior[w] = v;', 'cola.add(w);'],
      pseudo: [6, 7, 9, 10, 11],
    },
    {
      titulo: 'recorrer: la siguiente capa espera',
      texto: ['Sale Biblioteca. Portería ya tiene distancia, así que se ignora. Auditorio queda a 2 y entra detrás de Cafetería, que está más cerca y sale antes.'],
      estado: est([0, 1, 1, 2, NO, NO, NO], [NO, 0, 0, 1, NO, NO, NO], [2, 3], { nuevos: [3], activo: 1, punteros: { v: 1, w: 3 } }),
      codigo: ['if (distancia[w] == -1) {', 'distancia[w] = distancia[v] + 1;', 'cola.add(w);'],
      pseudo: [8, 9, 11],
    },
    {
      titulo: 'recorrer: no se visita dos veces',
      texto: ['Sale Cafetería. También es vecina de Auditorio, pero ese ya está en la cola con distancia 2 y no cambia. Solo entra Laboratorio.'],
      estado: est([0, 1, 1, 2, 2, NO, NO], [NO, 0, 0, 1, 2, NO, NO], [3, 4], { nuevos: [4], activo: 2, punteros: { v: 2, w: 4 } }),
      codigo: ['if (distancia[w] == -1) {', 'cola.add(w);'],
      pseudo: [8, 11],
    },
    {
      titulo: 'Se marca al entrar, no al salir',
      texto: ['Auditorio descubre a Gimnasio y le pone distancia 3. Como la marca se pone al entrar, Laboratorio lo encontrará visitado. Si se marcara al salir, Gimnasio entraría dos veces a la cola.'],
      estado: est([0, 1, 1, 2, 2, 3, NO], [NO, 0, 0, 1, 2, 3, NO], [4, 5], { nuevos: [5], activo: 3, punteros: { v: 3, w: 5 } }),
      codigo: ['distancia[w] = distancia[v] + 1;', 'cola.add(w);'],
      pseudo: [9, 11],
    },
    {
      titulo: 'recorrer: la cola se vacía',
      texto: ['Los senderos resaltados forman el <strong>árbol de BFS</strong>: por cada edificio, el sendero por el que se descubrió. Los números crecen capa por capa, igual que las filas del dibujo.'],
      estado: est(...FIN, []),
      codigo: ['while (!cola.isEmpty()) {'],
      pseudo: [5],
    },
    {
      titulo: 'camino: leer anterior al revés',
      texto: ['Para llegar a Coliseo se empieza por el final: al 6 se llegó desde el 5, al 5 desde el 3, al 3 desde el 1 y al 1 desde el 0. Cada uno se agrega al comienzo y queda 0, 1, 3, 5, 6.'],
      estado: est(...FIN, [], { activo: [0, 1, 3, 5, 6], via: [[0, 1], [1, 3], [3, 5], [5, 6]], salida: [0, 1, 3, 5, 6] }),
      codigo: ['int v = destino;', 'camino.addFirst(v);', 'v = anterior[v];'],
      pseudo: [13, 15],
    },
    {
      titulo: 'Cuando no hay camino',
      texto: ['Con el sendero 5–6 cerrado, la cola se vacía y Coliseo sigue en −1. No es un error: es la respuesta. <code>camino(6)</code> devuelve una lista vacía.'],
      estado: est([0, 1, 1, 2, 2, 3, NO], [NO, 0, 0, 1, 2, 3, NO], [], { aristas: sin(SENDEROS, [[5, 6]]), cerradas: [[5, 6]], activo: 6, salida: [] }),
      codigo: ['if (distancia[destino] != -1) {', 'return new ArrayList<>(camino);'],
      pseudo: [14],
    },
    {
      titulo: 'Cuánto cuesta y hasta dónde sirve',
      texto: ['Cada vértice entra una vez a la cola y cada sendero se mira desde sus dos extremos: O(V + E) con listas, O(V²) con matriz. BFS da el camino con <strong>menos senderos</strong>; si cada uno toma distinto tiempo, hace falta Dijkstra.'],
      estado: est(...FIN, []),
      codigo: ['while (!cola.isEmpty()) {', 'for (int w : grafo.vecinos(v)) {'],
      pseudo: [5, 7],
    },
  ],
  preguntas: [
    {
      texto: 'Si en BFS se cambia la cola por una pila, ¿qué se pierde?',
      opciones: ['Nada, solo cambia el orden de visita', 'Algunos vértices quedan sin visitar', 'La distancia deja de ser la menor cantidad de aristas', 'El método no termina'],
      correcta: 2,
      porque: 'Se siguen visitando todos, pero la pila atiende primero lo último que llegó y puede alcanzar un vértice por un camino más largo.',
    },
    {
      texto: 'Durante BFS, el primero de la cola tiene distancia 4. ¿Qué distancias puede haber en la cola?',
      opciones: ['Solo 4', '4 y 5', '3, 4 y 5', 'Cualquiera desde 4'],
      correcta: 1,
      porque: 'Los que entran quedan a una más que el que sale. Los de distancia 5 esperan detrás de todos los de distancia 4.',
    },
    {
      texto: 'En una red de amigos, ¿qué problema resuelve BFS directamente?',
      opciones: ['Quién tiene más amigos', 'La menor cadena de amigos entre dos personas', 'La amistad más antigua', 'Quiénes no tienen fotos'],
      correcta: 1,
      porque: 'La menor cadena es el camino con menos aristas. Quién tiene más amigos se responde comparando los grados.',
    },
  ],
};
