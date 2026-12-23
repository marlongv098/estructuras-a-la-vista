import { conFactores, rama } from '../escenas/arbol.js';

const FILA = rama(20, null, rama(30, null, rama(40, null, rama(50))));
const VALIDO = rama(50, rama(30, rama(20), rama(40)), rama(60));
const CON_10 = rama(50, rama(30, rama(20, rama(10)), rama(40)), rama(60));
const ROTADO = rama(30, rama(20, rama(10)), rama(50, rama(40), rama(60)));
const DERECHA = rama(30, rama(20), rama(50, rama(40), rama(60, null, rama(70))));
const DERECHA_BIEN = rama(50, rama(30, rama(20), rama(40)), rama(60, null, rama(70)));
const ZIGZAG = rama(60, rama(30, rama(20), rama(40, null, rama(50))), rama(70));
const ZIGZAG_MEDIO = rama(60, rama(40, rama(30, rama(20)), rama(50)), rama(70));
const ZIGZAG_BIEN = rama(40, rama(30, rama(20)), rama(60, rama(50), rama(70)));

export const avl = {
  id: 'avl',
  titulo: 'Árbol AVL',
  corto: 'Árbol AVL',
  escena: 'arbol',
  java: 'RotacionesAVL',
  pseudocodigo: [
    'factor(nodo):',
    '    devolver altura(izquierdo) − altura(derecho)',
    '',
    'rotarDerecha(nodo):',
    '    sube ← nodo.izquierdo',
    '    nodo.izquierdo ← sube.derecho',
    '    sube.derecho ← nodo',
    '    actualizar las alturas de nodo y de sube',
    '    devolver sube',
    '',
    'equilibrar(nodo):',
    '    si factor(nodo) > 1:',
    '        si factor(izquierdo) < 0: rotar izquierdo a la izquierda',
    '        devolver rotarDerecha(nodo)',
    '    si factor(nodo) < −1:',
    '        si factor(derecho) > 0: rotar derecho a la derecha',
    '        devolver rotarIzquierda(nodo)',
    '    devolver nodo',
  ],
  pasos: [
    {
      titulo: 'El problema: un ABB en fila',
      texto: ['Estos equipos se inscribieron en orden y buscar volvió a costar O(n). Un <strong>AVL</strong> es un ABB que corrige su forma en cuanto un lado crece demasiado.'],
      estado: { arbol: FILA, compania: 'orden', baja: [30, 40, 50] },
      codigo: ['public class RotacionesAVL {'],
      pseudo: [],
    },
    {
      titulo: 'Factor de equilibrio',
      texto: ['Es la altura del lado izquierdo menos la del derecho. En el 50: izquierda 1, derecha 0, factor 1. Un lado vacío mide −1, como en 4.4.'],
      estado: conFactores(VALIDO, { activo: 50 }),
      codigo: ['return altura(nodo.izquierdo) - altura(nodo.derecho);'],
      pseudo: [1, 2],
    },
    {
      titulo: 'La regla: −1, 0 o 1 en todos los nodos',
      texto: ['No se exige que sea perfecto, solo que ningún nodo pase de 1. Con eso basta para que la altura se mantenga en O(log n).'],
      estado: conFactores(VALIDO),
      codigo: ['int altura;', 'if (factor > 1) {', 'if (factor < -1) {'],
      pseudo: [12, 15],
    },
    {
      titulo: 'Un nodo nuevo rompe el equilibrio',
      texto: ['Entra el 10. Los factores cambian solo en el camino hasta la raíz: 20 y 30 quedan en 1, pero el 50 llega a <strong>2</strong>. Ahí hay que rotar.'],
      estado: conFactores(CON_10, { activo: 10, via: [30, 20, 10], punteros: { rotar: 50 } }),
      codigo: ['int factor = factor(nodo);', 'if (factor > 1) {'],
      pseudo: [12],
    },
    {
      titulo: 'rotarDerecha: sube el hijo, baja el padre',
      texto: ['El 30 sube y el 50 pasa a ser su hijo derecho. El 40 quedó entre los dos: cambia de padre y ahora cuelga del 50. Son dos referencias, O(1).'],
      estado: conFactores(ROTADO, { activo: 30, via: [50, 40] }),
      codigo: ['Nodo sube = nodo.izquierdo;', 'nodo.izquierdo = sube.derecho;', 'sube.derecho = nodo;'],
      pseudo: [5, 6, 7],
    },
    {
      titulo: 'El orden no se toca',
      texto: ['El inorden es el mismo de antes: 10, 20, 30, 40, 50, 60. El 40 era mayor que 30 y menor que 50, y a la izquierda del 50 sigue cumpliéndolo.'],
      estado: conFactores(ROTADO, { activo: 40 }),
      codigo: ['rotarDerecha> actualizar(nodo);', 'rotarDerecha> actualizar(sube);', 'rotarDerecha> return sube;'],
      pseudo: [8, 9],
    },
    {
      titulo: 'rotarIzquierda: el mismo giro, en espejo',
      texto: ['Si el peso está a la derecha, el factor llega a −2 y sube el hijo derecho. Aquí subiría el 50 y el 40 pasaría a colgar del 30.'],
      estado: conFactores(DERECHA, { activo: 50, punteros: { rotar: 30 } }),
      codigo: ['Nodo sube = nodo.derecho;', 'nodo.derecho = sube.izquierdo;', 'sube.izquierdo = nodo;'],
      pseudo: [17],
    },
    {
      titulo: 'Zigzag: una rotación no alcanza',
      texto: ['El 60 tiene factor 2, pero su hijo 30 tiene −1: el peso está por dentro, en el 40. Si solo se rota el 60, ese peso cambia de lado y el árbol sigue mal.'],
      estado: conFactores(ZIGZAG, { activo: 40, via: [30, 40], punteros: { rotar: 60 } }),
      codigo: ['if (factor(nodo.izquierdo) < 0) {', 'nodo.izquierdo = rotarIzquierda(nodo.izquierdo);'],
      pseudo: [13],
    },
    {
      titulo: 'Dos rotaciones: enderezar y rotar',
      texto: ['Primero el 30 rota a la izquierda y el zigzag queda recto. Después el 60 rota a la derecha. El 40, que estaba en medio, termina arriba de los dos.'],
      estado: conFactores(ZIGZAG_BIEN, { activo: 40, via: [30, 60] }),
      codigo: ['nodo.izquierdo = rotarIzquierda(nodo.izquierdo);', 'return rotarDerecha(nodo);'],
      pseudo: [13, 14],
    },
  ],
  preguntas: [
    {
      texto: 'Un nodo tiene factor −2 y su hijo derecho tiene factor −1. ¿Qué se hace?',
      opciones: ['Rotar el nodo a la izquierda', 'Rotar el nodo a la derecha', 'Rotar el hijo a la derecha y luego el nodo a la izquierda', 'Nada: −2 está permitido'],
      correcta: 0,
      porque: 'El peso está a la derecha y por fuera, sin zigzag. Una sola rotación a la izquierda lo corrige.',
    },
    {
      texto: '¿Cuál es la menor cantidad de nodos de un AVL de altura 3?',
      opciones: ['4', '7', '8', '15'],
      correcta: 1,
      porque: 'La raíz necesita un lado de altura 2 y otro de altura 1, lo más vacíos posible: 1 + 4 + 2 = 7.',
    },
    {
      texto: '¿Por qué en rotarDerecha se actualiza primero la altura de nodo y después la de sube?',
      opciones: ['Porque nodo tiene más hijos', 'Porque nodo quedó debajo de sube y su altura hace falta para calcular la otra', 'El orden no importa', 'Porque sube no cambia de altura'],
      correcta: 1,
      porque: 'Después del giro, nodo es hijo de sube. Las alturas se calculan de abajo hacia arriba.',
    },
  ],
};

/** Árbol antes y después de `equilibrar` en su raíz. Las pruebas los comparan con el código. */
export const GIROS = [[CON_10, ROTADO], [DERECHA, DERECHA_BIEN], [ZIGZAG, ZIGZAG_BIEN], [ZIGZAG_MEDIO, ZIGZAG_BIEN]];
