import { cola } from '../escenas/cola.js';

const TRES = ['Café', 'Té', 'Jugo'];
const CUATRO = ['Jugo', 'Pan', 'Sopa', 'Agua'];
const CINCO = [...CUATRO, 'Mate'];

export const colas = {
  id: 'colas',
  titulo: 'Colas',
  corto: 'Colas',
  escena: 'cola',
  java: 'ColaArreglo',
  pseudocodigo: [
    'enqueue(elemento):',
    '    si tamaño = capacidad: error "cola llena"',
    '    libre ← residuo de (frente + tamaño) entre la capacidad',
    '    elementos[libre] ← elemento',
    '    tamaño ← tamaño + 1',
    '',
    'dequeue():',
    '    primero ← peek()',
    '    elementos[frente] ← nada',
    '    frente ← residuo de (frente + 1) entre la capacidad',
    '    tamaño ← tamaño − 1',
    '    devolver primero',
    '',
    'peek():',
    '    si tamaño = 0: error "cola vacía"',
    '    devolver elementos[frente]',
  ],
  pasos: [
    {
      titulo: 'Atender por orden de llegada',
      texto: ['La cafetería prepara primero lo que se pidió primero: Café, Té y Jugo. Lo nuevo entra por un extremo y lo listo sale por el otro.'],
      estado: cola(0, TRES),
      codigo: ['public class ColaArreglo<T> implements Cola<T> {'],
      pseudo: [],
    },
    {
      titulo: 'Un arreglo y dos números',
      texto: ['Hay lugar para seis pedidos. <code>frente</code> es la casilla del que sigue y <code>tamano</code>, cuántos esperan. Con esos dos números se calcula la primera casilla libre.'],
      estado: cola(0, []),
      codigo: ['private int frente;', 'private int tamano;'],
      pseudo: [],
    },
    {
      titulo: 'enqueue: guardar en la casilla libre',
      texto: ['Llegó el Jugo cuando había dos pedidos: <code>(0 + 2) % 6</code> es 2 y ahí queda. Después sube <code>tamano</code>; <code>frente</code> no cambia.'],
      estado: cola(0, TRES, { activo: 'Jugo' }),
      codigo: ['int libre = (frente + tamano) % elementos.length;', 'elementos[libre] = elemento;', 'tamano++;'],
      pseudo: [3, 4, 5],
    },
    {
      titulo: 'peek: ver quién sigue',
      texto: ['El Café es el que más ha esperado y está en la casilla <code>frente</code>. Mirarlo no lo saca de la fila.'],
      estado: cola(0, TRES, { activo: 'Café' }),
      codigo: ['return elementos[frente];'],
      pseudo: [16],
    },
    {
      titulo: 'dequeue: avanza el frente',
      texto: ['Se entrega el Café y <code>frente</code> pasa a la casilla 1. Nadie se corre de lugar: mover a todos costaría O(n) en cada entrega.'],
      estado: cola(1, ['Té', 'Jugo'], { salio: 'Café' }),
      codigo: ['T primero = peek();', 'elementos[frente] = null;', 'frente = (frente + 1) % elementos.length;', 'tamano--;'],
      pseudo: [8, 9, 10, 11],
    },
    {
      titulo: 'enqueue: se acabó el arreglo, pero no el espacio',
      texto: ['Salió el Té y llegaron Pan, Sopa y Agua. La casilla 5 es la última, y las 0 y 1 están libres. Sin el residuo, el próximo iría a la 6, que no existe.'],
      estado: cola(2, CUATRO, { activo: 'Agua' }),
      codigo: ['int libre = (frente + tamano) % elementos.length;'],
      pseudo: [3],
    },
    {
      titulo: 'enqueue: el final da la vuelta',
      texto: ['Llega el Mate: <code>(2 + 4) % 6</code> es 0. Después de la casilla 5 sigue la 0, y por eso se llama arreglo circular.'],
      estado: cola(2, CINCO, { activo: 'Mate', saltos: [5, 0] }),
      codigo: ['int libre = (frente + tamano) % elementos.length;', 'elementos[libre] = elemento;'],
      pseudo: [3, 4],
    },
    {
      titulo: 'Los dos límites',
      texto: ['Con el Flan hay seis pedidos y otro <code>enqueue</code> lanza una excepción. Llena o vacía, la casilla libre calculada coincide con <code>frente</code>: solo <code>tamano</code> las distingue.'],
      estado: cola(2, [...CINCO, 'Flan'], { aviso: 'enqueue("Arroz"): cola llena' }),
      codigo: ['if (tamano == elementos.length) {', 'throw new IllegalStateException("Cola llena");', 'if (isEmpty()) {', 'throw new NoSuchElementException("Cola vacía");'],
      pseudo: [2, 15],
    },
    {
      titulo: 'Todo cuesta O(1)',
      texto: ['Agregar, entregar y mirar tocan una sola casilla. Una lista con <code>cabeza</code> y <code>cola</code> también lo logra y no se llena, pero gasta una referencia por pedido.'],
      estado: cola(2, CINCO),
      codigo: ['public void enqueue(T elemento) {', 'public T dequeue() {', 'public T peek() {'],
      pseudo: [1, 7, 14],
    },
  ],
  preguntas: [
    {
      texto: 'Partes de una cola vacía y ejecutas: enqueue(A), enqueue(B), dequeue(), enqueue(C), dequeue(). ¿Qué devuelve peek?',
      opciones: ['A', 'B', 'C', 'Lanza una excepción'],
      correcta: 2,
      porque: 'El primer dequeue saca A y el segundo, B. Queda solo C. Con una pila la respuesta sería A.',
    },
    {
      texto: 'Una cola circular de 8 casillas tiene frente = 6 y tamano = 3. ¿Qué casillas están ocupadas?',
      opciones: ['6, 7 y 8', '6, 7 y 0', '3, 4 y 5', '0, 1 y 2'],
      correcta: 1,
      porque: 'Son (6 + 0) % 8, (6 + 1) % 8 y (6 + 2) % 8: las casillas 6, 7 y 0. La casilla 8 no existe.',
    },
    {
      texto: 'Quieres hacer una cola con una lista simple que guarda cabeza y cola. ¿Por dónde conviene entrar y salir?',
      opciones: ['Entrar por la cola y salir por la cabeza', 'Entrar por la cabeza y salir por la cola', 'Entrar y salir por la cabeza', 'Da lo mismo'],
      correcta: 0,
      porque: 'Quitar el último de una lista simple obliga a recorrerla para hallar el anterior. Quitar la cabeza y agregar al final cuestan O(1).',
    },
  ],
};
