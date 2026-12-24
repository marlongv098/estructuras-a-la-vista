import { Derecha, Izquierda } from './Iconos.jsx';

/** «addFirst: después, mover la cabeza» → la operación va aparte, como etiqueta. */
const separar = (titulo) => {
  const [, operacion, resto] = titulo.match(/^(\w+): (.+)$/) ?? [];
  return operacion ? [operacion, resto[0].toUpperCase() + resto.slice(1)] : [null, titulo];
};

export function TextoPaso({ leccion, paso, onSiguiente, onAnterior }) {
  const actual = leccion.pasos[paso];
  const otro = leccion.pasos[paso + 1];
  const [operacion, titulo] = separar(actual.titulo);
  return (
    <section className="tarjeta texto" aria-label="Explicación">
      <div aria-live="polite">
        <p className="cuenta">Paso {paso + 1} / {leccion.pasos.length}{operacion && <span className="etiqueta">{operacion}</span>}</p>
        <h2>{titulo}</h2>
        {actual.texto.map((t) => <p key={t} dangerouslySetInnerHTML={{ __html: t }} />)}
        {actual.tabla && <table className="resumen">
          <thead><tr>{actual.tabla[0].map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>{actual.tabla.slice(1).map((f) => <tr key={f[0]}>{f.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table>}
      </div>
      <div className="botones">
        <button id="anterior" onClick={onAnterior} disabled={paso === 0}><Izquierda />Atrás</button>
        <button id="siguiente" className="principal" onClick={onSiguiente}><span>{otro ? `Sigue: ${separar(otro.titulo)[1]}` : 'Ir a la práctica'}</span><Derecha /></button>
      </div>
    </section>
  );
}
