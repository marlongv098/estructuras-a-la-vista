import { ronda, redirigir } from '../escenas/lista.js';

const CINCO = ['Rojo', 'Azul', 'Verde', 'Ámbar', 'Lila'];
const cuatroEnSitio = ronda(CINCO);
const cinco = ronda(CINCO);
const LUGARES = cinco.nodos;
const lugares = (ns) => ns.map((n) => LUGARES[n]);
const cuatro = ronda(CINCO.slice(0, 4), { lugares: lugares(CINCO.slice(0, 4)) });
const entraLila = redirigir({ ...cuatro, nodos: cuatroEnSitio.nodos }, { 'Lila.sig': 'Rojo' });
const sinAzul = redirigir(cinco, { 'Rojo.sig': 'Verde' });
const quedan = ['Rojo', 'Verde', 'Ámbar', 'Lila'];

export const listasCirculares = {
  id: 'circular',
  titulo: 'Lista circular',
  corto: 'Lista circular',
  escena: 'lista',
  rotulo: 'LISTA CIRCULAR',
  compania: 'mesa',
  columnas: 3,
  filas: 2,
  java: 'ListaCircular',
  pseudocodigo: [
    'addLast(dato):',
    '    nuevo ← nodo con dato',
    '    si la lista está vacía: nuevo.siguiente ← nuevo',
    '    si no:',
    '        nuevo.siguiente ← ultimo.siguiente',
    '        ultimo.siguiente ← nuevo',
    '    ultimo ← nuevo',
    '',
    'pasarTurno():',
    '    ultimo ← ultimo.siguiente',
    '    devolver ultimo.dato',
    '',
    'remove(dato):',
    '    anterior ← ultimo, actual ← ultimo.siguiente',
    '    mientras actual no sea ultimo ni tenga el dato:',
    '        avanzar anterior y actual',
    '    si actual no tiene el dato: devolver falso',
    '    si era el único: ultimo ← nada',
    '    si no:',
    '        anterior.siguiente ← actual.siguiente',
    '        si actual era ultimo: ultimo ← anterior',
    '    devolver verdadero',
  ],
  pasos: [
    {
      titulo: 'Una mesa donde el turno da la vuelta',
      texto: ['Cuatro jugadores se turnan en un juego de mesa. Después de Ámbar vuelve a jugar Rojo, así que ningún <code>siguiente</code> es <code>null</code>.'],
      estado: cuatro,
      codigo: ['private Nodo<T> ultimo;'],
      pseudo: [],
    },
    {
      titulo: 'Basta con guardar el último',
      texto: ['El primero está siempre en <code>ultimo.siguiente</code>. Con una sola referencia se llega a los dos extremos en O(1); si guardaras el primero, llegar al último costaría O(n).'],
      estado: { ...cuatro, activo: 'Rojo' },
      codigo: ['private Nodo<T> ultimo;'],
      pseudo: [],
    },
    {
      titulo: 'addLast: el nuevo cierra la ronda',
      texto: ['Llega Lila. Primero apunta a Rojo, que es <code>ultimo.siguiente</code>. La ronda anterior sigue intacta.'],
      estado: { ...entraLila, activo: 'Lila' },
      codigo: ['addLast> nuevo.siguiente = ultimo.siguiente;'],
      pseudo: [2, 5],
    },
    {
      titulo: 'addLast: Ámbar le da paso',
      texto: ['Ámbar apunta a Lila y <code>ultimo</code> avanza. Si inviertes estas líneas con la anterior, Lila terminaría apuntándose a sí misma y se perdería la mesa.'],
      estado: { ...redirigir(cinco, { 'Ámbar.sig': 'Lila' }), activo: 'Lila' },
      codigo: ['addLast> ultimo.siguiente = nuevo;', 'addLast> ultimo = nuevo;'],
      pseudo: [6, 7],
    },
    {
      titulo: 'pasarTurno: solo se mueve una referencia',
      texto: ['Juega Rojo y pasa a ser el último de la ronda. Ningún nodo se movió ni cambió de enlace: O(1).'],
      estado: { ...ronda(CINCO, { punteros: { ultimo: 'Rojo' } }), activo: 'Rojo' },
      codigo: ['pasarTurno> ultimo = ultimo.siguiente;', 'return ultimo.dato;'],
      pseudo: [10, 11],
    },
    {
      titulo: 'remove: cuándo dejar de buscar',
      texto: ['Se retira Azul. Como no hay <code>null</code>, la búsqueda se detiene al llegar a <code>ultimo</code>; con <code>actual != null</code> daría vueltas para siempre.'],
      estado: { ...cinco, activo: 'Azul', punteros: { ultimo: 'Lila', anterior: 'Rojo', actual: 'Azul' } },
      codigo: ['remove> while (actual != ultimo && !Objects.equals(actual.dato, dato)) {'],
      pseudo: [14, 15, 16],
    },
    {
      titulo: 'remove: saltarse el nodo',
      texto: ['Rojo apunta a Verde y Azul queda fuera. Si quien se va es el último, hay que retroceder <code>ultimo</code>.'],
      estado: { ...sinAzul, punteros: { ultimo: 'Lila', anterior: 'Rojo', actual: 'Azul' } },
      codigo: ['remove> anterior.siguiente = actual.siguiente;', 'remove> ultimo = anterior;'],
      pseudo: [20, 21],
    },
    {
      titulo: 'remove: el último jugador',
      texto: ['Con un solo nodo, su siguiente es él mismo. Al quitarlo no hay a quién enlazar: la lista queda vacía.'],
      estado: { ...ronda(['Verde'], { lugares: [LUGARES.Azul] }), activo: 'Verde' },
      codigo: ['remove> if (actual == anterior) {', 'remove> ultimo = null;'],
      pseudo: [18],
    },
    {
      titulo: 'Cuándo conviene',
      texto: ['Úsala cuando el recorrido se repite: turnos, reproducción en bucle, reparto de tiempo entre procesos. <code>addLast</code> y <code>pasarTurno</code> son O(1); <code>remove</code> es O(n).'],
      estado: ronda(quedan, { lugares: lugares(quedan) }),
      codigo: ['public void addLast(T dato) {', 'public T pasarTurno() {', 'public boolean remove(T dato) {'],
      pseudo: [1, 9, 13],
    },
  ],
  preguntas: [
    {
      texto: 'Una lista circular guarda solo «primero» en lugar de «ultimo». ¿Qué operación deja de ser O(1)?',
      opciones: ['Leer el primero', 'Agregar al final', 'Leer el segundo', 'Ninguna'],
      correcta: 1,
      porque: 'Para agregar al final hay que cambiar el siguiente del último nodo, y llegar a él obliga a dar toda la vuelta.',
    },
    {
      texto: 'La mesa es Rojo, Azul, Verde y ultimo señala a Verde. Ejecutas pasarTurno(), pasarTurno() y addLast(Gris). ¿Quién juega después de Gris?',
      opciones: ['Rojo', 'Azul', 'Verde', 'Gris'],
      correcta: 2,
      porque: 'Tras dos turnos ultimo es Azul y sigue Verde. Gris entra justo después de Azul y apunta a Verde.',
    },
    {
      texto: '¿Cómo reconoces, sin usar tamano, que en la lista queda un solo nodo?',
      opciones: ['ultimo == null', 'ultimo.siguiente == null', 'ultimo.siguiente == ultimo', 'ultimo.dato == null'],
      correcta: 2,
      porque: 'El único nodo se apunta a sí mismo. ultimo == null significa que la lista está vacía.',
    },
  ],
};
