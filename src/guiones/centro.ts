// El nombre del centro viaja en el enlace (#centro=Nombre): no queda escrito en el
// código ni llega al servidor, porque el navegador nunca envía lo que va después de #.
const CLAVE = 'rx:centro';
const guardado = (() => {
  try {
    return sessionStorage.getItem(CLAVE) ?? '';
  } catch {
    return '';
  }
})();

export const enlace = new URLSearchParams(location.hash.slice(1));
export const centro = (enlace.get('centro') ?? guardado).trim().slice(0, 80);

if (centro) {
  try {
    sessionStorage.setItem(CLAVE, centro);
  } catch {
    /* Sin almacenamiento, el nombre dura lo que dure la página. */
  }
  document.querySelectorAll('[data-centro]').forEach((e) => (e.textContent = centro));
}
