import { anchoPuntero, crearBloque, crearFicha, grupo, mover, pintarColumna, pintarEspera, pintarLlamadas, vestirFicha } from './arbol.js';
import { piso } from './piso.js';
import { crearTransicion } from './transicion.js';

/** El campus que acompaña el capítulo: siete edificios y ocho senderos. */
export const LUGAR = ['Portería', 'Biblioteca', 'Cafetería', 'Auditorio', 'Laboratorio', 'Gimnasio', 'Coliseo'];
export const V = LUGAR.length;
export const SENDEROS = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6]];
export const MINUTOS = [2, 4, 7, 3, 8, 2, 1, 9];
export const UNA_VIA = [[0, 1], [0, 2], [1, 3], [3, 2], [2, 4], [4, 5], [5, 3], [5, 6]];

export const mismaArista = ([a, b], [c, d]) => (a === c && b === d) || (a === d && b === c);
export const sin = (aristas, quitar) => aristas.filter((x) => !quitar.some((q) => mismaArista(x, q)));
/** Vecinos de v, de menor a mayor: el orden en que los da GrafoMatriz. */
export const vecinosDe = (aristas, v, dirigido = false) => aristas
  .flatMap(([a, b]) => (a === v ? [b] : !dirigido && b === v ? [a] : [])).sort((x, y) => x - y);

/* Lo que se guarda en memoria, como tabla. `on` y `mira` son [fila, columna] y número de fila. */
const celda = (t, on = false, mira = false) => ({ t: String(t), on, mira });
const vertices = LUGAR.map((_, i) => String(i));
const esta = (celdas, i, j) => celdas.some(([a, b]) => a === i && b === j);
export function tablaMatriz(aristas, { dirigido = false, pesos, on = [], mira } = {}) {
  const valor = (i, j) => {
    const k = aristas.findIndex(([a, b]) => (a === i && b === j) || (!dirigido && a === j && b === i));
    return pesos ? pesos[k] ?? '–' : Number(k >= 0);
  };
  return { titulo: 'matriz', columnas: vertices, filas: vertices.map((r, i) => ({ rotulo: r, celdas: vertices.map((_, j) => ({ ...celda(valor(i, j), esta(on, i, j), i === mira), cero: [0, '–'].includes(valor(i, j)) })) })) };
}
/** `listas` permite mostrar lo que de verdad dejó el código, en su orden. */
export function tablaListas(listas, { on = [], mira } = {}) {
  return { titulo: 'listas', columnas: [], filas: listas.map((l, i) => ({ rotulo: vertices[i], celdas: l.map((w) => celda(w, esta(on, i, w), i === mira)) })) };
}
export const listasDe = (aristas, dirigido) => vertices.map((_, v) => vecinosDe(aristas, v, dirigido));
/** Arreglos con una casilla por vértice: { nombre: valores }. */
export const tablaArreglos = (arreglos, { on = [], mira } = {}) => ({ arreglos, on, mira });

/** Desde aquí un número representa «no se llega». */
export const LEJOS = 1000000;
export const comoDistancia = (d) => (d >= LEJOS ? '∞' : d);
/** Matriz de Floyd-Warshall, con la fila y la columna de k resaltadas. */
export const tablaDistancias = (matriz, { on = [], k } = {}) => ({
  titulo: 'distancia', columnas: vertices, filas: matriz.map((fila, i) => ({ rotulo: vertices[i], celdas: fila.map((d, j) => ({ ...celda(comoDistancia(d), esta(on, i, j), i === k || j === k), cero: d >= LEJOS })) })),
});

