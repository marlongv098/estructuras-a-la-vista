/** Estado y código que corresponden a la última operación. */
export function vistaPractica(leccion, p) {
  p.ultima ??= { estado: p.motor.estado(), codigo: [[], []] };
  const { columnas, filas, compania = leccion.compania } = p.motor;
  return { estado: p.ultima.estado, medidas: { columnas, filas, compania, doble: leccion.doble }, marcas: p.ultima.codigo ?? [[], []] };
}

export function ControlesPractica({ practica: p, onCambio }) {
  const { motor } = p;
  // Si el dato elegido ya está, se pasa al primero que se pueda agregar.
  p.dato ??= motor.opciones.find((o) => !motor.contiene(o)) ?? motor.opciones[0];
  const elegir = (o) => {
    p.dato = o;
    if (motor.elegir) { motor.elegir(o); p.llamadas = []; p.ultima = null; }
    onCambio();
  };
  const reiniciar = () => {
    motor.reiniciar();
    Object.assign(p, { llamadas: [], ultima: null, dato: motor.elegir ? p.dato : null });
    onCambio();
  };
  const operar = (o) => {
    const r = motor.ejecutar(o.id, p.dato);
    p.llamadas = [r, ...p.llamadas];
    p.ultima = r;
    if (o.nuevo && !r.fallo) p.dato = null;
    onCambio();
  };
  return (
    <div className="tira">
      {motor.modos && <div className="fichas" role="group" aria-label={motor.rotuloModos ?? 'Tipo de tabla'}>
        {motor.modos.map((m) => <button key={m} id={`modo-${m}`} onClick={() => { motor.cambiarModo(m); reiniciar(); }} aria-pressed={m === motor.modo}>{m}</button>)}
      </div>}
      {motor.opciones.length > 0 && <div className="fichas" role="group" aria-label="Elemento">
        {motor.opciones.map((o) => <button key={o} id={`dato-${o}`} onClick={() => elegir(o)} aria-pressed={o === p.dato}>{o}</button>)}
      </div>}
      <div className="fichas">
        {motor.operaciones.map((o) => (
          <button key={o.id} id={`op-${o.id}`} className="principal" onClick={() => operar(o)} disabled={(o.nuevo && motor.contiene(p.dato)) || motor.terminada?.() || motor.puede?.(o.id) === false}>
            {(typeof o.texto === 'function' ? o.texto(p.dato) : o.texto) ?? `${o.id}(${o.conDato ? JSON.stringify(p.dato) : ''})`}
          </button>
        ))}
        <button id="op-reiniciar" onClick={reiniciar}>Reiniciar</button>
      </div>
    </div>
  );
}

export function Registro({ practica: p }) {
  return (
    <section className="tarjeta texto" aria-label="Práctica libre">
      <div>
        <p className="cuenta">Práctica libre</p>
        <h2>{p.motor.titulo}</h2>
        <p dangerouslySetInnerHTML={{ __html: p.motor.intro }} />
      </div>
      <h3>{p.motor.registro ?? 'Llamadas'}</h3>
      <ol className="registro" aria-live="polite">
        {p.llamadas.length
          ? p.llamadas.map((l, i) => <li key={p.llamadas.length - i} className={l.fallo ? 'fallo' : undefined}>{l.texto}</li>)
          : <li>Aún no has ejecutado nada.</li>}
      </ol>
    </section>
  );
}
