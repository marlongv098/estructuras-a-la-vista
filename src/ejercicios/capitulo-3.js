import { cola } from '../escenas/cola.js';

// Problemas del capítulo 3. Con `banco: 'pila'` el código se ejecuta sobre las
// pilas que recibe como parámetros y con `banco: 'cola'`, sobre los campos de una
// cola circular (ver practicas/memoria-pila.js y memoria-cola.js).

/** Las acciones hechas se apilan en el estante; la última deshecha queda en la bandeja. */
const dibujarAcciones = ({ queda } = {}) => {
  const { hechas, deshechas } = queda ?? { hechas: ['Pared', 'Techo', 'Puerta'], deshechas: [] };
  const ultima = deshechas.at(-1);
  return { elementos: hechas, ...(ultima && !hechas.includes(ultima) ? { fuera: ultima } : {}) };
};

const LLEGADAS = ['Mate', 'Flan', 'Café', 'Té'];
const CON_VUELTA = [null, null, 'Jugo', 'Pan', 'Sopa', 'Agua'];

/** La fila de partida con cada pedido donde el estudiante dijo. */
function ubicar(valores) {
  const e = cola(4, ['Sopa', 'Agua']);
  const { casillas } = e.tablas[0];
  LLEGADAS.forEach((clave, k) => { if (valores[k] !== null && !casillas[valores[k]].length) casillas[valores[k]].push({ clave }); });
  return { ...e, marcas: { frente: valores[4] ?? 4 }, vars: {} };
}

const ABIERTA = ['(', '[', ']'];

