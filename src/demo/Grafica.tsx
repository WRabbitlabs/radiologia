import { useState } from 'preact/hooks';
import { MODALIDADES, TIPOS, type Modalidad } from './datos';
import { useDemo } from './estado';
import { cuenta, diaLargo, inicioDelDia } from './util';

const DIAS = 14;
const SERIES: Modalidad[] = ['RX', 'ECO'];

/** Estudios por día y modalidad, en columnas apiladas. */
export default function Grafica() {
  const { e } = useDemo();
  const [activa, ver] = useState<number | null>(null);
  const [tabla, conTabla] = useState(false);

  const dias = Array.from({ length: DIAS }, (_, i) => {
    const desde = inicioDelDia(DIAS - 1 - i);
    const hasta = inicioDelDia(DIAS - 2 - i);
    const del = e.estudios.filter((s) => s.fecha >= desde && s.fecha < hasta);
    const n = { RX: 0, ECO: 0 };
    for (const s of del) n[TIPOS[s.tipo].modalidad]++;
    return { fecha: desde, ...n, total: del.length };
  });
  const tope = Math.ceil(Math.max(...dias.map((d) => d.total), 4) / 2) * 2;
  const marcas = [0, tope / 2, tope];
  const total = dias.reduce((a, d) => a + d.total, 0);
  const numero = (d: number) => new Date(d).getDate();

  return (
    <figure class="dm-grafica" data-prueba="grafica">
      <figcaption>
        <h4>Estudios por día</h4>
        <ul class="dm-leyenda">
          {SERIES.map((m) => (
            <li key={m} class={`serie-${m}`}>
              {MODALIDADES[m]}
            </li>
          ))}
        </ul>
        <button type="button" class="dm-enlace" aria-pressed={tabla} onClick={() => conTabla(!tabla)} data-prueba="grafica-tabla">
          {tabla ? 'Ver gráfica' : 'Ver tabla'}
        </button>
      </figcaption>
      {tabla ? (
        <div class="dm-corrida" tabIndex={0} role="region" aria-label="Estudios por día">
          <table class="dm-tabla densa">
            <thead>
              <tr>
                <th>Día</th>
                {SERIES.map((m) => (
                  <th key={m}>{MODALIDADES[m]}</th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {dias.toReversed().map((d) => (
                <tr key={d.fecha}>
                  <td>{diaLargo(d.fecha)}</td>
                  {SERIES.map((m) => (
                    <td key={m}>{d[m]}</td>
                  ))}
                  <td>{d.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          class="dm-trazo"
          tabIndex={0}
          role="group"
          aria-label={`${cuenta(total, 'estudio', 'estudios')} en dos semanas. Use las flechas para recorrer los días.`}
          onPointerLeave={() => ver(null)}
          onBlur={() => ver(null)}
          onFocus={(ev) => ev.currentTarget.matches(':focus-visible') && ver(DIAS - 1)}
          onKeyDown={(ev) => {
            const paso = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
            if (!paso) return;
            ev.preventDefault();
            ver(Math.min(DIAS - 1, Math.max(0, (activa ?? DIAS - 1) + paso)));
          }}
        >
          {marcas.map((m) => (
            <span key={m} class="dm-marca" aria-hidden="true" style={{ '--y': m / tope }}>
              {m}
            </span>
          ))}
          <div class="dm-columnas" aria-hidden="true">
            {dias.map((d, i) => (
              <div key={d.fecha} class={activa === i ? 'activa' : ''} onPointerEnter={() => ver(i)} onPointerDown={() => ver(i)}>
                <div class="dm-pila">
                  {SERIES.toReversed().map((m) => d[m] > 0 && <i key={m} class={`serie-${m}`} style={{ height: `${(d[m] / tope) * 100}%` }} />)}
                </div>
                <span class={i === DIAS - 1 ? 'hoy' : ''}>{i === DIAS - 1 ? 'Hoy' : numero(d.fecha)}</span>
              </div>
            ))}
          </div>
          {activa !== null && (
            <div class="dm-globo" role="status" style={{ '--x': (activa + 0.5) / DIAS }} data-lado={activa > DIAS / 2 ? 'izquierda' : 'derecha'}>
              <strong>{diaLargo(dias[activa].fecha)}</strong>
              {dias[activa].total ? (
                SERIES.map((m) => (
                  <span key={m} class={`serie-${m}`}>
                    <b>{dias[activa][m]}</b> {MODALIDADES[m]}
                  </span>
                ))
              ) : (
                <span>Sin atención</span>
              )}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
