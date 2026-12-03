import { ahora, ESTADOS, MODALIDADES, PERFILES, TIPOS, type EstadoEstudio, type Estudio, type Modalidad, type Perfil, type Permiso } from '../datos';
import { useDemo, useRecordado } from '../estado';
import { Icono } from '../iconos';
import { Elegir, Estado, Mini, pasoDe, usePartes, Vacio } from '../piezas';
import { cuando, cuenta, dia, hora, inicioDelDia } from '../util';
import Visor from '../Visor';

/** Cuántos días hacia atrás; −1 son los que vienen. */
const TODO = 9999;
const PERIODOS = [
  [TODO, 'Todas las fechas'],
  [-1, 'Próximos días'],
  [0, 'Hoy'],
  [6, 'Últimos 7 días'],
  [27, 'Últimas 4 semanas'],
] as const;

/** Qué permite pasar a cada estado, y cómo se llama ese paso. */
const PASOS: Partial<Record<EstadoEstudio, { permiso: Permiso; boton: string; hecho: string }>> = {
  recibido: { permiso: 'recibirEstudios', boton: 'Registrar la llegada', hecho: 'Registró la llegada del estudio' },
  'en-lectura': { permiso: 'leerEstudios', boton: 'Tomar para leer', hecho: 'Tomó para leer el estudio' },
  leido: { permiso: 'leerEstudios', boton: 'Marcar como leído', hecho: 'Terminó de leer el estudio' },
  entregado: { permiso: 'entregar', boton: 'Entregar al paciente', hecho: 'Entregó al paciente el estudio' },
};

export default function Estudios() {
  const { e } = useDemo();
  const abierto = e.estudios.find((s) => s.id === e.ruta.id);
  return abierto ? <Detalle s={abierto} /> : <Lista />;
}

