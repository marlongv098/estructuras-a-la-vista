import { PARTES } from '../escenas/dibujo.js';

const CAPACIDAD = 4;
const CODIGO = {
  push: [['elementos[tamano] = elemento;', 'tamano++;'], [1, 3, 4]],
  llena: [['if (tamano == elementos.length) {', 'throw new IllegalStateException("Pila llena");'], [1, 2]],
  pop: [['T tope = peek();', 'tamano--;', 'elementos[tamano] = null;', 'return tope;'], [6, 7, 8, 9, 10]],
  peek: [['return elementos[tamano - 1];'], [12, 14]],
  vacia: [['if (isEmpty()) {', 'throw new NoSuchElementException("Pila vacía");'], [12, 13]],
};

export function practicaPila() {
  let pila = [];
  let fuera = null;
  const estado = (mas = {}) => ({ elementos: [...pila], fuera, ...mas });
  return {
    titulo: 'Dibuja y deshaz',
    intro: 'Elige una parte del dibujo y apílala. Prueba también a pasarte de los límites.',
    opciones: Object.keys(PARTES),
    operaciones: [
      { id: 'push', conDato: true, nuevo: true },
      { id: 'pop' },
      { id: 'peek' },
    ],
    contiene: (d) => pila.includes(d),
    estado,
    reiniciar() { pila = []; fuera = null; },
    ejecutar(op, dato) {
      if (op === 'push') {
        if (pila.length === CAPACIDAD) return { texto: `push("${dato}") lanza IllegalStateException`, fallo: true, estado: estado({ aviso: 'La pila está llena' }), codigo: CODIGO.llena };
        if (fuera === dato) fuera = null;
        pila.push(dato);
        return { texto: `push("${dato}")`, estado: estado({ activo: dato }), codigo: CODIGO.push };
      }
      if (!pila.length) return { texto: `${op}() lanza NoSuchElementException`, fallo: true, estado: estado({ aviso: 'La pila está vacía' }), codigo: CODIGO.vacia };
      const tope = pila.at(-1);
      const texto = `${op}() devuelve "${tope}"`;
      if (op === 'peek') return { texto, estado: estado({ activo: tope, aviso: texto }), codigo: CODIGO.peek };
      pila.pop();
      fuera = tope;
      return { texto, estado: estado(), codigo: CODIGO.pop };
    },
  };
}
