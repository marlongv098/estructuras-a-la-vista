import { caja, proyectar, sobreCaraIzquierda } from '../motor/proyeccion.js';
import { losa, piso } from './piso.js';
import { mezclar, reproducir, suave } from '../motor/animacion.js';

const NORMAL = { paso: 84, casilla: [70, 62, 16], bloque: [62, 52, 34], salto: 114, letra: 21, indice: 14 };
const DENSO = { paso: 66, casilla: [58, 50, 16], bloque: [52, 44, 32], salto: 88, letra: 27, indice: 19 };
const MARGEN = 30; // de la losa alrededor de las casillas
const SEPARACION = 54; // entre dos tablas
const VUELO = 74; // altura a la que espera un código que todavía no entra
const SALIDA = 140; // qué tan atrás queda el bloque que sale
const DURACION = 800;
const NS = 'http://www.w3.org/2000/svg';
const idDe = (x) => x.id ?? x.clave;
const punto = (p) => p.map((n) => n.toFixed(2)).join(' ');

/**
 * Escena de una tabla hash: una fila de casillas, con cada código encima de la
 * suya o en cadenas que salen hacia el frente.
 *
 * Estado:
 *   tablas:   [{ nombre, largo, borradas?, casillas: [[{ clave, valor?, id? }]] }]
 *             largo = nodos que caben al frente; 0 si el código va en la casilla.
 *             `id` distingue dos bloques con la misma clave; si falta, es la clave.
 *             `bandeja` reserva lugar para el bloque que sale.
 *             Un null dentro de una cadena deja su lugar vacío.
 *   fuera?:   { clave, en: [tabla, casilla] }   código que espera sobre una casilla
 *   mira?:    [[tabla, casilla]]                casillas que se revisan
 *   saltos?:  [casilla]                         recorrido del sondeo en la tabla 0
 *   cuenta?:  { texto, en: [tabla, casilla] }
 *   marcas?:  { nombre: casilla }               etiquetas sobre casillas de la tabla 0
 *   salio?:   clave                             bloque que acaba de salir, fuera de la losa
 *   aviso?:   texto
 *   punteros?: { nombre: id }   activo?: id   vars?: { nombre: valor }
 */
