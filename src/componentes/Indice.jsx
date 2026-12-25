import { useEffect, useState } from 'react';
import { anexo } from '../anexo/index.js';
import { libro } from '../libro.js';
import { secciones } from '../datos.js';
import { Angulo, Visto } from './Iconos.jsx';

export function Indice({ actual, leidas, abierto }) {
  const [desplegados, poner] = useState(() => new Set([actual.capitulo ?? 'anexo']));
  // Al llegar a otro capítulo, se despliega; los demás quedan como estaban.
  useEffect(() => poner((d) => (d.has(actual.capitulo ?? 'anexo') ? d : new Set([...d, actual.capitulo ?? 'anexo']))), [actual.capitulo]);
  const alternar = (i) => poner((d) => { const n = new Set(d); if (!n.delete(i)) n.add(i); return n; });

  return (
    <nav className={`indice${abierto ? ' abierto' : ''}`} id="indice" aria-label="Índice del libro">
      <p className="indice-titulo"><strong>Contenido</strong><span>{secciones.length} secciones</span></p>
      <ol>
        {libro.map((c, i) => {
          const suyas = secciones.filter((s) => s.capitulo === i);
          const listas = suyas.filter((s) => leidas.includes(s.leccion?.id)).length;
          return (
            <li key={c.titulo}>
              <button className="capitulo" onClick={() => alternar(i)} aria-expanded={desplegados.has(i)}>
                <Angulo /><span>{i + 1}. {c.titulo}</span><small>{listas}/{suyas.length}</small>
              </button>
              {desplegados.has(i) && (
                <ol className="ramas">
                  {suyas.map((s) => (
                    <li key={s.numero}>
                      {s.leccion
                        ? <a href={`#${s.leccion.id}-1`} aria-current={s === actual ? 'page' : undefined}><span>{s.numero}</span>{s.titulo}{leidas.includes(s.leccion.id) && <Visto />}</a>
                        : <span className="pendiente"><span>{s.numero}</span>{s.titulo}<small>pronto</small></span>}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
        <li>
          <button className="capitulo" onClick={() => alternar('anexo')} aria-expanded={desplegados.has('anexo')}>
            <Angulo /><span>Anexo A. Fundamentos</span>
          </button>
          {desplegados.has('anexo') && (
            <ol className="ramas">
              {anexo.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-current={s === actual ? 'page' : undefined}><span>{s.numero}</span>{s.titulo}</a></li>)}
            </ol>
          )}
        </li>
      </ol>
      <div className="avance-libro">
        <strong>Avance</strong>
        <progress max={secciones.length} value={leidas.length} aria-label="Secciones leídas" />
        <span>{leidas.length} / {secciones.length}</span>
      </div>
      <p className="nota">Código, textos y dibujos propios. Inspirado en <a href="https://byte-sized-algorithms.vercel.app/">Algo Lab</a>, de Dilum Sanjaya.</p>
    </nav>
  );
}
