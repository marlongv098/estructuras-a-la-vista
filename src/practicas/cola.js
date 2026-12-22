import { FalloJava } from '../motor/mini-java.js';
import { cola } from '../escenas/cola.js';
import { crearObjeto } from './memoria-tabla.js';

const CAPACIDAD = 6;
const FALLOS = { enqueue: ['IllegalStateException', 'La cola está llena'], otro: ['NoSuchElementException', 'La cola está vacía'] };

/** Cada operación ejecuta el método de ColaArreglo. */
export function practicaCola(java) {
  let c;
  const reiniciar = () => {
    c = crearObjeto(java, 'ColaArreglo', { elementos: Array(CAPACIDAD).fill(null), frente: 0, tamano: 0 });
    for (const p of ['Café', 'Té', 'Jugo']) c.llamar('enqueue', [p]);
  };
  reiniciar();
  const datos = () => Array.from({ length: c.campos.tamano }, (_, i) => c.campos.elementos[(c.campos.frente + i) % CAPACIDAD]);
  const estado = (mas) => cola(c.campos.frente, datos(), mas);
  return {
    titulo: 'Atiende la cafetería',
    intro: 'Entrega un par de pedidos y recibe otros hasta que el final dé la vuelta. Antes de cada clic, calcula <code>(frente + tamano) % 6</code>.',
    opciones: ['Café', 'Té', 'Jugo', 'Pan', 'Sopa', 'Agua', 'Mate', 'Flan'],
    operaciones: [{ id: 'enqueue', conDato: true, nuevo: true }, { id: 'dequeue' }, { id: 'peek' }],
    contiene: (d) => datos().includes(d),
    estado,
    datos,
    reiniciar,
    ejecutar(op, dato) {
      const llamada = `${op}(${op === 'enqueue' ? `"${dato}"` : ''})`;
      c.lineas.clear();
      let r;
      try {
        r = c.llamar(op, op === 'enqueue' ? [dato] : []);
      } catch (e) {
        if (!(e instanceof FalloJava)) throw e;
        const [excepcion, aviso] = FALLOS[op] ?? FALLOS.otro;
        return { texto: `${llamada} lanza ${excepcion}`, fallo: true, codigo: [[...c.lineas], []], estado: estado({ aviso }) };
      }
      const codigo = [[...c.lineas], []];
      if (op === 'enqueue') {
        const i = c.campos.elementos.indexOf(dato);
        return { texto: `${llamada} · casilla ${i}`, codigo, estado: estado({ activo: dato, ...(i === 0 && c.campos.tamano > 1 ? { saltos: [CAPACIDAD - 1, 0] } : {}) }) };
      }
      return { texto: `${llamada} devuelve "${r}"`, codigo, estado: estado(op === 'peek' ? { activo: r } : { salio: r }) };
    },
  };
}
