import { conFactores, rama } from '../escenas/arbol.js';

const INICIO = rama(60, rama(50), rama(70));
const CON_30 = rama(60, rama(50, rama(30)), rama(70));
const CON_40 = rama(60, rama(50, rama(30, null, rama(40))), rama(70));
const RECTO = rama(60, rama(50, rama(40, rama(30))), rama(70));
const LISTO = rama(60, rama(40, rama(30), rama(50)), rama(70));
const SIN_70 = rama(60, rama(40, rama(30), rama(50)));
const FINAL = rama(40, rama(30), rama(60, rama(50)));

export const metodosAvl = {
  id: 'metodosavl',
  titulo: 'AVL: agregar, eliminar y buscar',
  corto: 'AVL: agregar, eliminar y buscar',
  escena: 'arbol',
  java: ['ArbolAVL', 'RotacionesAVL'],
  pseudocodigo: [
    'agregar(nodo, dato):',
    '    si nodo está vacío: devolver un nodo nuevo con dato',
    '    si dato es menor: izquierdo ← agregar(izquierdo, dato)',
    '    si dato es mayor: derecho ← agregar(derecho, dato)',
    '    devolver equilibrar(nodo)',
    '',
    'eliminar(nodo, dato):',
    '    si nodo está vacío: devolver nada',
    '    si dato es menor o mayor: seguir por ese lado y equilibrar',
    '    si falta un hijo: devolver el otro',
    '    reemplazar nodo por su sucesor y quitar al sucesor',
    '    devolver equilibrar(nodo)',
    '',
    'buscar(dato):',
    '    igual que en un ABB',
  ],
  pasos: [
    {
      titulo: 'Un ABB que se revisa al regresar',
      texto: ['Los métodos son los de 4.5 con un cambio: antes de devolver un nodo, se equilibra. Entra el 30 y todos los factores siguen en regla.'],
      estado: conFactores(CON_30, { activo: 30, via: [50, 30] }),
      codigo: ['agregarEn> return equilibrar(nodo);'],
      pseudo: [5],
    },
    {
      titulo: 'agregar: bajar como siempre',
      texto: ['Entra el 40: menor que 60, menor que 50 y mayor que 30. Hasta aquí no se ha revisado nada; el equilibrio se mira en el camino de vuelta.'],
      estado: conFactores(CON_40, { activo: 40, via: [50, 30, 40] }),
      codigo: ['return new Nodo(dato);', 'nodo.izquierdo = agregarEn(nodo.izquierdo, dato);', 'nodo.derecho = agregarEn(nodo.derecho, dato);'],
      pseudo: [2, 3, 4],
    },
    {
      titulo: 'agregar: el primero que falla, de abajo hacia arriba',
      texto: ['Al volver, el 30 está bien con −1. El 50 tiene factor 2 y su hijo, −1: es un zigzag. El 60 también se ve mal, pero todavía no le llega el turno.'],
      estado: conFactores(CON_40, { activo: 50, punteros: { nodo: 50 } }),
      codigo: ['int factor = factor(nodo);', 'if (factor > 1) {', 'if (factor(nodo.izquierdo) < 0) {'],
      pseudo: [5],
    },
    {
      titulo: 'agregar: primera rotación',
      texto: ['El 30 rota a la izquierda y sube el 40. El 50 sigue en 2, pero ahora los tres están en línea.'],
      estado: conFactores(RECTO, { activo: 40, via: [40, 30], punteros: { nodo: 50 } }),
      codigo: ['nodo.izquierdo = rotarIzquierda(nodo.izquierdo);'],
      pseudo: [5],
    },
    {
      titulo: 'agregar: segunda rotación, y basta',
      texto: ['El 50 rota a la derecha. Ese lado volvió a medir lo mismo que antes de agregar, así que el 60 quedó bien sin tocarlo. Al agregar, se corrige un solo nodo.'],
      estado: conFactores(LISTO, { activo: 40, via: [40] }),
      codigo: ['return rotarDerecha(nodo);'],
      pseudo: [5],
    },
    {
      titulo: 'eliminar: se acorta un lado',
      texto: ['Se va el 70 y nadie agregó nada, pero el 60 queda con factor 2. Quitar de un lado pesa tanto como poner en el otro.'],
      estado: conFactores(SIN_70, { activo: 60, punteros: { nodo: 60 } }),
      codigo: ['nodo.derecho = eliminarEn(nodo.derecho, dato);'],
      pseudo: [9],
    },
    {
      titulo: 'eliminar: puede hacer falta seguir hacia arriba',
      texto: ['Sube el 40 y el 50 pasa a colgar del 60. Aquí bastó una rotación. Si un lado queda más bajo que antes, puede desequilibrar a su padre: al eliminar puede haber una corrección en cada nivel.'],
      estado: conFactores(FINAL, { activo: 40, via: [60, 50] }),
      codigo: ['return rotarDerecha(nodo);'],
      pseudo: [9, 12],
    },
    {
      titulo: 'buscar: el mismo código, otra garantía',
      texto: ['Buscar el 50 toma tres comparaciones. El método es igual al del ABB; lo que cambia es que ningún camino puede ser largo.'],
      estado: conFactores(FINAL, { activo: 50, via: [60, 50] }),
      codigo: ['while (nodo != null && nodo.dato != dato) {'],
      pseudo: [14, 15],
    },
    {
      titulo: 'Las tres, en O(log n)',
      texto: ['Con un millón de datos, un AVL mide como mucho 27. Un <code>HashSet</code> busca en O(1) promedio, pero no sabe decir quién es el siguiente ni recorrer en orden.'],
      estado: conFactores(INICIO, { punteros: { raiz: 60 } }),
      codigo: ['public boolean buscar(int dato) {', 'public void agregar(int dato) {', 'public void eliminar(int dato) {'],
      pseudo: [1, 7, 14],
    },
  ],
  preguntas: [
    {
      texto: 'Agregas en orden 10, 20, 30, 40, 50, 60 y 70 a un AVL vacío. ¿Cuál es la raíz al final?',
      opciones: ['10', '30', '40', '70'],
      correcta: 2,
      porque: 'Con el 30 sube el 20, con el 50 rota el 30 y con el 60 la raíz pasa a ser 40. Queda un árbol lleno de altura 2.',
    },
    {
      texto: 'Al agregar un dato en un AVL de n nodos, ¿cuántas rotaciones se hacen como máximo?',
      opciones: ['1', '2', 'Una por cada nivel', 'n'],
      correcta: 1,
      porque: 'Se corrige un solo nodo, con una rotación o con dos si hay zigzag. Lo de una por nivel puede ocurrir al eliminar.',
    },
    {
      texto: 'Necesitas saber, muchas veces, cuál es el menor número de inscripción mayor que 35. ¿Qué estructura conviene?',
      opciones: ['Una tabla hash', 'Un AVL', 'Una cola', 'Una lista enlazada'],
      correcta: 1,
      porque: 'El orden del árbol permite bajar hacia ese dato en O(log n). Una tabla hash tendría que mirar todos.',
    },
  ],
};

/** Pasos de la lección que las pruebas comparan con lo que hace el código. */
export const HISTORIA = { INICIO, CON_30, LISTO, FINAL };
