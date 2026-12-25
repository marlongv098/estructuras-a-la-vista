import { SENDEROS, sin, tablaArreglos } from '../escenas/grafo.js';

const CERRADOS = [[2, 4], [3, 5], [4, 5]];
function est(componente, { nuevos = [], ...mas } = {}) {
  const visto = componente.flatMap((c, v) => (c ? [v] : []));
  return {
    aristas: sin(SENDEROS, CERRADOS),
    cerradas: CERRADOS,
    compania: mas.pila ? 'llamadas' : 'plano',
    visto,
    fichas: Object.fromEntries(visto.map((v) => [v, componente[v]])),
    vars: { cuantas: Math.max(...componente) },
    tabla: tablaArreglos({ componente }, { on: nuevos, mira: mas.punteros?.v }),
    ...mas,
  };
}
const UNO = [1, 1, 1, 1, 0, 0, 0];
const DOS = [1, 1, 1, 1, 2, 0, 0];
const TRES = [1, 1, 1, 1, 2, 3, 3];
const AVANCE = [[0, 1], [1, 3], [3, 2]];

export const componentes = {
  id: 'componentes',
  titulo: 'Componentes conexas',
  corto: 'Componentes conexas',
  escena: 'grafo',
  java: 'Componentes',
  pseudocodigo: [
    'contar(grafo):',
    '    para cada vértice v:',
    '        si componente[v] = 0:',
    '            cuantas ← cuantas + 1',
    '            marcar(grafo, v)',
    '',
    'marcar(grafo, v):',
    '    componente[v] ← cuantas',
    '    para cada vecino w de v:',
    '        si componente[w] = 0: marcar(grafo, w)',
    '',
    'conectados(a, b):',
    '    devolver componente[a] = componente[b]',
  ],
  pasos: [
    {
      titulo: 'Tres senderos cerrados',
      texto: ['Hay obras en el campus y ya no se puede ir de cualquier edificio a cualquier otro. Una <strong>componente conexa</strong> es un grupo de vértices que se alcanzan entre sí y que no llega a ningún otro. ¿Cuántas quedaron?'],
      estado: est(Array(7).fill(0)),
      codigo: ['public class Componentes {', 'private int cuantas = 0;'],
      pseudo: [],
    },
    {
      titulo: 'contar: empezar en el primero sin marcar',
      texto: ['En <code>componente</code>, 0 significa «sin marcar». Portería está sin marcar: aparece la componente 1 y desde ahí sale un recorrido.'],
      estado: est([1, 0, 0, 0, 0, 0, 0], { nuevos: [0], activo: 0, punteros: { v: 0 }, pila: [0] }),
      codigo: ['contar> if (componente[v] == 0) {', 'cuantas++;', 'marcar(grafo, v);'],
      pseudo: [3, 4, 5],
    },
    {
      titulo: 'marcar: es un DFS',
      texto: ['<code>marcar</code> es el recorrido de la sección anterior, pero en lugar de verdadero escribe el número de la componente. Alcanza a Biblioteca, Auditorio y Cafetería.'],
      estado: est(UNO, { nuevos: [2], activo: 2, punteros: { v: 2 }, pila: [0, 1, 3, 2], arbol: AVANCE }),
      codigo: ['componente[v] = cuantas;', 'for (int w : grafo.vecinos(v)) {', 'marcar(grafo, w);'],
      pseudo: [8, 9, 10],
    },
    {
      titulo: 'contar: saltar los que ya tienen número',
      texto: ['El recorrido termina y el ciclo de <code>contar</code> sigue con 1, 2 y 3. Los tres ya tienen componente, así que no se empieza nada.'],
      estado: est(UNO, { activo: 3, punteros: { v: 3 }, arbol: AVANCE }),
      codigo: ['for (int v = 0; v < grafo.vertices(); v++) {', 'contar> if (componente[v] == 0) {'],
      pseudo: [2, 3],
    },
    {
      titulo: 'contar: un vértice solo también cuenta',
      texto: ['Laboratorio no tiene marca ni vecinos. Forma la componente 2 sin compañía. Olvidar los vértices aislados es un error frecuente.'],
      estado: est(DOS, { nuevos: [4], activo: 4, punteros: { v: 4 }, pila: [4], arbol: AVANCE }),
      codigo: ['cuantas++;', 'marcar(grafo, v);'],
      pseudo: [4, 5],
    },
    {
      titulo: 'contar: la última componente',
      texto: ['Gimnasio empieza la componente 3 y alcanza a Coliseo. Después, el ciclo llega a Coliseo y lo salta. En total, <code>cuantas</code> vale 3.'],
      estado: est(TRES, { nuevos: [6], activo: 6, punteros: { v: 6 }, pila: [5, 6], arbol: [...AVANCE, [5, 6]] }),
      codigo: ['componente[v] = cuantas;', 'marcar(grafo, w);'],
      pseudo: [8, 10],
    },
    {
      titulo: 'conectados: responder en O(1)',
      texto: ['¿Se puede ir de Portería a Gimnasio? Sus números son 1 y 3: no. Contar se hace una vez y después cada pregunta cuesta una comparación. Con BFS habría que recorrer de nuevo en cada pregunta.'],
      estado: est(TRES, { activo: [0, 5], punteros: { a: 0, b: 5 } }),
      codigo: ['return componente[a] == componente[b];'],
      pseudo: [12, 13],
    },
    {
      titulo: 'Tres recorridos cuestan lo mismo que uno',
      texto: ['Hay un ciclo que llama a un DFS, pero no cuesta V veces O(V + E). Cada vértice se marca una sola vez y cada sendero se mira dos veces en total, sin importar cuántos recorridos se empiecen: O(V + E).'],
      estado: est(TRES),
      codigo: ['for (int v = 0; v < grafo.vertices(); v++) {', 'for (int w : grafo.vecinos(v)) {'],
      pseudo: [2, 9],
    },
    {
      titulo: 'Si las aristas tienen sentido',
      texto: ['En un grafo dirigido, llegar de a hasta b no significa poder volver, y este método no sirve tal como está. Allí se buscan <strong>componentes fuertemente conexas</strong>, con otros algoritmos, como los de Kosaraju y Tarjan.'],
      estado: est(TRES),
      codigo: ['public void contar(Grafo grafo) {'],
      pseudo: [1],
    },
  ],
  preguntas: [
    {
      texto: 'Un grafo no dirigido tiene 8 vértices y ninguna arista. ¿Cuántas componentes conexas tiene?',
      opciones: ['0', '1', '8', 'No se puede saber'],
      correcta: 2,
      porque: 'Cada vértice se alcanza a sí mismo y a ninguno más, así que cada uno es una componente.',
    },
    {
      texto: 'Un grafo no dirigido tiene 5 componentes. Se agrega una arista. ¿Cuántas puede haber ahora?',
      opciones: ['Solo 4', '4 o 5', '5 o 6', 'Cualquier número hasta 5'],
      correcta: 1,
      porque: 'Si une dos componentes distintas quedan 4; si sus extremos ya estaban en la misma, siguen siendo 5.',
    },
    {
      texto: '¿Qué cambia si marcar usa BFS en lugar de DFS?',
      opciones: ['Cambia la cantidad de componentes', 'Cambian los números de cada componente', 'El resultado es el mismo', 'Deja de costar O(V + E)'],
      correcta: 2,
      porque: 'Los dos alcanzan exactamente los mismos vértices. El número depende de dónde empieza cada recorrido, y eso lo decide contar.',
    },
  ],
};