export function crearEscenaTabla(svg) {
  let piezas = new Map();
  let cancelar = null;
  let cerrar = null;
  let forma = '';
  let capas = {};

  /** Medidas y lugar de cada tabla según su tamaño. */
  function plano({ tablas }) {
    const m = tablas.length > 1 || tablas.some((t) => t.casillas.length > 7) ? DENSO : NORMAL;
    let y = 0;
    const filas = tablas.map((t) => {
      const alto = t.largo ? m.casilla[1] + m.salto * t.largo : m.casilla[1] + 14;
      const f = { y0: y, borde: { x0: -MARGEN, y0: y - MARGEN, x1: (t.casillas.length - 1) * m.paso + m.casilla[0] + MARGEN, y1: y + alto + MARGEN } };
      y += alto + 2 * MARGEN + SEPARACION;
      return f;
    });
    return { m, filas };
  }

  function preparar(estado, { m, filas }) {
    const nueva = JSON.stringify(estado.tablas.map((t) => [t.nombre, t.largo, t.casillas.length]));
    if (nueva === forma) return;
    forma = nueva;
    piezas = new Map();
    svg.innerHTML = piso();
    capas = Object.fromEntries(['losa', 'bloques', 'flechas', 'punteros'].map((c) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', c);
      svg.append(g);
      return [c, g];
    }));
    capas.losa.innerHTML = filas.map((f, t) => losa(f.borde, estado.tablas[t].nombre)).join('');
    const izquierda = Math.min(...filas.map((f) => proyectar(f.borde.x0, f.borde.y1)[0]), estado.tablas.some((t) => t.bandeja) ? proyectar(-SALIDA, m.bloque[1])[0] : 0) - 26;
    const derecha = Math.max(...filas.map((f) => proyectar(f.borde.x1, f.borde.y0)[0])) + 26;
    const abajo = Math.max(...filas.map((f) => proyectar(f.borde.x1, f.borde.y1)[1])) + 46;
    const arriba = 150;
    svg.setAttribute('viewBox', [izquierda, -arriba, derecha - izquierda, abajo + arriba].map((n) => n.toFixed(0)).join(' '));
    svg.classList.toggle('ancha', m === DENSO);
  }

  const crear = (capa, clase, html) => {
    const nodo = document.createElementNS(NS, 'g');
    nodo.setAttribute('class', clase);
    nodo.innerHTML = html;
    capas[capa].append(nodo);
    return nodo;
  };
  const cubo = ([w, d, h], arriba = '') => {
    const c = caja(w, d, h);
    return `<path class="cara arriba" d="${c.arriba}"/>${arriba}<path class="cara izquierda" d="${c.izquierda}"/><path class="cara derecha" d="${c.derecha}"/>`;
  };
  const etiqueta = (texto) => {
    const w = texto.length * 9.6 + 20;
    return `<line y1="-20" y2="4"/><circle cy="4" r="4"/><rect x="${-w / 2}" y="-46" width="${w}" height="27" rx="7"/><text y="-27" text-anchor="middle">${texto}</text>`;
  };

  /** Todo lo que debe verse, con su lugar: { clave: { capa, v, html, clase, pintar } } */
  function metas(estado, { m, filas }) {
    const salida = new Map();
    const lugares = new Map();
    const xDe = (i) => i * m.paso;
    const [bw, bd, bh] = m.bloque;
    const letraDe = (clave) => (String(clave).length > 3 ? m.letra * 0.85 : m.letra);
    const [cw, cd, ch] = m.casilla;
    const centrar = (cw - bw) / 2;
    const miradas = new Set((estado.mira ?? []).map(String));

    const bloque = ({ clave, valor, id = clave }, [x, y, z]) => {
      lugares.set(id, { x, y, z });
      const conValor = valor !== undefined;
      const celda = conValor ? `<path class="celda" d="M${[[bw * 0.54, 0], [bw, 0], [bw, bd], [bw * 0.54, bd]].map(([a, b]) => punto(proyectar(a, b, bh))).join('L')}Z"/>` : '';
      const [vx, vy] = proyectar(bw * 0.77, bd / 2, bh);
      const escritoValor = conValor ? `<text class="valor" text-anchor="middle" x="${vx}" y="${vy + 6}">${valor}</text>` : '';
      salida.set(`b${id}`, {
        capa: 'bloques', v: [x, y, z], fondo: x + y + z * 0.9, clase: `bloque${id === estado.activo ? ' activo' : ''}`,
        html: `${cubo(m.bloque, celda)}<text style="font-size:${letraDe(clave)}px" text-anchor="middle" transform="${sobreCaraIzquierda(bw / 2, bd, bh / 2 - m.letra * 0.33)}">${clave}</text>${escritoValor}`,
      });
    };

    estado.tablas.forEach((t, k) => {
      const { y0 } = filas[k];
      t.casillas.forEach((cadena, i) => {
        const borrada = t.borradas?.includes(i);
        const [tx, ty] = proyectar(cw / 2, cd / 2, ch);
        salida.set(`c${k}.${i}`, {
          capa: 'bloques', v: [xDe(i), y0, 0], fondo: xDe(i) + y0, clase: `bloque casilla-base${miradas.has(`${k},${i}`) ? ' mirada' : ''}`,
          html: `${cubo(m.casilla)}${borrada ? `<text class="borrada" text-anchor="middle" x="${tx}" y="${ty + 9}">✕</text>` : ''}<text style="font-size:${m.indice}px" text-anchor="middle" transform="${sobreCaraIzquierda(cw * (t.largo ? 0.74 : 0.5), cd, ch / 2 - m.indice * 0.33)}">${i}</text>`,
        });
        cadena.forEach((x, j) => {
          if (!x) return;
          bloque(x, t.largo ? [xDe(i) + centrar, y0 + cd + m.salto * (j + 1) - bd, 0] : [xDe(i) + centrar, y0 + (cd - bd) / 2, ch]);
        });
      });
    });
    if (estado.salio) bloque({ clave: estado.salio }, [-SALIDA, (cd - bd) / 2, 0]);
    if (estado.fuera) {
      const [k, i] = estado.fuera.en;
      const ocupada = !estado.tablas[k].largo && estado.tablas[k].casillas[i].length;
      bloque(estado.fuera, [xDe(i) + centrar, filas[k].y0 + (cd - bd) / 2, ch + VUELO + (ocupada ? bh - 10 : -20)]);
      salida.get(`b${estado.fuera.clave}`).fondo += 200;
    }

    // Flechas de las cadenas: de la casilla al primero y de cada nodo al que sigue.
    const flecha = (clave, puntos, nueva) => salida.set(clave, { capa: 'flechas', v: puntos.flat(), clase: `flecha${nueva ? ' nueva' : ''}`, flecha: true, html: '<polyline/><path d="M1 0L-11 -6V6Z"/>' });
    const alto = (p) => [p.x + bw * 0.42, p.y + 3, p.z + bh];
    const enlaces = estado.enlaces ?? estado.tablas.flatMap((t, k) => (t.largo ? t.casillas.flatMap((cadena, i) => cadena.flatMap((x, j) => (
      x && (j === 0 || cadena[j - 1]) ? [{ de: j ? idDe(cadena[j - 1]) : [k, i], a: idDe(x) }] : []
    ))) : []));
    for (const { de, a, nueva } of enlaces) {
      const o = Array.isArray(de) ? { x: xDe(de[1]) + centrar, y: filas[de[0]].y0 + cd - bd } : lugares.get(de);
      flecha(`f${de}`, [[o.x + bw * 0.42, o.y + bd + 2, 2], alto(lugares.get(a))], nueva);
    }
    const saltos = estado.saltos ?? [];
    saltos.slice(1).forEach((b, k) => {
      const a = saltos[k];
      const y = filas[0].y0 + cd;
      const frente = y + (b > a ? 26 : 34);
      flecha(`s${k}`, [[xDe(a) + cw * 0.55, y + 5, 0], [xDe(a) + cw * 0.55, frente, 0], [xDe(b) + cw * 0.3, frente, 0], [xDe(b) + cw * 0.3, y + 6, 0]], true);
    });

        if (estado.cuenta) {
      const [k, i] = estado.cuenta.en;
      const espera = estado.fuera && String(estado.fuera.en) === String(estado.cuenta.en);
      const z = espera ? lugares.get(estado.fuera.clave).z + bh : ch + (!estado.tablas[k].largo && estado.tablas[k].casillas[i].length ? bh : 0);
      salida.set(`q${estado.cuenta.texto}`, { capa: 'punteros', v: [xDe(i) + cw / 2, filas[k].y0 + cd / 2, z], clase: 'puntero auxiliar', html: etiqueta(estado.cuenta.texto) });
    }
    const sobre = new Map();
    for (const [nombre, i] of Object.entries(estado.marcas ?? {})) {
      const nivel = sobre.get(i) ?? 0;
      sobre.set(i, nivel + 1);
      const z = ch + (estado.tablas[0].casillas[i].length ? bh : 0) + nivel * 30;
      salida.set(`m${nombre}`, { capa: 'punteros', v: [xDe(i) + cw / 2, cd * 0.35, z], clase: `puntero${nombre === 'libre' ? ' auxiliar' : ''}${nivel ? ' nueva' : ''}`, html: etiqueta(nombre) });
    }
    if (estado.salio) salida.set('salio', { capa: 'punteros', v: [-SALIDA + bw / 2, cd / 2, bh], clase: 'puntero auxiliar', html: etiqueta('salió') });
    if (estado.aviso) {
      const w = estado.aviso.length * 10.8 + 36;
      const { borde } = filas[0];
      const x = proyectar(borde.x0, borde.y1)[0] + w / 2;
      const y = proyectar(borde.x1, borde.y1)[1];
      salida.set(`a${estado.aviso}`, { capa: 'punteros', fijo: [x, y], v: [0, 0, 0], clase: 'aviso', html: `<rect x="${-w / 2}" y="-20" width="${w}" height="36" rx="8"/><text y="4" text-anchor="middle">${estado.aviso}</text>` });
    }
    for (const [nombre, clave] of Object.entries(estado.punteros ?? {})) {
      const p = lugares.get(clave);
      // Debajo del nodo: encima taparía el número del que está detrás.
      const w = nombre.length * 9.6 + 20;
      if (p) salida.set(`p${nombre}`, { capa: 'punteros', v: [p.x + bw, p.y + bd, p.z], clase: 'puntero', html: `<line y1="-3" y2="14"/><circle cy="-3" r="4"/><rect x="${-w / 2}" y="12" width="${w}" height="27" rx="7"/><text y="31" text-anchor="middle">${nombre}</text>` });
    }
    return salida;
  }

  function pintar(e) {
    e.nodo.style.opacity = e.o;
    if (!e.flecha) {
      e.nodo.setAttribute('transform', `translate(${punto(e.fijo ?? proyectar(...e.v))})`);
      return;
    }
    const puntos = Array.from({ length: e.v.length / 3 }, (_, i) => proyectar(...e.v.slice(i * 3, i * 3 + 3)));
    const [a, b] = puntos.slice(-2);
    const [linea, punta] = e.nodo.children;
    linea.setAttribute('points', puntos.map(punto).join(' '));
    punta.setAttribute('transform', `translate(${punto(b)}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI).toFixed(1)})`);
  }

  function terminar() {
    cancelar?.();
    cancelar = null;
    cerrar?.();
    cerrar = null;
  }

  function mostrar(estado, { animar = true } = {}) {
    terminar();
    const p = plano(estado);
    preparar(estado, p);
    const cambios = [];
    const finales = metas(estado, p);
    for (const [clave, meta] of finales) {
      let e = piezas.get(clave);
      if (!e) {
        const nace = meta.capa === 'bloques' && clave[0] === 'b' ? [meta.v[0], meta.v[1], meta.v[2] + 70] : meta.v;
        e = { nodo: crear(meta.capa, meta.clase, meta.html), v: nace, o: clave[0] === 'c' ? 1 : 0, html: meta.html };
        piezas.set(clave, e);
      }
      if (e.html !== meta.html) { e.nodo.innerHTML = meta.html; e.html = meta.html; }
      Object.assign(e, { flecha: meta.flecha, fijo: meta.fijo, fondo: meta.fondo });
      e.nodo.setAttribute('class', meta.clase);
      const viaja = clave[0] === 'b' && (e.v[0] !== meta.v[0] || e.v[1] !== meta.v[1]);
      cambios.push({ e, desde: e.v.length === meta.v.length ? e.v : meta.v, hasta: meta.v, o0: e.o, o1: 1, viaja });
    }
    for (const [clave, e] of piezas) {
      if (!finales.has(clave)) cambios.push({ e, desde: e.v, hasta: e.v, o0: e.o, o1: 0, quitar: () => { e.nodo.remove(); piezas.delete(clave); } });
    }
    // Se pinta de atrás hacia adelante.
    [...piezas.values()].filter((e) => e.fondo !== undefined).sort((a, b) => a.fondo - b.fondo).forEach((e) => capas.bloques.append(e.nodo));

    const poner = (k) => {
      for (const c of cambios) {
        c.e.v = c.desde.map((n, i) => mezclar(n, c.hasta[i], k));
        if (c.viaja) c.e.v[2] += Math.sin(Math.PI * k) * 80;
        c.e.o = mezclar(c.o0, c.o1, k);
        pintar(c.e);
      }
    };
    cerrar = () => { poner(1); for (const c of cambios) c.quitar?.(); };
    if (!animar) return terminar();
    cancelar = reproducir(DURACION, (ms) => {
      if (ms >= DURACION) terminar();
      else poner(suave(ms / DURACION));
    });
  }

  return { mostrar, terminar, encuadrar() {} };
}

