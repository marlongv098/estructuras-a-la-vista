import { monton } from '../escenas/monticulo.js';

// Problemas del capítulo 5. Con `banco: 'monticulo'` se ejecuta el código sobre
// un arreglo de verdad (ver practicas/memoria-monticulo.js).

const MONTON = [80, 50, 70, 20, 40, 30, 60];
const ROTO = [20, 80, 70, 50, 40, 30, 60];
const PARTIDA = [90, 60, 80, 20, 50, 70];
const DOS_VUELTAS = [70, 60, 50, 20, 80, 90];
const LLEGAN = [42, 75, 60, 88, 51, 93];
const PUNTAJES = [20, 40, 50, 70, 90];
const entrada = { menor: true, compania: 'entrada', entrada: [{ datos: LLEGAN, usados: 6 }] };

export const ejercicios = {
  monticulo: [
    {
      tipo: 'asignar',
      titulo: 'Moverse sin referencias',
      enunciado: 'Un montículo tiene 20 pacientes, en las casillas 0 a 19. Calcula cada casilla con las fórmulas; el del dibujo tiene solo 7, por si quieres probarlas.',
      items: [
        { texto: 'Padre de la 19', correcta: 1, porque: '(19 − 1) / 2 es 9' },
        { texto: 'Hijo izquierdo de la 7', correcta: 3, porque: '2 · 7 + 1 es 15' },
        { texto: 'Hijo derecho de la 5', correcta: 2, porque: '2 · 5 + 2 es 12' },
        { texto: 'Padre de la 12', correcta: 0, porque: '(12 − 1) / 2 da 5,5 y la división entera descarta la parte decimal' },
      ],
      opciones: ['5', '9', '12', '15'],
      ancha: true,
      dibujo: () => monton(MONTON),
      exito: 'Los hijos de 5 son 11 y 12, y para los dos (i − 1) / 2 da 5.',
    },
    {
      tipo: 'error',
      banco: 'monticulo',
      titulo: 'Sube el hijo equivocado',
      enunciado: 'El 20 está en la raíz y hay que hundirlo, pero al terminar quedan hijos mayores que su padre. Toca la línea que tiene el error.',
      codigo: [
        'public void hundir(int[] datos, int n, int i) {',
        '    int hijo = 2 * i + 1;',
        '    while (hijo < n) {',
        '        if (hijo + 1 < n && datos[hijo + 1] < datos[hijo]) {',
        '            hijo++;',
        '        }',
        '        if (datos[i] >= datos[hijo]) {',
        '            return;',
        '        }',
        '        cambiar(datos, i, hijo);',
        '        i = hijo;',
        '        hijo = 2 * i + 1;',
        '    }',
        '}',
      ],
      linea: 3,
      arreglo: ['        if (hijo + 1 < n && datos[hijo + 1] > datos[hijo]) {'],
      pista: 'Entre 80 y 70, ¿cuál puede quedar como padre del otro?',
      casos: [
        { con: 'Al hundir el 20', datos: ROTO, args: { n: 7, i: 0 }, queda: MONTON },
        { con: 'Con dos datos', datos: [30, 50], args: { n: 2, i: 0 }, queda: [50, 30] },
      ],
      dibujo: ({ queda = ROTO, bien } = {}) => monton(queda, bien ? { activo: [80, 50, 20], via: [50, 20] } : {}),
      exito: 'Debe subir el mayor de los dos hijos, porque va a quedar como padre del otro.',
    },
  ],
  prioridad: [
    {
      tipo: 'asignar',
      titulo: '¿A quién atienden?',
      enunciado: 'La sala está vacía. Llegan 40, 70 y 20; se atiende a uno. Llegan 90 y 50; se atiende a tres más. Marca quién pasa en cada turno.',
      items: [
        { texto: 'Primero', correcta: 3, porque: 'en ese momento esperan 40, 70 y 20' },
        { texto: 'Segundo', correcta: 4, porque: 'el 90 acaba de llegar y es el puntaje más alto' },
        { texto: 'Tercero', correcta: 2, porque: 'quedan 50, 40 y 20' },
        { texto: 'Cuarto', correcta: 1, porque: 'quedan 40 y 20' },
      ],
      opciones: PUNTAJES.map(String),
      ancha: true,
      dibujo: (_, bien) => (bien ? monton([20], { activo: 20 }) : monton([70, 40, 20])),
      exito: 'El 20 llegó entre los primeros y sigue esperando. Con prioridades, alguien puede esperar indefinidamente si siguen llegando casos más urgentes.',
    },
    {
      tipo: 'completar',
      banco: 'monticulo',
      titulo: 'Un paciente cambia de puntaje',
      enunciado: 'El estado del paciente de la casilla <code>i</code> cambió. Completa el método para que el montículo siga siendo correcto. Ya existen <code>subir</code> y <code>hundir</code>.',
      codigo: [
        'public void cambiarPuntaje(int i, int puntaje) {',
        '    int anterior = datos[i];',
        '    datos[i] = ⟦0⟧;',
        '    if (puntaje > anterior) {',
        '        ⟦1⟧;',
        '    } else {',
        '        ⟦2⟧;',
        '    }',
        '}',
      ],
      huecos: [['anterior', 'puntaje'], ['hundir(i)', 'subir(i)'], ['hundir(i)', 'subir(i)']],
      solucion: [1, 1, 0],
      casos: [
        { con: 'Si el 20 empeora a 90', datos: MONTON, args: { i: 3, puntaje: 90 }, queda: [90, 80, 70, 50, 40, 30, 60] },
        { con: 'Si el 80 mejora a 10', datos: MONTON, args: { i: 0, puntaje: 10 }, queda: [70, 50, 60, 20, 40, 30, 10] },
      ],
      dibujo: ({ bien } = {}) => (bien ? monton([90, 80, 70, 50, 40, 30, 60], { activo: 90, via: [80, 50] }) : monton(MONTON, { punteros: { i: 20 } })),
      exito: 'Si el puntaje crece, solo puede romper la regla con su padre; si baja, solo con sus hijos. Cuesta O(log n) cuando ya se conoce la casilla.',
    },
  ],
  heapsort: [
    {
      tipo: 'ordenar',
      banco: 'monticulo',
      titulo: 'Una vuelta de Heapsort',
      enunciado: 'El arreglo ya es un montículo y <code>fin</code> es su última casilla. Toca las líneas en orden para dejar el mayor al final y recuperar el montículo con los demás.',
      antes: ['public void vuelta(int[] datos, int fin) {'],
      lineas: ['    hundir(datos, fin, 0);', '    datos[fin] = mayor;', '    int mayor = datos[0];', '    datos[0] = datos[fin];'],
      despues: ['}'],
      solucion: [2, 3, 1, 0],
      casos: [
        { con: 'Con fin = 6', datos: MONTON, args: { fin: 6 }, queda: [70, 50, 60, 20, 40, 30, 80] },
        { con: 'Con fin = 1', datos: [30, 20, 40], args: { fin: 1 }, queda: [20, 30, 40] },
      ],
      dibujo: ({ bien, queda } = {}) => (bien ? monton(queda, { n: 6, activo: [70, 60], via: [60] }) : monton(MONTON)),
      exito: 'Primero se guarda el mayor, como en cualquier intercambio. Al hundir, el límite fin deja quieto al que ya está en su lugar.',
    },
    {
      tipo: 'asignar',
      titulo: 'Después de dos vueltas',
      enunciado: 'Este arreglo ya es un montículo. Marca qué dato queda en cada casilla cuando terminan <strong>dos vueltas</strong> del ciclo, con sus llamadas a <code>hundir</code>.',
      items: [
        { texto: 'Casilla 0', correcta: 2, porque: 'ya salieron 90 y 80, y en la raíz queda el mayor de los demás' },
        { texto: 'Casilla 2', correcta: 0, porque: 'en la segunda vuelta el 50 pasa a la raíz y se hunde hacia el lado del 70' },
        { texto: 'Casilla 4', correcta: 3, porque: 'recibe la raíz de la segunda vuelta' },
        { texto: 'Casilla 5', correcta: 4, porque: 'recibe la raíz de la primera vuelta' },
      ],
      opciones: ['50', '60', '70', '80', '90'],
      ancha: true,
      dibujo: (_, bien) => (bien ? monton(DOS_VUELTAS, { n: 4 }) : monton(PARTIDA)),
      exito: 'Los dos mayores ya están en su lugar definitivo, y los otros cuatro forman un montículo.',
    },
  ],
  problemas: [
    {
      tipo: 'asignar',
      titulo: '¿Hace falta un montículo?',
      enunciado: 'Marca qué estructura conviene en cada caso.',
      items: [
        { texto: 'Hacer siempre la tarea que vence antes, mientras llegan otras', correcta: 0, porque: 'se pide el menor una y otra vez, y los datos cambian' },
        { texto: 'Saber si un código ya se usó', correcta: 1, porque: 'solo se pregunta si está, y eso cuesta O(1) promedio con una tabla hash' },
        { texto: 'Listar en orden los códigos entre 300 y 400', correcta: 2, porque: 'un montículo no conserva el orden completo y un árbol de búsqueda sí' },
        { texto: 'Imprimir los documentos en orden de llegada', correcta: 3, porque: 'no hay prioridades, solo turnos' },
        { texto: 'Tener los 10 mejores tiempos de una carrera en curso', correcta: 0, porque: 'son los k mejores mientras siguen llegando datos' },
      ],
      opciones: ['Montículo', 'Hash', 'AVL', 'Cola'],
      ancha: true,
      exito: 'La señal es pedir el mejor muchas veces mientras los datos cambian.',
    },
    {
      tipo: 'completar',
      banco: 'monticulo',
      titulo: 'El puesto k',
      enunciado: 'En una convocatoria hay k cupos y se quiere el puntaje del último admitido, es decir, el k-ésimo más alto. Completa el método.',
      codigo: [
        'public int puesto(int[] datos, int k) {',
        '    PriorityQueue<Integer> mejores = new PriorityQueue<>();',
        '    for (int dato : datos) {',
        '        mejores.add(dato);',
        '        if (mejores.size() > ⟦0⟧) {',
        '            mejores.⟦1⟧;',
        '        }',
        '    }',
        '    return mejores.⟦2⟧;',
        '}',
      ],
      huecos: [['datos.length', 'k'], ['peek()', 'poll()'], ['size()', 'peek()']],
      solucion: [1, 1, 1],
      casos: [
        { con: 'Con 3 cupos', datos: LLEGAN, args: { k: 3 }, devuelve: 75 },
        { con: 'Con 1 cupo', datos: [30, 10, 20], args: { k: 1 }, devuelve: 30 },
      ],
      dibujo: ({ bien } = {}) => (bien ? monton([75, 93, 88], { ...entrada, activo: 75 }) : monton([42, 75, 60], { ...entrada, entrada: [{ datos: LLEGAN, usados: 3, ultimo: 60 }] })),
      exito: 'Quedan los k mejores, y el menor de ellos es el último admitido. Cuesta O(n log k), sin ordenar toda la lista.',
    },
  ],
};
