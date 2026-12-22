import { borrar, directa, encadenada } from '../escenas/tabla.js';

// Problemas del capítulo 2. Los que traen `banco: 'tabla'` ejecutan el código
// sobre una tabla (ver practicas/memoria-tabla.js). En los de tipo «asignar» y
// «marcar» el estudiante predice, y el diagrama muestra lo que respondió.

const SIETE = ['0', '1', '2', '3', '4', '5', '6'];
const resto = (codigo, n) => ({ texto: String(codigo), correcta: codigo % n, porque: `${codigo} % ${n} es ${codigo % n}` });

/** Tabla con cada código donde el estudiante dijo; `valores[k]` es null si falta. */
const segunRespuesta = (nombre, codigos, valores) => {
  const casillas = SIETE.map(() => []);
  codigos.forEach((clave, k) => { if (valores[k] !== null) casillas[valores[k]].push({ clave }); });
  // Dos códigos en la misma casilla solo se pueden ver como cadena.
  return { tablas: [{ nombre, largo: 2, casillas: casillas.map((c) => c.slice(0, 2)) }] };
};

const REPARTO = [40, 21, 60, 17, 30];
const SONDEO = [15, 36, 24, 8, 53];
const MUDANZA = [15, 36, 24, 17, 32];

export const ejercicios = {
  tabla: [
    {
      tipo: 'asignar',
      titulo: 'Cada código a su casillero',
      enunciado: 'Cinco usuarios piden casillero en una tabla de 7. Marca la casilla de cada uno. El diagrama los pone donde digas.',
      items: REPARTO.map((c) => resto(c, 7)),
      opciones: SIETE,
      dibujo: (valores) => segunRespuesta('TABLA HASH', REPARTO, valores),
      exito: 'Ninguno chocó, pero solo por suerte: otro código que deje residuo 2, como el 9, ya encontraría su casilla ocupada.',
    },
    {
      tipo: 'completar',
      banco: 'tabla',
      titulo: 'Un hash negativo',
      enunciado: 'La biblioteca ahora usa el correo como clave. El hash de un texto puede ser negativo y el programa se cae. Completa <code>indice</code> sin usar <code>floorMod</code>.',
      codigo: [
        'private int indice(int hash) {',
        '    int i = hash % casillas.length;',
        '    if (⟦0⟧) {',
        '        i = ⟦1⟧;',
        '    }',
        '    return i;',
        '}',
      ],
      huecos: [['i < 0', 'hash == 0', 'i > casillas.length'], ['-i', '0', 'i + casillas.length', 'casillas.length']],
      solucion: [0, 2],
      casos: [
        { args: { hash: -5 }, devuelve: 2 },
        { args: { hash: 15 }, devuelve: 1 },
        { args: { hash: -14 }, devuelve: 0 },
      ],
      dibujo: ({ caso, devuelve } = {}) => {
        const i = Number.isInteger(devuelve) && devuelve >= 0 && devuelve < 7 ? devuelve : null;
        return {
          tablas: [directa('TABLA HASH', 7, [])],
          ...(i === null ? {} : { fuera: { clave: caso.args.hash, en: [0, i] }, activo: caso.args.hash, mira: [[0, i]] }),
          vars: { hash: caso?.args.hash ?? -5, ...(devuelve === undefined ? {} : { devuelve }) },
        };
      },
      exito: 'El residuo negativo va de -6 a -1; al sumarle 7 queda entre 1 y 6. Con -i también daría una casilla válida, pero no la misma que floorMod.',
    },
  ],
  colisiones: [
    {
      tipo: 'asignar',
      titulo: 'Dónde termina cada uno',
      enunciado: 'La tabla está vacía y usa <strong>sondeo lineal</strong>. Llegan en este orden: 15, 36, 24, 8 y 53. Marca la casilla en que queda cada uno.',
      items: [
        { texto: '15', correcta: 1, porque: '15 % 7 es 1 y esa casilla está libre' },
        { texto: '36', correcta: 2, porque: '36 % 7 es 1, que ya tiene el 15, y la siguiente está libre' },
        { texto: '24', correcta: 3, porque: '24 % 7 es 3 y esa casilla sigue libre' },
        { texto: '8', correcta: 4, porque: '8 % 7 es 1, y las casillas 1, 2 y 3 ya están ocupadas' },
        { texto: '53', correcta: 5, porque: '53 % 7 es 4, que ya tiene el 8' },
      ],
      opciones: SIETE,
      dibujo: (valores, bien) => (bien ? { tablas: [directa('SONDEO LINEAL', 7, SONDEO)], saltos: [4, 5] } : segunRespuesta('SONDEO LINEAL', SONDEO, valores)),
      exito: 'El 53 no choca con ningún código de su mismo residuo, pero igual camina: el 8 le ganó la casilla. Así crecen los grupos.',
    },
    {
      tipo: 'error',
      banco: 'tabla',
      titulo: 'El usuario que desapareció',
      enunciado: 'El 36 devolvió su casillero. Desde entonces el sistema dice que el 8 no tiene, aunque nadie lo quitó. Toca la línea que tiene el error.',
      codigo: [
        'public boolean quitar(int codigo) {',
        '    int i = buscar(codigo);',
        '    if (i < 0) {',
        '        return false;',
        '    }',
        '    casillas[i] = null;',
        '    tamano--;',
        '    return true;',
        '}',
      ],
      linea: 5,
      arreglo: ['    casillas[i] = BORRADA;'],
      pista: 'Sigue la búsqueda del 8 desde la casilla 1. ¿Qué la hace parar?',
      casos: [
        { casillas: { 1: 15, 2: 36, 3: 24, 4: 8 }, args: { codigo: 36 }, devuelve: true, busca: 8 },
        { casillas: { 1: 15 }, args: { codigo: 24 }, devuelve: false, busca: 15 },
      ],
      dibujo: ({ bien } = {}) => {
        const t = borrar(directa('SONDEO LINEAL', 7, [15, 36, 24, 8]), 36);
        return bien ? { tablas: [t], saltos: [1, 2, 3, 4], activo: 8 } : { tablas: [{ ...t, borradas: [] }], saltos: [1, 2] };
      },
      exito: 'La marca le dice a la búsqueda que siga. La casilla se puede volver a usar cuando llegue otro código.',
    },
  ],
  redimensionar: [
    {
      tipo: 'marcar',
      titulo: 'Quiénes se mudan',
      enunciado: 'La tabla pasa de 7 a 14 casillas. Marca los códigos que quedan en una casilla <strong>distinta</strong> de la que tenían.',
      items: MUDANZA.map((c) => ({
        texto: String(c),
        va: c % 7 !== c % 14,
        porque: `${c} % 7 es ${c % 7} y ${c} % 14 es ${c % 14}`,
      })),
      dibujo: (valor, bien) => ({ tablas: [bien ? encadenada('TABLA DE 14', 14, MUDANZA, { largo: 1 }) : encadenada('TABLA DE 7', 7, MUDANZA, { largo: 2 })] }),
      exito: 'Se muda el que deja residuo 7 o más al dividir entre 14. Los demás conservan su casilla.',
    },
    {
      tipo: 'ordenar',
      banco: 'tabla',
      titulo: 'Mover una cadena sin perderla',
      enunciado: 'La cadena 8, 36, 15 debe repartirse en la tabla nueva, de 14 casillas. Toca las líneas en el orden en que deben ejecutarse. Hay más de un orden correcto.',
      antes: ['private void moverCadena(Nodo actual) {', '    while (actual != null) {'],
      lineas: [
        '        actual.siguiente = casillas[j];',
        '        actual = proximo;',
        '        int j = indice(actual.codigo);',
        '        casillas[j] = actual;',
        '        Nodo proximo = actual.siguiente;',
      ],
      despues: ['    }', '}'],
      solucion: [4, 2, 0, 3, 1],
      casos: [{ capacidad: 14, cadena: [8, 36, 15], queda: { 1: [15], 8: [36, 8] } }],
      dibujo: ({ queda } = {}) => {
        const vieja = encadenada('VIEJAS', 7, [8, 36, 15]);
        const movidos = new Set(Object.values(queda ?? {}).flat());
        return {
          tablas: [
            { ...vieja, casillas: vieja.casillas.map((c) => c.map((x) => (movidos.has(x.clave) ? null : x))) },
            { nombre: 'CASILLAS', largo: 2, casillas: Array.from({ length: 14 }, (_, i) => (queda?.[i] ?? []).slice(0, 2).map((clave) => ({ clave }))) },
          ],
        };
      },
      exito: 'Primero se guarda el próximo; después el nodo se engancha en su cadena nueva. Es la misma precaución que al invertir una lista.',
    },
  ],
  mapas: [
    {
      tipo: 'asignar',
      titulo: 'Conjunto o mapa',
      enunciado: 'Elige la estructura que responde cada pregunta sin guardar nada de más.',
      items: [
        { texto: '¿Este carné ya entró hoy?', correcta: 0, porque: 'solo importa si el carné está o no' },
        { texto: '¿Cuántos libros debe cada usuario?', correcta: 1, porque: 'cada usuario necesita una cantidad' },
        { texto: '¿Quién tiene el casillero 12?', correcta: 1, porque: 'cada casillero lleva a un usuario' },
        { texto: '¿Qué palabras distintas usa un texto?', correcta: 0, porque: 'se piden las palabras sin repetir, no cuántas veces salen' },
      ],
      opciones: ['Conjunto', 'Mapa'],
      exito: 'Si la respuesta es sí o no, basta un conjunto. Si cada clave lleva a un dato, hace falta un mapa.',
    },
    {
      tipo: 'completar',
      banco: 'tabla',
      titulo: 'Contar en una sola pasada',
      enunciado: 'El arreglo <code>prestamos</code> trae un código por cada libro prestado. Completa el método para saber cuántos libros lleva cada usuario.',
      codigo: [
        'public void contar(int[] prestamos, MapaHash<Integer, Integer> cuenta) {',
        '    for (int codigo : prestamos) {',
        '        int n = cuenta.getOrDefault(codigo, ⟦0⟧);',
        '        cuenta.put(codigo, ⟦1⟧);',
        '    }',
        '}',
      ],
      huecos: [['0', '1', 'codigo'], ['1', 'n', 'n + 1', 'codigo + 1']],
      solucion: [0, 2],
      casos: [
        { args: { prestamos: [24, 15, 24, 40, 24] }, cuenta: true, queda: { 15: 1, 24: 3, 40: 1 } },
        { args: { prestamos: [] }, cuenta: true, queda: {} },
      ],
      dibujo: ({ queda = {} } = {}) => ({ tablas: [encadenada('PRÉSTAMOS', 7, Object.keys(queda).map(Number), { largo: 1, valores: queda })], vars: { prestamos: '24, 15, 24, 40, 24' } }),
      exito: 'Quien no está en el mapa lleva 0. Se lee y se escribe una vez por préstamo: O(n) en promedio.',
    },
  ],
};
