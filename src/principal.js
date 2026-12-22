import './estilo.css';
import { lecciones } from './lecciones/index.js';
import { libro } from './libro.js';
import { practicas } from './practicas/index.js';
import { crearEscenaPila } from './escenas/pila.js';
import { crearEscenaLista, describirLista } from './escenas/lista.js';
import { pintarDibujo } from './escenas/dibujo.js';
import { COMPANIAS } from './escenas/mapa.js';
import { ejercicios } from './ejercicios/capitulo-1.js';
import { crearPanel } from './ejercicios/panel.js';
import { buscarLineas, extraerMetodo, limpiarJava, pintarCodigo } from './codigo.js';

const fuentes = import.meta.glob('../java/src/main/java/estructuras/*.java', { query: '?raw', import: 'default', eager: true });
const $ = (id) => document.getElementById(id);
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

// Cada tipo de escena: el diagrama, el dibujo que lo acompaña y su descripción.
const ESCENAS = {
  pila: {
    crear: (svg, l) => crearEscenaPila(svg, l),
    acompanar: (svg, e) => { pintarDibujo(svg, e.elementos); return 'El dibujo'; },
    describir: (e) => [
      e.elementos.length ? `Pila, del fondo al tope: ${e.elementos.join(', ')}` : 'Pila vacía',
      e.fuera && `acaba de salir ${e.fuera}`,
      e.aviso,
    ].filter(Boolean).join('. '),
  },
  lista: {
    crear: (svg, l) => crearEscenaLista(svg, l),
    acompanar: (svg, e, cual = 'mapa') => { COMPANIAS[cual].pintar(svg, e); return COMPANIAS[cual].pie; },
    describir: describirLista,
  },
};
const MODOS = ['leccion', 'practica', 'ejercicios'];

const ui = { modo: 'leccion', paso: 0, codigo: 'java', marcas: [[], []] };
let leccion = null;
let escena = null;
let java = [];
// Lo que hace el estudiante en cada lección se conserva mientras la página esté abierta.
const sesiones = new Map();

function abrirLeccion(l) {
  if (leccion === l) return;
  leccion = l;
  ui.paso = 0;
  const lineas = limpiarJava(fuentes[`../java/src/main/java/estructuras/${l.java}.java`]).split('\n');
  java = l.metodo ? extraerMetodo(lineas, l.metodo) : lineas;
  escena?.terminar();
  $('diagrama').setAttribute('class', l.escena);
  escena = ESCENAS[l.escena].crear($('diagrama'), l);
  $('titulo').textContent = l.titulo;
  document.title = `${l.corto} · Estructuras a la vista`;
  document.body.dataset.capitulo = libro.findIndex((c) => c.secciones.some((x) => x.leccion === l.id)) + 1;
  $('pasos').innerHTML = l.pasos.map((p, i) => `<li><button data-paso="${i + 1}" aria-label="Paso ${i + 1}: ${p.titulo}" title="${p.titulo}">${i + 1}</button></li>`).join('');
  $('indice').innerHTML = `<ol>${libro.map((c, i) => `<li><h2>${i + 1}. ${c.titulo}</h2><ol>${c.secciones.map((x, k) => {
    const texto = `<span>${i + 1}.${k + 1}</span> ${x.titulo}`;
    if (!x.leccion) return `<li class="pendiente">${texto}</li>`;
    return `<li><a href="#${x.leccion}-1"${x.leccion === l.id ? ' aria-current="page"' : ''}>${texto}</a></li>`;
  }).join('')}</ol></li>`).join('')}</ol><p>En gris, por escribir.</p>`;
  if (!sesiones.has(l.id)) sesiones.set(l.id, { practica: practicas[l.id](java), llamadas: [], dato: null, ejercicios: {} });
}

/** Dibuja un estado. `medidas` dice cuánto espacio pedir y qué dibujo lo acompaña. */
function dibujar(estado, animar = true, medidas = leccion) {
  const tipo = ESCENAS[leccion.escena];
  const doble = medidas.doble ?? estado.flechas?.some((f) => f.tipo === 'ant') ?? false;
  escena.encuadrar?.({ columnas: medidas.columnas, filas: medidas.filas, doble });
  $('leyenda').hidden = !doble;
  escena.mostrar(estado, { animar: animar && !sinMovimiento.matches });
  $('pie').textContent = tipo.acompanar($('dibujo'), estado, estado.compania ?? medidas.compania ?? leccion.compania);
  $('diagrama').setAttribute('aria-label', `${tipo.describir(estado)}.`);
}

