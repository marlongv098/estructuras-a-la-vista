import { ejecutar, FalloJava } from '../motor/mini-java.js';
import { lugaresRonda } from '../escenas/lista.js';

/**
 * Memoria de un caso: los nodos de verdad, enlazados entre sí, y las variables.
 *
 * Caso:
 *   forma     'simple' | 'doble' | 'circular' | 'suelta'  (suelta: cabeza es un parámetro)
 *   lista     datos en orden            otra      segunda lista, en la fila de adelante
 *   nuevo     dato que creará el código orden     lugar de cada dato, si no es el de la lista
 *   vuelveA   dato al que apunta el último (ciclo)
 *   args      parámetros simples        nodoArg   { parámetro: dato del nodo }
 */
export function crearMemoria(caso) {
  const { forma = 'simple', lista, otra, nuevo, vuelveA, args = {}, nodoArg = {} } = caso;
  const orden = caso.orden ?? (nuevo === undefined ? lista : [...lista, nuevo]);
  const sitios = forma === 'circular' ? lugaresRonda(orden.length) : orden.map((_, i) => ({ col: i + (otra ? 1 : 0), fila: 0 }));
  const libres = orden.map((dato, i) => ({ dato, sitio: sitios[i] }));
  const nodos = [];

  const poner = (dato, sitio, nombre = String(dato)) => {
    // Dos nodos pueden tener el mismo dato: el nombre interno sí es único.
    while (nodos.some((n) => n.nombre === nombre)) nombre += '′';
    const n = { nombre, dato, siguiente: null, anterior: null, sitio };
    nodos.push(n);
    return n;
  };
  const tomar = (dato) => {
    const i = libres.findIndex((l) => l.dato === dato);
    return i < 0 ? { col: 0, fila: 0 } : libres.splice(i, 1)[0].sitio;
  };
  const enlazar = (datos, sitio) => {
    const ns = datos.map((d, i) => poner(d, sitio(d, i)));
    ns.forEach((n, i) => { n.siguiente = ns[i + 1] ?? null; if (forma === 'doble') n.anterior = ns[i - 1] ?? null; });
    return ns;
  };

  const a = enlazar(lista, tomar);
  const b = otra ? enlazar(otra, (_, i) => ({ col: i + 1, fila: 1 })) : [];
  const buscar = (dato) => nodos.find((n) => n.dato === dato);
  if (vuelveA !== undefined) a.at(-1).siguiente = buscar(vuelveA);
  if (forma === 'circular' && a.length) a.at(-1).siguiente = a[0];

  const primero = a[0] ?? null;
  const ultimo = a.at(-1) ?? null;
  const campos = { simple: { cabeza: primero, tamano: a.length }, doble: { cabeza: primero, cola: ultimo, tamano: a.length }, circular: { ultimo, tamano: a.length }, suelta: {} }[forma];
  const locales = { ...args, ...Object.fromEntries(Object.entries(nodoArg).map(([k, d]) => [k, buscar(d)])) };
  if (otra) Object.assign(locales, { a: primero, b: b[0] ?? null });
  else if (forma === 'suelta') locales.cabeza = primero;

  return { forma, nodos, campos, locales, crear: (dato) => (dato === 0 ? poner(0, { col: 0, fila: 0 }, 'guía') : poner(dato, tomar(dato))) };
}

