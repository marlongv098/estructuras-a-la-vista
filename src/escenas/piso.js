import { proyectar, sobreCaraIzquierda } from '../motor/proyeccion.js';

const GROSOR = 30;
const RADIO = 26;
const p = (x, y, z = 0) => proyectar(x, y, z).map((n) => n.toFixed(1)).join(' ');

/** Fondo de una escena: la cuadrícula del piso, que se desvanece, y las texturas. */
export function piso() {
  const lineas = [];
  for (let i = -900; i <= 1500; i += 48) lineas.push(`M${p(i, -900)}L${p(i, 1300)}M${p(-900, i)}L${p(1500, i)}`);
  return `<defs>
    <pattern id="puntos" width="9" height="9" patternUnits="userSpaceOnUse"><rect class="puntos-fondo" width="9" height="9"/><circle class="puntos-punto" cx="4.5" cy="4.5" r="1.7"/></pattern>
    <radialGradient id="niebla"><stop offset="0.35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="cerca" maskUnits="userSpaceOnUse" x="-900" y="-700" width="2200" height="1700"><ellipse cx="170" cy="130" rx="640" ry="420" fill="url(#niebla)"/></mask>
  </defs><path class="cuadricula" mask="url(#cerca)" d="${lineas.join('')}"/>`;
}

/** Losa con esquinas redondeadas sobre la que descansa la estructura. */
export function losa({ x0, y0, x1, y1 }, rotulo) {
  const r = RADIO;
  const cara = (z) => `M${p(x0 + r, y0, z)}L${p(x1 - r, y0, z)}Q${p(x1, y0, z)} ${p(x1, y0 + r, z)}L${p(x1, y1 - r, z)}Q${p(x1, y1, z)} ${p(x1 - r, y1, z)}L${p(x0 + r, y1, z)}Q${p(x0, y1, z)} ${p(x0, y1 - r, z)}L${p(x0, y0 + r, z)}Q${p(x0, y0, z)} ${p(x0 + r, y0, z)}Z`;
  const m = r * 0.27; // punto de la esquina que queda más afuera en la pantalla
  const lado = (a, b) => `M${p(...a)}L${p(...b)}L${p(...b, -GROSOR)}L${p(...a, -GROSOR)}Z`;
  const frente = [x1 - m, y1 - m];
  return `<path class="l-lado" d="${cara(-GROSOR)}"/><path class="l-lado" d="${lado([x0 + m, y1 - m], frente)}"/>
    <path class="l-lado" d="${lado(frente, [x1 - m, y0 + m])}"/>
    <path class="l-trama" d="M${p(...frente)}Q${p(x1, y1 - m)} ${p(x1, y1 - r)}L${p(x1, y0 + r)}Q${p(x1, y0 + m)} ${p(x1 - m, y0 + m)}L${p(x1 - m, y0 + m, -GROSOR)}Q${p(x1, y0 + m, -GROSOR)} ${p(x1, y0 + r, -GROSOR)}L${p(x1, y1 - r, -GROSOR)}Q${p(x1, y1 - m, -GROSOR)} ${p(...frente, -GROSOR)}Z"/>
    <path class="l-arriba" d="${cara(0)}"/>
    <text class="l-rotulo" text-anchor="middle" transform="${sobreCaraIzquierda((x0 + x1) / 2, y1, -GROSOR / 2 - 6)}">${rotulo}</text>`;
}
