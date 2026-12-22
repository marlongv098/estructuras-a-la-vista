import { aEstado, crearMemoria, probar } from '../practicas/memoria.js';
import { pintarCodigo } from '../codigo.js';
import { armar, explicar, revisar, salidas } from './revisar.js';

const NOMBRES = { completar: 'Completa el código', error: 'Encuentra el error', ordenar: 'Ordena las líneas', salida: 'Predice el resultado' };

/**
 * Panel de ejercicios de una sección: problemas de código y, al final, las
 * preguntas. `dibujar(estado, medidas)` muestra en el diagrama lo que produjo
 * el código del estudiante.
 */
export function crearPanel(caja, { dibujar }) {
  let problemas;
  let preguntas;
  let sesion; // { cual, respuestas: [...] } se conserva por lección
  let enlace;

  const inicial = (p) => ({ valor: p.tipo === 'completar' ? p.huecos.map(() => null) : p.tipo === 'error' ? null : [], aviso: '', bien: false });

  function abrir(datos) {
    ({ problemas, preguntas, sesion, enlace } = datos);
    sesion.cual ??= 0;
    sesion.respuestas ??= problemas.map(inicial);
    sesion.preguntas ??= preguntas.map(() => []);
    pintar();
    mostrarEstado(false);
  }

  const actual = () => problemas[sesion.cual];
  const respuesta = () => sesion.respuestas[sesion.cual];

  function mostrarEstado(animar = true) {
    const p = actual();
    if (!p) return dibujar(null);
    const r = respuesta();
    if (r.estado) return dibujar(r.estado, p, animar);
    if (p.tipo === 'salida') return dibujar(aEstado(crearMemoria({ forma: p.forma, lista: p.lista })), p, animar);
    // En «encuentra el error» se ve desde el principio el daño que causa.
    if (p.tipo === 'error') return dibujar(probar(p.codigo, p.casos[0]).estado, p, animar);
    return dibujar(aEstado(crearMemoria(p.casos[0])), p, animar);
  }

  /* Cada tipo de problema */
  const CUERPOS = {
    completar: (p, r) => {
      const lineas = pintarCodigo(p.codigo, () => false).replace(/⟦(\d)⟧/g, (_, i) => `<select id="hueco-${i}" data-hueco="${i}" aria-label="Espacio ${Number(i) + 1}"${r.bien ? ' disabled' : ''}><option value="">…</option>${
        p.huecos[i].map((o, j) => `<option value="${j}"${r.valor[i] === j ? ' selected' : ''}>${o}</option>`).join('')}</select>`);
      return `<ol class="lineas problema">${lineas}</ol>${botones(r, r.valor.every((v) => v !== null))}`;
    },
    ordenar: (p, r) => {
      const puestas = r.valor.map((i, k) => `<li class="puesta"><button id="puesta-${i}" data-sacar="${k}"${r.bien ? ' disabled' : ''} aria-label="Quitar: ${p.lineas[i].trim()}"><code>${soloCodigo(p.lineas[i])}</code></button></li>`).join('');
      const faltan = p.lineas.length - r.valor.length;
      const vacias = Array.from({ length: faltan }, () => '<li class="puesta vacia"><code> </code></li>').join('');
      const libres = p.lineas.map((l, i) => (r.valor.includes(i) ? '' : `<button id="libre-${i}" data-poner="${i}"><code>${soloCodigo(l.trim())}</code></button>`)).join('');
      return `<ol class="lineas problema">${pintarCodigo(p.antes, () => false)}${puestas}${vacias}${pintarCodigo(p.despues, () => false)}</ol>
        ${faltan ? `<div class="libres" role="group" aria-label="Líneas por colocar">${libres}</div>` : ''}${botones(r, !faltan)}`;
    },
    error: (p, r) => {
      const codigo = r.bien ? armar(p, r.valor) : p.codigo;
      const desde = p.quitar ?? p.linea;
      const arregladas = (i) => r.bien && i >= desde && i < desde + p.arreglo.length;
      if (r.bien) return `<ol class="lineas problema">${pintarCodigo(codigo, (_, i) => arregladas(i))}</ol>${botones(r, false, false)}`;
      return `<ol class="lineas problema tocable">${codigo.map((l, i) => (/[;{]$/.test(l) && i ? `<li><button id="linea-${i}" data-linea="${i}"${r.valor === i ? ' class="mal"' : ''}><code>${soloCodigo(l)}</code></button></li>` : `<li><code>${soloCodigo(l)}</code></li>`)).join('')}</ol>`;
    },
    salida: (p, r) => `<ol class="orden" aria-label="Orden de salida">${Array.from({ length: p.lista.length - 1 }, (_, i) => `<li>${r.valor[i] ?? '…'}</li>`).join('')}</ol>
      ${r.bien ? '' : `<div class="fichas" role="group" aria-label="Jugadores">${p.lista.map((n) => `<button id="sale-${n}" data-sale="${n}"${r.valor.includes(n) || r.valor.length === p.lista.length - 1 ? ' disabled' : ''}>${n}</button>`).join('')}</div>`}
      ${botones(r, r.valor.length === p.lista.length - 1, true, 'Comprobar')}`,
  };
  const soloCodigo = (l) => pintarCodigo([l], () => false).replace(/^<li><code>|<\/code><\/li>$/g, '');
  const botones = (r, listo, ejecutar = true, texto = 'Ejecutar') => `<div class="fichas">${ejecutar && !r.bien ? `<button id="ejecutar" class="principal" data-hacer="ejecutar"${listo ? '' : ' disabled'}>${texto}</button>` : ''}
    <button id="reiniciar" data-hacer="reiniciar">${r.bien ? 'Repetir' : 'Reiniciar'}</button>${r.bien ? `<button id="seguir" class="principal" data-ver="${sesion.cual + 1}">${sesion.cual + 1 < problemas.length ? 'Siguiente ejercicio' : 'Ir a las preguntas'}</button>` : ''}</div>`;

  function pintar() {
    const pestanas = [...problemas.map((p, i) => [`Ejercicio ${i + 1}`, sesion.respuestas[i].bien]), ['Preguntas', sesion.preguntas.every((r, i) => r.includes(preguntas[i].correcta))]]
      .map(([t, listo], i) => `<button id="ver-${i}" data-ver="${i}" aria-pressed="${i === sesion.cual}">${t}${listo ? ' ✓' : ''}</button>`).join('');
    const p = actual();
    const r = respuesta();
    caja.innerHTML = `${problemas.length ? `<div class="elegir" role="group" aria-label="Ejercicios">${pestanas}</div>` : ''}${p
      ? `<div><p class="cuenta">${NOMBRES[p.tipo]}</p><h2>${p.titulo}</h2></div><p>${p.enunciado}</p>${CUERPOS[p.tipo](p, r)}<p role="status" class="veredicto ${r.bien ? 'bien' : 'mal'}">${r.aviso}</p>`
      : pintarPreguntas()}`;
  }
  const pintarPreguntas = () => `<h2>Comprueba lo que entendiste</h2>${preguntas.map((q, i) => {
    const dadas = sesion.preguntas[i];
    const acerto = dadas.includes(q.correcta);
    return `<fieldset class="pregunta" data-q="${i}"><legend>${q.texto}</legend>
      ${q.opciones.map((o, j) => `<button id="p${i}-${j}" data-o="${j}"${dadas.includes(j) ? ` class="${j === q.correcta ? 'bien' : 'mal'}"` : ''}${acerto || dadas.includes(j) ? ' disabled' : ''}>${o}</button>`).join('')}
      <p role="status">${acerto ? `Correcto. ${q.porque}` : dadas.length ? 'No es esa. Dibújalo paso a paso e intenta de nuevo.' : ''}</p></fieldset>`;
  }).join('')}${enlace}`;

  function ejecutar() {
    const p = actual();
    const r = respuesta();
    if (p.tipo === 'salida') {
      const orden = salidas(p.lista, p.salto);
      const mal = orden.findIndex((n, i) => n !== r.valor[i]);
      r.bien = mal < 0;
      if (r.bien) {
        const queda = p.lista.find((n) => !orden.includes(n));
        r.aviso = `Queda ${queda}. ${p.exito}`;
        const m = crearMemoria({ forma: 'circular', lista: [queda] });
        r.estado = aEstado(m, { activo: queda });
      } else r.aviso = `${mal ? `Los primeros ${mal} están bien. ` : ''}La salida ${mal + 1} no es ${r.valor[mal]}. ${p.pista}`;
      return;
    }
    const v = revisar(p, r.valor);
    r.bien = v.bien;
    r.estado = v.estado;
    r.aviso = v.bien ? `Correcto. ${p.exito}` : explicar(v);
  }

  function hacer(b) {
    const d = b.dataset;
    const r = respuesta();
    let foco = b.id;
    if (d.ver !== undefined) { sesion.cual = Number(d.ver); foco = `ver-${d.ver}`; }
    else if (d.o !== undefined) sesion.preguntas[b.closest('[data-q]').dataset.q].push(Number(d.o));
    else if (d.hacer === 'reiniciar') sesion.respuestas[sesion.cual] = inicial(actual());
    else if (d.hacer === 'ejecutar') { ejecutar(); if (r.bien) foco = 'seguir'; }
    else {
      if (d.poner !== undefined) { r.valor.push(Number(d.poner)); foco = null; }
      if (d.sacar !== undefined) { const [i] = r.valor.splice(Number(d.sacar), 1); foco = `libre-${i}`; }
      if (d.sale) { r.valor.push(d.sale); foco = null; }
      r.aviso = '';
      r.estado = null;
      if (d.linea !== undefined) {
        r.valor = Number(d.linea);
        if (r.valor === actual().linea) { ejecutar(); foco = 'seguir'; }
        else r.aviso = `Esa línea está bien. ${actual().pista}`;
      }
    }
    pintar();
    if (d.o === undefined) mostrarEstado();
    const f = (foco && caja.querySelector(`#${CSS.escape(foco)}:not(:disabled)`)) ?? (d.o === undefined ? caja.querySelector('.libres button, [data-sale]:not(:disabled), #ejecutar:not(:disabled)') : null);
    f?.focus({ preventScroll: true });
    if (r?.aviso && d.o === undefined) caja.querySelector('.veredicto')?.scrollIntoView({ block: 'nearest' });
  }
  caja.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) hacer(b); });
  caja.addEventListener('change', (e) => {
    const i = e.target.dataset.hueco;
    if (i === undefined) return;
    const r = respuesta();
    r.valor[i] = e.target.value === '' ? null : Number(e.target.value);
    r.aviso = '';
    r.estado = null;
    pintar();
    mostrarEstado();
    caja.querySelector(`#hueco-${i}`).focus({ preventScroll: true });
  });

  return { abrir };
}
