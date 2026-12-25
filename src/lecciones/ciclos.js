import { SENDEROS, tablaArreglos, UNA_VIA } from '../escenas/grafo.js';

const SIN_CICLO = UNA_VIA.map(([a, b]) => (a === 5 && b === 3 ? [3, 5] : [a, b]));
const AVANCE = [[0, 1], [1, 3], [3, 2], [2, 4], [4, 5], [5, 6]];

/** No dirigido: basta con saber quién está visitado. */
function simple(pila, mas = {}) {
  const v = pila.at(-1);
  return {
    aristas: SENDEROS,
    compania: 'llamadas',
    pila,
    visto: pila,
    fichas: Object.fromEntries(pila.map((x) => [x, '✓'])),
    arbol: AVANCE.slice(0, pila.length - 1),
    activo: v,
    punteros: { v },
    tabla: tablaArreglos({ visitado: AVANCE.concat([0]).map((_, i) => pila.includes(i)) }, { mira: v }),
    ...mas,
  };
}
/** Dirigido: 1 en curso (resaltado) y 2 terminado. */
function dirigido(aristas, estado, pila, mas = {}) {
  const de = (e) => estado.flatMap((x, v) => (x === e ? [v] : []));
  return {
    aristas,
    dirigido: true,
    compania: 'llamadas',
    pila,
    activo: de(1),
    visto: de(2),
    fichas: Object.fromEntries(estado.flatMap((e, v) => (e ? [[v, e]] : []))),
    tabla: tablaArreglos({ estado }, { mira: pila.at(-1) }),
    ...mas,
  };
}

