import { fila, redirigir } from '../escenas/lista.js';

const NOMBRES = ['Terminal', 'Parque', 'Museo'];
const inicio = fila(NOMBRES);
const vuelta1 = redirigir(inicio, { 'Terminal.sig': null });
vuelta1.flechas = vuelta1.flechas.map((f) => (f.de === 'Terminal' ? { ...f, lado: 'izq' } : f));
const vuelta2 = redirigir(vuelta1, { 'Parque.sig': 'Terminal' });
const vuelta3 = redirigir(vuelta2, { 'Museo.sig': 'Parque' });
const sinNuevas = (e) => ({ ...e, flechas: e.flechas.map((f) => ({ ...f, nueva: false })) });
const AFUERA = { izquierda: { col: -0.1, nivel: 2 }, derecha: { col: 3.05 } };

export const invertir = {
  id: 'invertir',
  titulo: 'Invertir una lista enlazada',
  corto: 'Invertir una lista',
  escena: 'lista',
  columnas: 3,
  java: 'ListaSimple',
  metodo: 'invertir',
  pseudocodigo: [
    'invertir():',
    '    anterior ← nada',
    '    actual ← cabeza',
    '    mientras actual exista:',
    '        proximo ← actual.siguiente',
    '        actual.siguiente ← anterior',
    '        anterior ← actual',
    '        actual ← proximo',
    '    cabeza ← anterior',
  ],
  pasos: [
    {
      titulo: 'La ruta de regreso',
      texto: [
        'Tenemos la ruta Terminal, Parque, Museo en una lista simple y queremos la contraria: Museo, Parque, Terminal.',
        'Los nodos ya existen y están bien. No hace falta copiarlos ni moverlos: <strong>basta con girar cada flecha</strong>.',
      ],
      estado: inicio,
      codigo: ['public void invertir() {'],
      pseudo: [1],
    },
    {
      titulo: 'Dos referencias para empezar',
      texto: [
        '<code>actual</code> es el nodo cuya flecha vamos a girar. Empieza en la cabeza.',
        '<code>anterior</code> es el nodo al que apuntará. Empieza en <code>null</code>, porque la Terminal será el final de la lista invertida.',
      ],
      estado: { ...inicio, activo: 'Terminal', punteros: { cabeza: 'Terminal', actual: 'Terminal', 'anterior = null': AFUERA.izquierda } },
      codigo: ['Nodo<T> anterior = null;', 'Nodo<T> actual = cabeza;'],
      pseudo: [2, 3],
    },
    {
      titulo: 'Guardar el próximo',
      texto: [
        'Antes de girar la flecha de la Terminal, guardamos en <code>proximo</code> a quién señala: el Parque.',
        'Sin esta línea perderíamos el resto. Al cambiar la flecha, ya no habría forma de llegar al Parque ni al Museo.',
      ],
      estado: { ...inicio, activo: 'Terminal', punteros: { cabeza: 'Terminal', actual: 'Terminal', proximo: 'Parque', 'anterior = null': AFUERA.izquierda } },
      codigo: ['Nodo<T> proximo = actual.siguiente;'],
      pseudo: [5],
    },
    {
      titulo: 'Girar la flecha',
      texto: [
        'La Terminal deja de apuntar al Parque y apunta a <code>anterior</code>, que es <code>null</code>.',
        'En el mapa, la ruta parece rota: desde la cabeza solo se llega a la Terminal. Es normal a mitad del proceso, y <code>proximo</code> conserva el resto.',
      ],
      estado: { ...vuelta1, activo: 'Terminal', punteros: { cabeza: 'Terminal', actual: 'Terminal', proximo: 'Parque', 'anterior = null': AFUERA.izquierda } },
      codigo: ['actual.siguiente = anterior;'],
      pseudo: [6],
    },
    {
      titulo: 'Avanzar las dos',
      texto: [
        '<code>anterior</code> pasa a la Terminal y <code>actual</code> pasa al Parque. El orden importa: primero <code>anterior</code>, porque necesita el valor que <code>actual</code> tiene todavía.',
        'Con esto termina una vuelta del ciclo. Las demás son iguales.',
      ],
      estado: { ...sinNuevas(vuelta1), activo: 'Parque', punteros: { cabeza: 'Terminal', anterior: 'Terminal', actual: 'Parque' } },
      codigo: ['anterior = actual;', 'actual = proximo;'],
      pseudo: [7, 8],
    },
    {
      titulo: 'Segunda vuelta',
      texto: [
        'Se guarda el Museo, el Parque gira hacia la Terminal y las dos referencias avanzan.',
        'En cada vuelta se cumple lo mismo: lo que está detrás de <code>actual</code> ya quedó invertido y lo que sigue está intacto.',
      ],
      estado: { ...vuelta2, activo: 'Museo', punteros: { cabeza: 'Terminal', anterior: 'Parque', actual: 'Museo' } },
      codigo: ['Nodo<T> proximo = actual.siguiente;', 'actual.siguiente = anterior;', 'anterior = actual;', 'actual = proximo;'],
      pseudo: [5, 6, 7, 8],
    },
    {
      titulo: 'Tercera vuelta y salida',
      texto: [
        'El Museo gira hacia el Parque. Como no había nada después, <code>actual</code> queda en <code>null</code> y el ciclo termina.',
        'Todas las flechas están giradas, pero <code>cabeza</code> sigue en la Terminal, que ahora es la última.',
      ],
      estado: { ...vuelta3, punteros: { cabeza: 'Terminal', anterior: 'Museo', 'actual = null': AFUERA.derecha } },
      codigo: ['while (actual != null) {'],
      pseudo: [4],
    },
    {
      titulo: 'Mover la cabeza',
      texto: [
        '<code>anterior</code> quedó en el último nodo que giramos, el Museo. Ese es el nuevo inicio.',
        'Ahora la ruta completa es Museo, Parque, Terminal. Los bloques no se movieron de lugar.',
      ],
      estado: { ...sinNuevas(vuelta3), activo: 'Museo', punteros: { cabeza: 'Museo' } },
      codigo: ['cabeza = anterior;'],
      pseudo: [9],
    },
    {
      titulo: 'Tiempo O(n), memoria O(1)',
      texto: [
        'Cada nodo se visita una vez: O(n). Solo se usan tres referencias extra, con cualquier tamaño: O(1) de memoria. Copiar los datos en otra lista ocuparía O(n).',
        'Funciona también con la lista vacía y con un solo nodo. Pruébalo mentalmente: en ambos casos la lista queda igual.',
      ],
      estado: { ...sinNuevas(vuelta3), punteros: { cabeza: 'Museo' } },
      codigo: ['while (actual != null) {', 'cabeza = anterior;'],
      pseudo: [4, 9],
    },
  ],
  preguntas: [
    {
      texto: '¿Qué pasa si quitas la variable proximo y al final de cada vuelta escribes actual = actual.siguiente?',
      opciones: ['Funciona igual, con menos memoria', 'El ciclo termina antes de tiempo y se pierde parte de la lista', 'El código no compila', 'La lista queda sin cambios'],
      correcta: 1,
      porque: 'Para ese momento actual.siguiente ya apunta hacia atrás. En la primera vuelta vale null, el ciclo termina y se pierde el resto de la lista.',
    },
    {
      texto: 'La lista es A, B, C, D. Terminaron dos vueltas del ciclo. ¿Dónde están anterior y actual?',
      opciones: ['anterior en A y actual en B', 'anterior en B y actual en C', 'anterior en C y actual en D', 'anterior en D y actual en null'],
      correcta: 1,
      porque: 'La primera vuelta los deja en A y B. La segunda, en B y C. En ese punto B apunta a A, y C todavía apunta a D.',
    },
    {
      texto: '¿Por qué la última línea es cabeza = anterior y no cabeza = actual?',
      opciones: ['Porque actual es null al salir del ciclo', 'Porque actual es el primer nodo original', 'Porque anterior siempre es null', 'Da lo mismo cuál se use'],
      correcta: 0,
      porque: 'El ciclo termina justo cuando actual es null. Con cabeza = actual la lista quedaría vacía.',
    },
  ],
};
