import { useState } from 'react';
import { formula } from '../anexo/formato.js';
import { FRUTAS, ordenHashSet } from '../anexo/hash.js';

const F = ({ t }) => <span dangerouslySetInnerHTML={{ __html: formula(t) }} />;
const Fichas = ({ rotulo, opciones, valor, onCambio }) => (
  <div className="fichas" role="group" aria-label={rotulo}>
    {opciones.map(([id, texto]) => <button key={id} aria-pressed={id === valor} onClick={() => onCambio(id)}>{texto}</button>)}
  </div>
);

/* A.1: tabla de verdad */
const CONECTIVOS = [[String.raw`\neg p`, (p) => !p], [String.raw`p \land q`, (p, q) => p && q], [String.raw`p \lor q`, (p, q) => p || q], [String.raw`p \oplus q`, (p, q) => p !== q], [String.raw`p \to q`, (p, q) => !p || q], [String.raw`p \leftrightarrow q`, (p, q) => p === q]];
const FILAS = [[true, true], [true, false], [false, true], [false, false]];
const vf = (x) => (x ? 'V' : 'F');
function Verdad() {
  const [cual, ponerCual] = useState(4);
  const [fila, ponerFila] = useState(1);
  const [nombre, operar] = CONECTIVOS[cual];
  const [p, q] = FILAS[fila];
  return (
    <>
      <Fichas rotulo="Conectivo" opciones={CONECTIVOS.map(([n], i) => [i, <F t={n} />])} valor={cual} onCambio={ponerCual} />
      <Fichas rotulo="Fila" opciones={FILAS.map(([a, b], i) => [i, `p ${vf(a)}, q ${vf(b)}`])} valor={fila} onCambio={ponerFila} />
      <table className="verdad">
        <thead><tr>{['p', 'q', ...CONECTIVOS.map((c) => c[0])].map((n) => <th key={n} scope="col"><F t={n} /></th>)}</tr></thead>
        <tbody>{FILAS.map(([a, b], i) => <tr key={i} className={i === fila ? 'mira' : undefined}>{[a, b, ...CONECTIVOS.map((c) => c[1](a, b))].map((x, j) => <td key={j} className={`${x ? '' : 'falso'}${j === cual + 2 ? ' meta' : ''}`}>{vf(x)}</td>)}</tr>)}</tbody>
      </table>
      <p className="leer" aria-live="polite">Con <F t={`p = ${vf(p)}`} /> y <F t={`q = ${vf(q)}`} />, <F t={nombre} /> es <strong>{operar(p, q) ? 'verdadera' : 'falsa'}</strong>.</p>
    </>
  );
}

/* A.2: diagrama de Venn */
const A = [1, 2, 3, 7, 9, 11];
const B = [3, 4, 6, 7, 11];
const U = Array.from({ length: 12 }, (_, i) => i + 1);
const LUGAR = { 1: [170, 95], 2: [135, 165], 9: [190, 215], 3: [300, 100], 11: [325, 160], 7: [295, 215], 6: [420, 105], 4: [440, 195], 8: [40, 60], 5: [305, 30], 12: [560, 60], 10: [555, 265] };
const OPERACIONES = [
  ['union', String.raw`A \cup B`, (x) => A.includes(x) || B.includes(x), 'están en A, en B o en los dos'],
  ['inter', String.raw`A \cap B`, (x) => A.includes(x) && B.includes(x), 'están en los dos conjuntos'],
  ['dif', 'A - B', (x) => A.includes(x) && !B.includes(x), 'están en A y no en B'],
  ['difB', 'B - A', (x) => B.includes(x) && !A.includes(x), 'están en B y no en A'],
  ['comp', 'A^c', (x) => !A.includes(x), 'están en U y no en A'],
];
const CA = { cx: 235, cy: 155, r: 125 };
const CB = { cx: 375, cy: 155, r: 125 };
function Venn() {
  const [cual, poner] = useState('inter');
  const [, nombre, dentro, frase] = OPERACIONES.find((o) => o[0] === cual);
  const son = U.filter(dentro);
  const zona = {
    union: <g className="zona"><circle {...CA} /><circle {...CB} mask="url(#sin-a)" /></g>,
    inter: <circle className="zona" {...CA} clipPath="url(#en-b)" />,
    dif: <circle className="zona" {...CA} mask="url(#sin-b)" />,
    difB: <circle className="zona" {...CB} mask="url(#sin-a)" />,
    comp: <rect className="zona" x="6" y="6" width="588" height="288" rx="8" mask="url(#sin-a)" />,
  }[cual];
  return (
    <>
      <Fichas rotulo="Operación" opciones={OPERACIONES.map(([id, n]) => [id, <F t={n} />])} valor={cual} onCambio={poner} />
      <svg viewBox="0 0 600 300" role="img" aria-label={`Diagrama de Venn. Resaltados: ${son.join(', ')}`}>
        <defs>
          <clipPath id="en-b"><circle {...CB} /></clipPath>
          {[['sin-a', CA], ['sin-b', CB]].map(([id, c]) => <mask key={id} id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="300"><rect width="600" height="300" fill="#fff" /><circle {...c} fill="#000" /></mask>)}
        </defs>
        {zona}
        <rect className="borde" x="6" y="6" width="588" height="288" rx="8" /><circle className="borde" {...CA} /><circle className="borde" {...CB} />
        {[['U', 26, 282], ['A', 112, 52], ['B', 498, 52]].map(([n, x, y]) => <text key={n} className="nombre" x={x} y={y}>{n}</text>)}
        {U.map((x) => <text key={x} className={dentro(x) ? undefined : 'fuera'} x={LUGAR[x][0]} y={LUGAR[x][1] + 6}>{x}</text>)}
      </svg>
      <p className="leer" aria-live="polite"><F t={String.raw`${nombre} = \{${son.join(', ')}\}`} />: {frase}. Son <strong>{son.length}</strong> elementos.</p>
    </>
  );
}

