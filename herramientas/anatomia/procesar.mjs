// Convierte las piezas de BodyParts3D en los paquetes que usa la experiencia.
//
//   1. Descargar isa_BP3D_4.0_obj_99.zip de
//      https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
//   2. Dejar en una carpeta «obj» las piezas que lista seleccion.json.
//   3. npm run anatomia -- <carpeta que contiene «obj»>
//
// Salidas:
//   public/modelos/torso.bin          se publica: es el torso de la apertura
//   herramientas/modelos/*.bin          no se publica: solo sirve para dibujar
//                                     los estudios ficticios (generar.mjs)
//
// Fuente: BodyParts3D, © The Database Center for Life Science, CC BY 4.0.
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { leerObj, unir, caja } from './mallas.mjs';
import { Rejilla, rellenar, rellenarCortes, inundar, distancia, dilatar, suavizar, superficie, volumen } from './voxeles.mjs';
import { simplificar, guardarPaquete } from './paquete.mjs';

const base = process.argv[2];
if (!base || !existsSync(`${base}/obj`)) {
  console.error('Falta la carpeta con los OBJ de BodyParts3D.');
  process.exit(1);
}
const raiz = new URL('../../', import.meta.url);
const rutaDe = (r) => new URL(r, raiz).pathname.replace(/^\/([A-Za-z]:)/, '$1').replaceAll('%20', ' ');
mkdirSync(rutaDe('public/modelos'), { recursive: true });
mkdirSync(rutaDe('herramientas/modelos'), { recursive: true });

const sel = JSON.parse(readFileSync(new URL('seleccion.json', import.meta.url), 'utf8'));
const memoria = new Map();
const obj = (id) => {
  if (!memoria.has(id)) memoria.set(id, leerObj(`${base}/obj/${id}.obj`));
  return memoria.get(id);
};
const grupo = (...claves) => claves.flatMap((c) => sel[c]).map(obj);
/** Simplifica cada hueso por separado y junta el resultado. */
const reducir = (mallas, triangulos, error) => unir(mallas.map((m) => simplificar(m, triangulos, error)));
/** Desplaza o estira una malla en vertical. */
const mover = (m, fn) => {
  const v = m.v.slice();
  for (let i = 0; i < v.length; i += 3) v[i + 2] = fn(v[i + 2]);
  return { v, f: m.f };
};

const LADO = { cuello: 1438, cintura: 940 };

/** Superficie exterior de la piel en una región, con un recorte libre. */
function pielDe(region, paso, conservar, semilla, sigma = 1.15) {
  const rej = new Rejilla(region, paso);
  rellenar(rej, obj(sel.piel[0]));
  const holgura = paso * 1.05;
  const lleno = rellenarCortes(dilatar(rej, holgura));
  const fuera = distancia(lleno, false);
  const paredes = rej.gemela();
  const [nx, ny, nz] = rej.n;
  for (let z = 0; z < nz; z++) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const k = rej.i(x, y, z);
        const dentro = fuera.d[k] > holgura && conservar(rej.min[0] + x * paso, rej.min[1] + y * paso, rej.min[2] + z * paso);
        paredes.d[k] = dentro ? 0 : 1;
      }
    }
  }
  const s = semilla.map((c, e) => Math.round((c - rej.min[e]) / paso));
  return superficie(suavizar(inundar(paredes, [rej.i(...s)]), sigma));
}

/** Funde varias mallas en un sólido único, con recorte opcional. */
function fundir(mallas, region, paso, conservar = () => true, sigma = 0.9) {
  const rej = new Rejilla(region, paso);
  for (const m of mallas) rellenar(rej, m);
  const [nx, ny, nz] = rej.n;
  for (let z = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) if (!conservar(rej.min[0] + x * paso, rej.min[1] + y * paso, rej.min[2] + z * paso)) rej.d[rej.i(x, y, z)] = 0;
  return superficie(suavizar(rej, sigma));
}

// ------------------------------------------------------------------ Pulmones
// Cavidad que encierran costillas y músculos intercostales, menos corazón,
// grandes vasos y columna. El modelo original está en espiración y una placa de
// tórax se toma en inspiración: por eso las cúpulas del diafragma van más abajo,
// la derecha algo más alta que la izquierda.
const cupula = (x, y) => {
  const [cx, alto] = x < 0 ? [-70, 1151] : [72, 1140];
  return Math.max(1066, alto - 56 * ((x - cx) / 74) ** 2 - 66 * ((y + 98) / 92) ** 2);
};

