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
      texto: [
        'Un bus sale de la Terminal, pasa por el Parque y llega al Museo. En cada parada, el conductor solo necesita saber <strong>cuál es la siguiente</strong>.',
        'Una lista simplemente enlazada funciona igual. La lista guarda dónde empieza, en <code>cabeza</code>, y cada elemento señala al que sigue. El último no señala a nadie: su referencia es <code>null</code>.',
      ],
      estado: base,
      codigo: ['private Nodo<T> cabeza;'],
      pseudo: [],
    },
    {
      titulo: 'Cada parada es un nodo',
      texto: [
        'Un nodo tiene dos partes: el <code>dato</code> y la referencia <code>siguiente</code>, que es la casilla azul del dibujo.',
        'Los nodos pueden estar en cualquier lugar de la memoria. Lo que los mantiene en orden son las flechas, no su posición. Por eso no hay índices como en un arreglo.',
      ],
      estado: { ...base, activo: 'Parque' },
      codigo: ['T dato;', 'Nodo<T> siguiente;'],
      pseudo: [],
    },
    {
      titulo: 'addFirst: primero, enganchar el nuevo',
      texto: [
        'La ruta ahora debe salir del Portal. Creamos su nodo y hacemos que apunte a la cabeza actual, la Terminal.',
        'La lista todavía no cambió: <code>cabeza</code> sigue en la Terminal y, si la recorres, el Portal no aparece.',
      ],
      estado: { ...conPortal, activo: 'Portal' },
      codigo: ['addFirst> Nodo<T> nuevo = new Nodo<>(dato);', 'addFirst> nuevo.siguiente = cabeza;'],
      pseudo: [2, 3],
    },
    {
      titulo: 'addFirst: después, mover la cabeza',
      texto: [
        'Ahora <code>cabeza</code> pasa al Portal y la ruta queda completa. Fueron dos cambios, sin importar el tamaño de la lista: O(1).',
        '¿Y si mueves la cabeza primero? Ya nadie señalaría la Terminal, y perderías la lista entera. <strong>Primero engancha, después suelta.</strong>',
      ],
      estado: { ...cuatro, activo: 'Portal' },
      codigo: ['addFirst> cabeza = nuevo;'],
      pseudo: [4],
    },
    {
      titulo: 'addLast: caminar hasta el final',
      texto: [
        'Para agregar el Estadio al final hay que encontrar el último nodo, y la lista solo sabe dónde empieza. La referencia <code>actual</code> avanza de parada en parada.',
        'Se detiene en el Museo, porque su <code>siguiente</code> es <code>null</code>. Con n nodos son n − 1 avances: O(n).',
      ],
      estado: { ...cuatro, punteros: { cabeza: 'Portal', actual: 'Museo' }, activo: 'Museo' },
      codigo: ['addLast> Nodo<T> actual = cabeza;', 'addLast> while (actual.siguiente != null) {', 'addLast> actual = actual.siguiente;'],
      pseudo: [8, 9, 10],
    },
    {
      titulo: 'addLast: enganchar el nuevo',
      texto: [
        'El Museo deja de apuntar a <code>null</code> y apunta al Estadio, que pasa a ser el último.',
        'Enganchar es inmediato. Lo que cuesta es llegar hasta ahí.',
      ],
      estado: redirigir({ ...cinco, activo: 'Estadio', punteros: { cabeza: 'Portal', actual: 'Museo' } }, { 'Museo.sig': 'Estadio' }),
      codigo: ['addLast> actual.siguiente = new Nodo<>(dato);'],
      pseudo: [11],
    },
    {
      titulo: 'remove: encontrar al de atrás',
      texto: [
        'Cierran el Parque. Para quitarlo hay que cambiar la flecha de la parada <em>anterior</em>, y un nodo no sabe quién lo señala.',
        'Por eso avanzan dos referencias juntas: <code>actual</code> busca el dato y <code>anterior</code> va un paso atrás.',
      ],
      estado: { ...cinco, activo: 'Parque', punteros: { cabeza: 'Portal', anterior: 'Terminal', actual: 'Parque' } },
      codigo: ['remove> while (actual != null && !Objects.equals(actual.dato, dato)) {', 'remove> anterior = actual;', 'remove> actual = actual.siguiente;'],
      pseudo: [15, 16, 17],
    },
    {
      titulo: 'remove: saltarse el nodo',
      texto: [
        'La Terminal apunta ahora al Museo, y el bus ya no pasa por el Parque. Ningún otro nodo se movió.',
        'El Parque todavía apunta al Museo, pero nadie lo señala a él. Cuando termina el método, Java puede liberar su memoria.',
        'Si el dato está en la cabeza no hay anterior: en ese caso se mueve <code>cabeza</code>.',
      ],
      estado: redirigir(
        { ...cinco, nodos: { ...cinco.nodos, Parque: { col: 2, suelto: true } }, punteros: { cabeza: 'Portal', anterior: 'Terminal' } },
        { 'Terminal.sig': 'Museo' },
      ),
      codigo: ['remove> cabeza = actual.siguiente;', 'remove> anterior.siguiente = actual.siguiente;'],
      pseudo: [19, 20],
    },
    {
      titulo: 'Qué es barato y qué es caro',
      texto: [
        'Agregar o quitar al inicio cuesta O(1). Agregar al final, buscar, quitar un dato y leer la posición <code>i</code> cuestan O(n), porque hay que caminar desde la cabeza.',
        'Conviene cuando trabajas sobre todo al inicio o no sabes cuántos elementos habrá. Si lees mucho por posición, conviene más un arreglo.',
      ],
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
