import { useEffect, useRef } from 'react';
import { libro } from '../libro.js';
import { ESCENAS } from '../escenas/index.js';

const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * El diagrama. React decide qué estado mostrar; la escena se encarga de llevar
 * el dibujo de un estado al siguiente con su animación.
 */
export function Escenario({ seccion, vista }) {
  const { leccion } = seccion;
  const tipo = ESCENAS[leccion.escena];
  const { estado, medidas } = vista;
  const compania = tipo.compania(estado.compania ?? medidas.compania ?? leccion.compania);
  const doble = medidas.doble ?? estado.flechas?.some((f) => f.tipo === 'ant') ?? false;
  const diagrama = useRef(null);
  const dibujo = useRef(null);
  const escena = useRef(null);

  useEffect(() => {
    escena.current = tipo.crear(diagrama.current, { ...leccion });
    return () => { escena.current.terminar(); escena.current = null; };
  }, [tipo, leccion]);
  const primera = useRef(true);
  useEffect(() => {
    escena.current.encuadrar({ columnas: medidas.columnas, filas: medidas.filas, doble });
    escena.current.mostrar(estado, { animar: !primera.current && !sinMovimiento.matches });
    primera.current = false;
  }, [estado, medidas, doble]);
  useEffect(() => { compania.pintar(dibujo.current, estado); }, [compania, estado]);

  const hermanas = libro[seccion.capitulo].secciones.length;
  return (
    <>
      <div className="grafico-cabeza">
        <h1>{leccion.titulo}</h1>
        <p><strong>{seccion.numero}</strong> {libro[seccion.capitulo].titulo}<small>Sección {seccion.numero.split('.')[1]} de {hermanas}</small></p>
      </div>
      <div className="escena">
        <svg ref={diagrama} id="diagrama" className={leccion.escena} role="img" aria-label={`${tipo.describir(estado)}.`} />
        <figure><svg ref={dibujo} id="dibujo" viewBox="0 0 154 112" role="img" /><figcaption>{compania.pie}</figcaption></figure>
        {doble && <p className="leyenda"><span className="l-sig">siguiente</span><span className="l-ant">anterior</span></p>}
      </div>
    </>
  );
}