/** Traduce la memoria al estado que dibuja la escena. `previo` sirve para resaltar lo que cambió. */
export function aEstado(m, { previo, mas = {}, activo } = {}) {
  const flechas = m.nodos.flatMap((n) => [
    { de: n.nombre, a: n.siguiente?.nombre ?? null, tipo: 'sig' },
    ...(m.forma === 'doble' ? [{ de: n.nombre, a: n.anterior?.nombre ?? null, tipo: 'ant' }] : []),
  ]);
  const antes = new Map(previo?.flechas.map((f) => [`${f.de}.${f.tipo}`, f.a]));
  for (const f of flechas) {
    const clave = `${f.de}.${f.tipo}`;
    if (antes.has(clave) && antes.get(clave) !== f.a) f.nueva = true;
    // Un null taparía la flecha de un vecino que apunta desde ese mismo lado.
    const col = m.nodos.find((n) => n.nombre === f.de).sitio.col;
    if (f.a !== null) continue;
    if (f.tipo === 'sig' && m.nodos.some((n) => n.siguiente?.nombre === f.de && n.sitio.col > col)) f.lado = 'izq';
    if (f.tipo === 'ant' && m.nodos.some((n) => n.anterior?.nombre === f.de && n.sitio.col < col)) f.lado = 'der';
  }
  const punteros = {};
  for (const [k, v] of Object.entries({ ...m.campos, ...m.locales, ...mas })) if (v?.nombre) punteros[k] = v.nombre;

  // Los nodos que nadie alcanza y quedan debajo de una flecha se apartan de la fila.
  const vistos = new Set();
  const seguir = (n) => { while (n && !vistos.has(n)) { vistos.add(n); n = n.siguiente; } };
  for (const [k, v] of Object.entries(m.campos)) if (k === 'cabeza' || k === 'ultimo') seguir(v);
  if (m.forma === 'suelta') m.nodos.forEach((n) => vistos.add(n));
  const tapado = (n) => m.nodos.some((o) => o !== n && o.siguiente && (n.sitio.col - o.sitio.col) * (n.sitio.col - o.siguiente.sitio.col) < 0);
  const nodos = Object.fromEntries(m.nodos.map((n) => [n.nombre, {
    ...n.sitio,
    ...(m.forma !== 'circular' && !vistos.has(n) && tapado(n) ? { suelto: true } : {}),
    ...(n.nombre !== String(n.dato) && n.dato !== 0 ? { texto: String(n.dato) } : {}),
  }]));
  return { nodos, flechas, punteros, ...(activo ? { activo } : {}) };
}

/** Lo que se puede leer de la memoria al terminar. */
function observar(m, devuelve) {
  const datos = (inicio, campo) => {
    const r = [];
    const vistos = new Set();
    for (let n = inicio; n && !vistos.has(n); n = n[campo]) { vistos.add(n); r.push(n.dato); }
    return r;
  };
  const inicio = m.campos.cabeza ?? m.campos.ultimo?.siguiente ?? m.locales.cabeza ?? null;
  return {
    ida: datos(inicio, 'siguiente'),
    vuelta: m.forma === 'doble' ? datos(m.campos.cola, 'anterior') : null,
    devuelve: devuelve && typeof devuelve === 'object' ? devuelve.dato : devuelve,
  };
}

/** Ejecuta un código completo sobre un caso, sin detenerse. */
export function probar(lineas, caso) {
  const m = crearMemoria(caso);
  const previo = aEstado(m);
  let devuelve;
  let nodo;
  let fallo = null;
  let linea = null;
  try {
    for (const p of ejecutar(lineas, m)) {
      linea = p.linea;
      if ('devuelve' in p) { devuelve = p.devuelve; nodo = p.devuelve; }
    }
  } catch (e) {
    if (!(e instanceof FalloJava)) throw e;
    fallo = e;
  }
  const mas = nodo?.nombre ? { devuelve: nodo } : {};
  return { ...observar(m, devuelve), fallo, linea, estado: aEstado(m, { previo, mas }) };
}

const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Revisa un código contra todos sus casos. Devuelve el primero que falla, o el primero de todos si pasa. */
export function juzgar(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const r = probar(lineas, caso);
    primero ??= { bien: true, caso, ...r };
    const bien = !r.fallo
      && (caso.queda === undefined || iguales(r.ida, caso.queda))
      && (!r.vuelta || iguales(r.vuelta, [...r.ida].reverse()))
      && (caso.devuelve === undefined || iguales(r.devuelve ?? null, caso.devuelve));
    if (!bien) return { bien: false, caso, ...r };
  }
  return primero;
}