/** Un arreglo por columna si va al lado del grafo, o por fila si va debajo. */
function acomodar(tabla, debajo) {
  if (!tabla.arreglos) return { ...tabla, ancho: 36, margen: 24 };
  const nombres = Object.keys(tabla.arreglos);
  const de = (n, v) => celda(tabla.arreglos[n][v], tabla.on.includes(v), tabla.mira === v);
  return debajo
    ? { columnas: vertices, filas: nombres.map((n) => ({ rotulo: n, celdas: vertices.map((_, v) => de(n, v)) })), ancho: 48, margen: 108 }
    : { columnas: nombres, filas: vertices.map((r, v) => ({ rotulo: r, celdas: nombres.map((n) => de(n, v)) })), ancho: 104, margen: 24 };
}
const FILA = 31;
function escribirTabla(t) {
  const y0 = t.titulo ? 22 : 0;
  const x = (j) => t.margen + (j + 0.5) * t.ancho;
  return `${t.titulo ? `<text class="titulo" x="${t.margen}" y="8">${t.titulo}</text>` : ''}
    ${t.columnas.map((c, j) => `<text class="guia" x="${x(j)}" y="${y0 + 12}" text-anchor="middle">${c}</text>`).join('')}
    ${t.filas.map((f, i) => {
    const y = y0 + 20 + i * FILA;
    return `<text class="guia" x="${t.margen - 9}" y="${y + 21}" text-anchor="end">${f.rotulo}</text>${f.celdas.map((c, j) => `<rect class="${[c.on ? 'on' : c.mira ? 'mira' : '', c.cero ? 'cero' : ''].join(' ')}" x="${x(j) - t.ancho / 2}" y="${y}" width="${t.ancho}" height="${FILA}"/><text x="${x(j)}" y="${y + 21}" text-anchor="middle">${c.t}</text>`).join('')}`;
  }).join('')}`;
}
const medidaTabla = (t) => [t.margen + Math.max(4, t.columnas.length, ...t.filas.map((f) => f.celdas.length)) * t.ancho, (t.titulo ? 22 : 0) + 20 + t.filas.length * FILA];

const PISO = 112;
const LADO = 116;
const BLOQUE = { ancho: 112, fondo: 30, alto: 25 };
const TAPA = 12; // lo que un bloque tapa más por debajo que por encima de su centro
const DURACION = 700;
const n1 = (n) => n.toFixed(1);
/** Los edificios, en filas según cuántos senderos los separan de la Portería. */
const CAPA = [0, 1, 1, 2, 2, 3, 4];
const COLUMNA = [0, -1, 1, -1, 1, 0, 0];
const lugar = (v) => [COLUMNA[v] * LADO, CAPA[v] * PISO];

const crearVia = (capa) => {
  const nodo = grupo('', capa);
  nodo.innerHTML = '<path class="via"/><g class="punta"><path d="M13 0L-9 -11L-4 0L-9 11Z"/></g><g class="peso"><rect x="-15" y="-13" width="30" height="26" rx="7"/><text y="5.5" text-anchor="middle"></text></g>';
  return nodo;
};
/** v = [x1, y1, x2, y2] */
const tender = ({ nodo, v: [x1, y1, x2, y2], o }) => {
  nodo.children[0].setAttribute('d', `M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`);
  // La flecha y el peso van en la mitad de lo que se alcanza a ver.
  const t = 0.5 + (y1 === y2 ? 0 : TAPA / (y2 - y1));
  const medio = `translate(${n1(x1 + (x2 - x1) * t)} ${n1(y1 + (y2 - y1) * t)})`;
  nodo.children[1].setAttribute('transform', `${medio} rotate(${n1(Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI)})`);
  nodo.children[2].setAttribute('transform', medio);
  nodo.style.opacity = o;
};
const crearSenal = (nombre, capa) => {
  const nodo = grupo('puntero', capa);
  const w = anchoPuntero(nombre);
  nodo.innerHTML = `<rect x="${-w / 2}" y="-13" width="${w}" height="25" rx="7"/><text y="5" text-anchor="middle"></text>`;
  nodo.lastChild.textContent = nombre;
  return nodo;
};

/**
 * Escena de un grafo por capas, con la memoria al lado o debajo según el espacio.
 *
 * Estado:
 *   aristas     [[a, b]]            dirigido?  true: cada arista es una flecha de a hacia b
 *   cerradas?   aristas que ya no están, punteadas
 *   pesos?      un número por arista
 *   activo?     vértices resaltados  visto?     vértices ya visitados
 *   descartadas? aristas que el algoritmo dejó por fuera, punteadas pero con su peso
 *   via?        aristas resaltadas   arbol?     aristas por las que se avanzó
 *   fichas?     { vértice: texto }   punteros?  { nombre: vértice }
 *   capas?      true: rotula las filas con su distancia a la Portería
 *   tabla?      tablaMatriz, tablaListas o tablaArreglos
 */