export const ciclos = {
  id: 'ciclos',
  titulo: 'Detección de ciclos',
  corto: 'Detección de ciclos',
  escena: 'grafo',
  java: ['Ciclos', 'CiclosDirigidos'],
  pseudocodigo: [
    'no dirigido: buscar(v, anterior):',
    '    visitado[v] ← verdadero',
    '    para cada vecino w de v:',
    '        si visitado[w] y w ≠ anterior: hay ciclo',
    '        si no visitado[w] y buscar(w, v): hay ciclo',
    '    no hay ciclo',
    '',
    'dirigido: buscar(v):',
    '    estado[v] ← en curso',
    '    para cada vecino w de v:',
    '        si estado[w] = en curso: hay ciclo',
    '        si estado[w] = sin visitar y buscar(w): hay ciclo',
    '    estado[v] ← terminado',
    '    no hay ciclo',
  ],
  pasos: [
    {
      titulo: 'Salir y volver sin repetir',
      texto: ['Un <strong>ciclo</strong> es un camino que regresa a donde empezó sin repetir aristas. En el campus se puede salir de Portería y volver por 1, 3 y 2. Se busca con DFS.'],
      estado: { aristas: SENDEROS, capas: true, activo: [0, 1, 3, 2], via: [[0, 1], [1, 3], [3, 2], [2, 0]] },
      codigo: ['public class Ciclos {'],
      pseudo: [1],
    },
    {
      titulo: 'buscar: volver por donde vine no cuenta',
      texto: ['Biblioteca mira a Portería, que ya está visitada. No es un ciclo: es el mismo sendero por el que se llegó. Por eso cada llamada recuerda su <code>anterior</code>.'],
      estado: simple([0, 1], { punteros: { v: 1, w: 0 }, via: [[0, 1]], vars: { anterior: 0 } }),
      codigo: ['private boolean buscar(Grafo grafo, int v, int anterior) {', 'if (visitado[w] && w != anterior) {'],
      pseudo: [1, 4],
    },
    {
      titulo: 'buscar: seguir avanzando',
      texto: ['De Biblioteca se pasa a Auditorio y de ahí a Cafetería. Hasta aquí todos eran nuevos, y no se ha cerrado nada.'],
      estado: simple([0, 1, 3, 2], { vars: { anterior: 3 } }),
      codigo: ['Ciclos.buscar> visitado[v] = true;', 'Ciclos.buscar> boolean hay = buscar(grafo, w, v);'],
      pseudo: [2, 5],
    },
    {
      titulo: 'buscar: visitado y distinto del anterior',
      texto: ['Cafetería mira a Portería: está visitada y no es su anterior, que era Auditorio. Hay otro camino para llegar allí, y eso es un ciclo: 0, 1, 3, 2.'],
      estado: simple([0, 1, 3, 2], { activo: [0, 1, 3, 2], punteros: { v: 2, w: 0 }, via: [[0, 1], [1, 3], [3, 2], [2, 0]], vars: { anterior: 3 } }),
      codigo: ['if (visitado[w] && w != anterior) {'],
      pseudo: [4],
    },
    {
      titulo: 'Con flechas, visitado no basta',
      texto: ['Ahora los senderos tienen un solo sentido. De Portería se llega a Cafetería directamente y también por 1 y 3. Son dos caminos, pero ninguno vuelve a Portería: eso no es un ciclo.'],
      estado: { aristas: UNA_VIA, dirigido: true, activo: [0, 2], via: [[0, 1], [1, 3], [3, 2], [0, 2]] },
      codigo: ['public class CiclosDirigidos {'],
      pseudo: [8],
    },
    {
      titulo: 'Tres estados',
      texto: ['Cada vértice está <strong>sin visitar</strong> (0), <strong>en curso</strong> (1) o <strong>terminado</strong> (2). En curso quiere decir que su llamada sigue abierta: hay un camino de flechas desde él hasta donde vamos.'],
      estado: dirigido(UNA_VIA, [1, 1, 1, 1, 0, 0, 0], [0, 1, 3, 2], { arbol: AVANCE.slice(0, 3), punteros: { v: 2 } }),
      codigo: ['private static final int SIN_VISITAR = 0;', 'private static final int EN_CURSO = 1;', 'private static final int TERMINADO = 2;'],
      pseudo: [9, 11, 13],
    },
    {
      titulo: 'buscar: una flecha hacia uno en curso',
      texto: ['Gimnasio apunta a Auditorio, que sigue en curso. Desde Auditorio se llegó hasta aquí y esta flecha regresa: el ciclo es 3, 2, 4, 5.'],
      estado: dirigido(UNA_VIA, [1, 1, 1, 1, 1, 1, 0], [0, 1, 3, 2, 4, 5], { arbol: AVANCE.slice(0, 5), punteros: { v: 5, w: 3 }, via: [[3, 2], [2, 4], [4, 5], [5, 3]] }),
      codigo: ['CiclosDirigidos.buscar> if (estado[w] == EN_CURSO) {'],
      pseudo: [11],
    },
    {
      titulo: 'buscar: una flecha hacia uno terminado',
      texto: ['Si la flecha fuera de 3 hacia 5, Auditorio la revisaría cuando Gimnasio ya terminó. Desde Gimnasio no se vuelve a Auditorio, así que no hay ciclo. Con solo <code>visitado</code>, aquí se daría una falsa alarma.'],
      estado: dirigido(SIN_CICLO, [1, 1, 2, 1, 2, 2, 2], [0, 1, 3], { arbol: AVANCE, punteros: { v: 3, w: 5 }, via: [[3, 5]] }),
      codigo: ['estado[v] = TERMINADO;', 'CiclosDirigidos.buscar> if (estado[w] == EN_CURSO) {'],
      pseudo: [11, 13],
    },
    {
      titulo: 'Dónde aparecen',
      texto: ['Son un DFS con una pregunta más: O(V + E). Si las materias se enlazan con sus prerrequisitos, un ciclo significa que nadie podría cursarlas. Con dependencias entre programas pasa igual. Un grafo no dirigido conexo y sin ciclos es un árbol: tiene V − 1 aristas.'],
      estado: dirigido(SIN_CICLO, [2, 2, 2, 2, 2, 2, 2], [], { arbol: AVANCE }),
      codigo: ['Ciclos.hayCiclo> public boolean hayCiclo(Grafo grafo) {', 'CiclosDirigidos.hayCiclo> public boolean hayCiclo(Grafo grafo) {'],
      pseudo: [6, 14],
    },
  ],
  preguntas: [
    {
      texto: 'Un grafo no dirigido es conexo, tiene 10 vértices y 10 aristas, sin aristas repetidas ni lazos. ¿Tiene ciclos?',
      opciones: ['Sí, siempre', 'No, nunca', 'Depende de las aristas', 'Solo si algún vértice tiene grado 3'],
      correcta: 0,
      porque: 'Un grafo conexo sin ciclos tiene V − 1 aristas, aquí 9. La décima une dos vértices que ya estaban conectados.',
    },
    {
      texto: 'En un grafo dirigido con las flechas A → B, A → C y B → C, ¿qué responde hayCiclo?',
      opciones: ['true, porque a C se llega dos veces', 'true, porque hay tres aristas y tres vértices', 'false, porque C ya terminó cuando A la revisa', 'false, porque C no se visita'],
      correcta: 2,
      porque: 'De A se pasa a B y de B a C, que termina. Cuando A revisa su flecha hacia C, su estado es 2. Sin dirección, los tres sí formarían un ciclo.',
    },
    {
      texto: '¿Por qué hayCiclo intenta empezar desde todos los vértices?',
      opciones: ['Para encontrar el ciclo más corto', 'Porque el ciclo puede estar en una parte que no se alcanza desde el vértice 0', 'Porque DFS olvida vértices', 'Para que cueste O(V + E)'],
      correcta: 1,
      porque: 'Con varias componentes, o con flechas, desde el 0 quizá no se llegue al ciclo. Los ya visitados no se repiten.',
    },
  ],
};
