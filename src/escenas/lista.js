import { caja, proyectar, sobreCaraIzquierda } from '../motor/proyeccion.js';
import { losa, piso } from './piso.js';
import { mezclar, reproducir, suave } from '../motor/animacion.js';

const LARGO = 92;
const FONDO = 56;
const ALTO = 38;
const PASO = 128; // distancia entre columnas
const CARRIL = 108; // distancia entre la lista y el carril de los nodos sueltos
const FILA = 158; // distancia entre filas, cuando hay más de una
const CELDA = 20; // ancho de cada casilla de referencia
const DURACION = 800;

const PROPIOS = new Set(['cabeza', 'cola', 'ultimo']); // los guarda la lista; los demás son del método
const NS = 'http://www.w3.org/2000/svg';
const grupo = (clase, padre) => {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', clase);
  padre.append(g);
  return g;
};
const punto = (p) => p.map((n) => n.toFixed(2)).join(' ');

/**
 * Escena de una lista enlazada.
 *
 * Estado:
 *   nodos:    { nombre: { col, fila?, suelto?, texto? } }   suelto = fuera de la fila
 *   flechas:  [{ de, a, tipo: 'sig' | 'ant', nueva? }]   a = null dibuja «null»
 *   punteros: { nombre: nodo | null | { col, nivel? } }   null no se dibuja;
 *             { col } pone la etiqueta en ese lugar, sin señalar ningún nodo
 *   activo?:  nombre del nodo resaltado
 */
