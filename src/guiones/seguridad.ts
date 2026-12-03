import { gsap } from 'gsap';
import { INCIDENTES, type Incidente } from '../contenido/seguridad';
import { quieto } from './cuadros';

const seccion = document.getElementById('seguridad')!;
const $ = <T extends HTMLElement>(s: string) => seccion.querySelector<T>(s)!;
const escena = $('.seg-escena');
const capa = $('.seg-vuelo');
const cierre = $('.seg-cierre');
const botones = [...seccion.querySelectorAll<HTMLButtonElement>('[data-incidente]')];
const pasos = [...seccion.querySelectorAll<HTMLElement>('.seg-pasos li')];
const placasDe = (s: string) => [...seccion.querySelectorAll<HTMLElement>(`${s} .seg-placas i, ${s}.seg-placas i`)];
const principal = placasDe('[data-zona="principal"]');
const copia1 = placasDe('[data-copia="1"]');
const copia2 = placasDe('[data-copia="2"]');
const estado = {
  principal: $('[data-zona="principal"] [data-estado]'),
  copia1: $('[data-estado="1"]'),
  copia2: $('[data-estado="2"]'),
};
const INICIAL = {
  principal: estado.principal.textContent!,
  copia1: estado.copia1.textContent!,
  copia2: estado.copia2.textContent!,
  pasos: pasos.map((p) => p.textContent!),
};

const decir = (e: HTMLElement, texto: string, clase = '') => {
  e.textContent = texto;
  e.className = `seg-estado ${clase}`;
};

let guion: gsap.core.Timeline | undefined;
function limpiar(): void {
  guion?.kill();
  capa.replaceChildren();
  [...principal, ...copia1, ...copia2].forEach((p) => p.classList.remove('velada', 'ausente'));
  decir(estado.principal, INICIAL.principal);
  decir(estado.copia1, INICIAL.copia1);
  decir(estado.copia2, INICIAL.copia2);
  pasos.forEach((p, i) => {
    p.textContent = INICIAL.pasos[i];
    p.classList.remove('hecho');
  });
}

/** Lleva una placa de una zona a otra: se mueve un clon y, al llegar, la de destino vuelve a leerse. */
function volar(t: gsap.core.Timeline, de: HTMLElement[], a: HTMLElement[], inicio: string | number, cada = 0.07): void {
  const lento = quieto() ? 0.001 : 0.75;
  a.forEach((destino, k) => {
    const origen = de[k];
    t.call(
      () => {
        const base = escena.getBoundingClientRect();
        const r0 = origen.getBoundingClientRect();
        const r1 = destino.getBoundingClientRect();
        const clon = origen.cloneNode() as HTMLElement;
        clon.className = '';
        clon.style.cssText += `;left:${r0.left - base.left}px;top:${r0.top - base.top}px;width:${r0.width}px;height:${r0.height}px`;
        capa.append(clon);
        const llegar = () => {
          clon.remove();
          destino.classList.remove('velada', 'ausente');
        };
        gsap.to(clon, { x: r1.left - r0.left, duration: lento, ease: 'power1.inOut' });
        gsap.to(clon, { y: r1.top - r0.top, scale: r1.width / r0.width, duration: lento, ease: 'back.in(1.1)', onComplete: llegar });
      },
      [],
      k === 0 ? inicio : `<${quieto() ? 0.001 : cada}`,
    );
  });
  t.to({}, { duration: lento });
}

function simular(inc: Incidente): void {
  limpiar();
  cierre.textContent = 'Incidente simulado en curso.';
  // En pantallas angostas las zonas van una debajo de otra: se empieza por donde ocurre el daño.
  escena.scrollIntoView({ block: escena.offsetHeight > innerHeight ? 'start' : 'nearest' });
  const marcar = (i: number) => () => {
    pasos[i].textContent = inc.pasos[i];
    pasos[i].classList.add('hecho');
  };
  const t = (guion = gsap.timeline());
  const espera = quieto() ? 0.7 : 1.5;

  if (inc.id === 'servidor') {
    const revueltas = gsap.utils.shuffle([...principal]);
    t.call(() => decir(estado.principal, 'No responde', 'mal'), [], 0.1);
    revueltas.forEach((p, k) => t.call(() => p.classList.add('velada'), [], 0.15 + k * 0.045));
    t.call(marcar(0), [], 1.1)
      .call(() => (decir(estado.copia2, 'Copia fuera del centro: revisada y completa', 'bien'), marcar(1)()), [], `+=${espera}`)
      .call(() => (marcar(2)(), decir(estado.principal, 'Restaurando desde la copia')), [], `+=${espera}`);
    volar(t, copia2, principal, '+=0.2');
    t.call(() => (marcar(3)(), decir(estado.principal, 'Funcionando otra vez', 'bien')), [], '+=0.5');
  } else if (inc.id === 'borrado') {
    const k = 9;
    t.call(() => (principal[k].classList.add('ausente'), decir(estado.principal, 'Falta un estudio', 'mal')), [], 0.2)
      .call(marcar(0), [], `+=${espera * 0.7}`)
      .call(() => (decir(estado.copia1, 'Copia en el centro: estudio encontrado', 'bien'), marcar(1)()), [], `+=${espera}`)
      .call(marcar(2), [], `+=${espera}`);
    volar(t, [copia1[k]], [principal[k]], '+=0.2');
    t.call(() => (marcar(3)(), decir(estado.principal, 'Estudio en su lugar', 'bien')), [], '+=0.5');
  } else {
    const malas = [2, 3, 7, 8, 12, 13, 16];
    t.call(() => (malas.forEach((k) => copia1[k].classList.add('velada')), decir(estado.copia1, 'Copia en el centro: con diferencias', 'mal')), [], 0.2)
      .call(marcar(0), [], `+=${espera * 0.7}`)
      .call(() => (copia1.forEach((p) => (p.classList.remove('velada'), p.classList.add('ausente'))), decir(estado.copia1, 'Copia en el centro: descartada', 'mal'), marcar(1)()), [], `+=${espera}`)
      .call(marcar(2), [], `+=${espera}`);
    volar(t, principal, copia1, '+=0.2');
    t.call(() => (marcar(3)(), decir(estado.copia1, 'Copia en el centro: nueva y probada', 'bien')), [], '+=0.5');
  }
  t.call(() => (cierre.textContent = inc.cierre), [], '+=0.7');
}

botones.forEach((b) =>
  b.addEventListener('click', () => {
    const repetir = b.getAttribute('aria-pressed') === 'true' && guion?.isActive();
    botones.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    if (repetir) return;
    simular(INCIDENTES.find((i) => i.id === b.dataset.incidente)!);
  }),
);
