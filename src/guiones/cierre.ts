// Las quince preguntas arman el tórax y el mensaje de WhatsApp. Nada sale de la página
// hasta que el visitante lo envía.
import { centro } from './centro';
import { primeraFase } from './inversion';

const CLAVE = 'rx:preguntas';
const raiz = document.getElementById('siguiente')!;
const forma = raiz.querySelector<HTMLFormElement>('form')!;
const preguntas = [...forma.querySelectorAll<HTMLFieldSetElement>('fieldset')];
const piezas = [...raiz.querySelectorAll<HTMLButtonElement>('.pieza')];
const mosaico = raiz.querySelector<HTMLElement>('.mosaico')!;
const cuenta = raiz.querySelector<HTMLElement>('[data-cuenta]')!;
const mensaje = raiz.querySelector<HTMLAnchorElement>('[data-whatsapp]')!;
const correo = raiz.querySelector<HTMLAnchorElement>('[data-correo]')!;
const total = preguntas.length;
let actual = 0;

function respuesta(i: number): string {
  const f = preguntas[i];
  const marcadas = [...f.querySelectorAll<HTMLInputElement>('input:checked')].map((c) => c.value);
  const detalle = f.querySelector<HTMLInputElement>('input[type=text]')!.value.trim();
  return [marcadas.join(', '), detalle].filter(Boolean).join('. ');
}

function redactar(): string {
  const fase = primeraFase();
  const lineas = preguntas.flatMap((f, i) => (respuesta(i) ? [`${f.dataset.clave}: ${respuesta(i)}`] : []));
  return [
    `Hola, quiero solicitar la reunión de diagnóstico para ${centro || 'nuestro centro'}.`,
    fase.length ? `\nPrimera fase: ${fase.join(', ')}` : '',
    lineas.length ? `\nEsto es lo que ya podemos adelantar:\n${lineas.join('\n')}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function pintar(): void {
  let listas = 0;
  piezas.forEach((p, i) => {
    const r = !!respuesta(i);
    if (r) listas++;
    p.classList.toggle('puesta', r);
    p.setAttribute('aria-current', String(i === actual));
    p.querySelector('.solo-lector')!.textContent = r ? 'respondida' : 'sin responder';
  });
  preguntas.forEach((f, i) => (f.hidden = i !== actual));
  mosaico.classList.toggle('completo', listas === total);
  cuenta.textContent =
    listas === total ? 'La radiografía de su centro está completa.' : listas ? `${listas} de ${total} placas en su lugar` : 'Una operación fragmentada: quince placas sueltas';
  forma.querySelector<HTMLButtonElement>('[data-anterior]')!.disabled = actual === 0;
  forma.querySelector('[data-siguiente]')!.textContent = actual === total - 1 ? 'Volver a la primera' : 'Siguiente pregunta';
  const t = encodeURIComponent(redactar());
  mensaje.href = `https://wa.me/573226856979?text=${t}`;
  correo.href = `mailto:contacto@wrailabs.com?subject=${encodeURIComponent('Reunión de diagnóstico')}&body=${t}`;
}

function abrir(i: number, enfocar = true): void {
  actual = (i + total) % total;
  pintar();
  if (enfocar) preguntas[actual].querySelector('input')!.focus({ preventScroll: true });
}

piezas.forEach((p, i) => p.addEventListener('click', () => abrir(i)));
forma.querySelector('[data-anterior]')!.addEventListener('click', () => abrir(actual - 1));
forma.addEventListener('submit', (ev) => {
  ev.preventDefault();
  abrir(actual + 1);
});
forma.addEventListener('input', () => {
  pintar();
  try {
    sessionStorage.setItem(CLAVE, new URLSearchParams(new FormData(forma) as unknown as Record<string, string>).toString());
  } catch {
    /* Sin almacenamiento, las respuestas duran lo que dure la página. */
  }
});
// El módulo elegido en la inversión también va en el mensaje.
mensaje.addEventListener('pointerdown', pintar);
mensaje.addEventListener('focus', pintar);

try {
  const previas = new URLSearchParams(sessionStorage.getItem(CLAVE) ?? '');
  for (const c of forma.elements as unknown as Iterable<HTMLInputElement>) {
    if (c.type === 'checkbox') c.checked = previas.getAll(c.name).includes(c.value);
    else if (c.type === 'text') c.value = previas.get(c.name) ?? '';
  }
} catch {
  /* Nada guardado. */
}
pintar();