export function crearEscenaLista(svg, medidas = {}) {
  let doble = false;
  svg.innerHTML = piso();
  const capaLosa = grupo('losa', svg);
  const capaNodos = grupo('bloques', svg);
  const capaFlechas = grupo('flechas', svg);
  const capaPunteros = grupo('punteros', svg);
  const nodos = new Map();
  const flechas = new Map();
  const punteros = new Map();
  let cancelar = null;
  let cerrar = null;

  encuadrar(medidas);

  /** Ajusta la vista al tamaño de la lista. Si cambia el tipo de nodo, empieza de cero. */
  function encuadrar({ columnas: n = 5, filas = 1, doble: d = false }) {
    if (d !== doble) {
      terminar();
      doble = d;
      for (const mapa of [nodos, flechas, punteros]) { for (const e of mapa.values()) e.nodo.remove(); mapa.clear(); }
    }
    // La losa deja un carril delante de la única fila para los nodos sueltos.
    const borde = { x0: -40, y0: -36, x1: (n - 1) * PASO + LARGO + 56, y1: (filas - 1) * FILA + FONDO + (filas > 1 ? 52 : 118) };
    capaLosa.innerHTML = losa(borde, medidas.rotulo ?? '');
    const izquierda = proyectar(borde.x0, borde.y1)[0] - 34;
    const derecha = proyectar(borde.x1, borde.y0)[0] + 34;
    const abajo = proyectar(borde.x1, borde.y1)[1] + 52;
    svg.setAttribute('viewBox', `${izquierda.toFixed(0)} -128 ${(derecha - izquierda).toFixed(0)} ${(abajo + 128).toFixed(0)}`);
  }

  const lugar = ({ col, fila: f = 0, suelto }) => ({ x: col * PASO, y: f * FILA + (suelto ? CARRIL : 0), z: 0, f });

  /** Cinco puntos por los que pasa una flecha. Las rectas reparten los del medio. */
  function trazo(f, donde) {
    const o = donde(f.de);
    const esSig = f.tipo === 'sig';
    const d = f.a === null ? null : donde(f.a);
    const x0 = o.x + (esSig ? LARGO - CELDA / 2 : CELDA / 2);
    const recta = (a, b) => [0, 0.25, 0.5, 0.75, 1].flatMap((k) => a.map((n, i) => mezclar(n, b[i], k)));

    if (d && d.f !== o.f) { // hacia otra fila: llega al borde más cercano
      const x = Math.min(Math.max(x0, d.x + 14), d.x + LARGO - 32);
      const inicio = [x0, o.y + FONDO / 2, ALTO];
      if (d.y < o.y) return recta(inicio, [x, d.y + FONDO + 3, 4]);
      // Baja por la orilla de su propia cara para no tapar el nombre.
      return [inicio, [x0, o.y + FONDO, ALTO], [x0, o.y + FONDO + 6, 0], [x0, o.y + FONDO + 6, 0], [x, d.y + 3, ALTO]].flat();
    }
    if (d && esSig && (d === o || f.de === f.a || o.x - d.x > PASO * 1.5)) { // regreso largo: rodea por delante
      const fuera = o.x + LARGO + 22;
      const frente = o.y + FONDO + 34;
      const x = d.x + LARGO * (f.de === f.a ? 0.3 : 0.5);
      return [[x0, o.y + FONDO * 0.4, ALTO], [fuera, o.y + FONDO * 0.4, ALTO], [fuera, frente, 0], [x, frente, 0], [x, d.y + FONDO + 2, 4]].flat();
    }
    const haciaDerecha = d ? d.x > o.x || (d.x === o.x && esSig) : (f.lado ?? (esSig ? 'der' : 'izq')) === 'der';
    const carril = haciaDerecha ? FONDO * 0.3 : FONDO * 0.72;
    if (!d) return recta([x0, o.y + carril, ALTO], [o.x + (haciaDerecha ? LARGO + 24 : -24), o.y + carril, ALTO]);
    return recta([x0, o.y + carril, ALTO], [d.x + (haciaDerecha ? 3 : LARGO - 3), d.y + carril, ALTO]);
  }

  function crearNodo(nombre, { texto }) {
    const nodo = grupo('bloque', capaNodos);
    const c = caja(LARGO, FONDO, ALTO);
    const celda = (x) => `<path class="celda" d="M${[[x, 0], [x + CELDA, 0], [x + CELDA, FONDO], [x, FONDO]].map(([a, b]) => punto(proyectar(a, b, ALTO))).join('L')}Z"/>`;
    const sombra = [[-4, 4], [LARGO, 4], [LARGO, FONDO + 12], [-4, FONDO + 12]].map(([a, b]) => punto(proyectar(a, b, 0))).join('L');
    nodo.innerHTML = `<path class="sombra" d="M${sombra}Z"/><path class="cara arriba" d="${c.arriba}"/>${celda(LARGO - CELDA)}${doble ? celda(0) : ''}
      <path class="cara izquierda" d="${c.izquierda}"/><path class="cara derecha" d="${c.derecha}"/>
      <text text-anchor="middle" transform="${sobreCaraIzquierda(LARGO / 2, FONDO, ALTO / 2 - 6)}"></text>`;
    nodo.querySelector('text').textContent = texto ?? nombre;
    return nodo;
  }
  function crearFlecha(tipo) {
    const nodo = grupo(`flecha ${tipo}`, capaFlechas);
    nodo.innerHTML = '<circle r="3.5"/><polyline/><path/><g class="nulo"><rect x="-23" y="-13" width="46" height="22" rx="6"/><text y="3" text-anchor="middle">null</text></g>';
    return nodo;
  }
  function crearPuntero(nombre) {
    const nodo = grupo(PROPIOS.has(nombre) ? 'puntero' : 'puntero auxiliar', capaPunteros);
    const ancho = nombre.length * 9.4 + 18;
    nodo.innerHTML = `<line y1="-20" y2="4"/><circle cy="4" r="4"/><rect x="${-ancho / 2}" y="-44" width="${ancho}" height="25" rx="7"/><text y="-26" text-anchor="middle"></text>`;
    nodo.querySelector('text').textContent = nombre;
    return nodo;
  }

  const pintarNodo = (e) => {
    const [x, y] = proyectar(...e.v);
    e.nodo.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    e.nodo.style.opacity = e.o;
  };
  const pintarFlecha = (e) => {
    const puntos = [0, 3, 6, 9, 12].map((i) => proyectar(...e.v.slice(i, i + 3)));
    const inicio = puntos[0];
    const a = puntos[3];
    const b = puntos[4];
    const [circulo, linea, punta, texto] = e.nodo.children;
    circulo.setAttribute('cx', inicio[0]); circulo.setAttribute('cy', inicio[1]);
    linea.setAttribute('points', puntos.map(punto).join(' '));
    const giro = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    punta.setAttribute('d', e.aNull ? 'M0 -8V8' : 'M1 0L-11 -6V6Z');
    punta.setAttribute('transform', `translate(${punto(b)}) rotate(${giro.toFixed(1)})`);
    texto.style.display = e.aNull ? '' : 'none';
    texto.setAttribute('transform', `translate(${b[0] > a[0] ? b[0] + 29 : b[0] - 29} ${b[0] > a[0] ? b[1] + 10 : b[1] - 6})`);
    e.nodo.style.opacity = e.o;
  };
  const pintarPuntero = (e) => {
    e.nodo.setAttribute('transform', `translate(${punto(e.v)})`);
    e.nodo.style.opacity = e.o;
  };

  function terminar() {
    cancelar?.();
    cancelar = null;
    cerrar?.();
    cerrar = null;
  }

  function mostrar(estado, { animar = true } = {}) {
    terminar();
    const donde = (n) => lugar(estado.nodos[n]);
    const cambios = [];

    // Lleva una colección a sus valores nuevos: crea, mueve o retira cada pieza.
    const llevar = (mapa, metas, crear, pintar, nace) => {
      for (const [clave, meta] of metas) {
        let e = mapa.get(clave);
        if (!e) {
          e = { nodo: crear(clave, meta), v: nace(meta.v), o: 0 };
          mapa.set(clave, e);
        }
        e.aNull = meta.aNull;
        e.nodo.classList.toggle('nueva', Boolean(meta.nueva));
        cambios.push({ e, pintar, desde: e.v, hasta: meta.v, o0: e.o, o1: 1 });
      }
      for (const [clave, e] of mapa) {
        if (!metas.has(clave)) cambios.push({ e, pintar, desde: e.v, hasta: e.v, o0: e.o, o1: 0, quitar: () => { e.nodo.remove(); mapa.delete(clave); } });
      }
    };

    const metasNodos = new Map(Object.keys(estado.nodos).map((n) => { const p = donde(n); return [n, { v: [p.x, p.y, p.z], texto: estado.nodos[n].texto }]; }));
    llevar(nodos, metasNodos, crearNodo, pintarNodo, ([x, y]) => [x, y, 60]);
    for (const [n, e] of nodos) e.nodo.classList.toggle('activo', n === estado.activo);
    [...nodos].sort(([, a], [, b]) => {
      const prof = (e) => e.v[0] + e.v[1];
      return prof(a) - prof(b);
    }).forEach(([, e]) => capaNodos.append(e.nodo));

    const metasFlechas = new Map(estado.flechas.map((f) => [`${f.de}.${f.tipo}`, { v: trazo(f, donde), aNull: f.a === null, nueva: f.nueva, tipo: f.tipo }]));
    llevar(flechas, metasFlechas, (_, m) => crearFlecha(m.tipo), pintarFlecha, (v) => [0, 1, 2, 3, 4].flatMap(() => v.slice(0, 3)));

    const apilados = new Map();
    const metasPunteros = new Map(Object.entries(estado.punteros ?? {}).filter(([, a]) => a).map(([nombre, a]) => {
      const col = typeof a === 'string' ? estado.nodos[a].col : a.col;
      const base = typeof a === 'string' ? donde(a) : lugar({ col });
      const pila = `${col}.${base.f}`;
      const nivel = a.nivel ?? apilados.get(pila) ?? 0;
      apilados.set(pila, nivel + 1);
      const [x, y] = proyectar(base.x + LARGO / 2, base.y + FONDO / 2, ALTO);
      return [nombre, { v: [x, y - 4 - nivel * 27], nueva: typeof a !== 'string' || nivel > 0 }];
    }));
    llevar(punteros, metasPunteros, crearPuntero, pintarPuntero, ([x, y]) => [x, y - 24]);

    const poner = (k) => {
      for (const c of cambios) {
        c.e.v = c.desde.map((n, i) => mezclar(n, c.hasta[i], k));
        c.e.o = mezclar(c.o0, c.o1, k);
        c.pintar(c.e);
      }
    };
    cerrar = () => { poner(1); for (const c of cambios) c.quitar?.(); };
    if (!animar) return terminar();
    cancelar = reproducir(DURACION, (ms) => {
      if (ms >= DURACION) terminar();
      else poner(suave(ms / DURACION));
    });
  }

  return { mostrar, terminar, encuadrar };
}

