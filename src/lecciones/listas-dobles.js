import { fila, redirigir } from '../escenas/lista.js';

const tres = fila(['Terminal', 'Parque', 'Museo'], { doble: true });
const cuatro = fila(['Terminal', 'Parque', 'Museo', 'Estadio'], { doble: true });
const apartado = { ...cuatro, nodos: { ...cuatro.nodos, Parque: { col: 1, suelto: true } } };
const saltoIda = redirigir(apartado, { 'Terminal.sig': 'Museo' }, { activo: 'Parque' });

export const listasDobles = {
  id: 'dobles',
  titulo: 'Listas doblemente enlazadas',
  corto: 'Listas dobles',
  escena: 'lista',
  rotulo: 'LISTA DOBLE',
  doble: true,
  columnas: 4,
  java: 'ListaDoble',
  pseudocodigo: [
    'addLast(dato):',
    '    nuevo ← nodo con dato',
    '    nuevo.anterior ← cola',
    '    si la lista está vacía: cabeza ← nuevo',
    '    si no: cola.siguiente ← nuevo',
    '    cola ← nuevo',
    '',
    'desconectar(nodo):',
    '    si nodo es el primero: cabeza ← nodo.siguiente',
    '    si no: nodo.anterior.siguiente ← nodo.siguiente',
    '    si nodo es el último: cola ← nodo.anterior',
    '    si no: nodo.siguiente.anterior ← nodo.anterior',
    '',
    'recorridoInverso():',
    '    actual ← cola',
    '    mientras actual exista:',
    '        anotar actual.dato',
    '        actual ← actual.anterior',
  ],
  pasos: [
    {
      titulo: 'Una ruta de ida y vuelta',
      texto: ['Ahora el bus también regresa, así que desde el Parque hay que poder ir a los dos lados. Cada nodo guarda <code>siguiente</code> y <code>anterior</code>; la lista guarda <code>cabeza</code> y <code>cola</code>.'],
      estado: tres,
      codigo: ['private Nodo<T> cabeza;', 'private Nodo<T> cola;'],
      pseudo: [],
    },
    {
      titulo: 'addLast sin caminar',
      texto: ['<code>cola</code> ya señala el último nodo. El enganche va en los dos sentidos: el Estadio apunta al Museo y el Museo al Estadio.'],
      estado: redirigir(cuatro, { 'Estadio.ant': 'Museo', 'Museo.sig': 'Estadio' }, { activo: 'Estadio', punteros: { cola: 'Museo' } }),
      codigo: ['addLast> nuevo.anterior = cola;', 'addLast> cola.siguiente = nuevo;'],
      pseudo: [3, 5],
    },
    {
      titulo: 'Mover la cola',
      texto: ['<code>cola</code> pasa al Estadio y termina en O(1). Si la lista estaba vacía, el nuevo nodo es a la vez cabeza y cola.'],
      estado: { ...cuatro, activo: 'Estadio' },
      codigo: ['addLast> cabeza = nuevo;', 'addLast> cola = nuevo;'],
      pseudo: [4, 6],
    },
    {
      titulo: 'Recorrer de regreso',
      texto: ['La ruta de vuelta empieza en <code>cola</code> y sigue <code>anterior</code>: Estadio, Museo, Parque, Terminal.'],
      estado: { ...cuatro, punteros: { ...cuatro.punteros, actual: 'Museo' }, activo: 'Museo' },
      codigo: ['for (Nodo<T> actual = cola; actual != null; actual = actual.anterior) {'],
      pseudo: [15, 16, 17, 18],
    },
    {
      titulo: 'Quitar del medio: la ida',
      texto: ['Cierran el Parque, que ya conoce a sus dos vecinos. La Terminal apunta al Museo, pero el Museo todavía apunta al Parque: <strong>la lista está a medio arreglar.</strong>'],
      estado: saltoIda,
      codigo: ['desconectar> nodo.anterior.siguiente = nodo.siguiente;'],
      pseudo: [10],
    },
    {
      titulo: 'Quitar del medio: la vuelta',
      texto: ['El Museo apunta a la Terminal. Si olvidas esta línea, de ida todo parece bien y el fallo solo aparece al recorrer de regreso.'],
      estado: redirigir(saltoIda, { 'Museo.ant': 'Terminal' }),
      codigo: ['desconectar> nodo.siguiente.anterior = nodo.anterior;'],
      pseudo: [12],
    },
    {
      titulo: 'Quitar en los extremos',
      texto: ['Al cerrar la Terminal no hay nodo anterior que corregir: se mueve <code>cabeza</code>. Con el último pasa lo mismo del otro lado, con <code>cola</code>.'],
      estado: { ...fila(['Museo', 'Estadio'], { doble: true, desde: 2 }), activo: 'Museo' },
      codigo: ['desconectar> cabeza = nodo.siguiente;', 'desconectar> cola = nodo.anterior;'],
      pseudo: [9, 11],
    },
    {
      titulo: '¿Simple o doble?',
      texto: ['La doble trabaja en ambos extremos en O(1) y saca en O(1) un nodo que ya tienes. A cambio, guarda una referencia más por nodo y cada operación mantiene dos direcciones.'],
      estado: fila(['Terminal', 'Museo', 'Estadio'], { doble: true }),
      codigo: ['public void addFirst(T dato) {', 'public void addLast(T dato) {', 'public boolean remove(T dato) {', 'private void desconectar(Nodo<T> nodo) {'],
      pseudo: [1, 8, 14],
    },
  ],
  preguntas: [
    {
      texto: 'Quieres sacar un nodo del medio y ya tienes una referencia a él. ¿Cuántas referencias de sus vecinos hay que cambiar?',
      opciones: ['Una', 'Dos', 'Tres', 'Depende del tamaño de la lista'],
      correcta: 1,
      porque: 'El siguiente del vecino de atrás y el anterior del vecino de adelante. Por eso cuesta O(1).',
    },
    {
      texto: 'Al recorrer hacia adelante aparecen A, C. Al recorrer hacia atrás aparecen C, B, A. ¿Qué falló al quitar B?',
      opciones: ['No se movió la cabeza', 'No se cambió A.siguiente', 'No se cambió C.anterior', 'No se movió la cola'],
      correcta: 2,
      porque: 'La ida está bien, así que A.siguiente es C. En la vuelta, C todavía señala a B: faltó C.anterior = A.',
    },
    {
      texto: '¿Por qué addLast cuesta O(1) en esta lista y O(n) en la lista simple de la lección anterior?',
      opciones: ['Porque los nodos son más grandes', 'Porque esta lista guarda una referencia a la cola', 'Porque cada nodo conoce al anterior', 'Porque Java la recorre más rápido'],
      correcta: 1,
      porque: 'Lo que evita el recorrido es la referencia cola. Una lista simple que también guardara su cola tendría addLast en O(1).',
    },
  ],
};