/** Envolvente convexa en el plano (cadena monótona), en sentido antihorario. */
function envolvente(puntos) {
  const p = [...new Map(puntos.map((q) => [q[0] * 4096 + q[1], q])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const media = (lista) => {
    const h = [];
    for (const q of lista) {
      while (h.length > 1 && cruz(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...media(p), ...media([...p].reverse())];
}

function pulmones() {
  const paso = 2.5;
  const zona = [-150, -225, 985, 150, 15, 1375];
  const llenar = (mallas) => {
    const r = new Rejilla(zona, paso);
    for (const m of mallas) rellenar(r, m);
    return r;
  };
  const intercostales = ['FJ1451', 'FJ1451M', 'FJ1454', 'FJ1454M', 'FJ1455', 'FJ1455M'].map(obj);
  const pared = llenar([...grupo('costillas', 'cartilagos', 'esternon', 'toracicas', 'cervicales', 'discos'), ...intercostales]);
  const dPared = distancia(pared);
  const R = 9;
  const gorda = pared.gemela();
  for (let i = 0; i < gorda.d.length; i++) gorda.d[i] = dPared.d[i] <= R ? 1 : 0;
  const lleno = rellenarCortes(gorda);
  const [nx, ny, nz] = pared.n;
  const plano = nx * ny;
  // Bajo el esternón las costillas no cierran por delante: ahí la cavidad es la
  // envolvente convexa de cada corte.
  const funda = pared.gemela();
  for (let z = 0; z < nz; z++) {
    if (zona[2] + z * paso > 1185) break;
    const puntos = [];
    for (let dz = -3; dz <= 3; dz++) {
      const q = z + dz;
      if (q < 0 || q >= nz) continue;
      for (let i = 0; i < plano; i++) if (pared.d[i + plano * q]) puntos.push([i % nx, (i / nx) | 0]);
    }
    const borde = envolvente(puntos);
    if (borde.length < 3) continue;
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        let dentro = true;
        for (let i = 0; i < borde.length && dentro; i++) {
          const [ax, ay] = borde[i];
          const [bx, by] = borde[(i + 1) % borde.length];
          dentro = (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0;
        }
        if (dentro) funda.d[x + nx * y + plano * z] = 1;
      }
  }
  const dFunda = distancia(funda);
  for (let k = 0; k < lleno.d.length; k++) if (dFunda.d[k] <= R) lleno.d[k] = 1;
  const dFuera = distancia(lleno, false);

  const dMed = distancia(llenar(grupo('corazonPared', 'corazonCav', 'aorta', 'vena', 'traquea')));
  const dCol = distancia(llenar(grupo('toracicas', 'cervicales', 'discos', 'esternon')));
  // Debajo del corazón no hay pulmón: descansa sobre el diafragma.
  const corazon = llenar(grupo('corazonPared', 'corazonCav'));
  const bajo = new Uint8Array(plano);
  const sombra = pared.gemela();
  for (let z = nz - 1; z >= 0; z--)
    for (let i = 0; i < plano; i++) {
      if (corazon.d[i + plano * z]) bajo[i] = 1;
      if (bajo[i]) sombra.d[i + plano * z] = 1;
    }
  const dSom = distancia(sombra);
  const pulmon = pared.gemela();
  for (let z = 0; z < nz; z++) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const k = pulmon.i(x, y, z);
        const [px, py, pz] = [zona[0] + x * paso, zona[1] + y * paso, zona[2] + z * paso];
        const dentro = lleno.d[k] && dFuera.d[k] > R && dPared.d[k] > 2.5 && pz > cupula(px, py);
        // El mediastino se estrecha hacia arriba y hacia atrás.
        const centro = pz > 1280 ? 24 : 18;
        if (dentro && Math.abs(px) > centro && dMed.d[k] > 3 && dSom.d[k] > 3 && dCol.d[k] > 5) pulmon.d[k] = 1;
      }
    }
  }
  return superficie(suavizar(pulmon, 1.5));
}

// --------------------------------------------------------------------- Torso
const dentroTorso = (x, y, z) => z < LADO.cuello && z > LADO.cintura;
console.log('piel del torso');
const piel = pielDe([-318, -262, 924, 318, 62, 1462], 2, dentroTorso, [0, -60, 1150]);
console.log('pulmones');
const pulmon = pulmones();
console.log('  ', (volumen(pulmon) / 1000).toFixed(2), 'L');

const brazos = fundir(grupo('humeros', 'radio', 'cubito'), [-300, -140, 936, 300, -30, 1345], 1.6, (x, y, z) => z > 945);
const cabe = (m) => {
  const c = caja(m);
  return c[2] > LADO.cintura + 4 && c[5] < LADO.cuello - 3;
};
const vertebras = grupo('toracicas', 'cervicales', 'lumbares').filter(cabe);
const corazon = fundir(grupo('corazonPared', 'corazonCav'), [-45, -190, 1160, 90, -60, 1295], 1.8, undefined, 1.2);
const pulmonares = grupo('pulmonar').filter((m) => caja(m)[5] > 1100);
const troncos = pulmonares.filter((m) => volumen(m) > 2.5);
const ramas = pulmonares.filter((m) => volumen(m) <= 2.5);
const grandes = fundir([...grupo('aorta', 'vena'), ...troncos], [-60, -160, 942, 75, -25, 1360], 1.8, (x, y, z) => z > 944);
const abdomen = [...grupo('higado', 'bazo', 'estomago')].map((m) => mover(m, (z) => z - 38));
const esqueleto = (f) => ({
  costillas: reducir(grupo('costillas'), 950 * f),
  columna: reducir(vertebras, 1150 * f),
  escapulas: reducir(grupo('escapulas'), 2600 * f),
  anteriores: unir([reducir(grupo('esternon'), 420 * f), reducir(grupo('claviculas'), 900 * f), simplificar(brazos, 3800 * f)]),
  cartilagos: reducir(grupo('cartilagos'), 240 * f),
});
const blandos = (f) => ({
  corazon: unir([simplificar(corazon, 2400 * f), simplificar(grandes, 1800 * f)]),
  vasos: reducir(ramas, 70 * f, 0.08),
  bronquios: reducir(grupo('traquea'), 700 * f),
  abdomen: reducir(abdomen, 900 * f),
  pulmones: simplificar(pulmon, 7000 * f),
});
const centro = [0, -78, 1196];
const informe = (nombre, piezas, ruta) => {
  const bytes = guardarPaquete(rutaDe(ruta), piezas, centro);
  const tri = Object.values(piezas).reduce((s, m) => s + m.f.length / 3, 0);
  console.log(`${nombre}: ${Math.round(tri)} triángulos, ${(bytes / 1024).toFixed(0)} KB`);
  for (const [k, m] of Object.entries(piezas)) console.log(`   ${k.padEnd(11)} ${String(m.f.length / 3).padStart(7)}`);
};
informe('torso (web)', { piel: simplificar(piel, 17000, 0.01), ...esqueleto(1), ...blandos(1) }, 'public/modelos/torso.bin');

// --------------------------------------------------- Estudios (no se publican)
informe('tórax (estudio)', { piel: simplificar(piel, 60000, 0.005), ...esqueleto(6), ...blandos(5) }, 'herramientas/modelos/torax.bin');

const enCaja = (c) => (m) => {
  const b = caja(m);
  return b[0] > c[0] && b[3] < c[3] && b[2] > c[2] && b[5] < c[5];
};
console.log('mano');
const ladoD = enCaja([-400, 0, 600, 0, 0, 900]);
const huesosMano = grupo('carpo', 'metacarpo', 'falanges').filter(ladoD);
const antebrazo = fundir(grupo('radio', 'cubito'), [-300, -150, 775, -215, -50, 900], 1, (x, y, z) => x < 0 && z < 893);
// La semilla del relleno sale del centro de un metacarpiano: siempre está dentro.
const cm = caja(grupo('metacarpo').filter(ladoD)[2]);
const semillaMano = [0, 1, 2].map((e) => (cm[e] + cm[3 + e]) / 2);
informe('mano', {
  piel: simplificar(pielDe([-350, -222, 632, -196, -60, 902], 1, (x, y, z) => x < -204 && z < 890, semillaMano, 1.2), 40000, 0.005),
  hueso: unir([reducir(huesosMano, 1600), simplificar(antebrazo, 6000)]),
}, 'herramientas/modelos/mano.bin');

console.log('rodilla');
const zonaRodilla = (x, y, z) => x < -8 && z > 262 && z < 498;
const pierna = fundir(grupo('femur', 'tibia', 'perone', 'rotula'), [-165, -150, 255, -5, -25, 505], 1.1, zonaRodilla);
informe('rodilla', {
  piel: simplificar(pielDe([-215, -215, 255, 5, 45, 505], 1.6, zonaRodilla, [-75, -80, 400], 1.2), 24000, 0.005),
  hueso: simplificar(pierna, 60000, 0.002),
}, 'herramientas/modelos/rodilla.bin');

console.log('columna y pelvis');
const zonaPelvis = (x, y, z) => Math.abs(x) < 222 && z > 715 && z < 1112;
const femures = fundir(grupo('femur'), [-170, -130, 705, 170, -30, 850], 1.4, (x, y, z) => z > 722);
informe('pelvis', {
  piel: simplificar(pielDe([-232, -262, 708, 232, 62, 1120], 2, zonaPelvis, [0, -60, 1000], 1.2), 30000, 0.005),
  columna: reducir([...grupo('lumbares', 'sacro'), ...grupo('toracicas').filter((m) => caja(m)[5] < 1110)], 12000),
  discos: reducir(grupo('discos').filter((m) => caja(m)[5] < 1110), 1500),
  cadera: unir([reducir(grupo('cadera'), 12000), simplificar(femures, 16000)]),
  costillas: reducir(grupo('costillas').filter((m) => caja(m)[5] < 1120), 4000),
  organos: reducir([...grupo('higado', 'bazo', 'rinones')], 4000),
}, 'herramientas/modelos/pelvis.bin');
