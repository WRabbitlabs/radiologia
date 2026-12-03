import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Apertura } from '../escena/apertura';
import { hayWebGL, ligero, mientrasSeVea, quieto } from './cuadros';
import { Placa } from './placa';

gsap.registerPlugin(ScrollTrigger);

const seccion = document.querySelector<HTMLElement>('.apertura')!;
const fija = seccion.querySelector<HTMLElement>('.ap-fija')!;
const marco = fija.querySelector<HTMLElement>('.placa-marco')!;
const titulo = fija.querySelector<HTMLElement>('.tr')!;
const dentro = fija.querySelector<HTMLElement>('.ap-dentro')!;
const lectura = marco.querySelector<HTMLElement>('.placa-lectura')!;

// Todo lo que cambia al bajar por la página vive aquí: GSAP lo mueve y el cuadro lo lee.
const e = { crece: 0, acerca: 0, penumbra: 0, revelado: 0, luz: 0, marco: 1 };
let escena: Apertura | undefined;
let densidad = 1;

const placa = new Placa(fija, marco, {
  tam: (w, h) => {
    const a = w / h < 0.9 ? Math.min(w * 0.52, 260) : Math.min(Math.max(w * 0.2, 230), 400, h * 0.5);
    return [a, a * 1.26];
  },
  ruta: (t, w, h) => {
    const r = escena?.referencia(0) ?? { x: w / h < 0.9 ? w / 2 : w * 0.715, y: w / h < 0.9 ? h * 0.3 : h * 0.49, dm: h / (w / h < 0.9 ? 7.6 : 4.62) };
    return [r.x + Math.sin(t * 0.42) * r.dm * 0.85, r.y - r.dm * 0.12 + Math.sin(t * 0.63 + 1) * r.dm * 0.5];
  },
});

/** Nombre de la zona que queda en el centro de la placa (el cuerpo mira de frente). */
function zona(): string {
  const r = escena!.referencia(0);
  const x = (placa.x - r.x) / r.dm;
  const y = (r.y - placa.y) / r.dm;
  if (Math.abs(x) > 2.4 || y < -2.2) return 'Mueva la placa sobre el cuerpo';
  if (y > 1.25) return Math.abs(x) < 0.7 ? 'Cuello y clavículas' : x < 0 ? 'Hombro derecho' : 'Hombro izquierdo';
  if (Math.abs(x) > 1.5) return x < 0 ? 'Brazo derecho' : 'Brazo izquierdo';
  if (y < -0.95) return 'Abdomen';
  if (Math.abs(x) < 0.28) return 'Columna y mediastino';
  return x < 0 ? 'Pulmón derecho' : y < 0.35 && x < 0.95 ? 'Corazón' : 'Pulmón izquierdo';
}

function ponerPlaca(): { x: number; y: number; w: number; h: number } {
  const p = placa.rect;
  const k = e.crece;
  const r = { x: p.x * (1 - k), y: p.y * (1 - k), w: p.w + (placa.ancho - p.w) * k, h: p.h + (placa.alto - p.h) * k };
  marco.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
  marco.style.opacity = String(e.marco);
  if (k > 0 || marco.dataset.crecio) {
    marco.style.width = `${r.w}px`;
    marco.style.height = `${r.h}px`;
    marco.dataset.crecio = k > 0 ? '1' : '';
  }
  const t = titulo.offsetParent ? titulo.getBoundingClientRect() : null;
  const f = fija.getBoundingClientRect();
  if (t) {
    // El titular tiene un margen interno de 0,08 y 0,14 letras que hay que descontar.
    const capa = titulo.querySelector('.tr-carne')!.getBoundingClientRect();
    titulo.style.setProperty('--x0', `${r.x + f.left - capa.left}px`);
    titulo.style.setProperty('--x1', `${r.x + r.w + f.left - capa.left}px`);
    titulo.style.setProperty('--y0', `${r.y + f.top - capa.top}px`);
    titulo.style.setProperty('--y1', `${r.y + r.h + f.top - capa.top}px`);
  }
  return r;
}

