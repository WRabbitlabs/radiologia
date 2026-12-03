import { SECCIONES } from '../contenido/secciones';
import './centro';
import { destino, ir } from './ir';

const aqui = document.querySelector<HTMLElement>('.barra-aqui')!;
const indice = document.getElementById('indice')!;
const enlaces = [...indice.querySelectorAll<HTMLAnchorElement>('a')];
const presentes = SECCIONES.filter((s) => document.getElementById(s.id));

let tops: number[] = [];
let actual = '';
const medir = () => {
  tops = presentes.map((s) => destino(s.id));
  ubicar();
};
function ubicar(): void {
  const y = scrollY + innerHeight * 0.42;
  let i = 0;
  while (i + 1 < tops.length && tops[i + 1] <= y) i++;
  const s = presentes[i];
  if (!s || s.id === actual) return;
  actual = s.id;
  aqui.textContent = s.nombre;
  enlaces.forEach((a) => (a.hash === `#${s.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
let pedido = false;
addEventListener(
  'scroll',
  () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => {
      pedido = false;
      ubicar();
    });
  },
  { passive: true },
);
new ResizeObserver(medir).observe(document.body);

document.addEventListener('click', (ev) => {
  const el = ev.target as Element;
  // Abre un módulo dentro de la demostración, aunque todavía no se haya cargado.
  const demo = el.closest?.<HTMLElement>('[data-demo]');
  if (demo) {
    const modulo = demo.dataset.demo!;
    (window as Window & { __demoIr?: string }).__demoIr = modulo;
    dispatchEvent(new CustomEvent('demo:ir', { detail: { modulo } }));
    return ir('programa');
  }
  // Todos los enlaces internos pasan por aquí: el muro no tiene una posición propia en la página.
  const a = el.closest?.<HTMLAnchorElement>('a[href^="#"]');
  if (!a || ev.ctrlKey || ev.metaKey || !document.getElementById(a.hash.slice(1))) return;
  ev.preventDefault();
  if (indice.matches(':popover-open')) indice.hidePopover();
  ir(a.hash.slice(1));
});

// Las preferencias cambian cómo se arma la página, así que se guardan y se vuelve a cargar donde iba.
const CLAVE = 'rx:preferencias';
const raiz = document.documentElement;
indice.querySelectorAll<HTMLInputElement>('[data-ajuste]').forEach((c) => {
  const cual = c.dataset.ajuste!;
  c.checked = raiz.classList.contains(cual);
  c.addEventListener('change', () => {
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      localStorage.setItem(CLAVE, JSON.stringify({ ...g, [cual]: c.checked }));
    } catch {
      /* Sin almacenamiento, la preferencia no se puede recordar. */
    }
    history.replaceState(null, '', `#${actual || 'inicio'}`);
    location.reload();
  });
});