/* Tablas para los estados de las lecciones. `valores` es { clave: valor }. */
const armar = (n, claves, valores, guardar) => {
  const casillas = Array.from({ length: n }, () => []);
  for (const clave of claves) guardar(casillas, clave % n, { clave, ...(valores ? { valor: valores[clave] } : {}) });
  return casillas;
};

export const encadenada = (nombre, n, claves, { largo = 3, valores, alInicio = false } = {}) => ({
  nombre, largo, casillas: armar(n, claves, valores, (c, i, x) => (alInicio ? c[i].unshift(x) : c[i].push(x))),
});

/** Un código por casilla; si la suya está ocupada, pasa a la siguiente libre. */
export const directa = (nombre, n, claves) => ({
  nombre, largo: 0,
  casillas: armar(n, claves, undefined, (c, i, x) => {
    let k = i;
    while (c[k].length) k = (k + 1) % n;
    c[k].push(x);
  }),
});

/** Copia una tabla directa sin un código y con su casilla marcada como borrada. */
export function borrar(tabla, clave) {
  const i = tabla.casillas.findIndex((c) => c[0]?.clave === clave);
  return { ...tabla, borradas: [...(tabla.borradas ?? []), i], casillas: tabla.casillas.map((c, k) => (k === i ? [] : c)) };
}

