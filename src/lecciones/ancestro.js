import { LLAVE } from '../escenas/arbol.js';

const cruce = (a, b, mas) => ({ arbol: LLAVE, punteros: { a, b }, compania: 'llamadas', pila: [], ...mas });

export const ancestro = {
  id: 'ancestro',
  titulo: 'Ancestro común más cercano',
  corto: 'Ancestro común',
  escena: 'arbol',
  java: 'AncestroComun',
  pseudocodigo: [
    'ancestro(nodo, a, b):',
    '    si nodo está vacío, es a o es b: devolver nodo',
    '    izquierdo ← ancestro(nodo.izquierdo, a, b)',
    '    derecho ← ancestro(nodo.derecho, a, b)',
    '    si los dos lados encontraron algo: devolver nodo',
    '    devolver el lado que encontró algo, si lo hay',
  ],
  pasos: [
    {
      titulo: '¿En qué partido se cruzan?',
      texto: ['Los hinchas de Lobos y Zorros quieren saber en qué ronda podrían enfrentarse. La respuesta está en la forma del árbol.'],
      estado: cruce('Lobos', 'Zorros'),
      codigo: ['public static <T> Nodo<T> ancestro(Nodo<T> nodo, T a, T b) {'],
      pseudo: [1],
    },
    {
      titulo: 'Los ancestros de un nodo',
      texto: ['Son los partidos por los que pasa hasta la raíz, y se cuenta también él mismo. Los de Zorros: Zorros, Cuartos, Semi 1 y Final.'],
      estado: { arbol: LLAVE, activo: ['Zorros', 'Cuartos', 'Semi 1', 'Final'], via: ['Zorros', 'Cuartos', 'Semi 1'], punteros: { b: 'Zorros' } },
      codigo: [],
      pseudo: [],
    },
    {
      titulo: 'Comunes hay varios; interesa el más bajo',
      texto: ['Los dos llegarían a la Semi 1 y a la Final. El cruce es la <strong>Semi 1</strong>: debajo de ella ya van por ramas distintas.'],
      estado: cruce('Lobos', 'Zorros', { compania: 'llave', activo: 'Semi 1', via: ['Lobos', 'Cuartos', 'Zorros'] }),
      codigo: [],
      pseudo: [],
    },
    {
      titulo: 'Preguntar a cada rama',
      texto: ['Cada llamada responde si vio a alguno de los dos. Lobos se encuentra a sí mismo y devuelve su nodo, sin mirar más abajo.'],
      estado: cruce('Lobos', 'Zorros', { activo: 'Lobos', via: ['Semi 1', 'Lobos'], fichas: { Lobos: 'Lobos' }, pila: ['Final', 'Semi 1', 'Lobos'] }),
      codigo: ['if (nodo == null || nodo.dato.equals(a) || nodo.dato.equals(b)) {'],
      pseudo: [2],
    },
    {
      titulo: 'Un solo lado encontró algo',
      texto: ['En Cuartos, los Pumas devolvieron <code>null</code> y los Zorros, su nodo. Cuartos no es el cruce: pasa hacia arriba lo que recibió.'],
      estado: cruce('Lobos', 'Zorros', { activo: 'Cuartos', via: ['Semi 1', 'Cuartos'], fichas: { Lobos: 'Lobos', Pumas: 'null', Zorros: 'Zorros', Cuartos: 'Zorros' }, vars: { izquierdo: 'null', derecho: 'Zorros' }, pila: ['Final', 'Semi 1', 'Cuartos'] }),
      codigo: ['if (izquierdo != null) {', 'return izquierdo;', 'return derecho;'],
      pseudo: [6],
    },
    {
      titulo: 'Los dos lados encontraron algo',
      texto: ['A la Semi 1 le llega Lobos por un lado y Zorros por el otro. Es el primer nodo donde pasa eso, contando desde abajo: es el ancestro.'],
      estado: cruce('Lobos', 'Zorros', { activo: 'Semi 1', via: ['Semi 1'], fichas: { Lobos: 'Lobos', Pumas: 'null', Zorros: 'Zorros', Cuartos: 'Zorros', 'Semi 1': 'Semi 1' }, vars: { izquierdo: 'Lobos', derecho: 'Zorros' }, pila: ['Final', 'Semi 1'] }),
      codigo: ['if (izquierdo != null && derecho != null) {'],
      pseudo: [5],
    },
    {
      titulo: 'La respuesta sube sin cambiar',
      texto: ['La otra mitad devuelve <code>null</code>. La Final tiene un solo lado con respuesta y entrega la Semi 1. Tuvo que revisarla igual: no sabía que ya estaba resuelto.'],
      estado: cruce('Lobos', 'Zorros', { activo: 'Final', fichas: { Lobos: 'Lobos', Pumas: 'null', Zorros: 'Zorros', Cuartos: 'Zorros', 'Semi 1': 'Semi 1', Osos: 'null', Linces: 'null', 'Semi 2': 'null', Final: 'Semi 1' }, vars: { izquierdo: 'Semi 1', derecho: 'null' }, pila: ['Final'] }),
      codigo: ['return izquierdo;'],
      pseudo: [6],
    },
    {
      titulo: 'Cuando uno está encima del otro',
      texto: ['Zorros cuelga de Cuartos. La búsqueda se detiene en Cuartos y nunca ve a Zorros, pero la respuesta es correcta: Cuartos es ancestro de los dos.'],
      estado: cruce('Cuartos', 'Zorros', { activo: 'Cuartos', via: ['Semi 1', 'Cuartos'], fichas: { Lobos: 'null', Cuartos: 'Cuartos' }, pila: ['Final', 'Semi 1', 'Cuartos'] }),
      codigo: ['if (nodo == null || nodo.dato.equals(a) || nodo.dato.equals(b)) {'],
      pseudo: [2],
    },
    {
      titulo: 'Una pasada, con una condición',
      texto: ['Cada nodo se visita una vez, como mucho: O(n). El método supone que los dos datos están en el árbol; si falta uno, devuelve el otro como si fuera el cruce.'],
      estado: cruce('Pumas', 'Osos', { compania: 'llave', activo: 'Final', via: ['Semi 1', 'Cuartos', 'Pumas', 'Semi 2', 'Osos'] }),
      codigo: ['public static <T> Nodo<T> ancestro(Nodo<T> nodo, T a, T b) {'],
      pseudo: [1],
    },
  ],
  preguntas: [
    {
      texto: '¿Qué recorrido sigue ancestro cuando decide la respuesta de un nodo después de tener la de sus dos hijos?',
      opciones: ['Preorden', 'Inorden', 'Postorden', 'Por niveles'],
      correcta: 2,
      porque: 'Primero resuelve las dos ramas y después el nodo. Por eso la primera coincidencia, desde abajo, es la más cercana.',
    },
    {
      texto: 'En la llave completa llamas ancestro(raiz, "Osos", "Tigres"), pero los Tigres no juegan. ¿Qué devuelve?',
      opciones: ['null', 'El nodo Osos', 'El nodo Semi 2', 'El nodo Final'],
      correcta: 1,
      porque: 'Solo se encuentra a los Osos y ese nodo sube sin cambios. Para descartar el caso habría que verificar antes que los dos existan.',
    },
    {
      texto: '¿Por qué la condición compara izquierdo y derecho con null, y no con a y b?',
      opciones: ['Porque null es más rápido de comparar', 'Porque un lado puede traer un ancestro ya hallado, que no es a ni b', 'Porque a y b pueden ser iguales', 'Porque los nodos no tienen equals'],
      correcta: 1,
      porque: 'Una vez hallado el cruce, lo que sube es ese nodo. Basta con saber si cada lado encontró algo.',
    },
  ],
};
