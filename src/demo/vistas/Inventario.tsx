import { useEffect, useState } from 'preact/hooks';
import { ahora } from '../datos';
import { useDemo } from '../estado';
import { Icono } from '../iconos';
import { Campo, Segmentos, usePartes } from '../piezas';
import { cuando, cuenta, minuscula, unidades } from '../util';

export default function Inventario() {
  const { e, yo, puede, cambiar } = useDemo();
  const mueve = puede('moverInventario');
  const [insumo, elegir] = useState(e.ruta.id ?? 'i2');
  const [tipo, ponerTipo] = useState<'entrada' | 'salida'>('entrada');
  const [cantidad, contar] = useState(1);
  const [motivo, explicar] = useState('');
  useEffect(() => {
    if (e.ruta.id) elegir(e.ruta.id);
  }, [e.ruta]);

  const actual = e.insumos.find((i) => i.id === insumo)!;
  const bajos = e.insumos.filter((i) => i.existencias <= i.minimo).length;
  const [movimientos, mas] = usePartes('movimientos', e.movimientos, 6);
  const error = !cantidad || cantidad < 1 ? 'Escriba una cantidad' : tipo === 'salida' && cantidad > actual.existencias ? `No alcanza: en bodega hay ${unidades(actual.existencias, actual.unidad)}` : undefined;

  const registrar = (ev: Event) => {
    ev.preventDefault();
    if (error) return;
    const signo = tipo === 'entrada' ? 1 : -1;
    cambiar(
      (v) => ({
        insumos: v.insumos.map((i) => (i.id === insumo ? { ...i, existencias: i.existencias + signo * cantidad } : i)),
        movimientos: [{ id: `m${v.movimientos.length + 1}`, insumo, tipo, cantidad, motivo: motivo.trim() || (tipo === 'entrada' ? 'Pedido recibido' : 'Consumo'), cuando: ahora(), quien: yo.nombre }, ...v.movimientos],
      }),
      `Registró la ${tipo} de ${unidades(cantidad, actual.unidad)} de ${minuscula(actual.nombre)}`,
    );
    contar(1);
    explicar('');
  };

  return (
    <div class="dm-doble fija">
      <div class="dm-lista">
        <header class="dm-cabeza">
          <h3>Inventario</h3>
          <p role="status">{bajos ? `${cuenta(bajos, 'insumo', 'insumos')} por agotarse` : 'Todo por encima del mínimo'}</p>
        </header>
        <table class="dm-tabla de-inventario" data-prueba="tabla-inventario">
          <thead>
            <tr>
              <th>Insumo</th>
              <th>Existencias</th>
            </tr>
          </thead>
          <tbody>
            {e.insumos.map((i) => {
              const bajo = i.existencias <= i.minimo;
              return (
                <tr key={i.id} class={mueve && i.id === insumo ? 'elegida' : ''}>
                  <td>
                    {mueve ? (
                      <button type="button" class="dm-fila" aria-pressed={i.id === insumo} onClick={() => elegir(i.id)}>
                        <strong>{i.nombre}</strong>
                      </button>
                    ) : (
                      <strong>{i.nombre}</strong>
                    )}
                  </td>
                  <td>
                    <span class={`dm-nivel${bajo ? ' bajo' : ''}`}>
                      <span>
                        {bajo && <Icono n="alerta" />}
                        <b>{i.existencias}</b> {i.unidad}
                      </span>
                      <i style={{ '--lleno': Math.min(1, i.existencias / (i.minimo * 3)) }} />
                      <small>mínimo {i.minimo}</small>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <aside class="dm-ficha">
        {mueve ? (
          <form class="dm-formulario" noValidate onSubmit={registrar} data-prueba="form-inventario">
            <h3>Registrar movimiento</h3>
            <Segmentos
              rotulo="Tipo de movimiento"
              valor={tipo}
              cambia={ponerTipo}
              prueba="tipo-movimiento"
              opciones={[
                ['entrada', 'Entrada', 'entrada'],
                ['salida', 'Salida', 'salida'],
              ]}
            />
            <Campo rotulo="Insumo" ayuda={`En bodega hay ${unidades(actual.existencias, actual.unidad)}`}>
              {(p) => (
                <select {...p} value={insumo} onChange={(ev) => elegir(ev.currentTarget.value)} data-prueba="campo-insumo">
                  {e.insumos.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.nombre}
                    </option>
                  ))}
                </select>
              )}
            </Campo>
            <Campo rotulo="Cantidad" error={error}>
              {(p) => (
                <span class="dm-conteo">
                  <button type="button" aria-label="Una menos" disabled={cantidad <= 1} onClick={() => contar(cantidad - 1)}>
                    <Icono n="menos" />
                  </button>
                  <input {...p} type="number" min="1" inputMode="numeric" value={cantidad || ''} onInput={(ev) => contar(Math.floor(ev.currentTarget.valueAsNumber) || 0)} data-prueba="campo-cantidad" />
                  <button type="button" aria-label="Una más" onClick={() => contar(cantidad + 1)}>
                    <Icono n="mas" />
                  </button>
                </span>
              )}
            </Campo>
            <Campo rotulo="Motivo (opcional)">{(p) => <input {...p} value={motivo} autocomplete="off" placeholder={tipo === 'entrada' ? 'Pedido recibido' : 'Consumo'} onInput={(ev) => explicar(ev.currentTarget.value)} />}</Campo>
            <button type="submit" class="dm-boton" disabled={!!error} data-prueba="guardar-movimiento">
              Registrar {tipo}
            </button>
          </form>
        ) : (
          <p class="dm-nota">
            <Icono n="candado" />
            Su perfil puede ver el inventario, pero no registrar movimientos.
          </p>
        )}
        <h4>Últimos movimientos</h4>
        <ul class="dm-renglones" data-prueba="movimientos">
          {movimientos.map((m) => {
            const i = e.insumos.find((x) => x.id === m.insumo)!;
            return (
              <li key={m.id}>
                <span>
                  {m.tipo === 'entrada' ? 'Entrada' : 'Salida'} de {unidades(m.cantidad, i.unidad)} de {minuscula(i.nombre)}
                </span>
                <small>
                  {m.motivo}. {m.quien}, {cuando(m.cuando)}
                </small>
              </li>
            );
          })}
        </ul>
        {mas}
      </aside>
    </div>
  );
}