export function describirTabla(e) {
  const partes = e.tablas.map((t) => {
    const llenas = t.casillas.flatMap((c, i) => {
      const hay = c.filter(Boolean).map((x) => (x.valor === undefined ? x.clave : `${x.clave} con valor ${x.valor}`));
      return hay.length ? [`casilla ${i}: ${hay.join(', ')}`] : [];
    });
    return `${t.nombre.toLowerCase()} de ${t.casillas.length} casillas. ${llenas.join('. ') || 'Vacía'}`;
  });
  if (e.fuera) partes.push(`${e.fuera.clave} espera sobre la casilla ${e.fuera.en[1]}`);
  for (const [n, c] of Object.entries(e.punteros ?? {})) partes.push(`${n} señala ${c}`);
  return partes.join('. ');
}

/* Dibujos que acompañan a la tabla. */
export function pintarCasilleros(svg, e) {
  const t = e.tablas.at(-1);
  const n = t.casillas.length;
  const alto = n > 7 ? 43 : 82;
  const puerta = (i) => {
    const x = 9 + (i % 7) * 19.6;
    const y = 13 + Math.floor(i / 7) * (alto + 4);
    const hay = t.casillas[i].filter(Boolean).length;
    return `<rect class="k-puerta${hay ? ' ocupada' : ''}" x="${x}" y="${y}" width="17.5" height="${alto}" rx="1.5"/><text x="${x + 8.7}" y="${y + 13}" text-anchor="middle">${i}</text>${hay ? `<text x="${x + 8.7}" y="${y + alto - 8}" text-anchor="middle">${'●'.repeat(Math.min(hay, 3)).split('').map((p, k) => `<tspan x="${x + 8.7}" dy="${k ? -9 : 0}">${p}</tspan>`).join('')}</text>` : ''}`;
  };
  svg.innerHTML = `<path class="p-suelo" d="M4 106H150"/>${t.casillas.map((_, i) => puerta(i)).join('')}`;
  svg.setAttribute('aria-label', `Casilleros ocupados: ${t.casillas.flatMap((c, i) => (c.some(Boolean) ? [i] : [])).join(', ') || 'ninguno'}`);
}

export function pintarCuaderno(svg, e) {
  const filas = e.tablas.map((t) => t.casillas.flat().filter(Boolean).sort((a, b) => a.clave - b.clave));
  const nombres = e.tablas.map((t) => (t.nombre === 'ASISTENCIA' ? 'Vinieron' : 'Préstamos'));
  svg.innerHTML = `<path class="h-barra" d="M0 0H154V24H0Z"/><path class="k-raya" d="M70 24V112"/>${filas.map((f, k) => `<text class="h-titulo" x="${k ? 78 : 8}" y="17">${nombres[k]}</text>${f.map((x, i) => `<text x="${k ? 80 : 22}" y="${40 + i * 15}">${x.clave}${x.valor === undefined ? '' : ` · ${x.valor}`}</text>`).join('')}`).join('')}`;
  svg.setAttribute('aria-label', filas.map((f, k) => `${nombres[k]}: ${f.map((x) => (x.valor === undefined ? x.clave : `${x.clave}, ${x.valor}`)).join('; ') || 'nadie'}`).join('. '));
}