/**
 * Orden en que se visitan los nodos. Empieza en la cabeza; en una lista
 * circular, después del último; al unir dos listas, después del nodo guía.
 * Se detiene si vuelve a un nodo ya visitado.
 */
export function recorrer(estado) {
  const sig = new Map(estado.flechas.filter((f) => f.tipo === 'sig').map((f) => [f.de, f.a]));
  const p = estado.punteros ?? {};
  const orden = [];
  let n = p.cabeza ?? (p.ultimo ? sig.get(p.ultimo) : sig.get('guía'));
  while (typeof n === 'string' && !orden.includes(n)) { orden.push(n); n = sig.get(n); }
  return orden;
}

/** Nodo al que se regresa después de recorrer toda la lista, si lo hay. */
export function regreso(estado) {
  const fin = recorrer(estado).at(-1);
  return estado.flechas.find((f) => f.tipo === 'sig' && f.de === fin)?.a ?? null;
}

/** Lugares de n nodos en ronda: ida por la fila de atrás y vuelta por la de adelante. */
export function lugaresRonda(n) {
  const arriba = n < 3 ? n : Math.ceil(n / 2);
  return Array.from({ length: n }, (_, i) => (i < arriba ? { col: i, fila: 0 } : { col: arriba - 1 - (i - arriba), fila: 1 }));
}

