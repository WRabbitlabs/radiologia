import { TIPOS, type EstadoEstudio } from '../datos';
import { useDemo } from '../estado';
import Grafica from '../Grafica';
import { Icono } from '../iconos';
import { Estado, Mini } from '../piezas';
import { cuando, diaLargo, hora, inicioDelDia } from '../util';

export default function Panel() {
  const { e, puede, abierto, ir, memoria } = useDemo();
  const [desde, hasta] = [inicioDelDia(), inicioDelDia(-1)];
  const hoy = e.estudios.filter((s) => s.fecha >= desde && s.fecha < hasta).sort((a, b) => a.fecha - b.fecha);
  const en = (x: EstadoEstudio) => e.estudios.filter((s) => s.estado === x).length;
  const porLeer = e.estudios.filter((s) => s.estado === 'recibido').slice(0, 5);
  const bajos = e.insumos.filter((i) => i.existencias <= i.minimo);
  const nombre = (id: string) => e.pacientes.find((p) => p.id === id)?.nombre;

  const estudios = (periodo: number, estado: EstadoEstudio | '') => () => {
    memoria.set('estudios.periodo', periodo).set('estudios.estado', estado).set('estudios.modalidad', '');
    ir('estudios');
  };
  const cifras: [string, number, string, () => void, boolean][] = [
    ['hoy', hoy.length, 'estudios para hoy', estudios(0, ''), puede('verEstudios')],
    ['por-leer', en('recibido'), 'esperan lectura', estudios(9999, 'recibido'), puede('verEstudios')],
    ['sin-entregar', en('leido'), 'leídos, sin entregar', estudios(9999, 'leido'), puede('verEstudios')],
    ['bajos', bajos.length, 'insumos por agotarse', () => ir('inventario'), puede('verInventario')],
  ];

  return (
    <>
      <header class="dm-cabeza">
        <h3>{diaLargo(Date.now())}</h3>
      </header>
      <div class="dm-cifras">
        {cifras
          .filter((c) => c[4])
          .map(([id, n, texto, abre]) => (
            <button key={id} type="button" onClick={abre} data-prueba={`cifra-${id}`}>
              <b>{n}</b>
              <span>{texto}</span>
            </button>
          ))}
      </div>
      <div class="dm-tablero">
        {puede('verEstudios') && porLeer.length > 0 && (
          <section class="dm-negatoscopio">
            <h4>Esperan lectura</h4>
            <ul>
              {porLeer.map((s) => (
                <li key={s.id}>
                  <button type="button" data-id={s.id} onClick={() => ir('estudios', s.id)} data-prueba="por-leer">
                    <Mini s={s} />
                    <strong>{nombre(s.paciente)}</strong>
                    <small>{TIPOS[s.tipo].nombre}</small>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Grafica />
        {puede('verEstudios') && (
          <section class="dm-agenda">
            <h4>Agenda de hoy</h4>
            <ul>
              {hoy.map((s) => (
                <li key={s.id}>
                  <button type="button" data-id={s.id} onClick={() => ir('estudios', s.id)}>
                    <time>{hora(s.fecha)}</time>
                    <span>
                      <strong>{nombre(s.paciente)}</strong>
                      <small>{TIPOS[s.tipo].nombre}</small>
                    </span>
                    <Estado de={s.estado} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {puede('verInventario') && (
          <section>
            <h4>Existencias bajas</h4>
            {bajos.length ? (
              <ul class="dm-renglones">
                {bajos.map((i) => (
                  <li key={i.id}>
                    <button type="button" class="dm-enlace" onClick={() => ir('inventario', i.id)}>
                      {i.nombre}
                    </button>
                    <span class="dm-bajo">
                      <Icono n="alerta" />
                      {i.existencias} {i.unidad}, mínimo {i.minimo}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p class="dm-nota">Todos los insumos están por encima del mínimo.</p>
            )}
          </section>
        )}
        <section>
          <h4>Actividad reciente</h4>
          <ul class="dm-renglones">
            {e.actividad
              .filter((a) => abierto(a.modulo))
              .slice(0, 5)
              .map((a) => (
                <li key={a.id}>
                  <span>{a.texto}</span>
                  <small>
                    {a.quien}, {cuando(a.cuando)}
                  </small>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </>
  );
}
