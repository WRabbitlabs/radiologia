import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EQUIPOS, OBSERVACIONES } from '../contenido/recorrido';
import type { Ficha, Vuelo } from '../escena/vuelo';
import { hayWebGL, ligero, mientrasSeVea, quieto } from './cuadros';
import { Placa } from './placa';

gsap.registerPlugin(ScrollTrigger);

const seccion = document.querySelector<HTMLElement>('.hoy')!;
const fija = seccion.querySelector<HTMLElement>('.hoy-fija')!;
const mesa = seccion.querySelector<HTMLElement>('.hoy-mesa')!;
const dentro = seccion.querySelector<HTMLElement>('.hoy-dentro')!;
const marco = mesa.querySelector<HTMLElement>('.placa-marco')!;
const lectura = mesa.querySelector<HTMLElement>('.placa-lectura')!;
const muro = seccion.querySelector<HTMLElement>('.muro')!;
const puntos = [...seccion.querySelectorAll<HTMLButtonElement>('.hoy-punto')];

const esAlto = () => matchMedia('(max-aspect-ratio: 155/100)').matches;

/** Convierte decímetros de la mesa en píxeles, igual que object-fit: cover. */
function enPantalla([x, y]: [number, number], alto: boolean): [number, number] {
  const [W, H] = [mesa.clientWidth, mesa.clientHeight];
  const [mw, mh] = alto ? [8.6, 11.2] : [14.6, 9.4];
  const k = Math.max(W / mw, H / mh);
  const px = (W - mw * k) * (alto ? 0.5 : 1);
  return [px + (x + mw / 2) * k, (H - mh * k) / 2 + (mh / 2 - y) * k];
}

let actual = 0;
const lugar = (i: number) => enPantalla(OBSERVACIONES[i][esAlto() ? 'alto' : 'ancho'], esAlto());

const placa = new Placa(mesa, marco, {
  tam: (w, h) => {
    const a = esAlto() ? Math.min(w * 0.46, 260) : Math.min(Math.max(w * 0.17, 220), 330, h * 0.44);
    return [a, a * 1.2];
  },
  // Sin nadie que la mueva, se queda sobre la observación abierta, respirando apenas.
  ruta: (t) => {
    const [x, y] = lugar(actual);
    return [x + Math.sin(t * 0.7) * 7, y + Math.cos(t * 0.9) * 6];
  },
  descanso: 2.6,
  soltura: 11,
});

function abrir(i: number): void {
  if (i === actual && puntos[i].getAttribute('aria-expanded') === 'true') return;
  actual = i;
  puntos.forEach((p, k) => p.setAttribute('aria-expanded', String(k === i)));
}

puntos.forEach((p, i) =>
  p.addEventListener('click', () => {
    placa.soltar();
    abrir(i);
    // Se baja hasta el tramo de esa observación para que el recorrido no la devuelva.
    if (recorrido) scrollTo({ top: inicio() + ((i + 0.5) / OBSERVACIONES.length) * tramo(), behavior: 'smooth' });
  }),
);

const e = { llena: 0, avance: 0, luz: 0 };
let recorrido = false;
const MIRAR = 0.48; // parte del recorrido dedicada a mirar la mesa
const inicio = () => seccion.offsetTop;
const tramo = () => (seccion.offsetHeight - innerHeight) * MIRAR;

function pintarPlaca(): void {
  const p = placa.rect;
  const k = e.llena;
  const x = p.x * (1 - k);
  const y = p.y * (1 - k);
  const w = p.w + (placa.ancho - p.w) * k;
  const h = p.h + (placa.alto - p.h) * k;
  marco.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  marco.style.width = `${w}px`;
  marco.style.height = `${h}px`;
  marco.style.opacity = String(1 - Math.max(0, k * 4 - 3));
  dentro.style.setProperty('--x0', `${x}px`);
  dentro.style.setProperty('--y0', `${y}px`);
  dentro.style.setProperty('--x1', `${placa.ancho - x - w}px`);
  dentro.style.setProperty('--y1', `${placa.alto - y - h}px`);
}

let texto = '';
function leer(): void {
  // El pie de la placa dice qué equipo tiene debajo.
  let mejor = -1;
  let menor = Infinity;
  OBSERVACIONES.forEach((_, i) => {
    const [x, y] = lugar(i);
    const d = Math.hypot(x - placa.x, y - placa.y);
    if (d < menor) {
      menor = d;
      mejor = i;
    }
  });
  const nuevo = menor < placa.w * 0.62 ? OBSERVACIONES[mejor].equipo : '';
  if (nuevo !== texto) lectura.textContent = texto = nuevo;
  lectura.style.opacity = nuevo && e.llena < 0.1 ? '1' : '0';
  if (placa.ocupada && menor < placa.w * 0.42) abrir(mejor);
}