function Lista() {
  const { e, ir } = useDemo();
  const [modalidad, porModalidad] = useRecordado<Modalidad | ''>('estudios.modalidad', '');
  const [estado, porEstado] = useRecordado<EstadoEstudio | ''>('estudios.estado', '');
  const [periodo, porPeriodo] = useRecordado<number>('estudios.periodo', TODO);
  const desde = inicioDelDia(periodo);
  const hasta = periodo < 0 || periodo === TODO ? Infinity : inicioDelDia(-1);
  const lista = e.estudios.filter((s) => s.fecha >= desde && s.fecha < hasta && (!estado || s.estado === estado) && (!modalidad || TIPOS[s.tipo].modalidad === modalidad));
  const [visibles, mas] = usePartes('estudios', lista, 14);
  const filtrado = modalidad || estado || periodo !== TODO;

  return (
    <>
      <header class="dm-cabeza">
        <h3>Estudios</h3>
        <p role="status">{cuenta(lista.length, 'estudio', 'estudios')}</p>
      </header>
      <div class="dm-filtros">
        <Elegir rotulo="Fecha" valor={periodo} opciones={PERIODOS} cambia={porPeriodo} prueba="filtro-fecha" />
        <Elegir rotulo="Modalidad" valor={modalidad} opciones={[['', 'Todas las modalidades'], ...(Object.entries(MODALIDADES) as [Modalidad, string][])]} cambia={porModalidad} prueba="filtro-modalidad" />
        <Elegir rotulo="Estado" valor={estado} opciones={[['', 'Todos los estados'], ...ESTADOS.map((x) => [x.id, x.nombre] as const)]} cambia={porEstado} prueba="filtro-estado" />
        {filtrado && (
          <button type="button" class="dm-boton suave" onClick={() => (porModalidad(''), porEstado(''), porPeriodo(TODO))}>
            Quitar filtros
          </button>
        )}
      </div>
      {lista.length ? (
        <table class="dm-tabla de-estudios" data-prueba="tabla-estudios">
          <thead>
            <tr>
              <th>Paciente y estudio</th>
              <th>Fecha</th>
              <th class="dm-ancha">Código</th>
              <th class="dm-ancha">Sala</th>
              <th class="dm-ancha">Médico</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((s) => (
              <tr key={s.id} data-clic onClick={() => ir('estudios', s.id)}>
                <td>
                  <button type="button" class="dm-fila" data-id={s.id}>
                    <Mini s={s} />
                    <span>
                      <strong>{e.pacientes.find((p) => p.id === s.paciente)?.nombre}</strong>
                      <small>{TIPOS[s.tipo].nombre}</small>
                    </span>
                  </button>
                </td>
                <td>
                  {dia(s.fecha)}
                  <small> {hora(s.fecha)}</small>
                </td>
                <td class="dm-ancha">{s.id}</td>
                <td class="dm-ancha">{s.sala}</td>
                <td class="dm-ancha">{s.medico}</td>
                <td>
                  <Estado de={s.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Vacio icono="estudios">Ningún estudio cumple esos filtros.</Vacio>
      )}
      {mas}
    </>
  );
}

function Detalle({ s }: { s: Estudio }) {
  const { e, yo, puede, alguien, ir, volver, cambiar, entrarComo } = useDemo();
  const paciente = e.pacientes.find((p) => p.id === s.paciente)!;
  const tipo = TIPOS[s.tipo];
  const n = pasoDe(s.estado);
  const siguiente = ESTADOS[n + 1];
  const paso = siguiente && PASOS[siguiente.id];
  const anteriores = e.estudios.filter((x) => x.paciente === s.paciente && x.tipo === s.tipo && x.fecha < s.fecha && x.estado !== 'programado');
  const quienes = paso ? (Object.keys(PERFILES) as Perfil[]).filter((p) => puede(paso.permiso, p) && alguien(p)) : [];
  // El administrador puede con todo: solo se nombra si no hay nadie más.
  if (quienes.length > 1 && quienes[0] === 'administrador') quienes.shift();

  const avanzar = () =>
    cambiar(
      (v) => ({
        estudios: v.estudios
          // Si el paciente llegó antes de la fecha programada, el estudio queda con la fecha en que se hizo.
          .map((x) => (x.id === s.id ? { ...x, fecha: Math.min(x.fecha, ahora()), estado: siguiente.id, medico: siguiente.id === 'en-lectura' && e.perfil === 'medico' ? yo.nombre : x.medico, traza: [...x.traza, { cuando: ahora(), quien: yo.nombre, que: paso!.hecho }] } : x))
          .sort((a, b) => b.fecha - a.fecha),
      }),
      `${paso!.hecho} ${s.id}`,
    );

  return (
    <>
      <header class="dm-cabeza">
        <button type="button" class="dm-boton suave dm-volver" onClick={volver} data-prueba="volver">
          <Icono n="volver" />
          <span>Volver</span>
        </button>
        <div>
          <h3 tabIndex={-1} data-titulo>
            {tipo.nombre}
          </h3>
          <p>
            {paciente.nombre}, {cuando(s.fecha)}
          </p>
        </div>
      </header>
      <div class="dm-lectura">
        {s.estado === 'programado' ? (
          <div class="dm-espera">
            <Vacio icono="calendario">Programado: {cuando(s.fecha)} Las imágenes aparecen aquí cuando llegan del equipo.</Vacio>
          </div>
        ) : (
          <Visor s={s} anteriores={anteriores} />
        )}
        <aside class="dm-lado">
          <dl class="dm-datos">
            <div>
              <dt>Paciente</dt>
              <dd>
                {puede('verPacientes') ? (
                  <button type="button" class="dm-enlace" onClick={() => ir('pacientes', paciente.id)} data-prueba="ver-ficha">
                    {paciente.nombre}
                  </button>
                ) : (
                  paciente.nombre
                )}
              </dd>
            </div>
            <div>
              <dt>Estudio</dt>
              <dd>
                {MODALIDADES[tipo.modalidad]}, {s.id}
              </dd>
            </div>
            <div>
              <dt>Sala</dt>
              <dd>{s.sala}</dd>
            </div>
            <div>
              <dt>Médico</dt>
              <dd>{s.medico}</dd>
            </div>
            <div>
              <dt>Formato del archivo</dt>
              <dd>Por confirmar con sus equipos</dd>
            </div>
          </dl>
          <h4>Proceso del estudio</h4>
          <ol class="dm-proceso" data-prueba="proceso">
            {ESTADOS.map((x, i) => (
              <li key={x.id} class={i <= n ? 'hecho' : ''} aria-current={i === n ? 'step' : undefined}>
                <strong>{x.nombre}</strong>
                {s.traza[i] && (
                  <small>
                    {s.traza[i].quien}, {cuando(s.traza[i].cuando)}
                  </small>
                )}
                {paso && i === n + 1 && puede(paso.permiso) && (
                  <button type="button" class="dm-boton" onClick={avanzar} data-prueba="avanzar-estudio">
                    {paso.boton}
                  </button>
                )}
                {paso && i === n + 1 && !puede(paso.permiso) && (
                  <small class="dm-ajeno">
                    <Icono n="candado" />
                    {quienes.length ? `Este paso lo hace otro perfil: ${quienes.map((p) => PERFILES[p]).join(' o ')}.` : 'Nadie activo tiene permiso para este paso.'}
                    {quienes[0] && (
                      <button type="button" class="dm-enlace" onClick={() => entrarComo(quienes[0], `Ahora ve el programa como ${PERFILES[quienes[0]]}`)}>
                        Entrar como {PERFILES[quienes[0]]}
                      </button>
                    )}
                  </small>
                )}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </>
  );
}
