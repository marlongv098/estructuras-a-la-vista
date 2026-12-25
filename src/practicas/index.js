import { practicaArbol, practicaRecursion } from './arboles.js';
import { practicaBusqueda, practicaRotar } from './busqueda.js';
import { practicaConstruir, practicaHeapsort, practicaPrioridad, practicaProblemas } from './monticulos.js';
import { practicaBfs, practicaCiclos, practicaComponentes, practicaDfs, practicaGrafos } from './grafos.js';
import { practicaDijkstra, practicaFloyd, practicaKruskal, practicaPrim } from './pesos.js';
import { practicaPila } from './pila.js';
import { practicaCola } from './cola.js';
import { practicaInvertir, practicaLista } from './listas.js';
import { practicaColisiones, practicaCreciente, practicaMapas, practicaSimple } from './tablas.js';
import { practicaCircular, practicaTraza } from './traza.js';
import { EN_FILA } from '../escenas/arbol.js';

// Cada práctica recibe las líneas del código Java que muestra su lección.
export const practicas = {
  pilas: practicaPila,
  colas: practicaCola,
  simples: () => practicaLista(),
  dobles: () => practicaLista({ doble: true }),
  circular: practicaCircular,
  invertir: practicaInvertir,
  tabla: practicaSimple,
  colisiones: practicaColisiones,
  redimensionar: practicaCreciente,
  mapas: practicaMapas,
  propiedades: (java) => practicaTraza(java, {
    intro: 'Elige un problema y ejecútalo. Antes de cada clic, predice qué referencia va a cambiar.',
    casos: {
      medio: { metodo: 'medio', forma: 'suelta', lista: ['Portal', 'Terminal', 'Parque', 'Museo', 'Estadio'] },
      tieneCiclo: { metodo: 'tieneCiclo', forma: 'suelta', lista: ['Portal', 'Terminal', 'Parque', 'Museo', 'Estadio'], vuelveA: 'Parque' },
      unir: { metodo: 'unir', forma: 'suelta', lista: [5, 20, 35], otra: [10, 25, 40], columnas: 4, filas: 2, compania: 'horario' },
    },
  }),
  arboles: practicaArbol,
  abb: (java) => practicaBusqueda(java, 'ArbolBusqueda'),
  avl: practicaRotar,
  metodosavl: (java) => practicaBusqueda(java, 'ArbolAVL'),
  monticulo: practicaConstruir,
  prioridad: practicaPrioridad,
  heapsort: practicaHeapsort,
  problemas: practicaProblemas,
  grafos: practicaGrafos,
  bfs: practicaBfs,
  dfs: practicaDfs,
  componentes: practicaComponentes,
  ciclos: practicaCiclos,
  dijkstra: practicaDijkstra,
  prim: practicaPrim,
  kruskal: practicaKruskal,
  floyd: practicaFloyd,
  recorridos: (java) => practicaRecursion(java, 'RecorridosArbol', {
    titulo: 'Recorre la llave',
    intro: 'Elige un recorrido y ejecútalo línea por línea o de nodo en nodo. Antes de cada clic, predice cuál sigue.',
    casos: Object.fromEntries(['preorden', 'inorden', 'postorden', 'porNiveles'].map((metodo) => [metodo, { metodo }])),
  }),
  ancestro: (java) => practicaRecursion(java, 'AncestroComun', {
    titulo: 'Busca el cruce',
    intro: 'Elige dos equipos. La ficha de cada nodo es lo que devolvió su llamada: un nodo o <code>null</code>.',
    casos: Object.fromEntries([['Lobos', 'Zorros'], ['Pumas', 'Osos'], ['Cuartos', 'Zorros'], ['Osos', 'Linces']]
      .map(([a, b]) => [`${a} y ${b}`, { metodo: 'ancestro', args: [a, b], punteros: { a, b }, fichas: 'devuelve' }])),
  }),
  altura: (java) => practicaRecursion(java, 'MedidasArbol', {
    titulo: 'Mide el árbol',
    intro: 'La ficha de cada nodo es lo que devolvió su llamada. Compara la altura de la llave con la de un árbol en fila.',
    casos: {
      'altura de la llave': { metodo: 'altura', fichas: 'devuelve' },
      'altura en fila': { metodo: 'altura', arbol: EN_FILA, fichas: 'devuelve' },
      'profundidad de Zorros': { metodo: 'profundidad', args: ['Zorros'], fichas: 'devuelve' },
      'profundidad de Osos': { metodo: 'profundidad', args: ['Osos'], fichas: 'devuelve' },
    },
  }),
};
