import { numerar, rama } from '../escenas/arbol.js';

const ABB = rama(50, rama(30, rama(20), rama(40)), rama(70, rama(60), rama(80)));
const CON_45 = rama(50, rama(30, rama(20), rama(40, null, rama(45))), rama(70, rama(60), rama(80)));
const SIN_20 = rama(50, rama(30, null, rama(40, null, rama(45))), rama(70, rama(60), rama(80)));
const SIN_30 = rama(50, rama(40, null, rama(45)), rama(70, rama(60), rama(80)));
const SIN_50 = rama(60, rama(40, null, rama(45)), rama(70, null, rama(80)));
const EN_FILA = rama(20, null, rama(30, null, rama(40, null, rama(50))));

const en = (arbol, mas = {}) => ({ arbol, compania: 'orden', ...mas });

export const abb = {
  id: 'abb',
  titulo: 'Árbol binario de búsqueda',
  corto: 'ABB: agregar, eliminar y buscar',
  escena: 'arbol',
  java: 'ArbolBusqueda',
  pseudocodigo: [
    'buscar(dato):',
    '    nodo ← raíz',
    '    mientras nodo exista y no guarde dato:',
    '        si dato es menor: nodo ← izquierdo; si no: nodo ← derecho',
    '    devolver si nodo existe',
    '',
    'agregar(nodo, dato):',
    '    si nodo está vacío: devolver un nodo nuevo con dato',
    '    si dato es menor: izquierdo ← agregar(izquierdo, dato)',
    '    si dato es mayor: derecho ← agregar(derecho, dato)',
    '    devolver nodo',
    '',
    'eliminar(nodo, dato):',
    '    si nodo está vacío: devolver nada',
    '    si dato es menor o mayor: seguir por ese lado',
    '    si falta un hijo: devolver el otro',
    '    sucesor ← el menor del lado derecho',
    '    nodo guarda el dato del sucesor',
    '    eliminar al sucesor del lado derecho',
    '    devolver nodo',
  ],
  pasos: [
    {
      titulo: 'Los equipos, por número de inscripción',
      texto: ['En cada nodo, los números <strong>menores</strong> están a la izquierda y los <strong>mayores</strong>, a la derecha. Se cumple con todo lo que cuelga, no solo con los hijos.'],
      estado: en(ABB, { punteros: { raiz: 50 } }),
      codigo: ['public class ArbolBusqueda {'],
      pseudo: [],
    },
    {
      titulo: 'El inorden los deja ordenados',
      texto: ['Izquierda, nodo, derecha: el recorrido de 4.2 ahora sale de menor a mayor. Sirve para revisar si un árbol respeta la regla.'],
      estado: en(ABB, { fichas: numerar([20, 30, 40, 50, 60, 70, 80]) }),
      codigo: [],
      pseudo: [],
    },
    {
      titulo: 'buscar: descartar un lado en cada paso',
      texto: ['60 es mayor que 50: todo el lado izquierdo queda descartado. Es menor que 70, y ahí está. Tres comparaciones para siete nodos.'],
      estado: en(ABB, { activo: 60, via: [70, 60], punteros: { nodo: 60 } }),
      codigo: ['while (nodo != null && nodo.dato != dato) {', 'buscar> if (dato < nodo.dato) {', 'buscar> nodo = nodo.izquierdo;', 'nodo = nodo.derecho;'],
      pseudo: [3, 4],
    },
    {
      titulo: 'agregar: donde la búsqueda se queda sin camino',
      texto: ['Se busca el 45: 50, 30, 40 y a su derecha no hay nada. Ese es su único lugar posible, y entra como hoja.'],
      estado: en(CON_45, { activo: 45, via: [30, 40, 45] }),
      codigo: ['return new Nodo(dato);', 'nodo.izquierdo = agregarEn(nodo.izquierdo, dato);', 'nodo.derecho = agregarEn(nodo.derecho, dato);'],
      pseudo: [8, 9, 10],
    },
    {
      titulo: 'eliminar: una hoja',
      texto: ['El 20 no tiene hijos. Su llamada devuelve <code>null</code> y el 30 guarda ese valor en <code>izquierdo</code>: así se desengancha.'],
      estado: en(SIN_20, { activo: 30, nulos: [30] }),
      codigo: ['nodo.izquierdo = eliminarEn(nodo.izquierdo, dato);', 'if (nodo.izquierdo == null) {', 'return nodo.derecho;'],
      pseudo: [15, 16],
    },
    {
      titulo: 'eliminar: un nodo con un hijo',
      texto: ['Se va el 30, que solo tenía al 40. El 50 pasa a apuntar al 40, que sube con todo lo que cuelga de él. Es como quitar un nodo de una lista.'],
      estado: en(SIN_30, { activo: 40, via: [40] }),
      codigo: ['if (nodo.izquierdo == null) {', 'return nodo.derecho;', 'if (nodo.derecho == null) {', 'return nodo.izquierdo;'],
      pseudo: [16],
    },
    {
      titulo: 'eliminar: un nodo con dos hijos',
      texto: ['Al 50 lo reemplaza su <strong>sucesor</strong>: 60, el menor de los mayores. Es mayor que todo el lado izquierdo y menor que el resto del derecho.'],
      estado: en(SIN_50, { activo: 60, punteros: { raiz: 60 } }),
      codigo: ['Nodo sucesor = minimo(nodo.derecho);', 'nodo.dato = sucesor.dato;', 'nodo.derecho = eliminarEn(nodo.derecho, sucesor.dato);'],
      pseudo: [17, 18, 19],
    },
    {
      titulo: 'Por qué el sucesor es fácil de quitar',
      texto: ['Se llega a él bajando siempre por la izquierda. Como no tiene hijo izquierdo, eliminarlo cae en uno de los casos sencillos.'],
      estado: en(CON_45, { activo: 60, via: [70, 60], nulos: [60], punteros: { sucesor: 60 } }),
      codigo: ['while (nodo.izquierdo != null) {', 'minimo> nodo = nodo.izquierdo;'],
      pseudo: [17],
    },
    {
      titulo: 'Todo cuesta la altura',
      texto: ['Las tres operaciones bajan por un solo camino: O(h). Pero si los equipos se inscriben en orden, 20, 30, 40, 50, el árbol es una fila y h llega a n − 1.'],
      estado: en(EN_FILA, { baja: [30, 40, 50] }),
      codigo: ['public boolean buscar(int dato) {', 'public void agregar(int dato) {', 'public void eliminar(int dato) {'],
      pseudo: [1, 7, 13],
    },
  ],
  preguntas: [
    {
      texto: 'Un árbol tiene raíz 50, con hijos 30 y 70. El 30 tiene como hijo derecho al 60. ¿Es un árbol de búsqueda?',
      opciones: ['Sí, porque 60 es mayor que 30', 'No, porque 60 está a la izquierda de 50', 'No, porque al 30 le falta un hijo', 'Sí, porque 60 es menor que 70'],
      correcta: 1,
      porque: 'La regla vale para todo el lado izquierdo de 50. Al buscar el 60 se iría a la derecha y no se encontraría.',
    },
    {
      texto: '¿En qué orden conviene agregar 1, 2, 3, 4, 5, 6 y 7 para obtener el árbol más bajo?',
      opciones: ['1, 2, 3, 4, 5, 6, 7', '7, 6, 5, 4, 3, 2, 1', '4, 2, 6, 1, 3, 5, 7', '1, 7, 2, 6, 3, 5, 4'],
      correcta: 2,
      porque: 'El 4 queda de raíz y divide a los demás en dos mitades; 2 y 6 hacen lo mismo con las suyas. La altura es 2.',
    },
    {
      texto: '¿Qué dato, además del sucesor, podría reemplazar a un nodo con dos hijos?',
      opciones: ['Su hijo izquierdo, siempre', 'Cualquier hoja', 'El mayor de su lado izquierdo', 'La raíz del árbol'],
      correcta: 2,
      porque: 'Ese es el predecesor: mayor que el resto de la izquierda y menor que toda la derecha. En el inorden está justo antes.',
    },
  ],
};
