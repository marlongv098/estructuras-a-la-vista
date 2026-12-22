import { useEffect, useRef, useState } from 'react';
import { buscarLineas, colorear } from '../codigo.js';

export const Linea = ({ texto }) => <code dangerouslySetInnerHTML={{ __html: colorear(texto) || ' ' }} />;

export function Codigo({ titulo, java, pseudocodigo, marcas }) {
  const [lenguaje, poner] = useState('java');
  const caja = useRef(null);
  const esJava = lenguaje === 'java';
  const lineas = esJava ? java : pseudocodigo;
  const marcadas = new Set(esJava ? marcas[0].flatMap((f) => buscarLineas(java, f)) : marcas[1].map((n) => n - 1));
  useEffect(() => {
    const primera = caja.current.querySelector('.marcada');
    if (primera) caja.current.scrollTop = Math.max(0, primera.offsetTop - 54);
  }, [marcas, lenguaje]);
  return (
    <section className="tarjeta codigo" aria-label="Código">
      <div className="tarjeta-cabeza">
        <h2>{titulo}</h2>
        <div className="conmutador" role="group" aria-label="Lenguaje">
          {[['java', 'Java'], ['pseudo', 'Pseudocódigo']].map(([id, n]) => <button key={id} onClick={() => poner(id)} aria-pressed={lenguaje === id}>{n}</button>)}
        </div>
      </div>
      <ol className={`lineas numeradas${marcadas.size ? ' con-marca' : ''}`} ref={caja} tabIndex="0" aria-label={esJava ? 'Código Java' : 'Pseudocódigo'}>
        {lineas.map((l, i) => <li key={i} className={marcadas.has(i) ? 'marcada' : undefined}><Linea texto={l} /></li>)}
      </ol>
    </section>
  );
}
