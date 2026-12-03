import { useEffect, useRef, useState } from 'preact/hooks';
import { ahora, TIPOS, type Paciente, type TipoEstudio } from '../datos';
import { useDemo, useRecordado } from '../estado';
import { Icono } from '../iconos';
import { documentoLimpio, fechaComun, nombreLimpio } from '../migracion';
import { Campo, Estado, Mini, usePartes, Vacio } from '../piezas';
import { cuando, cuenta, dia, edad, plano, proximoDia } from '../util';

export const coincide = (p: Paciente, busca: string): boolean => {
  const t = plano(busca);
  const n = t.replace(/\D/g, '');
  return t.split(' ').every((x) => plano(`${p.nombre} ${p.documento}`).includes(x)) || (n.length > 2 && [p.telefono, p.documento].some((x) => x.replace(/\D/g, '').includes(n)));
};

export default function Pacientes() {
  const { e, puede, ir, volver } = useDemo();
  const [busca, buscar] = useRecordado('pacientes.busca', '');
  const ficha = e.pacientes.find((p) => p.id === e.ruta.id);
  const nuevo = e.ruta.id === 'nuevo' && puede('registrarPacientes');
  const ultimo = new Map<string, number>();
  for (const s of e.estudios) if (s.estado !== 'programado') ultimo.set(s.paciente, Math.max(ultimo.get(s.paciente) ?? 0, s.fecha));
  const lista = e.pacientes.filter((p) => !busca || coincide(p, busca)).sort((a, b) => Math.max(b.registrado, ultimo.get(b.id) ?? 0) - Math.max(a.registrado, ultimo.get(a.id) ?? 0));
  const [visibles, mas] = usePartes('pacientes', lista, 14);

  return (
    <div class="dm-doble" data-abierta={!!(ficha || nuevo)}>
      <div class="dm-lista">
        <header class="dm-cabeza">
          <h3>Pacientes</h3>
          <p role="status">{cuenta(lista.length, 'paciente', 'pacientes')}</p>
          {puede('registrarPacientes') && (
            <button type="button" class="dm-boton" data-id="nuevo" onClick={() => ir('pacientes', 'nuevo')} data-prueba="registrar-paciente">
              <Icono n="mas" />
              Registrar paciente
            </button>
          )}
        </header>
        <label class="dm-busca">
          <Icono n="buscar" />
          <input type="search" placeholder="Nombre, documento o teléfono" aria-label="Buscar pacientes por nombre, documento o teléfono" value={busca} onInput={(ev) => buscar(ev.currentTarget.value)} data-prueba="buscar-paciente" />
        </label>
        {lista.length ? (
          <table class="dm-tabla" data-prueba="tabla-pacientes">
            <thead>
              <tr>
                <th>Paciente</th>
                <th class="dm-ancha">Edad</th>
                <th class="dm-ancha">Teléfono</th>
                <th>Último estudio</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.id} data-clic class={p === ficha ? 'elegida' : ''} onClick={() => ir('pacientes', p.id)}>
                  <td>
                    <button type="button" class="dm-fila" data-id={p.id} aria-current={p === ficha}>
                      <span>
                        <strong>{p.nombre}</strong>
                        <small>{p.documento}</small>
                      </span>
                    </button>
                  </td>
                  <td class="dm-ancha">{edad(p.nacimiento)}</td>
                  <td class="dm-ancha">{p.telefono || 'Sin dato'}</td>
                  <td>{ultimo.has(p.id) ? dia(ultimo.get(p.id)!) : 'Sin estudios'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Vacio icono="buscar">Nadie coincide con «{busca}». Pruebe con el apellido o con parte del documento.</Vacio>
        )}
        {mas}
      </div>
      {(ficha || nuevo) && (
        <aside class="dm-ficha">
          <button type="button" class="dm-cerrar" onClick={volver} data-prueba="cerrar-ficha">
            <Icono n="cerrar" />
            <span>Cerrar</span>
          </button>
          {ficha ? <Ficha key={ficha.id} p={ficha} /> : <Formulario />}
        </aside>
      )}
    </div>
  );
}

