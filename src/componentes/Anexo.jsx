import 'katex/dist/katex.min.css';
import '../anexo.css';
import { useEffect, useRef, useState } from 'react';
import { anexo } from '../anexo/index.js';
import { aHtml } from '../anexo/formato.js';
import { extraerMetodo, limpiarJava } from '../codigo.js';
import { usePreferencia } from '../preferencia.js';
import { Linea } from './Codigo.jsx';
import { DefinicionCoq, PasosCoq, RetoCoq } from './Coq.jsx';
import { Encabezado, MODOS_ANEXO } from './Encabezado.jsx';
import { FIGURAS } from './FigurasAnexo.jsx';
import { Indice } from './Indice.jsx';

const fuentes = import.meta.glob('../../java/src/main/java/anexo/*.java', { query: '?raw', import: 'default', eager: true });
const metodo = ([clase, nombre]) => extraerMetodo(limpiarJava(fuentes[`../../java/src/main/java/anexo/${clase}.java`]).split('\n'), nombre);

const Html = ({ de: Etiqueta = 'p', t, ...mas }) => <Etiqueta {...mas} dangerouslySetInnerHTML={{ __html: aHtml(t) }} />;
const Codigo = ({ lineas }) => <ol className="lineas problema" tabIndex="0" aria-label="Código Java">{lineas.map((l, i) => <li key={i}><Linea texto={l} /></li>)}</ol>;

function Bloque({ b }) {
  if (typeof b === 'string') return b.startsWith('$$') ? <Html de="div" className="formula" t={b} /> : <Html t={b} />;
  if (b.def) return <div className="def"><strong>{b.def}</strong><Html t={b.texto} /></div>;
  if (b.lista) return <ul>{b.lista.map((x) => <Html de="li" key={x} t={x} />)}</ul>;
  if (b.java) return <Codigo lineas={metodo(b.java)} />;
  if (b.coq) return <PasosCoq nombre={b.coq} />;
  if (b.coqDefinicion) return <DefinicionCoq nombres={b.coqDefinicion} />;
  if (b.codigo) return <Codigo lineas={b.codigo} />;
  if (b.figura) { const Figura = FIGURAS[b.figura]; return <div className="figura"><Figura /></div>; }
  const [cabeza, ...filas] = b.tabla;
  return (
    <div className="tabla-ancha" tabIndex="0" role="group" aria-label="Tabla">
      <table className="resumen">
        <thead><tr>{cabeza.map((c, i) => <Html de="th" key={i} scope="col" t={c} />)}</tr></thead>
        <tbody>{filas.map((f, k) => <tr key={k}>{f.map((c, i) => <Html de="td" key={i} t={c} />)}</tr>)}</tbody>
      </table>
    </div>
  );
}
const Bloques = ({ lista }) => lista.map((b, i) => <Bloque key={i} b={b} />);

function Ejercicio({ n, x }) {
  return (
    <li className="ejercicio-anexo" id={`ejercicio-${n}`}>
      <h3>Ejercicio {n}</h3>
      <Html t={x.e} />
      {x.codigo && <Codigo lineas={x.codigo} />}
      {x.java && <Codigo lineas={metodo(x.java)} />}
      {x.coq && <RetoCoq nombres={x.coq} />}
      {x.pista && <details><summary>Ver una pista</summary><Html t={x.pista} /></details>}
      <details className="solucion"><summary>Ver la solución</summary><Bloques lista={x.s} /></details>
    </li>
  );
}

function Teoria({ s }) {
  return (
    <>
      <Html className="entrada" t={s.intro} />
      {s.temas.map((x) => <section key={x.id} id={`${s.id}-${x.id}`}><h2>{x.titulo}</h2><Bloques lista={x.bloques} /></section>)}
      <p className="sigue-anexo"><a href={`#${s.id}-ejercicios`}>Ir a los ejercicios de {s.corto}</a></p>
    </>
  );
}

function Practica({ s }) {
  let n = 0;
  const sigue = anexo[anexo.indexOf(s) + 1];
  return (
    <>
      <p className="entrada">Intenta cada uno antes de abrir la solución.</p>
      {s.ejercicios.map((g, i) => (
        <section key={g.grupo} id={`${s.id}-e${i + 1}`}><h2>{g.grupo}</h2><ol>{g.lista.map((x) => { n += 1; return <Ejercicio key={n} n={n} x={x} />; })}</ol></section>
      ))}
      {sigue && <p className="sigue-anexo"><a href={`#${sigue.id}`}>Siguiente: {sigue.numero} {sigue.titulo}</a></p>}
    </>
  );
}

/** Una sección del anexo: se lee de corrido, con su teoría y sus ejercicios en vistas aparte. */
export function Anexo({ seccion: s, fin }) {
  const [tema, ponerTema] = usePreferencia('tema', 'oscuro');
  const [leidas] = usePreferencia('leidas', []);
  const [menu, ponerMenu] = useState(false);
  const pagina = useRef(null);
  const enEjercicios = fin === 'ejercicios' || /^e\d+$/.test(fin);
  const partes = enEjercicios ? s.ejercicios.map((g, i) => [`e${i + 1}`, g.grupo]) : s.temas.map((x) => [x.id, x.titulo]);

  useEffect(() => { document.documentElement.dataset.tema = tema; }, [tema]);
  useEffect(() => {
    document.title = `${s.numero} ${s.corto} · Estructuras a la vista`;
    ponerMenu(false);
    const parte = document.getElementById(`${s.id}-${fin}`);
    if (parte) parte.scrollIntoView();
    else { pagina.current.scrollTop = 0; scrollTo(0, 0); }
  }, [s, fin]);

  return (
    <div className="libro">
      <Encabezado modos={MODOS_ANEXO} modo={enEjercicios ? 'ejercicios' : 'leccion'} onModo={(m) => { location.hash = m === 'leccion' ? s.id : `${s.id}-ejercicios`; }} tema={tema} onTema={() => ponerTema(tema === 'oscuro' ? 'claro' : 'oscuro')} menu={menu} onMenu={() => ponerMenu(!menu)} />
      <main className="hoja-anexo">
        <Indice actual={s} leidas={leidas} abierto={menu} />
        <article className="tarjeta anexo" ref={pagina} key={`${s.id}-${enEjercicios}`} tabIndex="-1">
          <p className="numero-anexo"><strong>{s.numero}</strong> Anexo A. Fundamentos</p>
          <h1>{s.titulo}{enEjercicios && ': ejercicios'}</h1>
          {enEjercicios ? <Practica s={s} /> : <Teoria s={s} />}
        </article>
        <aside className="columna lado-anexo">
          <nav className="tarjeta" aria-label="En esta página"><h2>En esta página</h2><ol>{partes.map(([id, n]) => <li key={id}><a href={`#${s.id}-${id}`} aria-current={fin === id ? 'location' : undefined}>{n}</a></li>)}</ol></nav>
          <section className="tarjeta"><h2>Dónde se usa</h2><ul>{s.usa.map(([n, id, por]) => <li key={id}><a href={`#${id}-1`}>{n}</a><Html de="span" t={por} /></li>)}</ul></section>
        </aside>
      </main>
    </div>
  );
}
