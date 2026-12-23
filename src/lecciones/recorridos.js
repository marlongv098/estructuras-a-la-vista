import { LLAVE, numerar } from '../escenas/arbol.js';

export const ORDENES = {
  preorden: ['Final', 'Semi 1', 'Lobos', 'Cuartos', 'Pumas', 'Zorros', 'Semi 2', 'Osos', 'Linces'],
  inorden: ['Lobos', 'Semi 1', 'Pumas', 'Cuartos', 'Zorros', 'Final', 'Osos', 'Semi 2', 'Linces'],
  postorden: ['Lobos', 'Pumas', 'Zorros', 'Cuartos', 'Semi 1', 'Osos', 'Linces', 'Semi 2', 'Final'],
  porNiveles: ['Final', 'Semi 1', 'Semi 2', 'Lobos', 'Cuartos', 'Osos', 'Linces', 'Pumas', 'Zorros'],
};
/** La llave después de visitar los primeros `n` nodos de un recorrido. */
const hasta = (orden, n, mas = {}) => {
  const salida = ORDENES[orden].slice(0, n);
  return { arbol: LLAVE, fichas: numerar(salida), salida, activo: salida.at(-1), compania: 'llamadas', ...mas };
};

export const recorridos = {
  id: 'recorridos',
  titulo: 'Recorridos',
  corto: 'Recorridos',
  escena: 'arbol',
  java: 'RecorridosArbol',
  pseudocodigo: [
    'preorden(nodo):',
    '    si nodo existe:',
    '        visitar nodo',
    '        preorden(izquierdo), preorden(derecho)',
    '',
    'inorden(nodo):',
    '    si nodo existe:',
    '        inorden(izquierdo)',
    '        visitar nodo',
    '        inorden(derecho)',
    '',
    'postorden(nodo):',
    '    si nodo existe:',
    '        postorden(izquierdo), postorden(derecho)',
    '        visitar nodo',
    '',
    'porNiveles(raíz):',
    '    cola ← solo la raíz',
    '    mientras la cola no esté vacía:',
    '        nodo ← sale de la cola',
    '        visitar nodo',
    '        entran a la cola sus hijos',
  ],
  pasos: [
    {
      titulo: 'Nueve nodos, ¿en qué orden?',
      texto: ['En una lista solo hay un camino. En un árbol, en cada nodo se decide: primero él, primero un lado o primero el otro. De esa decisión salen los recorridos.'],
      estado: { arbol: LLAVE, compania: 'llamadas', pila: [] },
      codigo: ['public class RecorridosArbol {'],
      pseudo: [],
    },
    {
      titulo: 'Preorden: primero el nodo',
      texto: ['Se anota la Final y se baja por la izquierda. Van tres visitas y tres llamadas abiertas: la Final y la Semi 1 esperan a que termine la de Lobos.'],
      estado: hasta('preorden', 3, { via: ['Semi 1', 'Lobos'], pila: ['Final', 'Semi 1', 'Lobos'] }),
      codigo: ['preorden> salida.add(nodo.dato);', 'preorden> preorden(nodo.izquierdo, salida);'],
      pseudo: [3, 4],
    },
    {
      titulo: 'Al terminar un lado, sigue el otro',
      texto: ['Lobos no tiene hijos y su llamada terminó. La Semi 1 continúa donde iba, con su lado derecho. Nadie anotó por dónde volver: lo recuerda la pila de llamadas.'],
      estado: hasta('preorden', 4, { via: ['Semi 1', 'Cuartos'], pila: ['Final', 'Semi 1', 'Cuartos'] }),
      codigo: ['preorden(nodo.derecho, salida);'],
      pseudo: [4],
    },
    {
      titulo: 'Preorden completo',
      texto: ['Todo nodo aparece antes que los que cuelgan de él. Sirve para copiar un árbol o imprimirlo desde la raíz.'],
      estado: hasta('preorden', 9, { activo: undefined, pila: [] }),
      codigo: ['public static <T> void preorden(Nodo<T> nodo, List<T> salida) {'],
      pseudo: [1],
    },
    {
      titulo: 'Inorden: el nodo va en medio',
      texto: ['Cambia una sola línea de lugar. Los Lobos salen de primeros y la Final queda entre sus dos ramas. En 4.5 este orden dará los datos de menor a mayor.'],
      estado: hasta('inorden', 9, { activo: 'Final', pila: [] }),
      codigo: ['inorden(nodo.izquierdo, salida);', 'inorden> salida.add(nodo.dato);', 'inorden(nodo.derecho, salida);'],
      pseudo: [8, 9, 10],
    },
    {
      titulo: 'Postorden: el nodo va al final',
      texto: ['Es un orden posible para jugar: Cuartos se juega cuando ya se conocen Pumas y Zorros, y la Final de última. Sirve cuando un nodo depende de lo que hay debajo.'],
      estado: hasta('postorden', 9, { activo: 'Final', pila: ['Final'] }),
      codigo: ['postorden(nodo.izquierdo, salida);', 'postorden(nodo.derecho, salida);', 'postorden> salida.add(nodo.dato);'],
      pseudo: [14, 15],
    },
    {
      titulo: 'Por niveles: hace falta una cola',
      texto: ['Ahora se quiere ir ronda por ronda. Al visitar la Semi 1 entran a la cola Lobos y Cuartos, pero antes sigue la Semi 2, que llegó primero.'],
      estado: hasta('porNiveles', 2, { compania: 'espera', cola: ['Semi 2', 'Lobos', 'Cuartos'] }),
      codigo: ['Nodo<T> nodo = cola.poll();', 'cola.add(nodo.izquierdo);', 'cola.add(nodo.derecho);'],
      pseudo: [20, 21, 22],
    },
    {
      titulo: 'Una ronda completa antes de la siguiente',
      texto: ['La cola guarda, como mucho, parte de dos niveles seguidos. Aquí salió Cuartos y entraron Pumas y Zorros, detrás de los equipos de la ronda anterior.'],
      estado: hasta('porNiveles', 5, { compania: 'espera', cola: ['Osos', 'Linces', 'Pumas', 'Zorros'] }),
      codigo: ['while (!cola.isEmpty()) {', 'if (nodo.izquierdo != null) {', 'if (nodo.derecho != null) {'],
      pseudo: [19, 22],
    },
    {
      titulo: 'Mismo tiempo, distinta memoria',
      texto: ['Los cuatro visitan cada nodo una vez: O(n). Los recursivos abren tantas llamadas como niveles; por niveles se guarda hasta el ancho del árbol.'],
      estado: hasta('porNiveles', 9, { activo: undefined, compania: 'espera', cola: [] }),
      codigo: ['public static <T> void porNiveles(Nodo<T> raiz, List<T> salida) {'],
      pseudo: [17],
    },
  ],
  preguntas: [
    {
      texto: 'El preorden de un árbol es A, B, D, C y su inorden es B, D, A, C. ¿Quién es el padre de D?',
      opciones: ['A', 'B', 'C', 'No se puede saber'],
      correcta: 1,
      porque: 'A es la raíz, por el preorden. En el inorden, B y D quedan a su izquierda, con B antes que D: D es el hijo derecho de B.',
    },
    {
      texto: 'Cada nodo es una carpeta y quieres saber cuánto ocupa cada una, sumando lo que tiene dentro. ¿Qué recorrido conviene?',
      opciones: ['Preorden', 'Inorden', 'Postorden', 'Por niveles'],
      correcta: 2,
      porque: 'El tamaño de una carpeta depende del de sus hijas, así que hay que terminar primero con ellas.',
    },
    {
      texto: 'Un árbol lleno tiene 1024 nodos en su último nivel. ¿Qué recorrido necesita guardar más nodos a la vez?',
      opciones: ['Preorden', 'Inorden', 'Postorden', 'Por niveles'],
      correcta: 3,
      porque: 'La cola llega a contener todo el último nivel. Los recursivos solo mantienen abierto un camino desde la raíz: once llamadas.',
    },
  ],
};
