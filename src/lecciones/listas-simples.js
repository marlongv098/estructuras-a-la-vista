import { fila, redirigir } from '../escenas/lista.js';

const base = fila(['Terminal', 'Parque', 'Museo'], { desde: 1 });
const conPortal = redirigir(
  { ...base, nodos: { Portal: { col: 0 }, ...base.nodos } },
  { 'Portal.sig': 'Terminal' },
);
const cuatro = fila(['Portal', 'Terminal', 'Parque', 'Museo']);
const cinco = fila(['Portal', 'Terminal', 'Parque', 'Museo', 'Estadio']);

export const listasSimples = {
  id: 'simples',
  titulo: 'Listas simplemente enlazadas',
  corto: 'Listas simples',
  escena: 'lista',
  rotulo: 'LISTA SIMPLE',
  columnas: 5,
  java: 'ListaSimple',
  pseudocodigo: [
    'addFirst(dato):',
    '    nuevo ← nodo con dato',
    '    nuevo.siguiente ← cabeza',
    '    cabeza ← nuevo',
    '',
    'addLast(dato):',
    '    si la lista está vacía: addFirst(dato) y terminar',
    '    actual ← cabeza',
    '    mientras actual.siguiente exista:',
    '        actual ← actual.siguiente',
    '    actual.siguiente ← nodo con dato',
    '',
    'remove(dato):',
    '    anterior ← nada, actual ← cabeza',
    '    mientras actual exista y no tenga el dato:',
    '        anterior ← actual',
    '        actual ← actual.siguiente',
    '    si actual no existe: devolver falso',
    '    si anterior no existe: cabeza ← actual.siguiente',
    '    si no: anterior.siguiente ← actual.siguiente',
    '    devolver verdadero',
  ],
  pasos: [
    {
      titulo: 'Una ruta de bus en un solo sentido',
      texto: ['Un bus va de la Terminal al Museo pasando por el Parque, y las paradas cambian cada semana. Cada una guarda solo la siguiente; <code>cabeza</code> dice dónde empieza la ruta.'],
      estado: base,
      codigo: ['private Nodo<T> cabeza;'],
      pseudo: [],
    },
    {
      titulo: 'addFirst: primero, enganchar el nuevo',
      texto: ['La ruta ahora sale del Portal. El nodo nuevo apunta a la Terminal, pero <code>cabeza</code> no ha cambiado: si recorres la lista, el Portal todavía no aparece.'],
      estado: { ...conPortal, activo: 'Portal' },
      codigo: ['addFirst> Nodo<T> nuevo = new Nodo<>(dato);', 'addFirst> nuevo.siguiente = cabeza;'],
      pseudo: [2, 3],
    },
    {
      titulo: 'addFirst: después, mover la cabeza',
      texto: ['Dos cambios, con cualquier tamaño: O(1). Si mueves la cabeza primero, nadie señala la Terminal y se pierde la ruta. <strong>Primero engancha, después suelta.</strong>'],
      estado: { ...cuatro, activo: 'Portal' },
      codigo: ['addFirst> cabeza = nuevo;'],
      pseudo: [4],
    },
    {
      titulo: 'addLast: caminar hasta el final',
      texto: ['Para agregar el Estadio hay que llegar al último nodo. <code>actual</code> avanza hasta que su <code>siguiente</code> es <code>null</code>: O(n).'],
      estado: { ...cuatro, punteros: { cabeza: 'Portal', actual: 'Museo' }, activo: 'Museo' },
      codigo: ['addLast> Nodo<T> actual = cabeza;', 'addLast> while (actual.siguiente != null) {', 'addLast> actual = actual.siguiente;'],
      pseudo: [8, 9, 10],
    },
    {
      titulo: 'addLast: enganchar el nuevo',
      texto: ['El Museo apunta al Estadio. Enganchar es inmediato; lo que cuesta es llegar hasta ahí.'],
      estado: redirigir({ ...cinco, activo: 'Estadio', punteros: { cabeza: 'Portal', actual: 'Museo' } }, { 'Museo.sig': 'Estadio' }),
      codigo: ['addLast> actual.siguiente = new Nodo<>(dato);'],
      pseudo: [11],
    },
    {
      titulo: 'remove: encontrar al de atrás',
      texto: ['Cierran el Parque y hay que cambiar la flecha de la parada <em>anterior</em>. Por eso avanzan dos referencias, con <code>anterior</code> un paso atrás de <code>actual</code>.'],
      estado: { ...cinco, activo: 'Parque', punteros: { cabeza: 'Portal', anterior: 'Terminal', actual: 'Parque' } },
      codigo: ['remove> while (actual != null && !Objects.equals(actual.dato, dato)) {', 'remove> anterior = actual;', 'remove> actual = actual.siguiente;'],
      pseudo: [15, 16, 17],
    },
    {
      titulo: 'remove: saltarse el nodo',
      texto: ['La Terminal apunta al Museo y el bus ya no pasa por el Parque. Si el dato estuviera en la cabeza no habría anterior: se movería <code>cabeza</code>.'],
      estado: redirigir(
        { ...cinco, nodos: { ...cinco.nodos, Parque: { col: 2, suelto: true } }, punteros: { cabeza: 'Portal', anterior: 'Terminal' } },
        { 'Terminal.sig': 'Museo' },
      ),
      codigo: ['remove> cabeza = actual.siguiente;', 'remove> anterior.siguiente = actual.siguiente;'],
      pseudo: [19, 20],
    },
    {
      titulo: 'Qué es barato y qué es caro',
      texto: ['Al inicio, agregar o quitar cuesta O(1). Agregar al final, buscar o leer la posición <code>i</code> cuesta O(n), porque siempre se camina desde la cabeza.'],
      estado: fila(['Portal', 'Terminal', 'Museo', 'Estadio'], { cols: [0, 1, 2, 3] }),
      codigo: ['public void addFirst(T dato) {', 'public void addLast(T dato) {', 'public boolean remove(T dato) {', 'public T get(int indice) {'],
      pseudo: [1, 6, 13],
    },
  ],
  preguntas: [
    {
      texto: 'En addFirst, ¿qué pasa si ejecutas cabeza = nuevo antes de nuevo.siguiente = cabeza?',
      opciones: ['Nada, el orden no importa', 'nuevo termina apuntándose a sí mismo y se pierde el resto de la lista', 'Java lanza una excepción', 'El nuevo queda al final'],
      correcta: 1,
      porque: 'Al ejecutar la segunda línea, cabeza ya es nuevo. Entonces nuevo.siguiente apunta a nuevo, y nadie conserva la referencia al antiguo primer nodo.',
    },
    {
      texto: 'Partes de una lista vacía y ejecutas: addFirst(A), addLast(B), addFirst(C), remove(A). ¿Qué queda desde la cabeza?',
      opciones: ['B, C', 'C, B', 'C, A, B', 'A, B'],
      correcta: 1,
      porque: 'La lista pasa por A; luego A, B; luego C, A, B. Al quitar A, C queda apuntando a B.',
    },
    {
      texto: 'Tu lista tiene un millón de elementos. ¿Qué operación tarda casi lo mismo que con diez?',
      opciones: ['addLast', 'get de la última posición', 'addFirst', 'remove del último'],
      correcta: 2,
      porque: 'addFirst cambia dos referencias, sin recorrer nada. Las otras tres deben caminar hasta el final.',
    },
  ],
};