let vuelo: Vuelo | undefined;
function medirVuelo(): void {
  if (!vuelo) return;
  const f = fija.getBoundingClientRect();
  const m = mesa.getBoundingClientRect();
  const alto = esAlto();
  const fichas: Ficha[] = [];
  muro.querySelectorAll<HTMLElement>('.muro-placas').forEach((panel, fila) => {
    [...panel.children].forEach((t, k) => {
      const r = t.getBoundingClientRect();
      const q = EQUIPOS[(k * 5 + fila * 3) % EQUIPOS.length][alto ? 'alto' : 'ancho'];
      const [x, y] = enPantalla([q[0] + ((k * 7) % 5) * 0.16 - 0.32, q[1] + ((k * 11) % 5) * 0.14 - 0.28], alto);
      fichas.push({
        desde: [x + m.left - f.left, y + m.top - f.top],
        hasta: [r.left - f.left + r.width / 2, r.top - f.top + r.height / 2],
        tam: [r.width, r.height],
        celda: [(k * 5 + Math.floor(k / 4) * 3 + fila) % 8, fila],
      });
    });
  });
  vuelo.medir(fija.clientWidth, fija.clientHeight, Math.min(devicePixelRatio, 1.75), fichas);
  sucio = true;
}
let sucio = true;

async function iniciar(): Promise<void> {
  recorrido = !ligero() && !quieto();
  if (recorrido && hayWebGL()) {
    // El vuelo se prepara cuando el visitante ya viene bajando hacia esta parte.
    new IntersectionObserver(
      async (es, o) => {
        if (!es.some((x) => x.isIntersecting)) return;
        o.disconnect();
        const { Vuelo } = await import('../escena/vuelo');
        vuelo = Vuelo.crear(seccion.querySelector('.hoy-lienzo')!, seccion.dataset.atlas!);
        muro.classList.add('muro-volando');
        medirVuelo();
        new ResizeObserver(medirVuelo).observe(fija);
        void document.fonts.ready.then(medirVuelo);
      },
      { rootMargin: '150% 0px' },
    ).observe(seccion);
  }

  if (recorrido) {
    const n = OBSERVACIONES.length;
    const guion = gsap.timeline({
      scrollTrigger: {
        trigger: seccion,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate: (s) => {
          const i = Math.min(n - 1, Math.floor((s.progress / MIRAR) * n));
          if (!placa.ocupada && s.progress <= MIRAR + 0.02) abrir(i);
        },
      },
      defaults: { ease: 'none' },
    });
    guion
      .to({}, { duration: MIRAR })
      .to(e, { llena: 1, duration: 0.07, ease: 'power2.inOut' }, MIRAR)
      .to('.hoy-texto', { autoAlpha: 0, duration: 0.04 }, MIRAR)
      .to(e, { avance: 1, duration: 0.34 }, MIRAR + 0.04)
      .to(mesa, { opacity: 0, duration: 0.12 }, MIRAR + 0.14)
      .to(fija, { backgroundColor: '#030810', duration: 0.12 }, MIRAR + 0.14)
      // El negatoscopio enciende como un tubo: un primer parpadeo y luego queda fijo.
      .to(muro, { autoAlpha: 1, duration: 0.001 }, MIRAR + 0.3)
      .fromTo('.muro-luz', { opacity: 0 }, { opacity: 0.38, duration: 0.01 }, MIRAR + 0.3)
      .to('.muro-luz', { opacity: 0.12, duration: 0.012 }, MIRAR + 0.314)
      .to('.muro-luz', { opacity: 1, duration: 0.05, ease: 'power2.out' }, MIRAR + 0.33)
      .to(e, { luz: 1, duration: 0.05 }, MIRAR + 0.33)
      .fromTo('.muro-titulo, .muro li h3, .muro li p', { opacity: 0 }, { opacity: 1, duration: 0.05 }, MIRAR + 0.35)
      .to({}, { duration: 0.11 }, MIRAR + 0.41);
  }

  let previo = -1;
  mientrasSeVea(fija, (t, dt) => {
    if (quieto()) placa.saltar(...(placa.ocupada ? ([placa.x, placa.y] as [number, number]) : lugar(actual)));
    placa.avanzar(t, dt);
    if (e.llena < 1 || previo < 0.001) {
      pintarPlaca();
      leer();
    }
    if (vuelo && (Math.abs(e.avance - previo) > 1e-4 || sucio)) {
      vuelo.dibujar(e.avance, e.luz);
      previo = e.avance;
      sucio = false;
    }
  });
}

void iniciar();
