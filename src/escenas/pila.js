import { caja, proyectar, sobreCaraIzquierda } from '../motor/proyeccion.js';
import { piso } from './piso.js';
import { enRuta, reproducir } from '../motor/animacion.js';

const LADO = 124;
const ALTO = 46;
const BASE = 12;
const BANDEJA = { x: 176, y: -112 };
const DURACION = 850;
const ESPERA = 420;

/**
 * Escena de una pila: un estante con una casilla por cada índice del arreglo
 * y una bandeja donde queda el último elemento que salió.
 *
 * Estado: { elementos: [nombre], fuera?: nombre, activo?: nombre, aviso?: texto }
 * Los nombres no se repiten: identifican al bloque entre un estado y otro.
 */
export function crearEscenaPila(svg, { capacidad = 4 } = {}) {
  const cima = capacidad * ALTO + 34;
  const [izq] = proyectar(0, LADO);
  const nivel = (i) => i * ALTO;

  const linea = (a, b, clase) => `<line class="${clase}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  const dibujarCaja = (w, d, h) => {
    const c = caja(w, d, h);
    return `<path class="cara arriba" d="${c.arriba}"/><path class="cara izquierda" d="${c.izquierda}"/><path class="cara derecha" d="${c.derecha}"/>`;
  };
  const mover = (x, y, z) => { const [a, b] = proyectar(x, y, z); return `translate(${a.toFixed(2)} ${b.toFixed(2)})`; };

  const alturaTotal = capacidad * ALTO;
  const postes = [[0, 0], [0, LADO], [LADO, 0]]
    .map(([x, y]) => linea(proyectar(x, y, 0), proyectar(x, y, alturaTotal), 'poste')).join('');
  const niveles = Array.from({ length: capacidad }, (_, i) => {
    const z = nivel(i + 1);
    return linea(proyectar(0, LADO, z), proyectar(0, 0, z), 'poste') + linea(proyectar(0, 0, z), proyectar(LADO, 0, z), 'poste');
  }).join('');
  const indices = Array.from({ length: capacidad }, (_, i) => {
    const y = proyectar(0, LADO, nivel(i) + ALTO / 2)[1];
    return `<text class="casilla" data-i="${i}" x="${izq - 14}" y="${y + 6}" text-anchor="end">[${i}]</text>`;
  }).join('');
  const [bx, by] = proyectar(BANDEJA.x, BANDEJA.y);

  svg.setAttribute('viewBox', `-252 ${-cima - 74} 648 ${cima + 74 + 208}`);
  svg.innerHTML = `${piso()}
    <g class="base" transform="${mover(-10, -10, -BASE)}">${dibujarCaja(LADO + 20, LADO + 20, BASE)}</g>
    <g class="base" transform="${mover(BANDEJA.x - 10, BANDEJA.y - 10, -BASE)}">${dibujarCaja(LADO + 20, LADO + 20, BASE)}</g>
    <text class="rotulo" x="${bx}" y="${by + LADO + 44}" text-anchor="middle">salió</text>
    <g>${postes}${niveles}</g>
    <g>${indices}</g>
    <g class="bloques"></g>
    <g class="tope"><path d="M0 0l-13 -8v16z"/><text x="-20" y="6" text-anchor="end">tope</text></g>
    <g class="aviso" hidden></g>`;

  const capa = svg.querySelector('.bloques');
  const tope = svg.querySelector('.tope');
  const aviso = svg.querySelector('.aviso');
  const bloques = new Map(); // nombre -> { nodo, pos }
  let cancelar = null;
  let destino = null;
  let zTope = 0;

  const enCasilla = (i) => ({ x: 0, y: 0, z: nivel(i), o: 1 });
  const enBandeja = () => ({ ...BANDEJA, z: 0, o: 1 });

  function crearBloque(nombre) {
    const nodo = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    nodo.setAttribute('class', 'bloque');
    nodo.innerHTML = `${dibujarCaja(LADO, LADO, ALTO)}<text text-anchor="middle" transform="${sobreCaraIzquierda(LADO / 2, LADO, ALTO / 2 - 7)}"></text>`;
    nodo.querySelector('text').textContent = nombre;
    return nodo;
  }
  function colocar(bloque, pos) {
    bloque.pos = pos;
    bloque.nodo.setAttribute('transform', mover(pos.x, pos.y, pos.z));
    bloque.nodo.style.opacity = pos.o;
  }
  function colocarTope(z) {
    zTope = z;
    const y = proyectar(0, LADO, z + ALTO / 2)[1];
    tope.setAttribute('transform', `translate(${izq - 52} ${y})`);
  }

  function rutaHasta(desde, hasta) {
    const cambiaDeLugar = (desde.x === 0) !== (hasta.x === 0);
    if (!cambiaDeLugar) return [desde, hasta];
    return [desde, { ...desde, z: cima, o: 1 }, { ...hasta, z: cima, o: 1 }, hasta];
  }

  function terminar() {
    cancelar?.();
    cancelar = null;
    if (!destino) return;
    for (const [nombre, b] of bloques) {
      const fin = destino.finales.get(nombre);
      if (fin) colocar(b, fin);
      else { b.nodo.remove(); bloques.delete(nombre); }
    }
    colocarTope(destino.z);
  }

  function mostrar(estado, { animar = true } = {}) {
    terminar();
    const finales = new Map(estado.elementos.map((n, i) => [n, enCasilla(i)]));
    if (estado.fuera) finales.set(estado.fuera, enBandeja());

    const movimientos = [];
    let turno = 0;
    for (const [nombre, fin] of finales) {
      let b = bloques.get(nombre);
      const nuevo = !b;
      if (nuevo) {
        b = { nodo: crearBloque(nombre) };
        bloques.set(nombre, b);
        colocar(b, { ...enBandeja(), o: 0 });
      }
      const quieto = !nuevo && ['x', 'y', 'z'].every((c) => b.pos[c] === fin[c]);
      if (!quieto) movimientos.push({ b, ruta: rutaHasta(b.pos, fin), espera: turno++ * ESPERA });
    }
    for (const [nombre, b] of bloques) {
      if (!finales.has(nombre)) movimientos.push({ b, ruta: [b.pos, { ...b.pos, o: 0 }], espera: 0, corto: true });
    }
    // Se pinta de abajo hacia arriba; el que está en la bandeja, al final.
    for (const nombre of finales.keys()) capa.append(bloques.get(nombre).nodo);

    destino = { finales, z: nivel(Math.max(0, estado.elementos.length - 1)) };
    svg.querySelectorAll('.casilla').forEach((t) => t.classList.toggle('ocupado', Number(t.dataset.i) < estado.elementos.length));
    for (const [nombre, b] of bloques) b.nodo.classList.toggle('activo', nombre === estado.activo);
    tope.classList.toggle('vacia', estado.elementos.length === 0);
    tope.querySelector('text').textContent = estado.elementos.length ? 'tope' : 'vacía';
    ponerAviso(estado.aviso);

    if (!animar || !movimientos.length) return terminar();
    const total = Math.max(...movimientos.map((m) => m.espera)) + DURACION;
    const zInicial = zTope;
    cancelar = reproducir(total, (ms) => {
      for (const m of movimientos) {
        colocar(m.b, enRuta(m.ruta, (ms - m.espera) / (m.corto ? 250 : DURACION)));
      }
      const k = ms / total;
      colocarTope(zInicial + (destino.z - zInicial) * k * k * (3 - 2 * k));
      if (ms >= total) terminar();
    });
  }

  function ponerAviso(texto) {
    aviso.toggleAttribute('hidden', !texto);
    if (!texto) return;
    const ancho = texto.length * 10.8 + 36;
    aviso.innerHTML = `<rect x="${-ancho / 2}" y="-20" width="${ancho}" height="36" rx="8"/><text y="4" text-anchor="middle"></text>`;
    aviso.querySelector('text').textContent = texto;
    aviso.setAttribute('transform', `translate(0 ${-cima - 34})`);
  }

  colocarTope(0);
  return { mostrar, terminar, encuadrar() {} };
}
