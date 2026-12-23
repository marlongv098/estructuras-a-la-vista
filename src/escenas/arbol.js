import { caja, proyectar, sobreCaraIzquierda } from '../motor/proyeccion.js';
import { piso } from './piso.js';
import { mezclar, reproducir, suave } from '../motor/animacion.js';

// Un árbol se escribe [dato, izquierdo, derecho]; un hijo ausente es null.
export const rama = (dato, izquierdo = null, derecho = null) => [dato, izquierdo, derecho];

/** La llave del campeonato que acompaña las secciones 4.1 a 4.4. */
export const LLAVE = rama('Final',
  rama('Semi 1', rama('Lobos'), rama('Cuartos', rama('Pumas'), rama('Zorros'))),
  rama('Semi 2', rama('Osos'), rama('Linces')));

/** Cuatro nodos, uno debajo del otro: la peor altura posible. */
export const EN_FILA = rama('Final', rama('Semi 1', rama('Cuartos', rama('Pumas'))));

const nombre = (x) => (x ? String(x[0]) : null);

/** Cada nodo con su padre, sus hijos, su nivel y su puesto de izquierda a derecha. */
export function medir(arbol) {
  const nodos = {};
  let puesto = 0;
  (function ir(x, nivel, padre) {
    if (!x) return;
    ir(x[1], nivel + 1, nombre(x));
    nodos[x[0]] = { padre, izquierdo: nombre(x[1]), derecho: nombre(x[2]), nivel, puesto: puesto++ };
    ir(x[2], nivel + 1, nombre(x));
  })(arbol, 0, null);
  return nodos;
}

/** Datos desde un nodo hasta la raíz. */
export function camino(nodos, dato) {
  const r = [];
  for (let n = String(dato); n !== null; n = nodos[n].padre) r.push(n);
  return r;
}

const alto = (x) => (x ? 1 + Math.max(alto(x[1]), alto(x[2])) : -1);
/** Un árbol con el factor de equilibrio de cada nodo; los que pasan de 1 o −1 van en `malas`. */
export function conFactores(arbol, mas = {}) {
  const fichas = {};
  (function ir(x) { if (x) { fichas[x[0]] = alto(x[1]) - alto(x[2]); ir(x[1]); ir(x[2]); } })(arbol);
  return { arbol, compania: 'orden', fichas, malas: Object.keys(fichas).filter((d) => Math.abs(fichas[d]) > 1), ...mas };
}

/** Fichas 1, 2, 3… sobre los nodos, en el orden en que se visitan. */
export const numerar = (orden) => Object.fromEntries(orden.map((n, i) => [n, i + 1]));

const ANCHO = 88;
const FONDO = 50;
const ALTO = 34;
const PISO = 128; // distancia en pantalla entre niveles
const DURACION = 800;
const [, SEN] = proyectar(1, 0);

const NS = 'http://www.w3.org/2000/svg';
const grupo = (clase, padre) => {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', clase);
  padre.append(g);
  return g;
};
const n1 = (n) => n.toFixed(1);

/**
 * Escena de un árbol visto de frente: la raíz arriba y las ramas hacia abajo.
 *
 * Estado:
 *   arbol       [dato, izquierdo, derecho] o null
 *   activo?     dato o lista de datos resaltados
 *   via?        nodos cuya rama hacia el padre se resalta
 *   baja?       nodos cuya rama hacia el padre se dibuja punteada
 *   fichas?     { dato: texto corto } sobre el nodo
 *   malas?      nodos cuya ficha va en rojo
 *   punteros?   { nombre: dato }
 *   nulos?      nodos a los que se les dibujan los hijos que faltan
 */
