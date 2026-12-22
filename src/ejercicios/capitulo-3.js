// Problemas del capítulo 3. Con `banco: 'pila'` el código se ejecuta sobre las
// pilas que recibe como parámetros (ver practicas/memoria-pila.js).

/** Las acciones hechas se apilan en el estante; la última deshecha queda en la bandeja. */
const dibujarAcciones = ({ queda } = {}) => {
  const { hechas, deshechas } = queda ?? { hechas: ['Pared', 'Techo', 'Puerta'], deshechas: [] };
  const ultima = deshechas.at(-1);
  return { elementos: hechas, ...(ultima && !hechas.includes(ultima) ? { fuera: ultima } : {}) };
};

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
};
