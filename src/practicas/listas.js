import { PARADAS } from '../escenas/mapa.js';
import { fila, redirigir } from '../escenas/lista.js';

const INICIAL = ['Terminal', 'Parque', 'Museo'];

const SIMPLE = {
  addFirst: [['addFirst> Nodo<T> nuevo = new Nodo<>(dato);', 'addFirst> nuevo.siguiente = cabeza;', 'addFirst> cabeza = nuevo;'], [2, 3, 4]],
  addLast: [['addLast> while (actual.siguiente != null) {', 'addLast> actual = actual.siguiente;', 'addLast> actual.siguiente = new Nodo<>(dato);'], [9, 10, 11]],
  addLastVacia: [['addLast> if (cabeza == null) {', 'addLast> addFirst(dato);'], [7]],
  removeInicio: [['remove> cabeza = actual.siguiente;'], [19]],
  remove: [['remove> anterior.siguiente = actual.siguiente;'], [20]],
  noEsta: [['remove> if (actual == null) {', 'remove> return false;'], [18]],
};
const DOBLE = {
  addFirst: [['addFirst> nuevo.siguiente = cabeza;', 'addFirst> cabeza.anterior = nuevo;', 'addFirst> cabeza = nuevo;'], []],
  addFirstVacia: [['addFirst> cola = nuevo;', 'addFirst> cabeza = nuevo;'], []],
  addLast: [['addLast> nuevo.anterior = cola;', 'addLast> cola.siguiente = nuevo;', 'addLast> cola = nuevo;'], [3, 5, 6]],
  addLastVacia: [['addLast> cabeza = nuevo;', 'addLast> cola = nuevo;'], [4, 6]],
  noEsta: [['remove> if (actual == null) {', 'remove> return false;'], []],
};
const plural = (n, uno, varios) => (n === 1 ? `1 ${uno}` : `${n} ${varios}`);

export function practicaLista({ doble = false } = {}) {
  let lista = [...INICIAL];
  const estado = (mas = {}) => fila(lista, { doble, ...mas });

  function codigoQuitar(i) {
    if (!doble) return i === 0 ? SIMPLE.removeInicio : SIMPLE.remove;
    const primero = i === 0;
    const ultimo = i === lista.length - 1;
    return [[
      primero ? 'desconectar> cabeza = nodo.siguiente;' : 'desconectar> nodo.anterior.siguiente = nodo.siguiente;',
      ultimo ? 'desconectar> cola = nodo.anterior;' : 'desconectar> nodo.siguiente.anterior = nodo.anterior;',
    ], [primero ? 9 : 10, ultimo ? 11 : 12]];
  }

  return {
    titulo: 'Arma tu ruta',
    intro: 'Elige una parada y agrégala al inicio o al final, o quítala. Cada llamada dice cuántos nodos hubo que recorrer.',
    opciones: Object.keys(PARADAS),
    operaciones: [
      { id: 'addFirst', conDato: true, nuevo: true },
      { id: 'addLast', conDato: true, nuevo: true },
      { id: 'remove', conDato: true },
    ],
    contiene: (d) => lista.includes(d),
    columnas: 5,
    estado,
    datos: () => [...lista],
    reiniciar() { lista = [...INICIAL]; },
    ejecutar(op, dato) {
      const vacia = lista.length === 0;
      const tabla = doble ? DOBLE : SIMPLE;
      const llamada = `${op}("${dato}")`;
      if (op === 'remove') {
        const i = lista.indexOf(dato);
        if (i < 0) return { texto: `${llamada} devuelve false · recorre ${plural(lista.length, 'nodo', 'nodos')}`, estado: estado(), codigo: tabla.noEsta };
        const codigo = codigoQuitar(i);
        lista.splice(i, 1);
        return { texto: `${llamada} devuelve true · recorre ${plural(i + 1, 'nodo', 'nodos')}`, estado: estado(), codigo };
      }
      const recorre = op === 'addLast' && !doble ? lista.length : 0;
      if (op === 'addFirst') lista.unshift(dato); else lista.push(dato);
      const codigo = (vacia && tabla[`${op}Vacia`]) || tabla[op];
      return { texto: `${llamada} · ${recorre ? `recorre ${plural(recorre, 'nodo', 'nodos')}` : 'no recorre la lista'}`, estado: estado({ activo: dato }), codigo };
    },
  };
}

