import { useEffect, useRef } from 'react';
import { aEstado, crearMemoria, probar } from '../practicas/memoria.js';
import { armar, explicar, revisar, revisarPrediccion, salidas } from '../ejercicios/revisar.js';
import { escritas } from '../datos.js';
import { Linea } from './Codigo.jsx';

const NOMBRES = { completar: 'Completa el código', error: 'Encuentra el error', ordenar: 'Ordena las líneas', salida: 'Predice el resultado', asignar: 'Predice', marcar: 'Predice' };
const SIN_MARCAS = [[], []];

const inicial = (p) => ({ valor: p.tipo === 'completar' ? p.huecos.map(() => null) : p.tipo === 'asignar' ? p.items.map(() => null) : p.tipo === 'error' ? null : [], aviso: '', bien: false, estado: null });
const respuestas = (seccion, s) => (s.respuestas ??= seccion.problemas.map(inicial));

export function pasosEjercicios({ problemas, leccion }, s) {
  const r = respuestas({ problemas }, s);
  return [
    ...problemas.map((p, i) => ({ titulo: p.titulo, listo: r[i].bien })),
    { titulo: 'Preguntas', listo: leccion.preguntas.every((q, i) => s.preguntas[i].includes(q.correcta)) },
  ];
}

/** Lo que muestra el diagrama: el resultado del código del estudiante o el punto de partida. */
export function vistaEjercicio(seccion, s) {
  const { leccion, problemas } = seccion;
  const p = problemas[s.cual];
  if (!p) return { estado: leccion.pasos[0].estado, medidas: { ...leccion, ...leccion.pasos[0].medidas }, marcas: SIN_MARCAS };
  const r = respuestas(seccion, s)[s.cual];
  r.estado ??= p.dibujo ? dibujoInicial(p, r) : !p.casos && p.tipo !== 'salida' ? leccion.pasos.at(-1).estado : p.tipo === 'salida' ? aEstado(crearMemoria({ forma: p.forma, lista: p.lista }))
    : p.tipo === 'error' ? probar(p.codigo, p.casos[0]).estado // desde el principio se ve el daño que causa
      : aEstado(crearMemoria(p.casos[0]));
  return { estado: r.estado, medidas: { compania: leccion.compania, ...p }, marcas: SIN_MARCAS };
}

/** Los ejercicios sobre tablas dibujan lo que se predijo o lo que dejó el código. */
function dibujoInicial(p, r) {
  if (!p.banco) return p.dibujo(r.valor, false);
  return p.tipo === 'error' ? p.dibujo(revisar(p, null)) : p.dibujo();
}

function comprobar(p, r) {
  if (p.items) {
    const v = revisarPrediccion(p, r.valor);
    return { ...v, estado: p.dibujo?.(r.valor, v.bien) ?? null };
  }
  if (p.tipo !== 'salida') {
    const v = revisar(p, r.valor);
    return { bien: v.bien, estado: p.dibujo ? p.dibujo(v) : v.estado, aviso: v.bien ? `Correcto. ${p.exito}` : explicar(v) };
  }
  const orden = salidas(p.lista, p.salto);
  const mal = orden.findIndex((n, i) => n !== r.valor[i]);
  if (mal >= 0) return { aviso: `${mal ? `Los primeros ${mal} están bien. ` : ''}La salida ${mal + 1} no es ${r.valor[mal]}. ${p.pista}` };
  const queda = p.lista.find((n) => !orden.includes(n));
  return { bien: true, estado: aEstado(crearMemoria({ forma: 'circular', lista: [queda] }), { activo: queda }), aviso: `Queda ${queda}. ${p.exito}` };
}

