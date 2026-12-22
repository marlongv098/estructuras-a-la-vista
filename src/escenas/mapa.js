import { recorrer, regreso } from './lista.js';

// Dibujos pequeños que acompañan a la lista. Los tres se calculan recorriendo
// el estado, así que muestran lo que de verdad quedó enlazado.

const giro = ([x1, y1], [x2, y2]) => Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;

// Mapa de la ruta: cada parada tiene un lugar fijo.
export const PARADAS = {
  Portal: [20, 88],
  Terminal: [36, 34],
  Parque: [74, 66],
  Museo: [104, 26],
  Estadio: [130, 84],
};
export function pintarMapa(svg, estado) {
  const orden = recorrer(estado);
  const vuelve = regreso(estado);
  const tramo = (a, b, clase = '') => {
    const [p, q] = [PARADAS[a], PARADAS[b]];
    return `<path class="m-ruta ${clase}" d="M${p.join(' ')}L${q.join(' ')}"/><path class="m-punta ${clase}" transform="translate(${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2}) rotate(${giro(p, q)})" d="M6 0L-4 -5V5Z"/>`;
  };
  const tramos = orden.slice(1).map((b, i) => tramo(orden[i], b)).join('') + (vuelve && vuelve !== orden.at(-1) ? tramo(orden.at(-1), vuelve, 'mal') : '');
  const paradas = Object.keys(estado.nodos).map((n) => {
    const [x, y] = PARADAS[n];
    return `<circle class="m-parada${orden.includes(n) ? '' : ' fuera'}" cx="${x}" cy="${y}" r="5.5"/><text x="${x}" y="${y > 50 ? y + 18 : y - 10}" text-anchor="middle">${n}</text>`;
  }).join('');
  svg.innerHTML = `<path class="m-calle" d="M0 50H154M56 0V112M118 0V112"/>${tramos}${paradas}`;
  svg.setAttribute('aria-label', orden.length ? `Ruta del bus: ${orden.join(', ')}${vuelve ? `, y vuelve a ${vuelve} sin terminar` : ''}` : 'Ruta sin paradas');
}

// Mesa de juego: fichas alrededor de una mesa, en orden de turno.
export const FICHAS = { Rojo: '#d8432f', Azul: '#1f49d6', Verde: '#2f9350', Ámbar: '#f2b20f', Lila: '#a77be0', Gris: '#8d8d92' };
export function pintarMesa(svg, estado) {
  const orden = recorrer(estado);
  const lugar = (i) => {
    const t = -Math.PI / 2 + i * 2 * Math.PI / orden.length;
    return [77 + 42 * Math.cos(t), 57 + 40 * Math.sin(t)];
  };
  const fichas = orden.map((n, i) => {
    const [x, y] = lugar(i);
    return `<circle cx="${x}" cy="${y}" r="${i ? 8 : 11}" style="fill:${FICHAS[n]}"/>`;
  }).join('');
  svg.innerHTML = `<circle class="mesa" cx="77" cy="57" r="27"/><path class="m-punta" transform="translate(77 57)" d="M-7 -4A9 9 0 1 1 -4 8L-6 4A5 5 0 1 0 -3 -1L-1 2L-11 4L-10 -7Z"/>${fichas}`;
  svg.setAttribute('aria-label', orden.length ? `Orden de juego: ${orden.join(', ')}. Juega ${orden[0]}` : 'Mesa sin jugadores');
}

// Horario: los minutos de salida, en el orden en que quedaron enlazados.
export function pintarHorario(svg, estado) {
  const orden = recorrer(estado).map((n) => estado.nodos[n].texto ?? n);
  svg.innerHTML = '<path class="h-barra" d="M0 0H154V26H0Z"/><text class="h-titulo" x="10" y="18">Salidas</text>'
    + orden.map((t, i) => `<text x="${12 + (i % 3) * 48}" y="${52 + Math.floor(i / 3) * 26}">6:${t.padStart(2, '0')}</text>`).join('');
  svg.setAttribute('aria-label', orden.length ? `Salidas a las 6 y ${orden.join(', ')} minutos` : 'Horario vacío');
}

export const COMPANIAS = {
  mapa: { pie: 'El mapa', pintar: pintarMapa },
  mesa: { pie: 'La mesa', pintar: pintarMesa },
  horario: { pie: 'El horario', pintar: pintarHorario },
};
