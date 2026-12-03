/** Llama a `f` en cada cuadro solo mientras `el` está a la vista y la pestaña activa. */
export function mientrasSeVea(el: Element, f: (t: number, dt: number) => void, margen = '0px'): () => void {
  let id = 0;
  let antes = 0;
  let visible = false;
  const paso = (t: number) => {
    id = requestAnimationFrame(paso);
    const dt = Math.min(0.05, (t - antes) / 1000);
    antes = t;
    f(t / 1000, dt);
  };
  const ajustar = () => {
    const activo = visible && !document.hidden;
    if (activo && !id) {
      antes = performance.now();
      id = requestAnimationFrame(paso);
    } else if (!activo && id) {
      cancelAnimationFrame(id);
      id = 0;
    }
  };
  const ojo = new IntersectionObserver(
    (e) => {
      visible = e[e.length - 1].isIntersecting;
      ajustar();
    },
    { rootMargin: margen },
  );
  ojo.observe(el);
  document.addEventListener('visibilitychange', ajustar);
  return () => {
    ojo.disconnect();
    document.removeEventListener('visibilitychange', ajustar);
    if (id) cancelAnimationFrame(id);
  };
}

const raiz = document.documentElement;
/** Preferencias del visitante: se leen siempre al momento, porque puede cambiarlas. */
export const quieto = () => raiz.classList.contains('quieto');
export const ligero = () => raiz.classList.contains('ligero');
export const hayWebGL = (): boolean => {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
};
