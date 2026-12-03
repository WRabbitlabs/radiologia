import { useState } from 'preact/hooks';
import { ahora, ESTADOS, MODALIDADES, TIPOS, type TipoEstudio } from '../datos';
import { useDemo, useRecordado } from '../estado';
import { Icono } from '../iconos';
import { nombreEstado, pasoDe, Segmentos } from '../piezas';
import { cuando, cuenta, descargarCsv, dia, hora, inicioDelDia } from '../util';

type Que = 'estudios' | 'pacientes' | 'inventario' | 'actividad';

export default function Administracion() {
  const { e, yo, puede, cambiar } = useDemo();
  const [dias, periodo] = useRecordado('administracion.dias', 6);
  const [que, elegir] = useState<Que>('estudios');
  const desde = inicioDelDia(dias);
  const lista = e.estudios.filter((s) => s.fecha >= desde && s.fecha < inicioDelDia(-1));
  const nombre = (id: string) => e.pacientes.find((p) => p.id === id)?.nombre ?? '';

  const grupos: [string, [string, number][]][] = [
    ['Por tipo de estudio', (Object.keys(TIPOS) as TipoEstudio[]).map((t) => [`${TIPOS[t].nombre}`, lista.filter((s) => s.tipo === t).length])],
    ['Por punto del proceso', ESTADOS.map((x) => [x.nombre, lista.filter((s) => s.estado === x.id).length])],
    ['Leídos por cada médico', e.usuarios.filter((u) => u.perfil === 'medico').map((u) => [u.nombre, lista.filter((s) => s.medico === u.nombre && pasoDe(s.estado) >= 3).length])],
  ];

  const hojas: Record<Que, () => (string | number)[][]> = {
    estudios: () => [['Estudio', 'Paciente', 'Modalidad', 'Tipo', 'Fecha', 'Hora', 'Sala', 'Médico', 'Estado'], ...lista.map((s) => [s.id, nombre(s.paciente), MODALIDADES[TIPOS[s.tipo].modalidad], TIPOS[s.tipo].nombre, new Date(s.fecha).toLocaleDateString('sv'), hora(s.fecha), s.sala, s.medico, nombreEstado(s.estado)])],
    pacientes: () => [['Nombre', 'Documento', 'Nacimiento', 'Teléfono', 'Correo'], ...e.pacientes.map((p) => [p.nombre, p.documento, p.nacimiento, p.telefono, p.correo])],
    inventario: () => [['Insumo', 'Existencias', 'Unidad', 'Mínimo'], ...e.insumos.map((i) => [i.nombre, i.existencias, i.unidad, i.minimo])],
    actividad: () => [['Cuándo', 'Quién', 'Qué hizo'], ...e.actividad.map((a) => [cuando(a.cuando), a.quien, a.texto])],
  };
  const exportar = () => {
    descargarCsv(`demostracion-${que}.csv`, [['DATOS FICTICIOS'], [`Exportado por ${yo.nombre}, ${cuando(ahora())}`], [], ...hojas[que]()]);
    cambiar(() => ({}), `Exportó el archivo de ${que}`);
  };

  return (
    <>
      <header class="dm-cabeza">
        <h3>Administración</h3>
        <p role="status">
          {cuenta(lista.length, 'estudio', 'estudios')} desde el {dia(desde).toLowerCase()}
        </p>
      </header>
      <Segmentos
        rotulo="Periodo"
        valor={dias}
        cambia={periodo}
        prueba="periodo"
        opciones={[
          [6, '7 días'],
          [13, '14 días'],
          [27, '28 días'],
        ]}
      />
      <div class="dm-resumen">
        {grupos.map(([titulo, filas]) => {
          const tope = Math.max(...filas.map((f) => f[1]), 1);
          return (
            <section key={titulo}>
              <h4>{titulo}</h4>
              <dl>
                {filas.map(([n, v]) => (
                  <div key={n}>
                    <dt>{n}</dt>
                    <dd>
                      <i style={{ width: `${(v / tope) * 100}%` }} />
                      <b>{v}</b>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
        <section class="dm-exporta">
          <h4>Exportar</h4>
          {puede('exportar') ? (
            <>
              <Segmentos
                rotulo="Qué exportar"
                valor={que}
                cambia={elegir}
                opciones={[
                  ['estudios', 'Estudios'],
                  ['pacientes', 'Pacientes'],
                  ['inventario', 'Inventario'],
                  ['actividad', 'Actividad'],
                ]}
              />
              <p class="dm-nota">El archivo abre en Excel, sale marcado como datos ficticios y la descarga queda en el registro de actividad.</p>
              <button type="button" class="dm-boton" onClick={exportar} data-prueba="exportar">
                <Icono n="descargar" />
                Descargar archivo
              </button>
            </>
          ) : (
            <p class="dm-nota">
              <Icono n="candado" />
              Su perfil puede ver los reportes, pero no exportarlos.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