export function crearEscenaArbol(svg, leccion = {}) {
  svg.innerHTML = piso();
  const capaRamas = grupo('ramas', svg);
  const capaNodos = grupo('bloques', svg);
  const capaSenales = grupo('senales', svg);
  const nodos = new Map();
  const ramas = new Map();
  const faltantes = new Map();
  const senales = new Map();
  let cancelar = null;
  let cerrar = null;
  let paso = 76;

  function encuadrar({ columnas = leccion.columnas ?? 9, filas = leccion.filas ?? 4 } = {}) {
    paso = columnas > 7 ? 76 : 88;
    marco = { ancho: Math.max((columnas - 1) * paso + 190, 620), filas };
  }
  let marco;
  encuadrar();
  /** Un árbol más hondo de lo previsto agranda el cuadro; si la raíz queda a la derecha, deja libre la esquina del dibujo. */
  function enmarcar(niveles, raizX) {
    const filas = Math.max(marco.filas, niveles);
    const techo = raizX > marco.ancho * 0.12 ? 240 : 112;
    svg.setAttribute('viewBox', `${-marco.ancho / 2} ${-techo} ${marco.ancho} ${(filas - 1) * PISO + 114 + techo}`);
  }

  function crearNodo(dato) {
    const nodo = grupo('bloque', capaNodos);
    const c = caja(ANCHO, FONDO, ALTO);
    // El origen del grupo es el centro de la cara de arriba.
    const [dx, dy] = proyectar(ANCHO / 2, FONDO / 2, ALTO);
    nodo.innerHTML = `<g transform="translate(${n1(-dx)} ${n1(-dy)})"><path class="cara arriba" d="${c.arriba}"/><path class="cara izquierda" d="${c.izquierda}"/><path class="cara derecha" d="${c.derecha}"/>
      <text text-anchor="middle" transform="${sobreCaraIzquierda(ANCHO / 2, FONDO, ALTO / 2 - 6)}"></text></g>`;
    nodo.querySelector('text').textContent = dato;
    return nodo;
  }
  const crearRama = () => {
    const nodo = document.createElementNS(NS, 'path');
    nodo.setAttribute('class', 'rama');
    capaRamas.append(nodo);
    return nodo;
  };
  const crearNulo = () => {
    const nodo = grupo('nulo', capaRamas);
    nodo.innerHTML = '<path class="rama"/><rect x="-23" y="-13" width="46" height="24" rx="6"/><text y="4" text-anchor="middle">null</text>';
    return nodo;
  };
  const crearFicha = () => {
    const nodo = grupo('ficha', capaSenales);
    nodo.innerHTML = '<rect y="-13" height="26" rx="13"/><text y="5.5" text-anchor="middle"></text>';
    return nodo;
  };
  const crearPuntero = (nombre) => {
    const nodo = grupo('puntero', capaSenales);
    const w = nombre.length * 9.4 + 18;
    nodo.innerHTML = `<line y1="-20"/><circle r="4"/><rect x="${-w / 2}" y="-45" width="${w}" height="25" rx="7"/><text y="-27" text-anchor="middle"></text>`;
    nodo.querySelector('text').textContent = nombre;
    return nodo;
  };

  const mover = (e) => { e.nodo.setAttribute('transform', `translate(${n1(e.v[0])} ${n1(e.v[1])})`); e.nodo.style.opacity = e.o; };
  // La rama sale de debajo del padre y entra por la cara de arriba del hijo.
  const BAJO = (FONDO + ANCHO) / 2 * SEN + 6;
  const trazo = (e) => { e.nodo.setAttribute('d', `M${n1(e.v[0])} ${n1(e.v[1] + BAJO)}L${n1(e.v[2])} ${n1(e.v[3] - 8)}`); e.nodo.style.opacity = e.o; };
  const colgar = (e) => { mover(e); e.nodo.firstChild.setAttribute('d', `M${n1(e.v[2] - e.v[0])} ${n1(e.v[3] - e.v[1])}L0 -13`); };

  function terminar() {
    cancelar?.();
    cancelar = null;
    cerrar?.();
    cerrar = null;
  }

  function mostrar(estado, { animar = true } = {}) {
    terminar();
    const m = medir(estado.arbol);
    const datos = Object.keys(m).sort((a, b) => m[a].nivel - m[b].nivel || m[a].puesto - m[b].puesto);
    const medio = (datos.length - 1) / 2;
    const lugar = (d) => [(m[d].puesto - medio) * paso, m[d].nivel * PISO];
    enmarcar(Math.max(0, ...datos.map((d) => m[d].nivel)) + 1, datos.length ? lugar(datos[0])[0] : 0);
    const [via, baja, malas] = [estado.via, estado.baja, estado.malas].map((l) => (l ?? []).map(String));
    const cambios = [];
    /** Lleva cada elemento a su meta; los nuevos aparecen y los que sobran se van. */
    const llevar = (mapa, metas, crear, pintar, nace) => {
      for (const [clave, meta] of metas) {
        let e = mapa.get(clave);
        if (!e) { e = { nodo: crear(clave, meta), v: nace(meta.v), o: 0 }; mapa.set(clave, e); }
        meta.vestir?.(e.nodo);
        cambios.push({ e, pintar, desde: e.v, hasta: meta.v, o0: e.o, o1: 1 });
      }
      for (const [clave, e] of mapa) if (!metas.has(clave)) cambios.push({ e, pintar, desde: e.v, hasta: e.v, o0: e.o, o1: 0, quitar: () => { e.nodo.remove(); mapa.delete(clave); } });
    };

    const activos = [estado.activo ?? []].flat().map(String);
    llevar(nodos, new Map(datos.map((d) => [d, { v: lugar(d), vestir: (g) => g.classList.toggle('activo', activos.includes(d)) }])), crearNodo, mover, ([x, y]) => [x, y - 50]);
    for (const d of datos) capaNodos.append(nodos.get(d).nodo);

    llevar(ramas, new Map(datos.filter((d) => m[d].padre !== null).map((d) => [d, {
      v: [...lugar(m[d].padre), ...lugar(d)],
      vestir: (g) => { g.classList.toggle('viva', via.includes(d)); g.classList.toggle('baja', baja.includes(d)); },
    }])), crearRama, trazo, (v) => [v[0], v[1], v[0], v[1] + 40]);

    const nulos = (estado.nulos ?? []).flatMap((d) => ['izquierdo', 'derecho'].filter((l) => m[d][l] === null).map((l) => {
      const [x, y] = lugar(d);
      const s = l === 'izquierdo' ? -1 : 1;
      return [`${d}.${l}`, { v: [x + s * 38, y + 84, x + s * 16, y + BAJO] }];
    }));
    llevar(faltantes, new Map(nulos), crearNulo, colgar, (v) => v);

    const fichas = Object.entries(estado.fichas ?? {}).map(([d, t]) => {
      const w = Math.max(26, String(t).length * 9 + 14);
      return [`ficha.${d}`, { v: lugar(d), vestir(g) { const [r, x] = g.children; r.setAttribute('x', -w / 2); r.setAttribute('width', w); x.textContent = String(t).replace(/^-/, '−'); g.classList.toggle('mal', malas.includes(d)); } }];
    });
    const apilados = {};
    const punteros = Object.entries(estado.punteros ?? {}).filter(([, d]) => d !== null).map(([nombre, d]) => {
      const nivel = apilados[d] ?? 0;
      apilados[d] = nivel + 1;
      const [x, y] = lugar(d);
      return [`puntero.${nombre}`, { v: [x, y - nivel * 27 - (d in (estado.fichas ?? {}) ? 10 : 0)], vestir: (g) => g.classList.toggle('nueva', nivel > 0 || d in (estado.fichas ?? {})) }];
    });
    llevar(senales, new Map([...fichas, ...punteros]), (clave) => (clave.startsWith('ficha.') ? crearFicha() : crearPuntero(clave.slice(8))), mover, ([x, y]) => [x, y - 14]);

    const poner = (k) => {
      for (const c of cambios) {
        c.e.v = c.desde.map((n, i) => mezclar(n, c.hasta[i], k));
        c.e.o = mezclar(c.o0, c.o1, k);
        c.pintar(c.e);
      }
    };
    cerrar = () => { poner(1); for (const c of cambios) c.quitar?.(); };
    if (!animar) return terminar();
    cancelar = reproducir(DURACION, (ms) => { if (ms >= DURACION) terminar(); else poner(suave(ms / DURACION)); });
  }
  return { mostrar, terminar, encuadrar };
}

