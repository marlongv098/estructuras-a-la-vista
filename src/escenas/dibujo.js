// El dibujo que se arma con las acciones apiladas. Cada parte se pinta en el
// orden en que se apiló, como en un programa de dibujo.
export const PARTES = {
  Pared: '<rect class="p-pared" x="42" y="58" width="60" height="46"/>',
  Techo: '<path class="p-techo" d="M34 60L72 28L110 60Z"/>',
  Puerta: '<rect class="p-puerta" x="63" y="76" width="18" height="28"/>',
  Sol: '<circle class="p-sol" cx="126" cy="24" r="12"/>',
  Árbol: '<path class="p-tronco" d="M125 104V84"/><circle class="p-arbol" cx="125" cy="74" r="14"/>',
};

export function pintarDibujo(svg, elementos) {
  svg.innerHTML = `<path class="p-suelo" d="M8 104H146"/>${elementos.map((e) => PARTES[e]).join('')}`;
  svg.setAttribute('aria-label', elementos.length ? `Dibujo con: ${elementos.join(', ')}` : 'Dibujo en blanco');
}

/** Fórmula que se está revisando, con cada paréntesis en su puesto. */
export function pintarFormula(svg, { formula }) {
  svg.innerHTML = `<path class="p-suelo" d="M14 74H140"/><text class="p-formula" x="77" y="62" text-anchor="middle">${formula.join('')}</text>`;
  svg.setAttribute('aria-label', `Fórmula: ${formula.join(' ')}`);
}
