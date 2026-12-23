import { conFactores, rama } from '../escenas/arbol.js';

// Problemas de 4.5 a 4.7. `forma` compara el árbol completo que devuelve el método;
// con `alturas: true` también deben quedar bien las alturas guardadas en los nodos.

const ABB = rama(50, rama(30, rama(20), rama(40)), rama(70, rama(60), rama(80)));
const ABB_LLENO = rama(50, rama(30, rama(20, null, rama(25)), rama(40, null, rama(45))), rama(70, rama(60, null, rama(65)), rama(80, rama(75))));
const PADRES = [20, 40, 60, 80];
const CON_35 = rama(50, rama(30, rama(20), rama(40, rama(35))), rama(70));
const SIN_50 = rama(40, rama(30, rama(20), rama(35)), rama(70));

const TRES = [
  rama(30, rama(20, rama(10))),
  rama(10, null, rama(20, null, rama(30))),
  rama(30, rama(10, null, rama(20))),
  rama(10, null, rama(30, rama(20))),
];
const TRES_BIEN = rama(20, rama(10), rama(30));
const CARGADO = rama(30, rama(20), rama(50, rama(40), rama(60, null, rama(70))));
const GIRADO = rama(50, rama(30, rama(20), rama(40)), rama(60, null, rama(70)));

const ZIGZAG = rama(50, rama(30, null, rama(40)));
const DERECHO = rama(40, rama(30), rama(50));
const SIN_70 = rama(50, rama(30, rama(20, rama(10)), rama(40)), rama(60));
const SIN_70_BIEN = rama(30, rama(20, rama(10)), rama(50, rama(40), rama(60)));

const orden = (arbol, mas = {}) => ({ arbol, compania: 'orden', ...mas });

