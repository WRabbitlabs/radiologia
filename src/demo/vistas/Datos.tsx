import { useState } from 'preact/hooks';
import { ahora, type Paciente } from '../datos';
import { useDemo } from '../estado';
import { Icono } from '../iconos';
import { leerFecha, revisar, type Campo, type Fila, type Problema } from '../migracion';
import { cuenta, descargarCsv } from '../util';

const CAMPOS: [Campo, string, string?][] = [
  ['nombre', 'Nombre'],
  ['documento', 'Documento', 'Sin documento'],
  ['nacimiento', 'Nacimiento', 'Sin fecha'],
  ['telefono', 'Teléfono', 'Sin teléfono'],
];

export default function Datos() {
  const { e, puede, ir, memoria, cambiar } = useDemo();
  const revisadas = e.filas.map((f) => ({ f, p: f.suerte === 'pendiente' ? revisar(f, e.filas, e.pacientes) : [] }));
  const abiertas = revisadas.filter((x) => x.f.suerte === 'pendiente');
  const listas = abiertas.filter((x) => !x.p.some((p) => p.impide));
  const arreglables = abiertas.filter((x) => x.p.some((p) => p.arreglo));
  const importadas = e.filas.filter((f) => f.suerte === 'importada').length;

  const poner = (n: number, c: Partial<Fila>, nota: string, texto: string) => cambiar((v) => ({ filas: v.filas.map((f) => (f.fila === n ? { ...f, ...c, historia: [...f.historia, nota] } : f)) }), texto);
  const arreglada = (f: Fila, p: Problema[]): Fila => {
    const a = p.filter((x) => x.arreglo);
    return a.length ? { ...f, ...Object.fromEntries(a.map((x) => [x.campo, x.arreglo])), historia: [...f.historia, ...a.map((x) => `${x.texto}: «${f[x.campo]}» pasó a «${x.arreglo}»`)] } : f;
  };
  const corregir = (cuales: typeof revisadas) => {
    const n = new Map(cuales.map((x) => [x.f.fila, arreglada(x.f, x.p)]));
    cambiar((v) => ({ filas: v.filas.map((f) => n.get(f.fila) ?? f) }), `Corrigió el formato de ${cuenta(cuales.length, 'fila', 'filas')}`);
  };
  const unir = (f: Fila, p: Problema) => poner(f.fila, { suerte: 'unida' }, `${p.texto}. Se unió para no duplicarla`, `Unió la fila ${f.fila} para no duplicar a la persona`);
  const importar = () => {
    const nuevos: Paciente[] = listas.map(({ f }, i) => ({ id: `p${e.pacientes.length + 1 + i}`, nombre: f.nombre, documento: f.documento, nacimiento: leerFecha(f.nacimiento) ?? '', telefono: f.telefono, correo: '', registrado: ahora() + i, origen: 'migración' }));
    const van = new Set(listas.map((x) => x.f.fila));
    cambiar(
      (v) => ({
        pacientes: [...v.pacientes, ...nuevos],
        filas: v.filas.map((f) => (van.has(f.fila) ? { ...f, suerte: 'importada', historia: [...f.historia, ...listas.find((x) => x.f.fila === f.fila)!.p.map((p) => p.texto), 'Importada'] } : f)),
      }),
      `Importó ${cuenta(nuevos.length, 'paciente', 'pacientes')} desde la planilla`,
    );
  };
  const verImportados = () => {
    memoria.set('pacientes.busca', '');
    ir('pacientes');
  };
  const registro = e.filas.filter((f) => f.historia.length);

  return (
    <>
      <header class="dm-cabeza">
        <h3>Pasar una planilla al programa</h3>
        <p role="status">
          {abiertas.length ? `${cuenta(abiertas.length, 'fila', 'filas')} por resolver, ${listas.length} ${listas.length === 1 ? 'lista' : 'listas'} para importar` : 'No quedan filas por resolver'}
        </p>
      </header>
      <p class="dm-nota">Esta planilla de muestra trae los errores de siempre. Lo evidente se corrige solo; lo dudoso lo decide una persona. En una migración real, el alcance se define después de revisar sus archivos.</p>
      <div class="dm-acciones">
        <button type="button" class="dm-boton" disabled={!listas.length} onClick={importar} data-prueba="importar">
          <Icono n="entrada" />
          {listas.length ? `Importar ${cuenta(listas.length, 'fila lista', 'filas listas')}` : 'Importar'}
        </button>
        <button type="button" class="dm-boton suave" disabled={!arreglables.length} onClick={() => corregir(arreglables)} data-prueba="corregir-todo">
          Corregir lo evidente
        </button>
        {importadas > 0 && puede('verPacientes') && (
          <button type="button" class="dm-boton suave" onClick={verImportados} data-prueba="ver-importados">
            Ver en Pacientes
          </button>
        )}
      </div>
      <table class="dm-tabla dm-planilla" data-prueba="planilla">
        <thead>
          <tr>
            <th>Fila</th>
            {CAMPOS.map(([c, n]) => (
              <th key={c}>{n}</th>
            ))}
            <th>Revisión</th>
          </tr>
        </thead>
        <tbody>
          {revisadas.map(({ f, p }) => {
            const repite = p.find((x) => x.repite);
            const falta = p.find((x) => x.impide && !x.arreglo && !x.repite);
            const formato = p.some((x) => x.arreglo);
            return (
              <tr key={f.fila} class={f.suerte === 'pendiente' ? '' : 'apagada'} data-prueba={`fila-${f.fila}`}>
                <td>{f.fila}</td>
                {CAMPOS.map(([c, , vacio]) => {
                  const x = p.find((y) => y.campo === c);
                  return (
                    <td key={c}>
                      {x?.arreglo ? (
                        <>
                          <del>{f[c]}</del> <ins>{x.arreglo}</ins>
                        </>
                      ) : (
                        <span class={x?.impide ? 'dm-bajo' : ''}>{f[c] || vacio}</span>
                      )}
                    </td>
                  );
                })}
                <td>
                  {f.suerte === 'pendiente' ? (
                    <div class="dm-decide">
                      {p.filter((x) => !x.arreglo).map((x) => (
                        <small key={x.texto} class={x.impide ? 'dm-bajo' : ''}>
                          {x.texto}
                        </small>
                      ))}
                      {!p.length && <small>Sin problemas</small>}
                      {falta && <Escribir key={falta.campo} falta={falta} guarda={(valor) => poner(f.fila, { [falta.campo]: valor }, `${falta.texto}${f[falta.campo] ? ` («${f[falta.campo]}»)` : ''}. Se completó a mano`, `Completó la fila ${f.fila}`)} />}
                      <span>
                        {repite && (
                          <button type="button" class="dm-enlace" onClick={() => unir(f, repite)}>
                            Unir
                          </button>
                        )}
                        {formato && (
                          <button type="button" class="dm-enlace" onClick={() => corregir([{ f, p }])}>
                            Corregir
                          </button>
                        )}
                        <button type="button" class="dm-enlace" onClick={() => poner(f.fila, { suerte: 'descartada' }, `${falta || repite ? `${(falta ?? repite)!.texto}. ` : ''}Se descartó`, `Descartó la fila ${f.fila}`)}>
                          Descartar
                        </button>
                      </span>
                    </div>
                  ) : (
                    <span class="dm-suerte">
                      <Icono n={f.suerte === 'importada' ? 'listo' : f.suerte === 'unida' ? 'unir' : 'quitar'} />
                      {{ importada: 'Importada', unida: 'Unida', descartada: 'Descartada' }[f.suerte]}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {registro.length > 0 && (
        <section class="dm-registro" data-prueba="registro-errores">
          <h4>Registro de la revisión</h4>
          <ul class="dm-renglones anchos">
            {registro.map((f) => (
              <li key={f.fila}>
                <span>
                  Fila {f.fila}, {f.nombre}
                </span>
                <small>{f.historia.join('. ')}.</small>
              </li>
            ))}
          </ul>
          <button type="button" class="dm-boton suave" onClick={() => descargarCsv('demostracion-registro-de-revision.csv', [['DATOS FICTICIOS'], [], ['Fila', 'Nombre', 'Qué pasó'], ...registro.map((f) => [f.fila, f.nombre, f.historia.join('. ')])])}>
            <Icono n="descargar" />
            Descargar registro
          </button>
        </section>
      )}
    </>
  );
}

/** Completar a mano el dato que nadie más puede adivinar. */
function Escribir({ falta, guarda }: { falta: Problema; guarda: (v: string) => void }) {
  const [valor, poner] = useState('');
  const esFecha = falta.campo === 'nacimiento';
  const sirve = esFecha ? !!leerFecha(valor) : /\d{3}/.test(valor);
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        if (sirve) guarda(valor);
      }}
    >
      <input aria-label={esFecha ? 'Fecha correcta, día, mes y año' : 'Documento correcto'} placeholder={esFecha ? '28/02/1990' : 'DEMO-2006'} value={valor} autocomplete="off" onInput={(ev) => poner(ev.currentTarget.value)} />
      <button type="submit" class="dm-enlace" disabled={!sirve}>
        Guardar
      </button>
    </form>
  );
}