/** Estado de una lista circular simple. */
export function ronda(nombres, { lugares = lugaresRonda(nombres.length), punteros, ...resto } = {}) {
  return {
    nodos: Object.fromEntries(nombres.map((n, i) => [n, lugares[i]])),
    flechas: nombres.map((n, i) => ({ de: n, a: nombres[(i + 1) % nombres.length], tipo: 'sig' })),
    punteros: { ...(nombres.length ? { ultimo: nombres.at(-1) } : {}), ...punteros },
    ...resto,
  };
}

/** Estado de una lista completa y bien enlazada. `cols` permite dejar huecos. */
export function fila(nombres, { doble = false, desde = 0, cols, punteros, ...resto } = {}) {
  const nodos = Object.fromEntries(nombres.map((n, i) => [n, { col: cols?.[i] ?? desde + i }]));
  const flechas = nombres.flatMap((n, i) => [
    { de: n, a: nombres[i + 1] ?? null, tipo: 'sig' },
    ...(doble ? [{ de: n, a: nombres[i - 1] ?? null, tipo: 'ant' }] : []),
  ]);
  const extremos = nombres.length ? { cabeza: nombres[0], ...(doble ? { cola: nombres.at(-1) } : {}) } : {};
  return { nodos, flechas, punteros: { ...extremos, ...punteros }, ...resto };
}

/** Copia un estado cambiando a dónde apuntan algunas referencias: { 'Parque.sig': 'Museo' }. */
export function redirigir(estado, cambios, resto = {}) {
  const flechas = estado.flechas.map((f) => ({ ...f, nueva: false }));
  for (const [clave, a] of Object.entries(cambios)) {
    const [de, tipo] = clave.split('.');
    const i = flechas.findIndex((f) => f.de === de && f.tipo === tipo);
    const f = { ...flechas[i], de, tipo, a, nueva: true };
    if (i < 0) flechas.push(f); else flechas[i] = f;
  }
  return { ...estado, ...resto, flechas, punteros: { ...estado.punteros, ...resto.punteros } };
}

export function describirLista(estado) {
  const orden = recorrer(estado);
  const decir = (n) => estado.nodos[n].texto ?? n;
  const vuelve = regreso(estado);
  const partes = [orden.length ? `Lista: ${orden.map(decir).join(', ')}` : 'Lista vacía'];
  if (vuelve) partes.push(`después vuelve a ${decir(vuelve)}`);
  const sueltos = Object.keys(estado.nodos).filter((n) => !orden.includes(n));
  if (sueltos.length) partes.push(`sin alcanzar: ${sueltos.map(decir).join(', ')}`);
  for (const [n, a] of Object.entries(estado.punteros ?? {})) if (n !== 'cabeza' && a) partes.push(`${n} señala ${typeof a === 'string' ? decir(a) : 'null'}`);
  return partes.join('. ');
}