/* A.2: las tres implementaciones de Set */
function Sets() {
  const [datos, poner] = useState(['Pera', 'Mango', 'Uva']);
  const [ultima, contar] = useState(null);
  const agregar = (x) => {
    const nuevo = !datos.includes(x);
    contar([`add("${x}")`, nuevo ? 'devuelve true: entró' : 'devuelve false: ya estaba y el conjunto no cambia']);
    if (nuevo) poner([...datos, x]);
  };
  const filas = [['HashSet', ordenHashSet(datos), 'sin orden garantizado'], ['LinkedHashSet', datos, 'orden de llegada'], ['TreeSet', [...datos].sort(), 'orden alfabético']];
  return (
    <>
      <div className="fichas" role="group" aria-label="Agregar">
        {FRUTAS.map((x) => <button key={x} className={datos.includes(x) ? 'ya' : undefined} onClick={() => agregar(x)}>{x}</button>)}
        <button className="principal" onClick={() => { poner([]); contar(['clear()', 'no devuelve nada: los tres quedan vacíos']); }}>Vaciar</button>
      </div>
      <dl className="sets">{filas.map(([n, orden, nota]) => <div key={n}><dt><code>{n}</code><small>{nota}</small></dt><dd>{orden.length ? orden.map((x) => <span key={x}>{x}</span>) : <small>vacío</small>}</dd></div>)}</dl>
      <p className="leer" aria-live="polite">{ultima ? <><code>{ultima[0]}</code> {ultima[1]}.</> : 'Prueba a agregar una fruta que ya está.'}</p>
    </>
  );
}

/* A.3: diagramas de flechas */
const CASOS = {
  iny: ['Inyectiva', ['a', 'b', 'c', 'd'], [1, 2, 3, 4, 5], [4, 5, 1, 3]],
  sob: ['Sobreyectiva', ['a', 'b', 'c', 'd'], [1, 2, 3], [3, 2, 1, 3]],
  biy: ['Biyectiva', ['a', 'b', 'c', 'd'], [1, 2, 3, 4], [4, 2, 1, 3]],
  hash: ['k mod 7', [15, 22, 30, 12], [0, 1, 2, 3, 4, 5, 6], [15, 22, 30, 12].map((k) => k % 7)],
};
function Flechas() {
  const [cual, poner] = useState('hash');
  const [, dominio, codominio, van] = CASOS[cual];
  const alto = (i, n) => 150 + (i - (n - 1) / 2) * (n > 5 ? 38 : 54);
  const repetida = van.find((v, i) => van.indexOf(v) !== i);
  const faltan = codominio.filter((c) => !van.includes(c));
  return (
    <>
      <Fichas rotulo="Función" opciones={Object.entries(CASOS).map(([id, [n]]) => [id, n])} valor={cual} onCambio={poner} />
      <svg viewBox="0 -14 520 314" role="img" aria-label={dominio.map((d, i) => `${d} va a ${van[i]}`).join(', ')}>
        <text className="nombre" x="110" y="2">Dominio</text><text className="nombre" x="410" y="2">Codominio</text>
        {dominio.map((d, i) => {
          const y1 = alto(i, dominio.length);
          const y2 = alto(codominio.indexOf(van[i]), codominio.length);
          const giro = Math.atan2(y2 - y1, 256) * 180 / Math.PI;
          return (
            <g key={d} className={van[i] === repetida ? 'choca' : undefined}>
              <path className="flecha-f" d={`M130 ${y1}L380 ${y2 - (y2 - y1) * 6 / 256}`} /><path className="punta-f" d="M0 0L-13 -6V6Z" transform={`translate(387 ${y2}) rotate(${giro})`} />
              <circle className="nodo-f usado" cx="110" cy={y1} r="20" /><text x="110" y={y1 + 6}>{d}</text>
            </g>
          );
        })}
        {codominio.map((c, i) => (
          <g key={c} className={c === repetida ? 'choca' : undefined}>
            <circle className={`nodo-f${van.includes(c) ? ' usado' : ''}`} cx="410" cy={alto(i, codominio.length)} r={codominio.length > 5 ? 17 : 20} /><text className={van.includes(c) ? undefined : 'fuera'} x="410" y={alto(i, codominio.length) + 6}>{c}</text>
          </g>
        ))}
      </svg>
      <p className="leer" aria-live="polite">
        <strong>{repetida === undefined ? 'Es inyectiva' : 'No es inyectiva'}</strong>{repetida !== undefined && `: ${dominio.filter((_, i) => van[i] === repetida).join(' y ')} llegan a ${repetida}`}.{' '}
        <strong>{faltan.length ? 'No es sobreyectiva' : 'Es sobreyectiva'}</strong>{faltan.length > 0 && `: nadie llega a ${faltan.join(', ')}`}.
      </p>
    </>
  );
}

