import { LLAVE, numerar, rama } from '../escenas/arbol.js';

const TRES = rama('Final', rama('Semi 1'), rama('Semi 2'));
const SIETE = rama('Final', rama('Semi 1', rama('Lobos'), rama('Cuartos')), rama('Semi 2', rama('Osos'), rama('Linces')));

export const arboles = {
  id: 'arboles',
  titulo: 'Árboles binarios',
  corto: 'Árboles binarios',
  escena: 'arbol',
  java: 'ArbolBinario',
  pseudocodigo: [
    'agregar(padre, dato):',
    '    nodo ← buscar(raíz, padre)',
    '    si nodo no existe: devolver falso',
    '    colgar dato en el primer hijo libre de nodo',
    '    si no hay hijo libre: devolver falso',
    '',
    'buscar(nodo, dato):',
    '    si nodo está vacío o guarda dato: devolver nodo',
    '    hallado ← buscar(nodo.izquierdo, dato)',
    '    si hallado existe: devolver hallado',
    '    devolver buscar(nodo.derecho, dato)',
    '',
    'contar(nodo):',
    '    si nodo está vacío: devolver 0',
    '    devolver 1 + contar(izquierdo) + contar(derecho)',
  ],
  pasos: [
    {
      titulo: 'La llave de un campeonato',
      texto: ['Cada partido espera a los ganadores de otros dos. Una lista solo tiene un siguiente; aquí cada nodo necesita dos caminos.'],
      estado: { arbol: LLAVE },
      codigo: ['public class ArbolBinario<T> {'],
      pseudo: [],
    },
    {
      titulo: 'Raíz, padres e hijos',
      texto: ['La Final es la <strong>raíz</strong>: desde ella se llega a todo. La Semi 1 es hijo de ese nodo y, a la vez, padre de Lobos y Cuartos.'],
      estado: { arbol: LLAVE, activo: 'Semi 1', via: ['Semi 1', 'Lobos', 'Cuartos'], punteros: { raiz: 'Final' } },
      codigo: ['private Nodo<T> raiz;'],
      pseudo: [],
    },
    {
      titulo: 'Un nodo, dos referencias',
      texto: ['Es el nodo de una lista con una referencia más. Los Zorros no tienen a nadie debajo: sus dos hijos son <code>null</code> y por eso son una <strong>hoja</strong>.'],
      estado: { arbol: LLAVE, activo: 'Zorros', nulos: ['Zorros'] },
      codigo: ['T dato;', 'Nodo<T> izquierdo;', 'Nodo<T> derecho;'],
      pseudo: [],
    },
    {
      titulo: 'agregar: hace falta decir dónde',
      texto: ['En una lista bastaba «al final». Aquí se indica el padre: los Pumas cuelgan de Cuartos, que tenía libre el lado izquierdo.'],
      estado: { arbol: rama('Final', rama('Semi 1', rama('Lobos'), rama('Cuartos', rama('Pumas'))), rama('Semi 2', rama('Osos'), rama('Linces'))), activo: 'Pumas', via: ['Pumas'], punteros: { nodo: 'Cuartos' } },
      codigo: ['Nodo<T> nodo = buscar(raiz, padre);', 'if (nodo.izquierdo == null) {', 'nodo.izquierdo = new Nodo<>(dato);'],
      pseudo: [2, 4],
    },
    {
      titulo: 'Cada rama es otro árbol',
      texto: ['La Semi 1 y todo lo que cuelga de ella forman un árbol completo, con su propia raíz. Por eso los métodos se llaman a sí mismos: el mismo problema, más pequeño.'],
      estado: { arbol: LLAVE, activo: ['Semi 1', 'Lobos', 'Cuartos', 'Pumas', 'Zorros'], via: ['Lobos', 'Cuartos', 'Pumas', 'Zorros'] },
      codigo: ['private int contar(Nodo<T> nodo) {'],
      pseudo: [13],
    },
    {
      titulo: 'size: contar con recursión',
      texto: ['Cada ficha es lo que devuelve <code>contar</code> en ese nodo: uno por él mismo, más lo de sus dos ramas. La Semi 1 suma 1 + 1 + 3.'],
      estado: { arbol: LLAVE, activo: 'Semi 1', fichas: { Lobos: 1, Pumas: 1, Zorros: 1, Cuartos: 3, 'Semi 1': 5, Osos: 1, Linces: 1, 'Semi 2': 3, Final: 9 } },
      codigo: ['return 1 + contar(nodo.izquierdo) + contar(nodo.derecho);'],
      pseudo: [15],
    },
    {
      titulo: 'El caso base: un hijo que no existe',
      texto: ['Al llegar a <code>null</code> se devuelve 0 y la recursión se detiene. Así no hay que preguntar en cada nodo cuántos hijos tiene.'],
      estado: { arbol: SIETE, nulos: ['Lobos', 'Osos'], fichas: { Lobos: 1, Osos: 1 } },
      codigo: ['contar> if (nodo == null) {', 'return 0;'],
      pseudo: [14],
    },
    {
      titulo: 'contiene: buscar sin ninguna pista',
      texto: ['Para hallar a los Osos se revisan ocho nodos, en el orden de las fichas. Nada dice por qué lado están: en el peor caso cuesta O(n).'],
      estado: { arbol: LLAVE, activo: 'Osos', fichas: numerar(['Final', 'Semi 1', 'Lobos', 'Cuartos', 'Pumas', 'Zorros', 'Semi 2', 'Osos']) },
      codigo: ['if (nodo == null || nodo.dato.equals(dato)) {', 'Nodo<T> hallado = buscar(nodo.izquierdo, dato);', 'return buscar(nodo.derecho, dato);'],
      pseudo: [8, 9, 11],
    },
    {
      titulo: 'Siempre una rama menos que nodos',
      texto: ['Con 3 nodos hay 2 ramas; con 9, hay 8. A cada nodo llega una sola rama, menos a la raíz. Si a un nodo llegaran dos, ya no sería un árbol.'],
      estado: { arbol: TRES, via: ['Semi 1', 'Semi 2'], punteros: { raiz: 'Final' } },
      codigo: ['public int size() {', 'return contar(raiz);'],
      pseudo: [13],
    },
  ],
  preguntas: [
    {
      texto: 'Un árbol binario tiene 20 nodos. ¿Cuántas referencias izquierdo y derecho valen null?',
      opciones: ['19', '20', '21', 'Depende de su forma'],
      correcta: 2,
      porque: 'Hay 40 referencias en total y 19 se usan para las ramas. Quedan 21, sin importar la forma.',
    },
    {
      texto: 'En la llave completa, ¿cuántos nodos revisa contiene("Tigres") si los Tigres no juegan?',
      opciones: ['4', '5', '8', '9'],
      correcta: 3,
      porque: 'Sin un orden entre los datos no se puede descartar ninguna rama. Se miran los nueve.',
    },
    {
      texto: 'Agregas en este orden a una llave que solo tiene la Final: agregar("Final", "Osos"), agregar("Final", "Pumas"), agregar("Final", "Lobos"). ¿Qué pasa con la tercera llamada?',
      opciones: ['Lobos reemplaza a Osos', 'Lobos queda debajo de Osos', 'Devuelve false', 'Lanza una excepción'],
      correcta: 2,
      porque: 'La Final ya tiene sus dos hijos. No queda ninguna referencia libre y el método lo informa.',
    },
  ],
};
