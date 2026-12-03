import { CAPAS, VIAJE } from '../contenido/capas';

const seccion = document.getElementById('arquitectura')!;
const capas = [...seccion.querySelectorAll<HTMLElement>('.arq-capa')];
const textos = [...seccion.querySelectorAll<HTMLElement>('.arq-texto')];
const corte = seccion.querySelector<HTMLInputElement>('.arq-corte')!;
const cuenta = seccion.querySelector<HTMLElement>('[data-cuenta]')!;
const viaje = seccion.querySelector<HTMLButtonElement>('[data-viaje]')!;
const relato = seccion.querySelector<HTMLElement>('.arq-viaje p')!;

function cortar(i: number): void {
  capas.forEach((c, k) => {
    c.classList.toggle('arriba', k < i);
    c.classList.toggle('activa', k === i);
  });
  textos.forEach((t, k) => (t.hidden = k !== i));
  corte.value = String(i + 1);
  corte.setAttribute('aria-valuetext', CAPAS[i].nombre);
  cuenta.textContent = String(i + 1);
}

let turno = 0;
function parar(): void {
  clearTimeout(turno);
  turno = 0;
  relato.textContent = '';
  viaje.textContent = 'Seguir el viaje de un estudio';
}
function seguir(paso: number): void {
  if (paso === VIAJE.length) {
    turno = 0;
    viaje.textContent = 'Repetir el viaje';
    return;
  }
  const [capa, texto] = VIAJE[paso];
  cortar(capa);
  relato.textContent = texto;
  turno = window.setTimeout(() => seguir(paso + 1), 2300);
}

corte.addEventListener('input', () => {
  parar();
  cortar(Number(corte.value) - 1);
});
capas.forEach((c, i) =>
  c.addEventListener('click', () => {
    parar();
    cortar(i);
  }),
);
viaje.addEventListener('click', () => {
  if (turno) return parar();
  viaje.textContent = 'Detener';
  seguir(0);
});

cortar(0);