export function describirArbol(e) {
  const m = medir(e.arbol);
  const datos = Object.keys(m).sort((a, b) => m[a].nivel - m[b].nivel || m[a].puesto - m[b].puesto);
  const hijos = (d) => [m[d].izquierdo, m[d].derecho].filter((x) => x !== null).join(' y ');
  return [
    datos.length ? `Árbol con raíz ${datos[0]}` : 'Árbol vacío',
    ...datos.filter(hijos).map((d) => `${d} tiene debajo a ${hijos(d)}`),
    ...Object.entries(e.punteros ?? {}).filter(([, d]) => d !== null).map(([n, d]) => `${n} señala ${d}`),
    e.salida?.length && `visitados: ${e.salida.join(', ')}`,
    e.aviso,
  ].filter(Boolean).join('. ');
}

/** La llave como se imprime: los equipos a la izquierda y la final a la derecha. */
export function pintarLlave(svg, e) {
  const m = medir(e.arbol);
  const datos = Object.keys(m);
  const hondo = Math.max(0, ...datos.map((d) => m[d].nivel));
  const x = (d) => 134 - m[d].nivel * (112 / Math.max(1, hondo));
  const y = (d) => 32 + (m[d].puesto + 0.5) * (74 / datos.length);
  const activos = [e.activo ?? []].flat();
  svg.innerHTML = `${datos.filter((d) => m[d].padre !== null).map((d) => `<path class="a-linea" d="M${n1(x(d))} ${n1(y(d))}H${n1(x(m[d].padre))}V${n1(y(m[d].padre))}"/>`).join('')}
    ${datos.map((d) => `<circle class="a-punto${activos.includes(d) ? ' activo' : ''}" cx="${n1(x(d))}" cy="${n1(y(d))}" r="${activos.includes(d) ? 6 : 4}"/>`).join('')}
    <text x="77" y="18" text-anchor="middle">${activos.length ? activos.join(', ').slice(0, 24) : 'Campeonato'}</text>`;
  svg.setAttribute('aria-label', `Llave del campeonato con ${datos.length} casillas`);
}

