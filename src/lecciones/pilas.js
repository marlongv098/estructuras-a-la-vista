// Lección de pilas. Textos y ejemplos originales.
// `codigo` lista fragmentos de las líneas que se resaltan en Java, y `pseudo`
// los números de línea del pseudocódigo. Las pruebas revisan que existan.

export const pilas = {
  id: 'pilas',
  titulo: 'Pilas',
  corto: 'Pilas',
  escena: 'pila',
  java: 'PilaArreglo',
  capacidad: 4,
  pseudocodigo: [
    'push(elemento):',
    '    si tamaño = capacidad: error "pila llena"',
    '    elementos[tamaño] ← elemento',
    '    tamaño ← tamaño + 1',
    '',
    'pop():',
    '    tope ← peek()',
    '    tamaño ← tamaño − 1',
    '    elementos[tamaño] ← nada',
    '    devolver tope',
    '',
    'peek():',
    '    si tamaño = 0: error "pila vacía"',
    '    devolver elementos[tamaño − 1]',
  ],
  pasos: [
    {
      titulo: 'Deshacer es una pila',
      texto: [
        'Un programa de dibujo recuerda cada acción para poder deshacerla. Aquí van tres: dibujar la pared, el techo y la puerta.',
        'Si presionas «Deshacer», ¿qué desaparece? La puerta, porque fue lo último. Esa regla define una pila: <strong>el último que entra es el primero que sale</strong>. En inglés se abrevia LIFO.',
      ],
      estado: { elementos: ['Pared', 'Techo', 'Puerta'], activo: 'Puerta' },
      codigo: ['public class PilaArreglo<T> implements Pila<T> {'],
      pseudo: [],
    },
    {
      titulo: 'Empieza vacía',
      texto: [
        'Guardamos la pila en un arreglo de 4 casillas. El fondo es la casilla 0.',
        'La variable <code>tamano</code> cuenta los elementos. También señala la próxima casilla libre, y por eso no hace falta buscarla.',
      ],
      estado: { elementos: [] },
      codigo: ['elementos = (T[]) new Object[capacidad];', 'tamano = 0;'],
      pseudo: [],
    },
    {
      titulo: 'push pone en el tope',
      texto: [
        'Dibujas la pared. <code>push("Pared")</code> la guarda en la casilla <code>tamano</code>, que ahora es 0, y luego suma 1.',
        'El orden importa: primero se guarda y después se suma. Al revés, la casilla 0 quedaría vacía.',
      ],
      estado: { elementos: ['Pared'], activo: 'Pared' },
      codigo: ['elementos[tamano] = elemento;', 'tamano++;'],
      pseudo: [1, 3, 4],
    },
    {
      titulo: 'Lo nuevo tapa lo anterior',
      texto: [
        'Siguen el techo y la puerta. Cada uno queda encima del anterior y pasa a ser el tope.',
        'La pared sigue ahí, pero ya no se puede tocar directamente: una pila solo deja trabajar con su tope.',
      ],
      estado: { elementos: ['Pared', 'Techo', 'Puerta'], activo: 'Puerta' },
      codigo: ['elementos[tamano] = elemento;', 'tamano++;'],
      pseudo: [1, 3, 4],
    },
    {
      titulo: 'peek mira sin sacar',
      texto: [
        'El menú quiere mostrar «Deshacer puerta». Necesita saber qué hay en el tope, sin quitarlo.',
        '<code>peek()</code> devuelve la casilla <code>tamano - 1</code>. La pila queda igual que antes.',
      ],
      estado: { elementos: ['Pared', 'Techo', 'Puerta'], activo: 'Puerta', aviso: 'peek() devuelve "Puerta"' },
      codigo: ['return elementos[tamano - 1];'],
      pseudo: [12, 14],
    },
    {
      titulo: 'pop saca el tope',
      texto: [
        'Ahora sí presionas «Deshacer». <code>pop()</code> resta 1 a <code>tamano</code>, vacía esa casilla y devuelve la puerta. En el dibujo, la puerta se borra.',
        'Nada más se mueve. Por eso cuesta lo mismo con 3 elementos que con 3 millones.',
      ],
      estado: { elementos: ['Pared', 'Techo'], fuera: 'Puerta' },
      codigo: ['T tope = peek();', 'tamano--;', 'elementos[tamano] = null;', 'return tope;'],
      pseudo: [6, 7, 8, 9, 10],
    },
    {
      titulo: 'Salen en orden inverso',
      texto: [
        'Deshaces otra vez y sale el techo. Entraron pared, techo, puerta; van saliendo puerta, techo, y al final saldría la pared.',
        'Sirve para todo lo que deba recorrerse de regreso: volver a la página anterior, cerrar paréntesis o terminar llamadas a métodos.',
      ],
      estado: { elementos: ['Pared'], fuera: 'Techo' },
      codigo: ['T tope = peek();', 'tamano--;', 'elementos[tamano] = null;', 'return tope;'],
      pseudo: [6, 7, 8, 9, 10],
    },
    {
      titulo: 'Los dos límites',
      texto: [
        'Con 4 elementos el arreglo está lleno. Un quinto <code>push</code> no tiene dónde guardar, así que lanza una excepción y la pila no cambia.',
        'El otro límite es la pila vacía: <code>pop()</code> y <code>peek()</code> no tienen qué devolver y también lanzan una excepción. Antes de llamarlos, revisa <code>isEmpty()</code>.',
      ],
      estado: { elementos: ['Pared', 'Techo', 'Puerta', 'Sol'], aviso: 'push("Árbol"): pila llena' },
      codigo: ['if (tamano == elementos.length) {', 'throw new IllegalStateException("Pila llena");', 'if (isEmpty()) {', 'throw new NoSuchElementException("Pila vacía");'],
      pseudo: [2, 13],
    },
    {
      titulo: 'Todo cuesta O(1)',
      texto: [
        '<code>push</code>, <code>pop</code>, <code>peek</code>, <code>isEmpty</code> y <code>size</code> hacen un número fijo de operaciones, sin importar cuántos elementos haya. El arreglo ocupa O(n) de memoria.',
        'El precio es que no puedes consultar el medio: para llegar a la pared hay que sacar todo lo que tiene encima. Si necesitas eso, busca otra estructura.',
      ],
      estado: { elementos: ['Pared', 'Techo', 'Puerta'], activo: 'Puerta' },
      codigo: ['public void push(T elemento) {', 'public T pop() {', 'public T peek() {', 'public boolean isEmpty() {', 'public int size() {'],
      pseudo: [1, 6, 12],
    },
  ],
  preguntas: [
    {
      texto: 'Partes de una pila vacía y ejecutas: push(A), push(B), push(C), pop(), push(D), pop(), pop(). ¿Qué devuelve el último pop?',
      opciones: ['A', 'B', 'C', 'D'],
      correcta: 1,
      porque: 'El primer pop saca C. Luego entra D y sale D. Queda B en el tope, y eso devuelve el último pop. A sigue en la pila.',
    },
    {
      texto: '¿En cuál de estos casos conviene una pila?',
      opciones: ['Atender clientes por orden de llegada', 'Buscar un estudiante por su código', 'Revisar que los paréntesis de una fórmula cierren bien', 'Mostrar siempre el producto más barato'],
      correcta: 2,
      porque: 'Cada paréntesis que cierra debe coincidir con el último que se abrió: es LIFO. Los otros casos piden una cola, una tabla hash y una cola de prioridad.',
    },
    {
      texto: '¿Para qué sirve la línea elementos[tamano] = null en pop?',
      opciones: ['Para que tamano quede en cero', 'Para que Java pueda liberar el objeto que salió', 'Para evitar que la pila se llene', 'Para que pop cueste O(1)'],
      correcta: 1,
      porque: 'Sin esa línea pop devolvería lo mismo, pero el arreglo seguiría apuntando al objeto y el recolector de basura no podría liberarlo mientras tanto.',
    },
  ],
};