function mostrarCodigo(marcas = ui.marcas) {
  ui.marcas = marcas;
  const esJava = ui.codigo === 'java';
  const lineas = esJava ? java : leccion.pseudocodigo;
  const marcadas = new Set(esJava ? marcas[0].flatMap((f) => buscarLineas(java, f)) : marcas[1].map((n) => n - 1));
  $('lineas').innerHTML = pintarCodigo(lineas, (_, i) => marcadas.has(i));
  const primera = $('lineas').querySelector('.marcada');
  if (primera) $('lineas').scrollTop = Math.max(0, primera.offsetTop - 60);
  for (const b of document.querySelectorAll('[data-codigo]')) b.setAttribute('aria-pressed', b.dataset.codigo === ui.codigo);
}

/* Lección */
function mostrarPaso(animar) {
  const paso = leccion.pasos[ui.paso];
  $('cuenta').textContent = `Paso ${ui.paso + 1} de ${leccion.pasos.length}`;
  $('paso-titulo').textContent = paso.titulo;
  $('paso-texto').innerHTML = paso.texto.map((t) => `<p>${t}</p>`).join('');
  $('anterior').disabled = ui.paso === 0;
  $('siguiente').textContent = ui.paso === leccion.pasos.length - 1 ? 'Ir a la práctica' : 'Siguiente';
  [...$('pasos').querySelectorAll('button')].forEach((b, i) => {
    b.classList.toggle('visto', i <= ui.paso);
    if (i === ui.paso) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  mostrarCodigo([paso.codigo, paso.pseudo]);
  dibujar(paso.estado, animar, { ...leccion, ...paso.medidas });
}

/* Práctica libre */
function mostrarPractica({ estado, codigo = [[], []] } = {}, animar = true) {
  const s = sesiones.get(leccion.id);
  const p = s.practica;
  // Si el dato elegido ya está, se pasa al primero que se pueda agregar.
  if (!s.dato) s.dato = p.opciones.find((o) => !p.contiene(o)) ?? p.opciones[0];
  $('practica-titulo').textContent = p.titulo;
  $('registro-titulo').textContent = p.registro ?? 'Llamadas';
  $('practica-intro').textContent = p.intro;
  $('fichas').hidden = !p.opciones.length;
  $('fichas').innerHTML = p.opciones.map((o) => `<button id="dato-${o}" data-dato="${o}" aria-pressed="${o === s.dato}">${o}</button>`).join('');
  $('operaciones').innerHTML = p.operaciones.map((o) => {
    const apagado = (o.nuevo && p.contiene(s.dato)) || p.terminada?.();
    return `<button id="op-${o.id}" data-op="${o.id}" class="principal"${apagado ? ' disabled' : ''}>${o.texto ?? `${o.id}(${o.conDato ? `"${s.dato}"` : ''})`}</button>`;
  }).join('') + '<button id="op-reiniciar" data-op="reiniciar">Reiniciar</button>';
  $('registro').innerHTML = s.llamadas.length
    ? s.llamadas.map((l) => `<li${l.fallo ? ' class="fallo"' : ''}>${l.texto}</li>`).join('')
    : '<li>Aún no has ejecutado nada.</li>';
  mostrarCodigo(codigo);
  dibujar(estado ?? p.estado(), animar, { columnas: p.columnas, filas: p.filas, doble: leccion.doble, compania: p.compania });
}
function operar(op) {
  const s = sesiones.get(leccion.id);
  if (op === 'reiniciar') {
    s.practica.reiniciar();
    s.llamadas = [];
    if (!s.practica.elegir) s.dato = null;
    mostrarPractica();
  } else {
    const r = s.practica.ejecutar(op, s.dato);
    s.llamadas.unshift(r);
    if (s.practica.operaciones.find((o) => o.id === op).nuevo && !r.fallo) s.dato = null;
    mostrarPractica(r);
  }
  const boton = $(`op-${op}`);
  (boton.disabled ? $('op-reiniciar') : boton).focus({ preventScroll: true });
}

/* Ejercicios */
const panel = crearPanel($('ejercicios'), {
  dibujar: (estado, medidas, animar) => (estado ? dibujar(estado, animar, medidas) : dibujar(leccion.pasos[0].estado, animar)),
});
function mostrarEjercicios() {
  const orden = libro.flatMap((c) => c.secciones).filter((x) => x.leccion).map((x) => lecciones.find((l) => l.id === x.leccion));
  const sigue = orden[orden.indexOf(leccion) + 1];
  panel.abrir({
    problemas: ejercicios[leccion.id] ?? [],
    preguntas: leccion.preguntas,
    sesion: sesiones.get(leccion.id).ejercicios,
    enlace: sigue ? `<a class="sigue" href="#${sigue.id}-1">Siguiente sección: ${sigue.corto}</a>` : '',
  });
}

/* Navegación: #simples-3, #simples-practica, #simples-ejercicios */
const irA = (fin) => { location.hash = `${leccion.id}-${fin}`; };
function leerDireccion(animar = true) {
  const [id, fin = '1'] = location.hash.slice(1).split('-');
  const nueva = lecciones.find((l) => l.id === id) ?? lecciones.find((l) => l.id === 'simples');
  const cambia = nueva !== leccion;
  abrirLeccion(nueva);
  ui.modo = MODOS.includes(fin) ? fin : 'leccion';
  if (ui.modo === 'leccion') ui.paso = Math.min(leccion.pasos.length, Math.max(1, Number.parseInt(fin, 10) || 1)) - 1;
  for (const m of MODOS) {
    $(m).hidden = m !== ui.modo;
    $(`modo-${m}`).setAttribute('aria-pressed', m === ui.modo);
  }
  const mover = animar && !cambia;
  if (cambia && animar) scrollTo(0, 0);
  // En los ejercicios el código va dentro del problema; el de la lección daría la respuesta.
  document.querySelector('.codigo').hidden = ui.modo === 'ejercicios';
  $('codigo-titulo').textContent = ui.modo === 'practica' ? 'El código que se ejecutó' : 'El código completo';
  if (ui.modo === 'leccion') mostrarPaso(mover);
  if (ui.modo === 'practica') mostrarPractica({}, mover);
  if (ui.modo === 'ejercicios') mostrarEjercicios();
}

const alClic = (elemento, selector, hacer) => elemento.addEventListener('click', (e) => {
  const b = e.target.closest(selector);
  if (b) hacer(b);
});
const siguiente = () => irA(ui.paso + 1 < leccion.pasos.length ? ui.paso + 2 : 'practica');
const anterior = () => ui.paso > 0 && irA(ui.paso);
$('siguiente').addEventListener('click', siguiente);
$('anterior').addEventListener('click', anterior);
alClic($('pasos'), 'button', (b) => irA(b.dataset.paso));
alClic(document.querySelector('.modos'), 'button', (b) => irA(b.dataset.modo === 'leccion' ? ui.paso + 1 : b.dataset.modo));
alClic($('fichas'), 'button', (b) => {
  const s = sesiones.get(leccion.id);
  s.dato = b.dataset.dato;
  if (s.practica.elegir) { s.practica.elegir(s.dato); s.llamadas = []; }
  mostrarPractica();
  $(b.id).focus({ preventScroll: true });
});
alClic($('operaciones'), 'button', (b) => operar(b.dataset.op));
alClic(document.querySelector('.codigo-cabeza'), '[data-codigo]', (b) => { ui.codigo = b.dataset.codigo; mostrarCodigo(); });
addEventListener('keydown', (e) => {
  if (ui.modo !== 'leccion' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('#lineas, .temas')) return;
  if (e.key === 'ArrowRight') siguiente();
  if (e.key === 'ArrowLeft') anterior();
});
const abrirIndice = (si) => { $('indice').classList.toggle('abierto', si); $('abrir-indice').setAttribute('aria-expanded', si); };
$('abrir-indice').addEventListener('click', () => abrirIndice(!$('indice').classList.contains('abierto')));
alClic($('indice'), 'a', () => abrirIndice(false));
addEventListener('hashchange', () => leerDireccion());
leerDireccion(false);