export function crearEscenaGrafo(svg) {
  svg.innerHTML = piso();
  const [capaFilas, capaVias, capaBloques, capaSenales, capaTabla] = ['capas', 'vias', 'bloques', 'senales', 'memoria'].map((c) => grupo(c, svg));
  capaFilas.innerHTML = Array.from({ length: Math.max(...CAPA) + 1 }, (_, d) => `<g class="capa"><line x1="-212" x2="212" y1="${d * PISO}" y2="${d * PISO}"/><text x="-246" y="${d * PISO + 5}">a ${d}</text></g>`).join('');
  const [vias, bloques, senales] = [new Map(), new Map(), new Map()];
  const { terminar, empezar, llevar, correr } = crearTransicion(DURACION);
  let ultimo = null;

  function enmarcar() {
    if (!ultimo) return;
    const { width, height } = svg.getBoundingClientRect();
    const debajo = width < height * 1.15;
    const alto = CAPA.at(-1) * PISO + 74;
    if (!ultimo.tabla) {
      capaTabla.innerHTML = '';
      svg.setAttribute('viewBox', `-252 -72 ${debajo ? 504 : 760} ${alto + 72}`);
      return;
    }
    const t = acomodar(ultimo.tabla, debajo);
    const [w, h] = medidaTabla(t);
    capaTabla.innerHTML = escribirTabla(t);
    // Al lado, la tabla queda más abajo que el dibujo de la esquina.
    const [x, y] = debajo ? [-w / 2, alto + 12] : [252, Math.max(96, (alto - h) / 2 + 40)];
    capaTabla.setAttribute('transform', `translate(${n1(x)} ${n1(y)})`);
    svg.setAttribute('viewBox', debajo ? `-252 -72 504 ${n1(alto + h + 96)}` : `-252 -72 ${n1(Math.max(760, 520 + w))} ${n1(Math.max(alto, y + h + 14) + 72)}`);
  }
  const vigia = new ResizeObserver(enmarcar);
  vigia.observe(svg);

  function mostrar(estado, { animar = true } = {}) {
    empezar();
    ultimo = estado;
    svg.classList.toggle('alto', Boolean(estado.tabla && !estado.tabla.arreglos)); // en celular, siete filas piden más espacio
    enmarcar();
    const { aristas, cerradas = [], via = [], arbol = [], descartadas = [], visto = [], fichas = {}, punteros = {}, dirigido = false } = estado;
    const activos = [estado.activo ?? []].flat();
    const tiene = (l, x) => l.some((y) => mismaArista(x, y));
    capaFilas.style.opacity = estado.capas ? 1 : 0;

    // Una flecha que cambia de sentido es otra pieza.
    const metas = [...aristas, ...cerradas].map((x, i) => [x.join(dirigido ? '>' : '-'), {
      v: [...lugar(x[0]), ...lugar(x[1])],
      vestir(g) {
        const cerrada = i >= aristas.length;
        g.children[0].setAttribute('class', `via${cerrada ? ' cerrada' : tiene(descartadas, x) ? ` cerrada${tiene(via, x) ? ' viva' : ''}` : tiene(via, x) ? ' viva' : tiene(arbol, x) ? ' arbol' : ''}`);
        g.children[1].style.display = dirigido && !cerrada ? '' : 'none';
        g.children[2].style.display = estado.pesos && !cerrada ? '' : 'none';
        g.children[2].lastChild.textContent = estado.pesos?.[i] ?? '';
      },
    }]);
    llevar(vias, new Map(metas), () => crearVia(capaVias), tender, (v) => [v[0], v[1], v[0], v[1]]);
    llevar(bloques, new Map(LUGAR.map((_, v) => [v, {
      v: lugar(v),
      vestir: (g) => { g.classList.toggle('activo', activos.includes(v)); g.classList.toggle('visto', visto.includes(v)); },
    }])), (v) => crearBloque(`${v} ${LUGAR[v]}`, capaBloques, BLOQUE), mover, (v) => v);

    const juntos = {};
    llevar(senales, new Map([
      ...Object.entries(fichas).map(([v, t]) => [`ficha.${v}`, { v: lugar(v), vestir: vestirFicha(t, false) }]),
      // Los nombres van por fuera del grafo: a la izquierda, salvo en la columna derecha.
      ...Object.entries(punteros).filter(([, v]) => v >= 0).map(([nombre, v]) => {
        juntos[v] = (juntos[v] ?? -1) + 1;
        const [x, y] = lugar(v);
        return [`puntero.${nombre}`, { v: [x + (COLUMNA[v] > 0 ? 1 : -1) * (74 + anchoPuntero(nombre) / 2), y - 4 + juntos[v] * 28] }];
      }),
    ]), (clave) => (clave.startsWith('ficha.') ? crearFicha(capaSenales) : crearSenal(clave.slice(8), capaSenales)), mover, (v) => v);
    correr(animar);
  }
  return { mostrar, terminar() { vigia.disconnect(); terminar(); }, encuadrar() {} };
}

