// Solo aparece en la vista previa: permite comparar paletas y órdenes de las
// ventanas antes de decidir. El sitio publicado usa DISENO.
export const DISENO = { paleta: 'menta', orden: 'texto' };

const PALETAS = [['menta', 'Menta'], ['indigo', 'Índigo'], ['ambar', 'Ámbar']];
const ORDENES = [['texto', '1. Texto y código'], ['codigo', '2. Código y texto'], ['centro', '3. Gráfico a la derecha']];

export function Comparador({ diseno, onCambio }) {
  const grupo = (nombre, clave, opciones) => (
    <div role="group" aria-label={nombre}><strong>{nombre}</strong>
      {opciones.map(([id, n]) => <button key={id} data-muestra={id} onClick={() => onCambio({ ...diseno, [clave]: id })} aria-pressed={diseno[clave] === id}>{n}</button>)}
    </div>
  );
  return <div className="comparador">{grupo('Color', 'paleta', PALETAS)}{grupo('Orden', 'orden', ORDENES)}</div>;
}