/** Ejecuta invertir() una línea a la vez. */
export function practicaInvertir() {
  const NOMBRES = ['Portal', 'Terminal', 'Parque', 'Museo'];
  let e;
  let v;
  let linea;
  const reiniciar = () => { e = fila(NOMBRES); v = {}; linea = 0; };
  reiniciar();

  const nombre = (n) => n ?? 'null';
  function estado() {
    const p = { cabeza: v.cabeza ?? NOMBRES[0] };
    if ('anterior' in v) p[v.anterior ? 'anterior' : 'anterior = null'] = v.anterior ?? { col: -0.1, nivel: 2 };
    if ('actual' in v) p[v.actual ? 'actual' : 'actual = null'] = v.actual ?? { col: NOMBRES.length + 0.05 };
    if (v.proximo) p.proximo = v.proximo;
    return { ...e, activo: v.actual, punteros: p };
  }
  const sig = (n) => e.flechas.find((f) => f.de === n && f.tipo === 'sig').a;
  const PASOS = [
    { java: 'Nodo<T> anterior = null;', pseudo: 2, hacer: () => { v.anterior = null; return 'anterior = null'; } },
    { java: 'Nodo<T> actual = cabeza;', pseudo: 3, hacer: () => { v.actual = NOMBRES[0]; return `actual = ${v.actual}`; } },
    { java: 'while (actual != null) {', pseudo: 4, hacer: () => { if (!v.actual) linea = 7; return v.actual ? `actual es ${v.actual}: entra al ciclo` : 'actual es null: sale del ciclo'; } },
    { java: 'Nodo<T> proximo = actual.siguiente;', pseudo: 5, hacer: () => { v.proximo = sig(v.actual); return `proximo = ${nombre(v.proximo)}`; } },
    {
      java: 'actual.siguiente = anterior;', pseudo: 6, hacer: () => {
        e = redirigir(e, { [`${v.actual}.sig`]: v.anterior });
        if (!v.anterior) e.flechas = e.flechas.map((f) => (f.de === v.actual ? { ...f, lado: 'izq' } : f));
        return `${v.actual}.siguiente = ${nombre(v.anterior)}`;
      },
    },
    { java: 'anterior = actual;', pseudo: 7, hacer: () => { v.anterior = v.actual; return `anterior = ${v.anterior}`; } },
    { java: 'actual = proximo;', pseudo: 8, hacer: () => { v.actual = v.proximo; delete v.proximo; linea = 1; return `actual = ${nombre(v.actual)}`; } },
    null, // la línea 7 solo se alcanza al salir del ciclo
    { java: 'cabeza = anterior;', pseudo: 9, hacer: () => { v = { cabeza: v.anterior }; return `cabeza = ${v.cabeza}. Lista invertida`; } },
  ];

  return {
    titulo: 'Ejecuta línea por línea',
    intro: 'Antes de cada clic, intenta predecir qué flecha o referencia va a cambiar.',
    registro: 'Líneas ejecutadas',
    opciones: [],
    operaciones: [{ id: 'linea', texto: 'Ejecutar la siguiente línea' }],
    contiene: () => false,
    columnas: NOMBRES.length,
    terminada: () => linea >= PASOS.length,
    estado,
    reiniciar,
    ejecutar() {
      const paso = PASOS[linea];
      const texto = paso.hacer();
      linea += 1;
      e = { ...e, flechas: e.flechas.map((f) => ({ ...f, nueva: paso.pseudo === 6 && f.nueva })) };
      return { texto, estado: estado(), codigo: [[paso.java], [paso.pseudo]] };
    },
  };
}