function medir(): void {
  escena?.medir(fija.clientWidth, fija.clientHeight, densidad);
}

async function iniciar(): Promise<void> {
  const enVivo = !ligero() && !quieto() && hayWebGL();
  if (!enVivo) {
    // Sin 3D: la placa destapa la radiografía ya dibujada.
    e.luz = 1;
    mientrasSeVea(fija, (t, dt) => {
      if (!quieto() || placa.ocupada) placa.avanzar(t, dt);
      else placa.saltar(...(([x, y]) => [x, y] as [number, number])([placa.ancho * (placa.ancho / placa.alto < 0.9 ? 0.5 : 0.71), placa.alto * 0.42]));
      const r = ponerPlaca();
      dentro.style.setProperty('--x0', `${r.x}px`);
      dentro.style.setProperty('--y0', `${r.y}px`);
      dentro.style.setProperty('--x1', `${placa.ancho - r.x - r.w}px`);
      dentro.style.setProperty('--y1', `${placa.alto - r.y - r.h}px`);
    });
    return;
  }

  const { Apertura } = await import('../escena/apertura');
  escena = await Apertura.crear(fija.querySelector('canvas')!, seccion.dataset.modelo!);
  densidad = Math.min(devicePixelRatio, 1.75);
  medir();
  new ResizeObserver(medir).observe(fija);

  // Una sola entrada: la placa cruza el titular, llega al pecho y se revela.
  placa.saltar(-placa.w * 0.6, placa.alto * 0.66);
  fija.classList.add('ap-lista');
  gsap.to(e, { luz: 1, duration: 1.2, delay: 0.2 });
  gsap.fromTo(e, { revelado: 0.25 }, { revelado: 1, duration: 2.2, ease: 'power2.inOut', delay: 0.1 });

  const guion = gsap.timeline({ scrollTrigger: { trigger: seccion, start: 'top top', end: 'bottom bottom', scrub: 0.5 }, defaults: { ease: 'none' } });
  guion
    .to('.ap-texto', { autoAlpha: 0, duration: 0.16 }, 0.06)
    .to('.ap-velo', { opacity: 0, duration: 0.2 }, 0.06)
    .to('.placa-lectura', { opacity: 0, duration: 0.05 }, 0.02)
    .to(e, { crece: 1, duration: 0.36, ease: 'power2.inOut' }, 0.04)
    .to(e, { acerca: 1, duration: 0.5, ease: 'power1.inOut' }, 0)
    .to(e, { marco: 0, duration: 0.08 }, 0.34)
    .to(e, { penumbra: 1, duration: 0.22 }, 0.34)
    .fromTo('.ap-frase span:first-child', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.09, ease: 'power2.out' }, 0.46)
    .fromTo('.ap-frase span:last-child', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.09, ease: 'power2.out' }, 0.66)
    .to({}, { duration: 0.12 }, 0.88);

  let lento = 0;
  let cuadros = 0;
  let anterior = '';
  mientrasSeVea(fija, (t, dt) => {
    placa.avanzar(t, dt);
    const r = ponerPlaca();
    const giro = -0.28 + Math.sin(t * 0.24) * 0.34 * (1 - e.acerca * 0.55) + (placa.ocupada ? (placa.x / placa.ancho - 0.6) * 0.22 : 0);
    giroSuave += (giro - giroSuave) * Math.min(1, dt * 2.4);
    escena!.dibujar({ acerca: e.acerca, giro: giroSuave, placa: r, luz: e.luz * (1 - e.crece), revelado: e.revelado, penumbra: e.penumbra, tiempo: t });
    const z = zona();
    if (z !== anterior) lectura.textContent = anterior = z;

    // Si el equipo no alcanza, se baja la resolución antes que la fluidez.
    if (cuadros++ > 30) lento = lento * 0.95 + dt * 0.05;
    if (cuadros > 90 && lento > 0.026 && densidad > 0.7) {
      densidad = Math.max(0.7, densidad * 0.75);
      medir();
      cuadros = 0;
      lento = 0;
    }
  });
}
let giroSuave = -0.28;

void iniciar().catch(() => document.documentElement.classList.add('ligero'));
