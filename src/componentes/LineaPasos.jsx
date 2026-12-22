import { useEffect, useRef } from 'react';
import { Visto } from './Iconos.jsx';

/** Línea de pasos bajo el diagrama. Sirve para la lección y para los ejercicios. */
export function LineaPasos({ titulo, pasos, actual, onIr, teclas }) {
  const lista = useRef(null);
  useEffect(() => {
    // Centra el paso actual sin mover la página.
    const caja = lista.current;
    const li = caja.children[actual];
    caja.scrollTo({ left: li.offsetLeft - (caja.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' });
  }, [actual]);
  return (
    <div className="tira">
      <p className="tira-cabeza"><strong>{titulo}</strong>{teclas && <span className="teclas"><kbd>←</kbd><kbd>→</kbd> para avanzar</span>}<span>{actual + 1} de {pasos.length}</span></p>
      <ol className="pasos" ref={lista}>
        {pasos.map((p, i) => (
          <li key={p.titulo} className={i < actual ? 'antes' : ''}>
            <button onClick={() => onIr(i)} aria-current={i === actual ? 'step' : undefined}><span className="bola">{p.listo ? <Visto /> : i + 1}</span><span className="rotulo-paso">{p.titulo}</span></button>
          </li>
        ))}
      </ol>
    </div>
  );
}
