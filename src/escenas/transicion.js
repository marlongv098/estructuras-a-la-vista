import { mezclar, reproducir, suave } from '../motor/animacion.js';

/**
 * Lleva las piezas de una escena a sus metas, todas a la vez. Cada mapa guarda
 * piezas { nodo, v, o }: su elemento SVG, su posición y su opacidad.
 */
export function crearTransicion(duracion) {
  let cancelar = null;
  let cerrar = null;
  let cambios = [];

  function terminar() {
    cancelar?.();
    cancelar = null;
    cerrar?.();
    cerrar = null;
  }
  return {
    terminar,
    empezar() { terminar(); cambios = []; },
    /** Las piezas nuevas aparecen y las que sobran se van. */
    llevar(mapa, metas, crear, pintar, nace) {
      for (const [clave, meta] of metas) {
        let e = mapa.get(clave);
        if (!e) { e = { nodo: crear(clave, meta), v: nace(meta.v), o: 0 }; mapa.set(clave, e); }
        meta.vestir?.(e.nodo);
        cambios.push({ e, pintar, desde: e.v, hasta: meta.v, o0: e.o, o1: 1 });
      }
      for (const [clave, e] of mapa) if (!metas.has(clave)) cambios.push({ e, pintar, desde: e.v, hasta: e.v, o0: e.o, o1: 0, quitar: () => { e.nodo.remove(); mapa.delete(clave); } });
    },
    correr(animar) {
      const lista = cambios;
      const poner = (k) => {
        for (const c of lista) {
          c.e.v = c.desde.map((n, i) => mezclar(n, c.hasta[i], k));
          c.e.o = mezclar(c.o0, c.o1, k);
          c.pintar(c.e);
        }
      };
      cerrar = () => { poner(1); for (const c of lista) c.quitar?.(); };
      if (!animar) { terminar(); return; }
      cancelar = reproducir(duracion, (ms) => { if (ms >= duracion) terminar(); else poner(suave(ms / duracion)); });
    },
  };
}
