import { useState } from 'preact/hooks';
import { PERFILES, PERMISOS, type Perfil, type Permiso, type Usuario } from '../datos';
import { useDemo, useRecordado } from '../estado';
import { Icono } from '../iconos';
import { Elegir, Segmentos, usePartes } from '../piezas';
import { cuando } from '../util';

const perfiles = Object.entries(PERFILES) as [Perfil, string][];

export default function Usuarios() {
  const [parte, ver] = useRecordado<'personas' | 'permisos' | 'acceso' | 'actividad'>('usuarios.parte', 'personas');
  return (
    <>
      <header class="dm-cabeza">
        <h3>Médicos y usuarios</h3>
      </header>
      <Segmentos
        rotulo="Qué ver"
        valor={parte}
        cambia={ver}
        prueba="partes-usuarios"
        opciones={[
          ['personas', 'Personas'],
          ['permisos', 'Permisos'],
          ['acceso', 'Acceso'],
          ['actividad', 'Actividad'],
        ]}
      />
      {parte === 'personas' && <Personas />}
      {parte === 'permisos' && <Permisos />}
      {parte === 'acceso' && <Acceso />}
      {parte === 'actividad' && <Actividad />}
    </>
  );
}

function Personas() {
  const { e, yo, cambiar } = useDemo();
  const poner = (u: Usuario, c: Partial<Usuario>, texto: string) => cambiar((v) => ({ usuarios: v.usuarios.map((x) => (x.id === u.id ? { ...x, ...c } : x)) }), texto);
  return (
    <table class="dm-tabla" data-prueba="tabla-usuarios">
      <thead>
        <tr>
          <th>Persona</th>
          <th>Perfil</th>
          <th>Acceso</th>
        </tr>
      </thead>
      <tbody>
        {e.usuarios.map((u) => (
          <tr key={u.id} class={u.activo ? '' : 'apagada'}>
            <td>
              <strong>{u.nombre}</strong>
              <small>{u === yo ? 'Es usted en esta sesión' : u.documento}</small>
            </td>
            <td>
              <select aria-label={`Perfil de ${u.nombre}`} value={u.perfil} disabled={u === yo} onChange={(ev) => poner(u, { perfil: perfiles[ev.currentTarget.selectedIndex][0] }, `Cambió el perfil de ${u.nombre} a ${perfiles[ev.currentTarget.selectedIndex][1]}`)}>
                {perfiles.map(([id, n]) => (
                  <option key={id} value={id}>
                    {n}
                  </option>
                ))}
              </select>
            </td>
            <td>
              <label class="dm-llave">
                <input type="checkbox" role="switch" checked={u.activo} disabled={u === yo} aria-label={`Acceso de ${u.nombre}`} onChange={() => poner(u, { activo: !u.activo }, `${u.activo ? 'Quitó' : 'Devolvió'} el acceso a ${u.nombre}`)} />
                <span>{u.activo ? 'Activo' : 'Sin acceso'}</span>
              </label>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Permisos() {
  const { e, cambiar, alguien, entrarComo } = useDemo();
  const alternar = (perfil: Perfil, p: Permiso, nombre: string) => {
    const tenia = e.permisos[perfil].includes(p);
    cambiar((v) => ({ permisos: { ...v.permisos, [perfil]: tenia ? v.permisos[perfil].filter((x) => x !== p) : [...v.permisos[perfil], p] } }), `${tenia ? 'Quitó' : 'Dio'} a ${PERFILES[perfil]} el permiso «${nombre}»`);
  };
  return (
    <>
      <p class="dm-nota">Cambie un permiso y entre con ese perfil para ver el efecto: los módulos y los botones que no le corresponden desaparecen.</p>
      <table class="dm-tabla dm-matriz" data-prueba="matriz-permisos">
        <thead>
          <tr>
            <th>Permiso</th>
            {perfiles.map(([id, n]) => (
              <th key={id}>
                <span>{n}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERMISOS.map((p) => (
            <tr key={p.id}>
              <th scope="row">{p.nombre}</th>
              {perfiles.map(([id, n]) => {
                const fijo = id === 'administrador' && p.id === 'gestionarUsuarios';
                return (
                  <td key={id}>
                    <label title={fijo ? 'Alguien tiene que poder administrar los permisos' : undefined}>
                      <input type="checkbox" checked={e.permisos[id].includes(p.id)} disabled={fijo} aria-label={`${p.nombre}, ${n}`} onChange={() => alternar(id, p.id, p.nombre)} data-prueba={`permiso-${id}-${p.id}`} />
                    </label>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td />
            {perfiles.map(([id, n]) => (
              <td key={id}>
                {id !== e.perfil && alguien(id) && (
                  <button type="button" class="dm-enlace" aria-label={`Entrar como ${n}`} onClick={() => entrarComo(id, `Ahora ve el programa como ${n}`)}>
                    Entrar
                  </button>
                )}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </>
  );
}

const LLAVES = [
  ['Documento', 'Dice quién es. Puede ser la cédula.'],
  ['Contraseña', 'Solo la conoce la persona.'],
  ['Código de un solo uso', 'Llega a su teléfono y vence en minutos.'],
];

function Acceso() {
  const [tiene, tener] = useState([true, false, false]);
  const faltan = LLAVES.filter((_, i) => !tiene[i]).map((l) => l[0].toLowerCase());
  const entra = !faltan.length;
  const soloDocumento = tiene[0] && !tiene[1] && !tiene[2];
  return (
    <div class="dm-acceso" data-prueba="acceso">
      <p class="dm-nota">La cédula sirve para identificar a la persona, pero no es la única llave: un documento lo puede conocer cualquiera. Marque con qué cuenta quien intenta entrar.</p>
      <ul>
        {LLAVES.map(([n, texto], i) => (
          <li key={n}>
            <label class="dm-acepta">
              <input type="checkbox" checked={tiene[i]} onChange={() => tener(tiene.map((x, k) => (k === i ? !x : x)))} />
              <span>
                {n}
                <small>{texto}</small>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p class={`dm-veredicto${entra ? ' entra' : ''}`} role="status">
        <Icono n={entra ? 'listo' : 'candado'} />
        <span>
          <strong>{entra ? 'Entra' : 'No entra'}</strong>
          {entra ? 'Ve solo lo que permite su perfil, y lo que haga queda registrado.' : soloDocumento ? 'Saber el documento de alguien no basta para abrir el programa.' : `Falta ${faltan.join(' y ')}.`}
        </span>
      </p>
    </div>
  );
}

function Actividad() {
  const { e } = useDemo();
  const [quien, de] = useRecordado('actividad.quien', '');
  const lista = e.actividad.filter((a) => !quien || a.quien === quien);
  const [visibles, mas] = usePartes('actividad', lista, 12);
  return (
    <>
      <div class="dm-filtros">
        <Elegir rotulo="Persona" valor={quien} cambia={de} opciones={[['', 'Todas las personas'], ...e.usuarios.map((u) => [u.nombre, u.nombre] as const)]} />
      </div>
      <ul class="dm-renglones anchos" data-prueba="actividad">
        {visibles.map((a) => (
          <li key={a.id}>
            <span>{a.texto}</span>
            <small>
              {a.quien}, {cuando(a.cuando)}
            </small>
          </li>
        ))}
        {!lista.length && <li>Todavía no ha hecho nada.</li>}
      </ul>
      {mas}
    </>
  );
}
