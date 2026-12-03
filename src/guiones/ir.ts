import { ligero, quieto } from './cuadros';

/** Dónde empieza cada parte. El muro de luz vive dentro de un escenario fijo. */
export function destino(id: string): number {
  if (id === 'cambio' && !quieto() && !ligero()) {
    const hoy = document.querySelector<HTMLElement>('.hoy')!;
    return hoy.offsetTop + (hoy.offsetHeight - innerHeight) * 0.96;
  }
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop) : 0;
}

/** Va a una parte del recorrido: cerca, deslizando; lejos, con un fundido para no pasar por todo. */
export function ir(id: string): void {
  const y = destino(id);
  const lejos = Math.abs(y - scrollY) > innerHeight * 2.5;
  const saltar = () => scrollTo({ top: y, behavior: 'instant' });
  if (!lejos) scrollTo({ top: y, behavior: quieto() ? 'instant' : 'smooth' });
  else if (document.startViewTransition && !quieto()) document.startViewTransition(saltar);
  else saltar();
  history.replaceState(null, '', `#${id}`);
  const el = document.getElementById(id);
  if (el) {
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }
}
