import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';
import { ESTADOS, TIPOS, type EstadoEstudio, type Estudio } from './datos';
import { useDemo, useRecordado } from './estado';
import { Icono, type NombreIcono } from './iconos';

export const pasoDe = (e: EstadoEstudio): number => ESTADOS.findIndex((x) => x.id === e);
export const nombreEstado = (e: EstadoEstudio): string => ESTADOS[pasoDe(e)].nombre;

/** Estado de un estudio: el nombre y, debajo, cuánto del proceso lleva. */
export function Estado({ de }: { de: EstadoEstudio }) {
  const n = pasoDe(de);
  return (
    <span class="dm-estado">
      {nombreEstado(de)}
      <span class="dm-tramos" aria-hidden="true">
        {ESTADOS.map((x, i) => (
          <i key={x.id} class={i <= n ? 'lleno' : ''} />
        ))}
      </span>
    </span>
  );
}

/** Pequeñas diferencias de posición entre estudios del mismo tipo; el lado (derecho o izquierdo) depende del paciente. */
export function colocacion(s: Estudio): { giro: number; escala: number; espejo: number } {
  const n = Number(s.id.slice(1));
  const lado = ['mano', 'rodilla', 'eco-hombro'].includes(s.tipo) && Number(s.paciente.slice(1)) % 2 ? -1 : 1;
  return { giro: ((n * 37) % 25) / 10 - 1.2, escala: 0.95 + ((n * 13) % 7) / 100, espejo: lado };
}

export function Mini({ s }: { s: Estudio }) {
  const { base } = useDemo();
  const c = colocacion(s);
  return (
    <span class="dm-mini">
      {s.estado === 'programado' ? <Icono n="calendario" /> : <img src={`${base}/estudios/${s.tipo}-mini.webp`} alt="" width="220" height={Math.round(220 / TIPOS[s.tipo].razon)} loading="lazy" style={{ transform: `scaleX(${c.espejo}) rotate(${c.giro}deg)` }} />}
    </span>
  );
}

/** Campo con su etiqueta, su ayuda y su error enlazados para lectores de pantalla. */
export function Campo({ rotulo, ayuda, error, children }: { rotulo: string; ayuda?: ComponentChildren; error?: string; children: (p: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ComponentChildren }) {
  const id = useId();
  return (
    <div class={`dm-campo${error ? ' mal' : ''}`}>
      <label for={id}>{rotulo}</label>
      {children({ id, 'aria-describedby': error || ayuda ? `${id}-n` : undefined, 'aria-invalid': error ? true : undefined })}
      {(error || ayuda) && <small id={`${id}-n`}>{error || ayuda}</small>}
    </div>
  );
}

export function Elegir<T extends string | number>({ rotulo, valor, opciones, cambia, prueba }: { rotulo: string; valor: T; opciones: readonly (readonly [T, string])[]; cambia: (v: T) => void; prueba?: string }) {
  return (
    <label class="dm-elegir">
      <span class="solo-lector">{rotulo}</span>
      <select value={valor} data-prueba={prueba} onChange={(e) => cambia(opciones[e.currentTarget.selectedIndex][0])}>
        {opciones.map(([v, n]) => (
          <option key={v} value={v}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Botones de una sola opción, con flechas del teclado incluidas (son botones de radio). */
export function Segmentos<T extends string | number>({ rotulo, valor, opciones, cambia, prueba }: { rotulo: string; valor: T; opciones: readonly (readonly [T, string, NombreIcono?])[]; cambia: (v: T) => void; prueba?: string }) {
  const nombre = useId();
  return (
    <fieldset class="dm-segmentos" data-prueba={prueba}>
      <legend class="solo-lector">{rotulo}</legend>
      {opciones.map(([v, n, icono]) => (
        <label key={v}>
          <input type="radio" name={nombre} checked={v === valor} onChange={() => cambia(v)} data-valor={v} />
          <span>
            {icono && <Icono n={icono} />}
            {n}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** Muestra una lista por partes. La cantidad abierta se conserva al volver. */
export function usePartes<T>(clave: string, lista: T[], paso: number): [T[], ComponentChildren] {
  const [n, poner] = useRecordado(`partes.${clave}`, paso);
  const faltan = lista.length - n;
  return [
    lista.slice(0, n),
    faltan > 0 && (
      <button
        type="button"
        class="dm-boton suave dm-mas"
        onClick={(ev) => {
          // El foco pasa a la primera fila nueva: el botón puede desaparecer.
          const filas = ev.currentTarget.previousElementSibling;
          poner(n + paso);
          requestAnimationFrame(() => filas?.querySelectorAll<HTMLElement>('.dm-fila')[n]?.focus({ preventScroll: true }));
        }}
      >
        Mostrar {Math.min(paso, faltan)} más
      </button>
    ),
  ];
}

export function Vacio({ icono, children }: { icono: NombreIcono; children: ComponentChildren }) {
  return (
    <div class="dm-vacio">
      <Icono n={icono} />
      <p>{children}</p>
    </div>
  );
}
