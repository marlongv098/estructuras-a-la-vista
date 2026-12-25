import { useState } from 'react';
import fuente from '../../coq/Logica.v?raw';
import estados from '../anexo/coqEstados.json';
import { leerCoq, porResolver, previoDe } from '../anexo/coq.js';
import { COQ_EN_LINEA } from '../anexo/logicaCoq.js';
import { colorearCoq } from '../codigo.js';

const libro = leerCoq(fuente);
const teorema = (nombre) => libro.teoremas.find((x) => x.nombre === nombre);
const Lineas = ({ lineas, desde = 0, actual }) => lineas.map((l, i) => <li key={i} className={desde + i === actual ? 'marcada' : undefined}><code dangerouslySetInnerHTML={{ __html: colorearCoq(l) || ' ' }} /></li>);

export const DefinicionCoq = ({ nombres }) => (
  <ol className="lineas problema" tabIndex="0" aria-label="Definiciones en Coq"><Lineas lineas={libro.definiciones.filter((d) => nombres.includes(d.nombre)).flatMap((d) => d.texto.split('\n'))} /></ol>
);

function Estado({ e }) {
  if (e.faltan === 0) return <p><strong>Demostración completa.</strong> No quedan metas.</p>;
  if (e.parte) return <p><strong>Esta parte está lista.</strong> Sigue la próxima.</p>;
  return (
    <dl>
      <div><dt>Supuestos</dt><dd>{e.supuestos.length ? e.supuestos.map((s) => <code key={s}>{s}</code>) : 'Ninguno'}</dd></div>
      <div><dt>Meta</dt><dd><code className="meta-coq">{e.meta}</code>{e.faltan > 1 && <small>Quedan {e.faltan} metas. Esta es la primera.</small>}</dd></div>
    </dl>
  );
}

/** Demostración que se recorre línea por línea, con lo que responde Coq en cada una. */
export function PasosCoq({ nombre }) {
  const { enunciado, pasos } = teorema(nombre);
  const [i, ir] = useState(0);
  return (
    <div className="figura pasos-coq">
      <ol className="lineas" tabIndex="0" aria-label="Demostración en Coq">
        <Lineas lineas={enunciado} /><Lineas lineas={pasos} actual={i} /><Lineas lineas={['Qed.']} />
      </ol>
      <div className="mando-coq">
        <button onClick={() => ir(i - 1)} disabled={i === 0}>Anterior</button>
        <span>Paso {i + 1} de {pasos.length}</span>
        <button onClick={() => ir(i + 1)} disabled={i === pasos.length - 1}>Siguiente</button>
      </div>
      <div className="estado-coq" aria-live="polite"><Estado e={estados[nombre][i]} /></div>
    </div>
  );
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch { /* sin permiso: se intenta de la otra forma */ }
  const caja = Object.assign(document.createElement('textarea'), { value: texto });
  document.body.append(caja);
  caja.select();
  const bien = document.execCommand('copy');
  caja.remove();
  return bien;
}

/** Enunciado por resolver, con un botón que copia todo lo que Coq necesita. */
export function RetoCoq({ nombres }) {
  const [aviso, avisar] = useState('');
  const lineas = nombres.flatMap((n, i) => [...(i ? [''] : []), ...porResolver(teorema(n))]);
  const previo = previoDe(libro, nombres);
  return (
    <>
      {previo && <details><summary>Ver lo que va antes</summary><ol className="lineas problema" tabIndex="0" aria-label="Definiciones y teoremas previos"><Lineas lineas={previo.split('\n')} /></ol></details>}
      <ol className="lineas problema" tabIndex="0" aria-label="Enunciado en Coq"><Lineas lineas={lineas} /></ol>
      <p className="acciones-coq">
        <button onClick={async () => avisar(await copiar(`${[previo, lineas.join('\n')].filter(Boolean).join('\n\n')}\n`) ? 'Copiado. Cambia Admitted por Qed al terminar.' : 'No se pudo copiar. Selecciona el código y cópialo.')}>Copiar ejercicio</button>
        <a href={COQ_EN_LINEA} target="_blank" rel="noreferrer">Abrir Coq en línea</a>
        <span role="status">{aviso}</span>
      </p>
    </>
  );
}
