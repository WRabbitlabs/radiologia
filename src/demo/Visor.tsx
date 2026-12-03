import { useEffect, useRef, useState } from 'preact/hooks';
import { TIPOS, type Estudio } from './datos';
import { useDemo } from './estado';
import { Icono, type NombreIcono } from './iconos';
import { colocacion } from './piezas';
import { cuando, dia } from './util';

interface Punto {
  x: number;
  y: number;
}
interface Medida {
  a: Punto;
  b: Punto;
  pelicula: number;
  abierta: boolean;
}
type Herramienta = 'luz' | 'mover' | 'medir';

const INICIAL = { brillo: 50, contraste: 50, zoom: 1, x: 0, y: 0, invertir: false };
const entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const distancia = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);

/** Con el dedo, arriba y abajo sigue siendo desplazarse por la página. */
const TACTIL = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

const HERRAMIENTAS: [Herramienta, string, NombreIcono, string][] = [
  ['luz', 'Luz', 'luz', TACTIL ? 'Deslice a los lados sobre la imagen para cambiar el contraste. El brillo está en su barra.' : 'Arrastre sobre la imagen: a los lados, contraste; arriba y abajo, brillo.'],
  ['mover', 'Mover', 'mover', 'Arrastre para desplazar la imagen. Con dos dedos, la acerca.'],
  ['medir', 'Medir', 'medir', 'Arrastre entre dos puntos. Mide en píxeles, sin calibrar: no equivale a centímetros.'],
];

/** Ventana y nivel, como en un visor clínico, con dos filtros que el navegador resuelve solo. */
function filtro(v: typeof INICIAL): string {
  const nivel = 0.5 - (v.brillo - 50) / 125;
  const ventana = 2 ** ((50 - v.contraste) / 28);
  return `brightness(${1 / (2 * nivel)}) contrast(${(2 * nivel) / ventana})${v.invertir ? ' grayscale(1) invert(1)' : ''}`;
}

