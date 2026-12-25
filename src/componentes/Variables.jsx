import { ESCENAS } from '../escenas/index.js';

/** Valor de cada variable en el momento que muestra el diagrama. */
export function Variables({ tipo, estado }) {
  const pares = ESCENAS[tipo].variables(estado);
  return (
    <section className="tarjeta variables" aria-label="Variables">
      <h2>Variables</h2>
      {pares.length
        ? <dl>{pares.map(([n, v]) => <div key={n}><dt><code>{n}</code></dt><dd className={v === 'null' ? 'nula' : undefined}>{v}</dd></div>)}</dl>
        : <p>{['arbol', 'monticulo', 'grafo'].includes(tipo) ? 'En este paso no hay variables del método.' : 'La lista está vacía.'}</p>}
    </section>
  );
}