export const ejercicios = {
  pilas: [
    {
      tipo: 'completar',
      banco: 'pila',
      titulo: 'Poder rehacer',
      enunciado: 'El programa ahora también tiene «Rehacer». Lo que se deshace no se pierde: pasa a otra pila, <code>deshechas</code>. Completa el método.',
      codigo: [
        'public void deshacer(Pila<String> hechas, Pila<String> deshechas) {',
        '    if (!hechas.isEmpty()) {',
        '        String accion = hechas.⟦0⟧;',
        '        ⟦1⟧;',
        '    }',
        '}',
      ],
      huecos: [['peek()', 'pop()'], ['hechas.push(accion)', 'deshechas.pop()', 'deshechas.push(accion)']],
      solucion: [1, 2],
      casos: [
        { pilas: { hechas: ['Pared', 'Techo', 'Puerta'], deshechas: [] }, queda: { hechas: ['Pared', 'Techo'], deshechas: ['Puerta'] } },
        { pilas: { hechas: [], deshechas: ['Sol'] }, queda: { hechas: [], deshechas: ['Sol'] } },
      ],
      dibujo: dibujarAcciones,
      exito: 'Rehacer es el mismo movimiento al revés: se saca de deshechas y se apila en hechas.',
    },
    {
      tipo: 'error',
      banco: 'pila',
      titulo: 'La fórmula que no cierra',
      enunciado: 'Este método guarda en una pila los cierres que faltan por ver. Acepta <code>( [ ]</code>, aunque el paréntesis nunca se cierra. Toca la línea que tiene el error.',
      codigo: [
        'public boolean cierraBien(String[] formula, Pila<String> faltan) {',
        '    for (String s : formula) {',
        '        if (s.equals("(")) {',
        '            faltan.push(")");',
        '        }',
        '        if (s.equals("[")) {',
        '            faltan.push("]");',
        '        }',
        '        if (s.equals(")") || s.equals("]")) {',
        '            if (faltan.isEmpty() || !faltan.pop().equals(s)) {',
        '                return false;',
        '            }',
        '        }',
        '    }',
        '    return true;',
        '}',
      ],
      linea: 14,
      arreglo: ['    return faltan.isEmpty();'],
      pista: 'Mira lo que quedó en la pila al terminar de leer la fórmula.',
      compania: 'formula',
      casos: [
        { args: { formula: ABIERTA }, pilas: { faltan: [] }, devuelve: false },
        { args: { formula: ['(', '[', ']', ')'] }, pilas: { faltan: [] }, devuelve: true },
        { args: { formula: ['(', '[', ')', ']'] }, pilas: { faltan: [] }, devuelve: false },
        { args: { formula: [')'] }, pilas: { faltan: [] }, devuelve: false },
      ],
      dibujo: ({ queda, devuelve } = {}) => ({ elementos: queda?.faltan ?? [], formula: ABIERTA, aviso: `devuelve ${devuelve}` }),
      exito: 'Si al final quedan cierres pendientes, algo se abrió y no se cerró. Como lo último que se abre se cierra primero, la pila da el orden exacto.',
    },
  ],
  colas: [
    {
      tipo: 'asignar',
      titulo: 'Dónde queda cada pedido',
      enunciado: 'La fila tiene Sopa en la casilla 4, que es el frente, y Agua en la 5. Llegan Mate y Flan, se entrega <strong>un</strong> pedido y llegan Café y Té. Marca la casilla de cada uno y dónde queda <code>frente</code>.',
      items: [
        { texto: 'Mate', correcta: 0, porque: 'con dos pedidos, (4 + 2) % 6 es 0' },
        { texto: 'Flan', correcta: 1, porque: 'con tres pedidos, (4 + 3) % 6 es 1' },
        { texto: 'Café', correcta: 2, porque: 'ya salió la Sopa: frente es 5, quedan tres pedidos y (5 + 3) % 6 es 2' },
        { texto: 'Té', correcta: 3, porque: 'con frente 5 y cuatro pedidos, (5 + 4) % 6 es 3' },
        { texto: 'frente', correcta: 5, porque: 'salió la Sopa, que estaba en la 4, y el siguiente está en la 5' },
      ],
      opciones: ['0', '1', '2', '3', '4', '5'],
      dibujo: (valores, bien) => (bien ? cola(5, ['Agua', ...LLEGADAS], { salio: 'Sopa' }) : ubicar(valores)),
      exito: 'La entrega sube frente en uno y baja tamano en uno. La suma no cambia, así que el final sigue donde iba.',
    },
    {
      tipo: 'error',
      banco: 'cola',
      titulo: 'Llena antes de tiempo',
      enunciado: 'Hay dos casillas libres al comienzo y aun así la cafetería rechaza el Mate. Este <code>enqueue</code> devuelve <code>false</code> cuando no hay lugar. Toca la línea que tiene el error.',
      codigo: [
        'public boolean enqueue(T elemento) {',
        '    if (frente + tamano == elementos.length) {',
        '        return false;',
        '    }',
        '    int libre = (frente + tamano) % elementos.length;',
        '    elementos[libre] = elemento;',
        '    tamano++;',
        '    return true;',
        '}',
      ],
      linea: 1,
      arreglo: ['    if (tamano == elementos.length) {'],
      pista: 'Calcula frente + tamano con lo que muestra el diagrama. ¿Eso dice cuántos pedidos hay?',
      casos: [
        { cola: CON_VUELTA, frente: 2, args: { elemento: 'Mate' }, queda: ['Mate', ...CON_VUELTA.slice(1)], devuelve: true },
        { cola: ['Mate', 'Flan', 'Jugo', 'Pan', 'Sopa', 'Agua'], frente: 2, args: { elemento: 'Café' }, queda: ['Mate', 'Flan', 'Jugo', 'Pan', 'Sopa', 'Agua'], devuelve: false },
        { cola: Array(6).fill(null), frente: 0, args: { elemento: 'Café' }, queda: ['Café', null, null, null, null, null], devuelve: true },
      ],
      dibujo: ({ bien } = {}) => (bien
        ? cola(2, ['Jugo', 'Pan', 'Sopa', 'Agua', 'Mate'], { activo: 'Mate', saltos: [5, 0] })
        : cola(2, ['Jugo', 'Pan', 'Sopa', 'Agua'], { aviso: 'enqueue("Mate") devuelve false' })),
      exito: 'frente + tamano dice dónde termina la fila, no cuántos esperan. Está llena solo cuando tamano llega a la capacidad.',
    },
  ],
};