const nombres = (l) => l.map((v) => LUGAR[v]);
export function describirGrafo(e) {
  return [
    e.aristas.length
      ? `Grafo ${e.dirigido ? 'dirigido' : 'no dirigido'}. ${e.aristas.map(([a, b], i) => `${LUGAR[a]} ${e.dirigido ? 'hacia' : 'con'} ${LUGAR[b]}${e.pesos ? `, ${e.pesos[i]} minutos` : ''}`).join('; ')}`
      : 'Siete edificios sin senderos',
    e.cerradas?.length && `cerrados: ${e.cerradas.map((x) => nombres(x).join(' con ')).join('; ')}`,
    ...Object.entries(e.punteros ?? {}).filter(([, v]) => v >= 0).map(([n, v]) => `${n} es ${LUGAR[v]}`),
    e.visto?.length && `visitados: ${nombres(e.visto).join(', ')}`,
    e.descartadas?.length && `descartados: ${e.descartadas.map((x) => nombres(x).join(' con ')).join('; ')}`,
    e.candidatos?.length && `en la cola: ${e.candidatos.join(', ')}`,
    e.tabla?.titulo === 'distancia' && `distancias por filas: ${e.tabla.filas.map((f) => `${f.rotulo}: ${f.celdas.map((c) => (c.t === '∞' ? 'infinito' : c.t)).join(', ')}`).join('; ')}`,
    ...Object.entries(e.tabla?.arreglos ?? {}).map(([n, l]) => `${n}: ${l.join(', ')}`),
    e.aviso,
  ].filter(Boolean).join('. ');
}

export const pintarColaGrafo = (svg, { cola = [] }) => pintarEspera(svg, { cola: nombres(cola) });
export const pintarCandidatos = (svg, { candidatos = [] }) => pintarEspera(svg, { cola: candidatos });
export const pintarPorRevisar = (svg, { candidatos = [] }) => pintarColumna(svg, 'Sigue la de arriba', candidatos, 'Ninguna', 0);
export const pintarPilaGrafo = (svg, { pila = [] }) => pintarLlamadas(svg, { pila: nombres(pila) });

/** El campus como en el plano, sin ordenar por capas. Es el mismo grafo. */
const PLANO = [[16, 78], [46, 44], [52, 94], [80, 66], [104, 94], [124, 62], [138, 34]];
export function pintarPlano(svg, e) {
  const marcados = [e.activo ?? [], e.visto ?? []].flat();
  svg.innerHTML = `<text x="66" y="18" text-anchor="middle">Campus</text>${e.aristas.map(([a, b]) => `<path class="a-linea" d="M${PLANO[a].join(' ')}L${PLANO[b].join(' ')}"/>`).join('')}
    ${PLANO.map(([x, y], v) => `<circle class="a-punto${marcados.includes(v) ? ' activo' : ''}" cx="${x}" cy="${y}" r="8"/><text x="${x}" y="${y + 4}" text-anchor="middle">${v}</text>`).join('')}`;
  svg.setAttribute('aria-label', `Plano del campus con ${e.aristas.length} senderos`);
}
