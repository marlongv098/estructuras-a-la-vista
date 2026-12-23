import { camino, EN_FILA, LLAVE, medir, rama } from '../escenas/arbol.js';

const LLENO = rama('Final', rama('Semi 1', rama('Lobos'), rama('Pumas')), rama('Semi 2', rama('Osos'), rama('Linces')));
const NIVELES = Object.fromEntries(Object.entries(medir(LLAVE)).map(([d, n]) => [d, n.nivel]));
const ALTURAS = { Lobos: 0, Pumas: 0, Zorros: 0, Cuartos: 1, 'Semi 1': 2, Osos: 0, Linces: 0, 'Semi 2': 1, Final: 3 };
const algunas = (...nombres) => Object.fromEntries(nombres.map((n) => [n, ALTURAS[n]]));

export const altura = {
  id: 'altura',
  titulo: 'Profundidad y altura',
  corto: 'Profundidad y altura',
  escena: 'arbol',
  java: 'MedidasArbol',
  pseudocodigo: [
    'altura(nodo):',
    '    si nodo está vacío: devolver −1',
    '    izquierda ← altura(nodo.izquierdo)',
    '    derecha ← altura(nodo.derecho)',
    '    devolver 1 + la mayor de las dos',
    '',
    'profundidad(nodo, dato):',
    '    si nodo está vacío: devolver −1',
    '    si nodo guarda dato: devolver 0',
    '    ramas ← profundidad(nodo.izquierdo, dato)',
    '    si no estaba: ramas ← profundidad(nodo.derecho, dato)',
    '    si tampoco estaba: devolver −1',
    '    devolver ramas + 1',
  ],
  pasos: [
    {
      titulo: '¿Cuántos partidos le faltan a Pumas?',
      texto: ['Los Pumas juegan Cuartos, Semi 1 y Final: tres. Los Osos, solo dos. Lo que cambia es qué tan lejos está cada uno de la raíz.'],
      estado: { arbol: LLAVE, activo: 'Pumas', via: camino(medir(LLAVE), 'Pumas').slice(0, -1) },
      codigo: [],
      pseudo: [],
    },
    {
      titulo: 'Profundidad: de la raíz hacia abajo',
      texto: ['Es la cantidad de ramas desde la raíz hasta el nodo. La Final tiene profundidad 0 y todos los de un mismo nivel tienen la misma.'],
      estado: { arbol: LLAVE, fichas: NIVELES },
      codigo: ['public static <T> int profundidad(Nodo<T> nodo, T dato) {'],
      pseudo: [7],
    },
    {
      titulo: 'Altura: del nodo hasta su hoja más lejana',
      texto: ['La Semi 1 mide 2, porque lo más lejano que tiene debajo está a dos ramas. Una hoja mide 0 y la altura del árbol es la de su raíz: 3.'],
      estado: { arbol: LLAVE, activo: 'Semi 1', baja: ['Cuartos', 'Pumas'], fichas: ALTURAS },
      codigo: ['public static <T> int altura(Nodo<T> nodo) {'],
      pseudo: [1],
    },
    {
      titulo: 'altura: el caso base vale −1',
      texto: ['Los Osos no tienen hijos. Sus dos lados devuelven −1 y <code>1 + max(−1, −1)</code> da 0, que es lo que mide una hoja.'],
      estado: { arbol: LLAVE, activo: 'Osos', nulos: ['Osos'], fichas: algunas('Osos'), vars: { izquierda: -1, derecha: -1 }, compania: 'llamadas', pila: ['Final', 'Semi 2', 'Osos'] },
      codigo: ['altura> return -1;', 'return 1 + Math.max(izquierda, derecha);'],
      pseudo: [2, 5],
    },
    {
      titulo: 'altura: manda el lado más alto',
      texto: ['A la Semi 1 le llegan 0 de Lobos y 1 de Cuartos. Toma el mayor y suma su propia rama: 1 + 1 = 2. Se resuelve en postorden.'],
      estado: { arbol: LLAVE, activo: 'Semi 1', baja: ['Cuartos'], fichas: algunas('Lobos', 'Pumas', 'Zorros', 'Cuartos', 'Semi 1'), vars: { izquierda: 0, derecha: 1 }, compania: 'llamadas', pila: ['Final', 'Semi 1'] },
      codigo: ['int izquierda = altura(nodo.izquierdo);', 'int derecha = altura(nodo.derecho);', 'return 1 + Math.max(izquierda, derecha);'],
      pseudo: [3, 4, 5],
    },
    {
      titulo: 'profundidad: contar al regresar',
      texto: ['Cuando se encuentra a Zorros se devuelve 0. En el camino de vuelta cada nodo suma su rama: 1 en Cuartos, 2 en la Semi 1 y 3 en la Final.'],
      estado: { arbol: LLAVE, activo: 'Zorros', via: ['Zorros', 'Cuartos', 'Semi 1'], fichas: { Zorros: 0, Cuartos: 1, 'Semi 1': 2, Final: 3 } },
      codigo: ['if (nodo.dato.equals(dato)) {', 'return ramas + 1;'],
      pseudo: [9, 13],
    },
    {
      titulo: 'El árbol más bajo: todos los niveles llenos',
      texto: ['Cada nivel duplica al anterior: 1, 2, 4… Con altura h caben hasta 2<sup>h+1</sup> − 1 nodos. Aquí h es 2 y caben 7.'],
      estado: { arbol: LLENO, fichas: { Final: 2 } },
      codigo: [],
      pseudo: [],
    },
    {
      titulo: 'El árbol más alto: una lista disfrazada',
      texto: ['Si cada nodo tiene un solo hijo, 4 nodos ya miden 3. Con n nodos la altura llega a n − 1 y se pierde la ventaja de tener ramas.'],
      estado: { arbol: EN_FILA, baja: ['Semi 1', 'Cuartos', 'Pumas'], fichas: { Final: 3, 'Semi 1': 2, Cuartos: 1, Pumas: 0 } },
      codigo: [],
      pseudo: [],
    },
    {
      titulo: 'Por qué importa la altura',
      texto: ['Bajar de la raíz a una hoja cuesta la altura. Con un millón de nodos puede ser 19 o 999 999. Las secciones que siguen buscan quedarse cerca de 19.'],
      estado: { arbol: LLAVE, baja: ['Semi 1', 'Cuartos', 'Pumas'], fichas: { Final: 3 } },
      codigo: ['public static <T> int altura(Nodo<T> nodo) {'],
      pseudo: [1],
    },
  ],
  preguntas: [
    {
      texto: '¿Cuál es la menor altura posible de un árbol binario con 10 nodos?',
      opciones: ['2', '3', '4', '9'],
      correcta: 1,
      porque: 'Con altura 2 caben 7 nodos y con altura 3, hasta 15. Diez no caben en el primero.',
    },
    {
      texto: 'Si cambias el caso base de altura para que devuelva 0 en lugar de −1, ¿qué mide ahora?',
      opciones: ['Lo mismo', 'Los nodos del camino más largo', 'Las hojas del árbol', 'Siempre 0'],
      correcta: 1,
      porque: 'Cada resultado sube en uno: una hoja mide 1. Hay libros que definen así la altura; conviene mirar cuál usa cada uno.',
    },
    {
      texto: '¿Qué relación se cumple siempre entre la altura del árbol y las profundidades?',
      opciones: ['Son iguales en todos los nodos', 'La altura del árbol es la mayor profundidad', 'La altura es la suma de las profundidades', 'La altura es la menor profundidad de una hoja'],
      correcta: 1,
      porque: 'La hoja más profunda es también la más lejana de la raíz. En la llave son Pumas y Zorros, con 3.',
    },
  ],
};