/* Cada tipo de problema recibe `cambiar(valor)`, que guarda la decisión. */
function Completar({ p, r, cambiar }) {
  return (
    <ol className="lineas problema">
      {p.codigo.map((l, k) => (
        <li key={k} className={l.indexOf('⟦') > 38 ? 'partida' : undefined}>{l.split(/⟦(\d)⟧/).map((t, i) => (i % 2 === 0
          ? t && <Linea key={i} texto={t} />
          : <select key={i} id={`hueco-${t}`} aria-label={`Espacio ${Number(t) + 1}`} disabled={r.bien} value={r.valor[t] ?? ''}
              onChange={(e) => cambiar(r.valor.map((v, j) => (j === Number(t) ? (e.target.value === '' ? null : Number(e.target.value)) : v)))}>
              <option value="">…</option>
              {p.huecos[t].map((o, j) => <option key={o} value={j}>{o}</option>)}
            </select>))}</li>
      ))}
    </ol>
  );
}
function Ordenar({ p, r, cambiar }) {
  const faltan = p.lineas.length - r.valor.length;
  return (
    <>
      <ol className="lineas problema">
        {p.antes.map((l) => <li key={l}><Linea texto={l} /></li>)}
        {r.valor.map((i) => <li key={`p${i}`} className="puesta"><button id={`puesta-${i}`} disabled={r.bien} aria-label={`Quitar: ${p.lineas[i].trim()}`} onClick={() => cambiar(r.valor.filter((x) => x !== i), `#libre-${i}`)}><Linea texto={p.lineas[i]} /></button></li>)}
        {Array.from({ length: faltan }, (_, i) => <li key={`v${i}`} className="puesta vacia"><code> </code></li>)}
        {p.despues.map((l) => <li key={l}><Linea texto={l} /></li>)}
      </ol>
      {faltan > 0 && <div className="libres" role="group" aria-label="Líneas por colocar">
        {p.lineas.map((l, i) => !r.valor.includes(i) && <button key={l} id={`libre-${i}`} onClick={() => cambiar([...r.valor, i], '.libres button, #ejecutar')}><Linea texto={l.trim()} /></button>)}
      </div>}
    </>
  );
}
function HallarError({ p, r, tocar }) {
  if (r.bien) {
    const desde = p.quitar ?? p.linea;
    return <ol className="lineas problema">{armar(p, r.valor).map((l, i) => <li key={i} className={i >= desde && i < desde + p.arreglo.length ? 'marcada' : undefined}><Linea texto={l} /></li>)}</ol>;
  }
  return (
    <ol className="lineas problema tocable">
      {p.codigo.map((l, i) => <li key={i}>{/[;{]$/.test(l) && i
        ? <button id={`linea-${i}`} className={r.valor === i ? 'mal' : undefined} onClick={() => tocar(i)}><Linea texto={l} /></button>
        : <Linea texto={l} />}</li>)}
    </ol>
  );
}
function PredecirSalida({ p, r, cambiar }) {
  const cupos = p.lista.length - 1;
  return (
    <>
      <ol className="orden" aria-label="Orden de salida">{Array.from({ length: cupos }, (_, i) => <li key={i}>{r.valor[i] ?? '…'}</li>)}</ol>
      {!r.bien && <div className="fichas" role="group" aria-label="Jugadores">
        {p.lista.map((n) => <button key={n} id={`sale-${n}`} disabled={r.valor.includes(n) || r.valor.length === cupos} onClick={() => cambiar([...r.valor, n], '[id^=sale-]:not(:disabled), #ejecutar')}>{n}</button>)}
      </div>}
    </>
  );
}
function Asignar({ p, r, cambiar }) {
  return (
    <ul className={`asignar${p.ancha ? ' larga ancha' : p.opciones.length < 4 ? ' larga' : ''}`}>
      {p.items.map((x, i) => (
        <li key={x.texto} className={r.mal === i ? 'mal' : undefined}>
          <span id={`item-${i}`}>{x.texto}</span>
          <div role="group" aria-labelledby={`item-${i}`}>
            {p.opciones.map((o, j) => <button key={o} id={`asigna-${i}-${j}`} disabled={r.bien} aria-pressed={r.valor[i] === j} onClick={() => cambiar(r.valor.map((v, k) => (k === i ? j : v)))}>{o}</button>)}
          </div>
        </li>
      ))}
    </ul>
  );
}
function Marcar({ p, r, cambiar }) {
  return (
    <div className="fichas" role="group" aria-label="Códigos">
      {p.items.map((x, i) => <button key={x.texto} id={`marca-${i}`} disabled={r.bien} aria-pressed={r.valor.includes(i)} onClick={() => cambiar(r.valor.includes(i) ? r.valor.filter((k) => k !== i) : [...r.valor, i])}>{x.texto}</button>)}
    </div>
  );
}
const TIPOS = { completar: Completar, ordenar: Ordenar, error: HallarError, salida: PredecirSalida, asignar: Asignar, marcar: Marcar };
const completa = (p, r) => (p.tipo === 'marcar' ? r.valor.length > 0 : p.tipo === 'asignar' ? r.valor.every((v) => v !== null) : p.tipo === 'completar' ? r.valor.every((v) => v !== null) : r.valor?.length === (p.lineas?.length ?? p.lista?.length - 1));

export function Ejercicio({ seccion, sesion, onCambio }) {
  const p = seccion.problemas[sesion.cual];
  const caja = useRef(null);
  const foco = useRef(null);
  // Si el botón que se usó desapareció, el foco pasa al que sigue.
  useEffect(() => {
    if (!foco.current) return;
    caja.current.querySelector(foco.current)?.focus({ preventScroll: true });
    foco.current = null;
  });
  const r = p && respuestas(seccion, sesion)[sesion.cual];
  useEffect(() => { if (r?.aviso) caja.current.querySelector('.veredicto').scrollIntoView({ block: 'nearest' }); }, [r?.aviso]);
  if (!p) return <Preguntas seccion={seccion} dadas={sesion.preguntas} onCambio={onCambio} />;

  const poner = (cambios, enfocar) => { Object.assign(r, cambios); foco.current = enfocar ?? null; onCambio(); };
  const cambiar = (valor, enfocar) => poner({ valor, aviso: '', mal: null, estado: null }, enfocar);
  const ejecutar = () => { const v = comprobar(p, r); poner(v, v.bien ? '#seguir' : null); };
  const tocar = (i) => {
    if (i !== p.linea) return poner({ valor: i, aviso: `Esa línea está bien. ${p.pista}` });
    r.valor = i;
    return ejecutar();
  };
  const Tipo = TIPOS[p.tipo];
  const ultimo = sesion.cual + 1 === seccion.problemas.length;
  return (
    <section className="tarjeta ejercicio" ref={caja} aria-label="Ejercicio">
      <p className="cuenta">Ejercicio {sesion.cual + 1}<span className="etiqueta">{NOMBRES[p.tipo]}</span></p>
      <h2>{p.titulo}</h2>
      <p dangerouslySetInnerHTML={{ __html: p.enunciado }} />
      <Tipo p={p} r={r} cambiar={cambiar} tocar={tocar} />
      <div className="botones">
        <button id="reiniciar" onClick={() => poner(inicial(p))}>{r.bien ? 'Repetir' : 'Reiniciar'}</button>
        {!r.bien && p.tipo !== 'error' && <button id="ejecutar" className="principal" disabled={!completa(p, r)} onClick={ejecutar}>{p.tipo === 'salida' || p.items ? 'Comprobar' : 'Ejecutar'}</button>}
        {r.bien && <button id="seguir" className="principal" onClick={() => { sesion.cual += 1; onCambio(); }}>{ultimo ? 'Ir a las preguntas' : 'Siguiente ejercicio'}</button>}
      </div>
      <p role="status" className={`veredicto ${r.bien ? 'bien' : 'mal'}`}>{r.aviso}</p>
    </section>
  );
}

function Preguntas({ seccion, dadas, onCambio }) {
  const sigue = escritas[escritas.indexOf(seccion) + 1];
  return (
    <section className="tarjeta ejercicio" aria-label="Preguntas">
      <p className="cuenta">Preguntas</p>
      {seccion.leccion.preguntas.map((q, i) => {
        const acerto = dadas[i].includes(q.correcta);
        return (
          <fieldset key={q.texto} className="pregunta"><legend>{q.texto}</legend>
            {q.opciones.map((o, j) => {
              const dada = dadas[i].includes(j);
              return <button key={o} id={`p${i}-${j}`} disabled={acerto || dada} className={dada ? (j === q.correcta ? 'bien' : 'mal') : undefined} onClick={() => { dadas[i].push(j); onCambio(); }}>{o}</button>;
            })}
            <p role="status">{acerto ? `Correcto. ${q.porque}` : dadas[i].length ? 'No es esa. Dibújalo paso a paso e intenta de nuevo.' : ''}</p>
          </fieldset>
        );
      })}
      {sigue && <a className="sigue" href={`#${sigue.leccion.id}-1`}>Siguiente sección: {sigue.leccion.corto}</a>}
    </section>
  );
}
