const CAPACIDAD = 6;

/** Estado de una cola circular: `pedidos` en orden de llegada desde la casilla `frente`. */
export function cola(frente, pedidos, mas = {}) {
  const casillas = Array.from({ length: CAPACIDAD }, () => []);
  pedidos.forEach((clave, i) => casillas[(frente + i) % CAPACIDAD].push({ clave }));
  const llena = pedidos.length === CAPACIDAD;
  return {
    tablas: [{ nombre: 'COLA CIRCULAR', largo: 0, bandeja: true, casillas }],
    marcas: { frente, ...(llena ? {} : { libre: (frente + pedidos.length) % CAPACIDAD }) },
    vars: { frente, tamano: pedidos.length },
    ...mas,
  };
}

/** Pedidos en orden de atención. */
export const enOrden = ({ tablas: [{ casillas }], marcas }) => (
  casillas.flatMap((_, i) => casillas[(marcas.frente + i) % casillas.length].map((x) => x.clave))
);

export function describirCola(e) {
  const orden = enOrden(e);
  return [
    orden.length ? `Cola, del frente al final: ${orden.join(', ')}` : 'Cola vacía',
    `frente en la casilla ${e.marcas.frente}`,
    e.salio && `acaba de salir ${e.salio}`,
    e.aviso,
  ].filter(Boolean).join('. ');
}

/** La fila de la cafetería: quien está junto al mostrador es el siguiente. */
export function pintarCafeteria(svg, e) {
  const orden = enOrden(e);
  const persona = (i) => {
    const x = 50 + i * 17.5;
    return `<path class="q-persona${i ? '' : ' primera'}" d="M${x - 7} 100V80a7 7 0 0 1 14 0V100Z"/><circle class="q-persona${i ? '' : ' primera'}" cx="${x}" cy="64" r="6"/>`;
  };
  svg.innerHTML = `<path class="p-suelo" d="M4 100H150"/><path class="q-mostrador" d="M8 70H34V100H8Z"/><path class="q-taza" d="M14 58H26V68H14Z"/>
    <text x="77" y="26" text-anchor="middle">${orden.length ? `Sigue: ${orden[0]}` : 'Nadie en la fila'}</text>${orden.map((_, i) => persona(i)).join('')}`;
  svg.setAttribute('aria-label', orden.length ? `Fila de la cafetería: ${orden.join(', ')}` : 'Cafetería sin fila');
}