/* A.4: orden de crecimiento */
const COSTOS = [['A', '100', () => 100], ['B', '2n + 10', (n) => 2 * n + 10], ['C', 'n^2 + 5', (n) => n * n + 5]];
const X = (n) => 50 + n * 7.6;
const Y = (v) => 262 - v * 1.15;
const TRAZOS = COSTOS.map(([, , f]) => `M${Array.from({ length: 121 }, (_, i) => i / 2).filter((n) => f(n) <= 205).map((n) => `${X(n)} ${Y(f(n))}`).join('L')}`);
function Crecimiento() {
  const [n, poner] = useState(20);
  const pasos = COSTOS.map(([, , f]) => f(n));
  const menor = Math.min(...pasos);
  const ganan = COSTOS.filter((_, i) => pasos[i] === menor).map((c) => c[0]);
  const marca = (i) => (pasos[i] === menor ? 'gana' : undefined);
  return (
    <>
      <svg viewBox="0 0 560 300" role="img" aria-label={`Con n igual a ${n}: A ${pasos[0]} pasos, B ${pasos[1]}, C ${pasos[2]}`}>
        <path className="eje" d="M50 20V262H515" />
        {[['n', 515, 284], ['100', 28, Y(100) + 5], ['0', 50, 284], ['30', X(30), 284], ['pasos', 28, 14]].map(([s, x, y]) => <text key={s} className="nombre" x={x} y={y}>{s}</text>)}
        {TRAZOS.map((d, i) => <path key={i} className={`curva ${marca(i) ?? ''}`} d={d} />)}
        <path className="guia-n" d={`M${X(n)} 20V262`} />
        {pasos.map((v, i) => v <= 205 && <circle key={i} className={`punto-c ${marca(i) ?? ''}`} cx={X(n)} cy={Y(v)} r="6" />)}
        {[['A', 520, Y(100) + 6], ['B', 520, Y(130) + 4], ['C', X(14) + 14, Y(196)]].map(([s, x, y]) => <text key={s} x={x} y={y}>{s}</text>)}
      </svg>
      <label className="desliza">n = <output>{n}</output><input type="range" min="1" max="60" value={n} onChange={(e) => poner(Number(e.target.value))} /></label>
      <table className="verdad">
        <thead><tr>{COSTOS.map(([c, f]) => <th key={c} scope="col">{c}: <F t={f} /></th>)}</tr></thead>
        <tbody><tr className="mira">{pasos.map((v, i) => <td key={i} className={pasos[i] === menor ? 'meta' : undefined}>{v}</td>)}</tr></tbody>
      </table>
      <p className="leer" aria-live="polite">{ganan.length > 1 ? <><strong>{ganan.join(' y ')}</strong> empatan con menos pasos.</> : <><strong>{ganan[0]}</strong> hace menos pasos con este tamaño.</>}</p>
    </>
  );
}

export const FIGURAS = { verdad: Verdad, venn: Venn, sets: Sets, flechas: Flechas, crecimiento: Crecimiento };