/** Una columna de cajas con nombres. La última llamada va arriba; en la cola, el frente. */
function pintarColumna(svg, titulo, nombres, vacio, resaltada) {
  const alto = Math.min(17, 82 / Math.max(1, nombres.length));
  svg.innerHTML = `<text x="77" y="16" text-anchor="middle">${nombres.length ? titulo : vacio}</text>${nombres.map((n, i) => {
    const y = 106 - (nombres.length - i) * alto;
    return `<rect class="a-caja${i === resaltada ? ' activo' : ''}" x="34" y="${n1(y)}" width="86" height="${n1(alto)}"/><text x="77" y="${n1(y + alto / 2 + 4)}" text-anchor="middle">${n}</text>`;
  }).join('')}`;
  svg.setAttribute('aria-label', nombres.length ? `${titulo}: ${nombres.join(', ')}` : vacio);
}
export const pintarLlamadas = (svg, { pila = [] }) => pintarColumna(svg, 'Activa arriba', [...pila].reverse(), 'Sin llamadas', 0);
export const pintarEspera = (svg, { cola = [] }) => pintarColumna(svg, 'Sale el de arriba', cola, 'Cola vacía', 0);

/** Los datos en inorden: en un árbol de búsqueda siempre quedan de menor a mayor. */
export function pintarOrden(svg, e) {
  const datos = Object.entries(medir(e.arbol)).sort(([, a], [, b]) => a.puesto - b.puesto).map(([d]) => d);
  const activos = [e.activo ?? []].flat().map(String);
  const w = Math.min(24, 142 / Math.max(1, datos.length));
  const x0 = 77 - (datos.length * w) / 2;
  svg.innerHTML = `<text x="77" y="28" text-anchor="middle">${datos.length ? 'De menor a mayor' : 'Árbol vacío'}</text>${datos.map((d, i) => `<rect class="a-caja${activos.includes(d) ? ' activo' : ''}" x="${n1(x0 + i * w)}" y="48" width="${n1(w)}" height="26"/><text x="${n1(x0 + (i + 0.5) * w)}" y="65" text-anchor="middle">${d}</text>`).join('')}`;
  svg.setAttribute('aria-label', datos.length ? `Datos en orden: ${datos.join(', ')}` : 'Árbol vacío');
}
