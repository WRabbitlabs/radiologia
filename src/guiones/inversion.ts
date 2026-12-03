// La hoja de inversión. Lo escrito vive en la pestaña y, si se copia el enlace, viaja
// después del #: el navegador nunca manda esa parte a un servidor.
import { centro, enlace } from './centro';

const CLAVE = 'rx:inversion';
const hoja = document.getElementById('inversion')!;
const valores = [...hoja.querySelectorAll<HTMLInputElement>('[data-valor]')];
const textos = [...hoja.querySelectorAll<HTMLTextAreaElement>('textarea')];
const fases = [...hoja.querySelectorAll<HTMLButtonElement>('[data-fase]')];
const aviso = hoja.querySelector<HTMLElement>('[data-aviso]')!;
const limpiar = hoja.querySelector<HTMLButtonElement>('[data-limpiar]')!;

const pesos = new Intl.NumberFormat('es-CO');
const numero = (t: string) => Number(t.replace(/\D/g, '').slice(0, 12));
const mostrar = (n: number) => (n ? `$ ${pesos.format(n)}` : '');

function leer(): string {
  const p = new URLSearchParams();
  for (const v of valores) if (numero(v.value)) p.set(v.name, String(numero(v.value)));
  for (const t of textos) if (t.value.trim()) p.set(t.name, t.value.trim());
  const elegidas = fases.filter((b) => b.ariaPressed === 'true').map((b) => b.dataset.fase!);
  if (elegidas.length) p.set('fase', elegidas.join('.'));
  return p.toString();
}

function poner(p: URLSearchParams): void {
  for (const v of valores) v.value = mostrar(numero(p.get(v.name) ?? ''));
  for (const t of textos) t.value = p.get(t.name) ?? '';
  const elegidas = (p.get('fase') ?? '').split('.');
  for (const b of fases) b.ariaPressed = String(elegidas.includes(b.dataset.fase!));
  sumar();
}

function sumar(): void {
  hoja.querySelectorAll<HTMLElement>('[data-grupo]').forEach((g) => {
    const campos = [...g.querySelectorAll<HTMLInputElement>('[data-valor]')].map((v) => numero(v.value));
    const faltan = campos.filter((n) => !n).length;
    const total = g.querySelector<HTMLElement>('[data-total]')!;
    total.textContent = faltan === campos.length ? 'Por definir' : mostrar(campos.reduce((a, b) => a + b, 0));
    total.toggleAttribute('data-vacio', faltan === campos.length);
    g.querySelector('[data-faltan]')!.textContent =
      faltan && faltan < campos.length ? `Falta definir ${faltan === 1 ? 'un valor' : `${faltan} valores`}` : '';
  });
  const datos = leer();
  limpiar.hidden = !datos;
  try {
    sessionStorage.setItem(CLAVE, datos);
  } catch {
    /* Sin almacenamiento, lo escrito dura lo que dure la página. */
  }
}

/** Nombres de los módulos elegidos para la primera fase. Los usa el mensaje del cierre. */
export const primeraFase = () => fases.filter((b) => b.ariaPressed === 'true').map((b) => b.textContent!.trim());

hoja.addEventListener('input', (ev) => {
  const v = ev.target as HTMLInputElement;
  if (v.matches('[data-valor]')) v.value = mostrar(numero(v.value));
  aviso.textContent = '';
  sumar();
});
for (const b of fases)
  b.addEventListener('click', () => {
    b.ariaPressed = String(b.ariaPressed !== 'true');
    sumar();
  });

hoja.querySelector('[data-copiar]')!.addEventListener('click', async () => {
  const p = new URLSearchParams(leer());
  if (centro) p.set('centro', centro);
  const url = `${location.origin}${location.pathname}${p.size ? `#${p}` : ''}`;
  try {
    await navigator.clipboard.writeText(url);
    aviso.textContent = p.size
      ? 'Enlace copiado. Quien lo abra verá estos datos, que viajan en el enlace y no quedan en ningún servidor.'
      : 'Enlace copiado.';
  } catch {
    prompt('Copie este enlace:', url);
  }
});
hoja.querySelector('[data-imprimir]')!.addEventListener('click', () => print());

let anterior = '';
limpiar.addEventListener('click', () => {
  anterior = leer();
  poner(new URLSearchParams());
  aviso.innerHTML = 'Hoja en blanco. <button type="button">Recuperar lo escrito</button>';
  aviso.querySelector('button')!.addEventListener('click', () => {
    poner(new URLSearchParams(anterior));
    aviso.textContent = '';
    limpiar.focus();
  });
  aviso.querySelector('button')!.focus();
});

const delEnlace = valores.some((v) => enlace.has(v.name)) || textos.some((t) => enlace.has(t.name)) || enlace.has('fase');
let guardado = '';
try {
  guardado = sessionStorage.getItem(CLAVE) ?? '';
} catch {
  /* Nada guardado. */
}
poner(delEnlace ? enlace : new URLSearchParams(guardado));
