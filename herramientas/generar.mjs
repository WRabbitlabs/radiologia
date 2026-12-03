// Dibuja las imágenes del sitio con el motor propio y las guarda como WebP.
// Necesita el servidor de desarrollo abierto (npm run dev) y Chrome instalado.
//
//   node herramientas/generar.mjs            todo
//   node herramientas/generar.mjs estudios   solo un grupo: mesa, placas, estudios, portal, etapas, cierre, muro, torso
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const SITIO = process.env.SITIO ?? 'http://localhost:4330/radiologia';
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const grupo = process.argv[2];

// [grupo, página, archivo, ancho, calidad, formato]
const TAREAS = [
  // Con 'node generar.mjs mesa ancho' se dibuja solo lo que contenga esa palabra.
  ['mesa', 'mesa?vista=solida&w=2200&n=260', 'mesa/ancho-fuera.webp', 2200, 0.8],
  ['mesa', 'mesa?vista=rayos&w=2200', 'mesa/ancho-dentro.webp', 2200, 0.8],
  ['mesa', 'mesa?vista=solida&formato=alto&w=1200&n=260', 'mesa/alto-fuera.webp', 1200, 0.8],
  ['mesa', 'mesa?vista=rayos&formato=alto&w=1200', 'mesa/alto-dentro.webp', 1200, 0.8],
  ...['pacientes', 'estudios', 'usuarios', 'inventario', 'administracion', 'datos'].map((id) => ['placas', `mesa?placa=${id}&w=1100`, `placas/${id}.webp`, 820, 0.82]),
  ...['torax-pa', 'mano', 'rodilla', 'lumbar', 'pelvis', 'eco-abdomen', 'eco-tiroides', 'eco-hombro'].flatMap((id) => [
    ['estudios', `laboratorio?id=${id}`, `estudios/${id}.webp`, 1000, 0.84],
    ['estudios', `laboratorio?id=${id}`, `estudios/${id}-mini.webp`, 220, 0.8],
  ]),
  ['portal', 'laboratorio?id=mano-celular', 'portal/mano.webp', 1500, 0.8],
  ['etapas', 'laboratorio?id=etapas', 'etapas/columna.webp', 1400, 0.82],
  ['cierre', 'laboratorio?id=cierre', 'cierre/torax.webp', 1600, 0.8],
  ['muro', 'muro-atlas', 'muro/atlas.webp', 1536, 0.82],
  ['torso', 'poster?vista=fuera', 'torso/fuera.webp', 1800, 0.82],
  ['torso', 'poster?vista=dentro', 'torso/dentro.webp', 1800, 0.82],
  ['torso', 'poster?vista=fuera&formato=alto', 'torso/alto-fuera.webp', 900, 0.8],
  ['torso', 'poster?vista=dentro&formato=alto', 'torso/alto-dentro.webp', 900, 0.8],
];

const navegador = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [g, pagina, archivo, ancho, calidad, formato = 'image/webp'] of TAREAS) {
  if ((grupo && g !== grupo) || (process.argv[3] && !archivo.includes(process.argv[3]))) continue;
  const p = await navegador.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on('pageerror', (e) => console.error('  error en', pagina, e.message));
  await p.goto(`${SITIO}/${pagina}`, { waitUntil: 'load' });
  await p.waitForFunction(() => document.title === 'listo', null, { timeout: 180_000 });
  const datos = await p.evaluate(
    async ([w, q, f]) => {
      const origen = document.querySelector('canvas');
      // Reducir por mitades conserva el detalle fino de las placas.
      let actual = origen;
      while (actual.width / 2 >= w) actual = reducir(actual, actual.width / 2);
      if (actual.width !== w) actual = reducir(actual, w);
      return actual.toDataURL(f, q).split(',')[1];
      function reducir(de, ancho) {
        const l = document.createElement('canvas');
        l.width = Math.round(ancho);
        l.height = Math.round((ancho * de.height) / de.width);
        const c = l.getContext('2d');
        c.imageSmoothingQuality = 'high';
        c.drawImage(de, 0, 0, l.width, l.height);
        return l;
      }
    },
    [ancho, calidad, formato],
  );
  const ruta = new URL(`../public/${archivo}`, import.meta.url);
  await mkdir(new URL('.', ruta), { recursive: true });
  await writeFile(ruta, Buffer.from(datos, 'base64'));
  console.log(archivo.padEnd(28), `${Math.round((await stat(ruta)).size / 1024)} KB`);
  await p.close();
}
await navegador.close();
