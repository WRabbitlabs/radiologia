import { quieto } from './cuadros';

const seccion = document.getElementById('modulos')!;
const lista = seccion.querySelector<HTMLElement>('.mod-lista')!;
const pestanas = [...lista.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const chicas = pestanas.map((p) => p.querySelector('img')!);
const grandes = [...seccion.querySelectorAll<HTMLImageElement>('.mod-grande img')];
const paneles = [...seccion.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
const textos = seccion.querySelector<HTMLElement>('.mod-textos')!;
const raiz = document.documentElement;

let actual = 0;

function poner(i: number): void {
  pestanas.forEach((p, k) => {
    p.setAttribute('aria-selected', String(k === i));
    p.tabIndex = k === i ? 0 : -1;
  });
  grandes.forEach((g, k) => (g.hidden = k !== i));
  paneles.forEach((p, k) => (p.hidden = k !== i));
}

const nombrar = (el: HTMLElement, nombre: string) => el.style.setProperty('view-transition-name', nombre);

function elegir(i: number): void {
  if (i === actual) return;
  const antes = actual;
  actual = i;
  // En el celular el riel se desliza para dejar a la vista la placa elegida.
  if (lista.scrollWidth > lista.clientWidth) {
    lista.scrollTo({ left: pestanas[i].offsetLeft - lista.clientWidth / 2 + pestanas[i].offsetWidth / 2, behavior: 'smooth' });
  }
  if (quieto() || !document.startViewTransition) return poner(i);

  raiz.classList.add('vt-mod');
  nombrar(chicas[i], 'mod-baja');
  nombrar(grandes[antes], 'mod-sube');
  nombrar(textos, 'mod-texto');
  const cambio = document.startViewTransition(() => {
    nombrar(chicas[i], 'none');
    nombrar(grandes[antes], 'none');
    poner(i);
    nombrar(grandes[i], 'mod-baja');
    nombrar(chicas[antes], 'mod-sube');
  });
  void cambio.finished.finally(() => {
    [...grandes, ...chicas, textos].forEach((e) => nombrar(e, 'none'));
    raiz.classList.remove('vt-mod');
  });
}

pestanas.forEach((p, i) => p.addEventListener('click', () => elegir(i)));
lista.addEventListener('keydown', (e) => {
  const n = pestanas.length;
  const j = { ArrowRight: actual + 1, ArrowLeft: actual - 1, Home: 0, End: n - 1 }[e.key];
  if (j === undefined) return;
  e.preventDefault();
  const i = (j + n) % n;
  pestanas[i].focus();
  elegir(i);
});