export const ejercicios = {
  abb: [
    {
      tipo: 'asignar',
      titulo: '¿De quién va a colgar?',
      enunciado: 'Se inscriben cuatro equipos más. Marca qué nodo queda como padre de cada uno.',
      items: [
        { texto: '25', correcta: 0, porque: 'es menor que 50 y que 30, y mayor que 20' },
        { texto: '45', correcta: 1, porque: 'es menor que 50, y mayor que 30 y que 40' },
        { texto: '65', correcta: 2, porque: 'es mayor que 50, menor que 70 y mayor que 60' },
        { texto: '75', correcta: 3, porque: 'es mayor que 50 y que 70, y menor que 80' },
      ],
      opciones: PADRES.map(String),
      ancha: true,
      dibujo: (valores, bien) => (bien
        ? orden(ABB_LLENO, { activo: [25, 45, 65, 75], via: [25, 45, 65, 75] })
        : orden(ABB, { activo: [...new Set(valores.filter((v) => v !== null).map((v) => PADRES[v]))] })),
      exito: 'Cada dato tiene un único lugar posible como hoja: el hueco entre su anterior y su siguiente en el orden.',
    },
    {
      tipo: 'completar',
      banco: 'arbol',
      titulo: 'Reemplazar por el anterior',
      enunciado: 'Este método elimina la raíz, pero usa el <strong>mayor de los menores</strong> en vez del sucesor. Completa los tres huecos sin perder lo que cuelga de ese nodo.',
      codigo: [
        'public Nodo eliminarRaiz(Nodo nodo) {',
        '    if (nodo.izquierdo == null) {',
        '        return nodo.derecho;',
        '    }',
        '    Nodo padre = nodo;',
        '    Nodo mayor = nodo.izquierdo;',
        '    while (⟦0⟧ != null) {',
        '        padre = mayor;',
        '        mayor = mayor.derecho;',
        '    }',
        '    nodo.dato = mayor.dato;',
        '    if (padre == nodo) {',
        '        padre.izquierdo = ⟦1⟧;',
        '    } else {',
        '        padre.derecho = ⟦2⟧;',
        '    }',
        '    return nodo;',
        '}',
      ],
      huecos: [['mayor.derecho', 'mayor.izquierdo'], ['null', 'mayor.izquierdo'], ['null', 'mayor.izquierdo']],
      solucion: [0, 1, 1],
      casos: [
        { con: 'En este árbol', arbol: CON_35, raiz: 'nodo', forma: SIN_50 },
        { con: 'Si el 30 solo tiene al 20', arbol: rama(50, rama(30, rama(20)), rama(70)), raiz: 'nodo', forma: rama(30, rama(20), rama(70)) },
        { con: 'Si no hay menores', arbol: rama(50, null, rama(70)), raiz: 'nodo', forma: rama(70) },
      ],
      dibujo: ({ bien } = {}) => (bien ? orden(SIN_50, { activo: 40 }) : orden(CON_35, { punteros: { nodo: 50 } })),
      exito: 'El mayor de los menores no tiene hijo derecho, pero puede tener izquierdo. Su padre se queda con ese lado.',
    },
  ],
  avl: [
    {
      tipo: 'asignar',
      titulo: 'Tres datos, cuatro órdenes',
      enunciado: 'En cada fila se agregan tres datos a un árbol vacío, en ese orden. Marca hacia dónde hay que rotar: derecha, izquierda o ambas. Si son dos rotaciones, la primera es la del hijo.',
      items: [
        { texto: '30, 20, 10', correcta: 0, porque: 'los tres bajan por la izquierda, sin zigzag' },
        { texto: '10, 20, 30', correcta: 1, porque: 'los tres bajan por la derecha, sin zigzag' },
        { texto: '30, 10, 20', correcta: 2, porque: 'el 20 queda a la derecha del 10, y el 10 a la izquierda del 30' },
        { texto: '10, 30, 20', correcta: 3, porque: 'el 20 queda a la izquierda del 30, y el 30 a la derecha del 10' },
      ],
      opciones: ['Der.', 'Izq.', 'Izq. y der.', 'Der. e izq.'],
      ancha: true,
      // Se dibuja la primera fila sin responder.
      dibujo: (valores, bien) => conFactores(bien ? TRES_BIEN : TRES[Math.max(0, valores.indexOf(null))]),
      exito: 'Los cuatro terminan en el mismo árbol, con el dato del medio arriba. Eso es lo que busca cualquier rotación.',
    },
    {
      tipo: 'ordenar',
      banco: 'arbol',
      titulo: 'Arma rotarIzquierda',
      enunciado: 'El 30 tiene factor −2. Toca las líneas en el orden en que deben ejecutarse. Hay más de un orden correcto.',
      antes: ['public Nodo rotarIzquierda(Nodo nodo) {'],
      lineas: ['    sube.izquierdo = nodo;', '    actualizar(sube);', '    Nodo sube = nodo.derecho;', '    actualizar(nodo);', '    nodo.derecho = sube.izquierdo;'],
      despues: ['    return sube;', '}'],
      solucion: [2, 4, 0, 3, 1],
      casos: [{ con: 'Al rotar el 30', arbol: CARGADO, raiz: 'nodo', forma: GIRADO, alturas: true }],
      dibujo: ({ bien } = {}) => conFactores(bien ? GIRADO : CARGADO, bien ? { activo: 50 } : { punteros: { nodo: 30 } }),
      exito: 'El 40 cambia de padre antes de que el 50 pierda la referencia que lleva a él. Las alturas se calculan de abajo hacia arriba.',
    },
  ],
  metodosavl: [
    {
      tipo: 'error',
      banco: 'arbol',
      titulo: 'El zigzag que no se arregla',
      enunciado: 'Se agregaron 50, 30 y 40. El método rota, pero el árbol sigue desequilibrado hacia el otro lado. Toca la línea que tiene el error.',
      codigo: [
        'public Nodo equilibrar(Nodo nodo) {',
        '    actualizar(nodo);',
        '    if (factor(nodo) > 1) {',
        '        if (factor(nodo.izquierdo) > 0) {',
        '            nodo.izquierdo = rotarIzquierda(nodo.izquierdo);',
        '        }',
        '        return rotarDerecha(nodo);',
        '    }',
        '    if (factor(nodo) < -1) {',
        '        if (factor(nodo.derecho) > 0) {',
        '            nodo.derecho = rotarDerecha(nodo.derecho);',
        '        }',
        '        return rotarIzquierda(nodo);',
        '    }',
        '    return nodo;',
        '}',
      ],
      linea: 3,
      arreglo: ['        if (factor(nodo.izquierdo) < 0) {'],
      pista: 'El 30 tiene su peso a la derecha. ¿Qué signo tiene su factor?',
      casos: [
        { con: 'Al agregar 50, 30 y 40', arbol: ZIGZAG, raiz: 'nodo', forma: DERECHO, alturas: true },
        { con: 'Al agregar 50, 30 y 20', arbol: rama(50, rama(30, rama(20))), raiz: 'nodo', forma: rama(30, rama(20), rama(50)), alturas: true },
        { con: 'Al agregar 30, 50 y 40', arbol: rama(30, null, rama(50, rama(40))), raiz: 'nodo', forma: DERECHO, alturas: true },
      ],
      dibujo: ({ bien } = {}) => (bien ? conFactores(DERECHO, { activo: 40 }) : conFactores(ZIGZAG, { punteros: { nodo: 50 } })),
      exito: 'Hay zigzag cuando el hijo se inclina hacia el lado contrario que el padre: factores de signo distinto.',
    },
    {
      tipo: 'asignar',
      titulo: 'Después de eliminar el 70',
      enunciado: 'El 70 colgaba del 60 y ya se eliminó; falta equilibrar. Marca cómo va a terminar el árbol.',
      items: [
        { texto: '¿Qué nodo hay que rotar?', correcta: 3, porque: 'es el primero, de abajo hacia arriba, cuyo factor llega a 2' },
        { texto: '¿Cuál queda como raíz?', correcta: 1, porque: 'al rotar a la derecha sube el hijo izquierdo' },
        { texto: '¿De quién cuelga el 40?', correcta: 3, porque: 'es mayor que 30 y menor que 50, y pasa al lado izquierdo del nodo que baja' },
        { texto: '¿De quién cuelga el 20?', correcta: 1, porque: 'no participa en el giro y conserva a su padre' },
      ],
      opciones: ['20', '30', '40', '50', '60'],
      ancha: true,
      dibujo: (_, bien) => (bien ? conFactores(SIN_70_BIEN, { activo: 30, via: [50, 40] }) : orden(SIN_70)),
      exito: 'Bastó una rotación, porque el 30 se inclinaba hacia el mismo lado que el 50.',
    },
  ],
};