function Ficha({ p }: { p: Paciente }) {
  const { e, puede, ir } = useDemo();
  const [corrige, corregir] = useState(false);
  const estudios = e.estudios.filter((s) => s.paciente === p.id);
  if (corrige) return <Formulario de={p} listo={() => corregir(false)} />;
  return (
    <div data-prueba="ficha-paciente">
      <h3 tabIndex={-1} data-titulo>
        {p.nombre}
      </h3>
      <dl class="dm-datos">
        <div>
          <dt>Documento</dt>
          <dd>{p.documento}</dd>
        </div>
        <div>
          <dt>Nacimiento</dt>
          <dd>{p.nacimiento ? `${fechaComun(p.nacimiento)}, ${edad(p.nacimiento)}` : 'Pendiente'}</dd>
        </div>
        <div>
          <dt>Teléfono</dt>
          <dd>{p.telefono || 'Pendiente'}</dd>
        </div>
        <div>
          <dt>Correo</dt>
          <dd>{p.correo || 'Pendiente'}</dd>
        </div>
        <div>
          <dt>Registro</dt>
          <dd>
            {dia(p.registrado)}, por {p.origen}
          </dd>
        </div>
      </dl>
      {puede('registrarPacientes') && (
        <div class="dm-acciones">
          <button type="button" class="dm-boton suave" onClick={() => corregir(true)} data-prueba="corregir-paciente">
            <Icono n="manual" />
            Corregir datos
          </button>
          <Programar p={p} />
        </div>
      )}
      <h4>Historial de estudios</h4>
      {estudios.length ? (
        <ul class="dm-historial">
          {estudios.map((s) => (
            <li key={s.id}>
              <button type="button" class="dm-fila" data-id={s.id} disabled={!puede('verEstudios')} onClick={() => ir('estudios', s.id)}>
                <Mini s={s} />
                <span>
                  <strong>{TIPOS[s.tipo].nombre}</strong>
                  <small>{cuando(s.fecha)}</small>
                </span>
                <Estado de={s.estado} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p class="dm-nota">Todavía no tiene estudios.</p>
      )}
    </div>
  );
}

/** Programar un estudio: el primer paso del proceso que después sigue en el módulo de estudios. */
function Programar({ p }: { p: Paciente }) {
  const { e, yo, cambiar } = useDemo();
  const [abierto, abrir] = useState(false);
  const caja = useRef<HTMLFormElement>(null);
  useEffect(() => caja.current?.querySelector('select')?.focus(), [abierto]);
  const [d, poner] = useState({ tipo: 'torax-pa' as TipoEstudio, dia: iso(proximoDia()), hora: '09:00' });
  const fecha = new Date(`${d.dia}T${d.hora}`).getTime();
  const pasada = fecha < ahora() ? 'Esa hora ya pasó' : undefined;
  if (!abierto)
    return (
      <button type="button" class="dm-boton suave" onClick={() => abrir(true)} data-prueba="programar-estudio">
        <Icono n="calendario" />
        Programar estudio
      </button>
    );
  const guardar = (ev: Event) => {
    ev.preventDefault();
    if (pasada) return;
    const rx = TIPOS[d.tipo].modalidad === 'RX';
    const medico = e.usuarios.find((u) => u.perfil === 'medico' && u.activo)?.nombre ?? 'Por asignar';
    const id = `E${Math.max(...e.estudios.map((s) => Number(s.id.slice(1)))) + 1}`;
    cambiar(
      (v) => ({
        estudios: [{ id, paciente: p.id, tipo: d.tipo, fecha, sala: rx ? 'Sala 1 de rayos X' : 'Consultorio de ecografía', estado: 'programado' as const, medico, traza: [{ cuando: ahora(), quien: yo.nombre, que: 'Programó el estudio' }] }, ...v.estudios].sort((a, b) => b.fecha - a.fecha),
      }),
      `Programó el estudio ${id} de ${p.nombre}`,
    );
    abrir(false);
  };
  return (
    <form ref={caja} class="dm-programar" onSubmit={guardar}>
      <Campo rotulo="Estudio">
        {(c) => (
          <select {...c} value={d.tipo} onChange={(ev) => poner({ ...d, tipo: ev.currentTarget.value as TipoEstudio })}>
            {Object.entries(TIPOS).map(([id, t]) => (
              <option key={id} value={id}>
                {t.nombre}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <div class="dm-par">
        <Campo rotulo="Día">{(c) => <input {...c} type="date" required min={hoyIso()} value={d.dia} onInput={(ev) => poner({ ...d, dia: ev.currentTarget.value })} />}</Campo>
        <Campo rotulo="Hora" error={pasada}>{(c) => <input {...c} type="time" required value={d.hora} onInput={(ev) => poner({ ...d, hora: ev.currentTarget.value })} />}</Campo>
      </div>
      <div class="dm-acciones">
        <button type="submit" class="dm-boton" data-prueba="guardar-programado">
          Programar
        </button>
        <button type="button" class="dm-boton suave" onClick={() => abrir(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

const iso = (ms: number) => new Date(ms).toLocaleDateString('sv');
const hoyIso = () => iso(Date.now());

function Formulario({ de, listo }: { de?: Paciente; listo?: () => void }) {
  const { e, ir, cambiar } = useDemo();
  const [d, poner] = useState({ nombre: de?.nombre ?? '', documento: de?.documento.slice(5) ?? '', nacimiento: de?.nacimiento ?? '', telefono: de?.telefono ?? '', correo: de?.correo ?? '', autoriza: !!de, otra: false });
  const [revisado, revisar] = useState(false);
  const caja = useRef<HTMLFormElement>(null);
  const poniendo = (k: keyof typeof d) => (ev: { currentTarget: HTMLInputElement }) => poner({ ...d, [k]: ev.currentTarget.value, ...(k === 'nombre' && { otra: false }) });

  const documento = documentoLimpio(d.documento);
  const otros = e.pacientes.filter((p) => p.id !== de?.id);
  const mismo = documento ? otros.find((p) => p.documento === documento) : undefined;
  const partes = plano(d.nombre).split(' ');
  const parecidos = partes.length > 1 && d.nombre !== de?.nombre ? otros.filter((p) => partes.every((x) => x.length > 2 && plano(p.nombre).split(' ').some((y) => y === x || (x.length > 4 && y.startsWith(x.slice(0, -1)))))) : [];

  const errores: Partial<Record<keyof typeof d, string>> = {
    nombre: partes.length < 2 ? 'Escriba el nombre y el apellido' : undefined,
    documento: !documento ? 'Escriba un número de documento' : mismo ? `Ese documento ya es de ${mismo.nombre}` : undefined,
    nacimiento: !d.nacimiento ? 'Elija la fecha de nacimiento' : d.nacimiento > hoyIso() ? 'La fecha no puede ser futura' : d.nacimiento < '1900' ? 'Revise el año' : undefined,
    telefono: !d.telefono && !d.correo ? 'Escriba un teléfono o un correo' : undefined,
    correo: d.correo && !/^\S+@\S+\.\S+$/.test(d.correo) ? 'Revise el correo' : undefined,
    autoriza: !d.autoriza ? 'Sin esta autorización no se pueden guardar los datos' : undefined,
    otra: parecidos.length && !d.otra ? 'x' : undefined,
  };
  const mal = (k: keyof typeof d) => (revisado ? errores[k] : undefined);

  useEffect(() => {
    if (revisado) caja.current?.querySelector<HTMLElement>('[aria-invalid="true"], .dm-parecidos button')?.focus();
  }, [revisado]);

  useEffect(() => {
    if (de) caja.current?.querySelector('input')?.focus();
  }, []);

  const guardar = (ev: Event) => {
    ev.preventDefault();
    if (Object.values(errores).some(Boolean)) {
      revisar(false);
      return setTimeout(revisar, 0, true);
    }
    const datos = { nombre: nombreLimpio(d.nombre), documento, nacimiento: d.nacimiento, telefono: d.telefono.trim(), correo: d.correo.trim() };
    if (de) {
      cambiar((v) => ({ pacientes: v.pacientes.map((p) => (p.id === de.id ? { ...p, ...datos } : p)) }), `Corrigió los datos de ${datos.nombre}`);
      return listo?.();
    }
    const id = `p${e.pacientes.length + 1}`;
    cambiar((v) => ({ pacientes: [...v.pacientes, { id, ...datos, registrado: ahora(), origen: 'recepción' }], ruta: { modulo: 'pacientes', id } }), `Registró a ${datos.nombre}`);
  };
  const ejemplo = () => {
    const n = 4000 + e.pacientes.length;
    poner({ nombre: 'Eduviges Palosanto', documento: String(n), nacimiento: '1979-04-18', telefono: `000 000 ${n}`, correo: 'eduviges@ejemplo.test', autoriza: true, otra: false });
  };

  return (
    <form ref={caja} class="dm-formulario" noValidate onSubmit={guardar} data-prueba="form-paciente">
      <h3 tabIndex={-1} data-titulo>
        {de ? 'Corregir datos' : 'Registrar paciente'}
      </h3>
      {!de && (
        <p class="dm-nota">
          No escriba datos de personas reales.{' '}
          <button type="button" class="dm-enlace" onClick={ejemplo} data-prueba="llenar-ejemplo">
            Llenar con un ejemplo
          </button>
        </p>
      )}
      <Campo rotulo="Nombre completo" error={mal('nombre')} ayuda={de ? undefined : 'Escriba «fidelia guayacan» para ver el aviso de posible duplicado'}>
        {(p) => <input {...p} value={d.nombre} autocomplete="off" onInput={poniendo('nombre')} data-prueba="campo-nombre" />}
      </Campo>
      {parecidos.length > 0 && !d.otra && (
        <div class="dm-parecidos" role="alert" data-prueba="posible-duplicado">
          <p>
            <Icono n="alerta" />
            Puede que esta ficha ya exista: {parecidos[0].nombre}, {parecidos[0].documento}
          </p>
          <button type="button" class="dm-boton" onClick={() => ir('pacientes', parecidos[0].id)}>
            Abrir esa ficha
          </button>
          <button type="button" class="dm-boton suave" onClick={() => poner({ ...d, otra: true })} data-prueba="otra-persona">
            Es otra persona
          </button>
        </div>
      )}
      <div class="dm-par">
        <Campo rotulo="Documento" error={mal('documento') || (mismo && errores.documento)}>
          {(p) => (
            <span class="dm-prefijo">
              DEMO-
              <input {...p} value={d.documento} inputMode="numeric" autocomplete="off" onInput={poniendo('documento')} data-prueba="campo-documento" />
            </span>
          )}
        </Campo>
        <Campo rotulo="Fecha de nacimiento" error={mal('nacimiento')}>
          {(p) => <input {...p} type="date" max={hoyIso()} value={d.nacimiento} onInput={poniendo('nacimiento')} data-prueba="campo-nacimiento" />}
        </Campo>
        <Campo rotulo="Teléfono" error={mal('telefono')}>
          {(p) => <input {...p} type="tel" autocomplete="off" value={d.telefono} onInput={poniendo('telefono')} data-prueba="campo-telefono" />}
        </Campo>
        <Campo rotulo="Correo" error={mal('correo')}>
          {(p) => <input {...p} type="email" autocomplete="off" value={d.correo} onInput={poniendo('correo')} data-prueba="campo-correo" />}
        </Campo>
      </div>
      <label class={`dm-acepta${mal('autoriza') ? ' mal' : ''}`}>
        <input type="checkbox" checked={d.autoriza} aria-invalid={mal('autoriza') ? true : undefined} onChange={(ev) => poner({ ...d, autoriza: ev.currentTarget.checked })} data-prueba="campo-autoriza" />
        <span>
          El paciente autorizó el tratamiento de sus datos personales
          {mal('autoriza') && <small>{errores.autoriza}</small>}
        </span>
      </label>
      <div class="dm-acciones">
        <button type="submit" class="dm-boton" data-prueba="guardar-paciente">
          {de ? 'Guardar cambios' : 'Registrar'}
        </button>
        {de && (
          <button type="button" class="dm-boton suave" onClick={listo}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
