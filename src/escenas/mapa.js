import { recorrer } from './lista.js';

// Mapa de la ruta: cada parada tiene un lugar fijo y la línea sigue el orden
// que resulta de recorrer la lista desde la cabeza.
export const PARADAS = {
  Portal: [20, 88],
  Terminal: [36, 34],
  Parque: [74, 66],
  Museo: [104, 26],
  Estadio: [130, 84],
};

export function pintarMapa(svg, estado) {
  const orden = recorrer(estado);
  const tramos = orden.slice(1).map((b, i) => {
    const [x1, y1] = PARADAS[orden[i]];
    const [x2, y2] = PARADAS[b];
    const giro = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return `<path class="m-ruta" d="M${x1} ${y1}L${x2} ${y2}"/><path class="m-punta" transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${giro})" d="M6 0L-4 -5V5Z"/>`;
  }).join('');
  const paradas = Object.keys(estado.nodos).map((n) => {
    const [x, y] = PARADAS[n];
    return `<circle class="m-parada${orden.includes(n) ? '' : ' fuera'}" cx="${x}" cy="${y}" r="5.5"/><text x="${x}" y="${y > 50 ? y + 18 : y - 10}" text-anchor="middle">${n}</text>`;
  }).join('');
  svg.innerHTML = `<path class="m-calle" d="M0 50H154M56 0V112M118 0V112"/>${tramos}${paradas}`;
  svg.setAttribute('aria-label', orden.length ? `Ruta del bus: ${orden.join(', ')}` : 'Ruta sin paradas');
}