export default function Visor({ s, anteriores }: { s: Estudio; anteriores: Estudio[] }) {
  const { base } = useDemo();
  const [v, poner] = useState(INICIAL);
  const [herramienta, elegir] = useState<Herramienta>('luz');
  const [medidas, anotar] = useState<Medida[]>([]);
  const [anterior, comparar] = useState<Estudio | null>(null);
  const punteros = useRef(new Map<number, Punto>());
  const gesto = useRef({ v: INICIAL, de: { x: 0, y: 0 }, lejos: 0, ancho: 1, alto: 1 });

  const ajustar = (c: Partial<typeof INICIAL>) =>
    poner((n) => {
      const r = { ...n, ...c };
      const tope = (r.zoom - 1) / 2 + 0.2;
      return { ...r, zoom: entre(r.zoom, 1, 6), x: entre(r.x, -tope, tope), y: entre(r.y, -tope, tope), brillo: entre(r.brillo, 0, 100), contraste: entre(r.contraste, 0, 100) };
    });
  const reiniciar = () => {
    poner(INICIAL);
    anotar([]);
  };
  useEffect(reiniciar, [s.id]);
  useEffect(() => comparar(null), [s.id]);

  const enPelicula = (ev: PointerEvent): { punto: Punto; pelicula: number; caja: DOMRect } => {
    const capa = (ev.currentTarget as HTMLElement).querySelector('.dm-capa')!;
    const caja = capa.getBoundingClientRect();
    return { punto: { x: entre((ev.clientX - caja.left) / caja.width, 0, 1), y: entre((ev.clientY - caja.top) / caja.height, 0, 1) }, pelicula: Number((capa as HTMLElement).dataset.n), caja };
  };
  const centro = () => {
    const [a, b = a] = [...punteros.current.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, lejos: distancia(a, b) };
  };
  const empezar = () => {
    const c = centro();
    gesto.current = { ...gesto.current, v, de: c, lejos: c.lejos };
  };

  const baja = (ev: PointerEvent) => {
    if (ev.button) return;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    punteros.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    const { punto, pelicula, caja } = enPelicula(ev);
    gesto.current.ancho = caja.width / v.zoom;
    gesto.current.alto = caja.height / v.zoom;
    empezar();
    if (herramienta !== 'medir' || punteros.current.size > 1) return;
    anotar((m) => {
      const ultima = m.at(-1);
      if (ultima?.abierta && ultima.pelicula === pelicula) return [...m.slice(0, -1), { ...ultima, b: punto, abierta: false }];
      return [...m.filter((x) => !x.abierta).slice(-3), { a: punto, b: punto, pelicula, abierta: true }];
    });
  };
  const mueve = (ev: PointerEvent) => {
    const g = gesto.current;
    const apretado = punteros.current.has(ev.pointerId);
    if (apretado) punteros.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (herramienta === 'medir' && punteros.current.size < 2) {
      const { punto, pelicula } = enPelicula(ev);
      anotar((m) => (m.at(-1)?.abierta && m.at(-1)!.pelicula === pelicula ? [...m.slice(0, -1), { ...m.at(-1)!, b: punto }] : m));
      return;
    }
    if (!apretado) return;
    const c = centro();
    const dx = c.x - g.de.x;
    const dy = c.y - g.de.y;
    if (punteros.current.size > 1) ajustar({ zoom: g.v.zoom * (c.lejos / Math.max(1, g.lejos)), x: g.v.x + dx / g.ancho, y: g.v.y + dy / g.alto });
    else if (herramienta === 'mover') ajustar({ x: g.v.x + dx / g.ancho, y: g.v.y + dy / g.alto });
    else if (herramienta === 'luz') ajustar({ contraste: g.v.contraste + dx / 4, brillo: g.v.brillo - (ev.pointerType === 'touch' ? 0 : dy / 4) });
  };
  const sube = (ev: PointerEvent) => {
    punteros.current.delete(ev.pointerId);
    if (punteros.current.size) empezar();
    // Si arrastró, la medida termina aquí. Si solo tocó, espera el segundo punto.
    anotar((m) => (m.at(-1)?.abierta && distancia(m.at(-1)!.a, m.at(-1)!.b) > 0.02 ? [...m.slice(0, -1), { ...m.at(-1)!, abierta: false }] : m));
  };
  const tecla = (ev: KeyboardEvent) => {
    const paso = 0.08;
    const hace: Record<string, Partial<typeof INICIAL>> = { '+': { zoom: v.zoom * 1.3 }, '-': { zoom: v.zoom / 1.3 } };
    if (v.zoom > 1) Object.assign(hace, { ArrowLeft: { x: v.x + paso }, ArrowRight: { x: v.x - paso }, ArrowUp: { y: v.y + paso }, ArrowDown: { y: v.y - paso } });
    if (!hace[ev.key]) return;
    ev.preventDefault();
    ajustar(hace[ev.key]);
  };

  const tipo = TIPOS[s.tipo];
  const peliculas = anterior ? [s, anterior] : [s];
  const boton = (icono: NombreIcono, texto: string, hace: () => void, o: { activo?: boolean; apagado?: boolean; titulo?: string } = {}) => (
    <button type="button" class="dm-util" aria-pressed={o.activo} disabled={o.apagado} title={o.titulo} onClick={hace} data-prueba={`visor-${icono}`}>
      <Icono n={icono} />
      {texto}
    </button>
  );

  return (
    <section class="dm-visor" aria-label="Imagen del estudio" data-prueba="visor">
      <div class="dm-utiles" role="toolbar" aria-label="Herramientas de la imagen">
        {HERRAMIENTAS.map(([id, texto, icono]) => boton(icono, texto, () => elegir(id), { activo: herramienta === id }))}
        <span class="dm-corte" />
        {boton('acercar', 'Acercar', () => ajustar({ zoom: v.zoom * 1.3 }), { apagado: v.zoom >= 6 })}
        {boton('alejar', 'Alejar', () => ajustar({ zoom: v.zoom / 1.3 }), { apagado: v.zoom <= 1 })}
        {boton('invertir', 'Invertir', () => ajustar({ invertir: !v.invertir }), { activo: v.invertir })}
        {boton('comparar', 'Comparar', () => comparar(anterior ? null : anteriores[0]), { activo: !!anterior, apagado: !anteriores.length, titulo: anteriores.length ? undefined : 'Este paciente no tiene un estudio anterior del mismo tipo' })}
        {boton('reiniciar', 'Reiniciar', reiniciar)}
      </div>

      <div class="dm-cuadro">
        <div class={`dm-peliculas usa-${herramienta}`}>
          {peliculas.map((p, i) => {
            const c = colocacion(p);
            return (
              <div key={p.id} class="dm-pelicula">
                {anterior && (
                  <p class="dm-pie">
                    {i ? 'Anterior' : 'Actual'}:{' '}
                    {i && anteriores.length > 1 ? (
                      <select aria-label="Estudio anterior" value={p.id} onChange={(ev) => comparar(anteriores[ev.currentTarget.selectedIndex])}>
                        {anteriores.map((a) => (
                          <option key={a.id} value={a.id}>
                            {dia(a.fecha)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      dia(p.fecha)
                    )}
                  </p>
                )}
                <div
                  class="dm-mesa"
                  tabIndex={0}
                  role="group"
                  aria-label={`Imagen de ${tipo.nombre.toLowerCase()}. Más y menos acercan o alejan; las flechas la mueven.`}
                  onPointerDown={baja}
                  onPointerMove={mueve}
                  onPointerUp={sube}
                  onPointerCancel={sube}
                  onDblClick={() => herramienta !== 'medir' && ajustar(v.zoom > 1 ? { zoom: 1, x: 0, y: 0 } : { zoom: 2 })}
                  onKeyDown={tecla}
                  data-prueba={i ? 'pelicula-anterior' : 'pelicula'}
                >
                  <div class="dm-capa" data-n={i} style={{ '--razon': tipo.razon, transform: `translate(${v.x * 100}%, ${v.y * 100}%) scale(${v.zoom})` }}>
                    <img
                      src={`${base}/estudios/${p.tipo}.webp`}
                      alt={`Imagen sintética de ${tipo.nombre.toLowerCase()}, ${cuando(p.fecha)}`}
                      width="1000"
                      height={Math.round(1000 / tipo.razon)}
                      draggable={false}
                      style={{ filter: filtro(v), transform: `scale(${c.espejo * c.escala}, ${c.escala}) rotate(${c.giro}deg)` }}
                    />
                    <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
                      {medidas
                        .filter((m) => m.pelicula === i)
                        .map((m, k) => (
                          <path key={k} d={`M${m.a.x} ${m.a.y}L${m.b.x} ${m.b.y}`} stroke-width={2 / v.zoom} />
                        ))}
                    </svg>
                    {medidas
                      .filter((m) => m.pelicula === i)
                      .map((m, k) => {
                        // La cifra va debajo de la línea; si no cabe, encima. Así nunca la tapa ni se sale de la imagen.
                        const { ancho, alto } = gesto.current;
                        const [alta, baja] = m.a.y < m.b.y ? [m.a, m.b] : [m.b, m.a];
                        const encima = baja.y > 1 - 44 / alto;
                        const p = encima ? alta : baja;
                        const medio = Math.min(0.5, 80 / (ancho * v.zoom));
                        return (
                          <output key={k} class={`dm-cota${encima ? ' encima' : ''}`} style={{ left: `${entre(p.x, medio, 1 - medio) * 100}%`, top: `${p.y * 100}%`, '--z': 1 / v.zoom }}>
                            {Math.round(distancia({ x: m.a.x * 1000, y: (m.a.y * 1000) / tipo.razon }, { x: m.b.x * 1000, y: (m.b.y * 1000) / tipo.razon }))} px sin calibrar
                          </output>
                        );
                      })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p class="dm-sintetica">Imagen sintética. No es un estudio real ni sirve para diagnóstico</p>
      </div>

      <div class="dm-luces">
        {(['brillo', 'contraste'] as const).map((k) => (
          <label key={k}>
            <span>{k === 'brillo' ? 'Brillo' : 'Contraste'}</span>
            <input type="range" min="0" max="100" value={v[k]} onInput={(ev) => ajustar({ [k]: Number(ev.currentTarget.value) })} data-prueba={`visor-control-${k}`} style={{ '--v': v[k] }} />
          </label>
        ))}
        <p>{HERRAMIENTAS.find((h) => h[0] === herramienta)![3]}</p>
      </div>
    </section>
  );
}
