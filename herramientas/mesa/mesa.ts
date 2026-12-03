// Dibuja el escritorio visto desde arriba, por fuera y en rayos X, y las seis
// placas de los módulos. Se exporta a imagen: el sitio publicado no ejecuta esto.
//
//   ?vista=solida|rayos&formato=ancho|alto      escritorio
//   ?placa=usuarios|inventario|...              placa de un módulo
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DirectionalLight,
  FloatType,
  Group,
  HalfFloatType,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MotorRayos } from '../../src/escena/rayos';
import { cargarPaquete } from '../../src/escena/paquete';
import { cuerpoRayos } from '../../src/escena/torso';
import { ESTUDIOS } from '../estudios/estudios';
import { azar, cable, calculadora, candado, clip, credencial, discoExterno, Equipo, esfero, insumos, llave, mecanismo, memoria, planillas, portatil, torre } from './equipos';
import marcador from '../modelos/marcador.woff2?url';
import mano from '../modelos/mano.bin?url';
import torax from '../modelos/torax.bin?url';

await new FontFace('Marcador', `url(${marcador})`).load().then((f) => document.fonts.add(f));
const q = new URLSearchParams(location.search);

/** Letra cursiva ilegible: palabras con ojales, astas y rasgos bajos. */
function garabato(c: CanvasRenderingContext2D, r: () => number, x: number, y: number, largo: number, alto: number): void {
  const fin = x + largo;
  const inclina = 0.28;
  let px = x;
  while (px < fin - alto * 0.3) {
    const letras = 3 + Math.floor(r() * 6);
    c.beginPath();
    c.moveTo(px, y - alto * 0.04);
    for (let i = 0; i < letras && px < fin; i++) {
      const a = alto * (0.15 + r() * 0.05);
      const k = r();
      const h = k > 0.82 || i === 0 ? alto * 0.52 : k > 0.7 ? -alto * 0.22 : alto * (0.2 + r() * 0.06);
      const s = h * inclina;
      c.bezierCurveTo(px + a * 0.5, y, px + a * 0.9 + s, y - h, px + a * 0.45 + s, y - h);
      c.bezierCurveTo(px + a * 0.1 + s, y - h * 0.9, px + a * 0.35, y + alto * 0.02, px + a, y - (r() - 0.3) * alto * 0.07);
      px += a;
    }
    c.stroke();
    px += alto * (0.16 + r() * 0.12);
  }
}

function hojaCalculo(w: number, h: number, papel: boolean): CanvasTexture {
  const l = document.createElement('canvas');
  l.width = w;
  l.height = h;
  const c = l.getContext('2d')!;
  const r = azar(papel ? 5 : 9);
  c.fillStyle = papel ? '#e3e9f0' : '#eef3f8';
  c.fillRect(0, 0, w, h);
  const filas = papel ? 24 : 21;
  const margen = papel ? w * 0.06 : 0;
  const arriba = papel ? h * 0.11 : h * 0.13;
  const alto = (h - arriba - margen) / filas;
  const cols = papel ? [0, 0.14, 0.5, 0.74, 1] : [0, 0.05, 0.16, 0.31, 0.53, 0.68, 0.82, 1];
  const ancho = w - margen * 2;
  if (papel) {
    c.fillStyle = '#33445c';
    c.font = `600 ${h * 0.026}px "Encode Sans", Arial`;
    c.fillText('Planilla de entrega de estudios', margen, h * 0.07);
  } else {
    c.fillStyle = '#1e6a48';
    c.fillRect(0, 0, w, h * 0.055);
    c.fillStyle = '#dfe7ef';
    c.fillRect(0, h * 0.055, w, h * 0.075);
  }
  const titulos = papel ? ['Fecha', 'Paciente', 'Estudio', 'Firma'] : ['', 'Fecha', 'Documento', 'Paciente', 'Estudio', 'Equipo', 'Carpeta'];
  c.lineWidth = papel ? 1.6 : 1.2;
  for (let f = 0; f <= filas; f++) {
    const y = arriba + f * alto;
    if (f === 0) {
      c.fillStyle = papel ? '#c8d3df' : '#d2dde8';
      c.fillRect(margen, y, ancho, alto);
    } else if (!papel && r() > 0.9) {
      c.fillStyle = r() > 0.5 ? '#ffe9a8' : '#ffd0c4';
      c.fillRect(margen + cols[3] * ancho, y, (cols[4] - cols[3]) * ancho, alto);
    }
    c.strokeStyle = '#b3c1d0';
    c.beginPath();
    c.moveTo(margen, y);
    c.lineTo(margen + ancho, y);
    c.stroke();
    for (let k = 0; k < cols.length - 1; k++) {
      const x = margen + cols[k] * ancho + w * 0.008;
      const aw = (cols[k + 1] - cols[k]) * ancho - w * 0.02;
      if (f === 0) {
        c.fillStyle = '#31435a';
        c.font = `600 ${alto * 0.46}px "Encode Sans", Arial`;
        c.fillText(titulos[k] ?? '', x, y + alto * 0.66);
      } else if (papel) {
        if (r() > 0.12) {
          // Escritura a mano: un trazo ondulado.
          c.strokeStyle = r() > 0.25 ? '#1d3f86' : '#20242c';
          c.lineWidth = 1.9;
          garabato(c, r, x, y + alto * 0.72, aw * (0.42 + r() * 0.5), alto);
          c.lineWidth = 1.6;
        }
      } else {
        c.fillStyle = k === 0 ? '#7b8b9d' : '#3e5068';
        c.globalAlpha = k === 0 ? 1 : 0.78;
        if (k === 0) {
          c.font = `${alto * 0.44}px "Encode Sans", Arial`;
          c.fillText(String(f), x, y + alto * 0.66);
        } else if (r() > 0.1) c.fillRect(x, y + alto * 0.36, aw * (0.35 + r() * 0.5), alto * 0.26);
        c.globalAlpha = 1;
      }
    }
  }
  c.strokeStyle = '#b3c1d0';
  for (const k of cols) {
    c.beginPath();
    c.moveTo(margen + k * ancho, arriba);
    c.lineTo(margen + k * ancho, arriba + filas * alto);
    c.stroke();
  }
  const t = new CanvasTexture(l);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

interface Puesto {
  e: Equipo;
  x: number;
  y: number;
  g: number;
  z?: number;
}

function escritorio(formato: string): { puestos: Puesto[]; ancho: number; alto: number } {
  const t = torre();
  const pc = portatil(hojaCalculo(1500, 960, false));
  const pl = planillas(hojaCalculo(1000, 1320, true));
  const d1 = discoExterno(true, 'negro', 1, ['RX 2019 - 2021', -0.03]);
  const d2 = discoExterno(false, 'azul', 2, ['RX 2021', 0.05]);
  const d3 = discoExterno(false, 'grafito', 3, ['RX 2021 copia', -0.04]);
  const d4 = discoExterno(false, 'aluminio', 4, ['ECOS', 0.06]);
  const u1 = memoria('negro', 6);
  const u2 = memoria('azul', 7);
  const b = esfero();
  if (formato === 'alto') {
    return {
      ancho: 8.6,
      alto: 11.2,
      puestos: [
        { e: t, x: 1.75, y: 3.2, g: 0.05 },
        { e: pc, x: -2.3, y: 2.15, g: -0.06 },
        { e: pl, x: 2.7, y: -2.05, g: -0.1 },
        { e: b, x: 1.15, y: -2.5, g: 0.5 },
        { e: d1, x: -2.75, y: -1.95, g: 0.1 },
        { e: d2, x: -0.35, y: -1.2, g: -0.2 },
        { e: d3, x: -0.75, y: -3.0, g: 0.16 },
        { e: d4, x: -2.95, y: -3.75, g: -0.12 },
        { e: u1, x: 0.75, y: 0.35, g: 0.7 },
        { e: u2, x: -0.9, y: -4.35, g: -0.35 },
        { e: cable([[-1.75, -2.0, 0.06], [-1.4, -1.5, 0.05], [-1.7, -0.7, 0.05], [-0.9, -0.3, 0.05], [-0.75, 0.5, 0.06]]), x: 0, y: 0, g: 0 },
        { e: cable([[-0.1, -3.1, 0.06], [0.5, -3.4, 0.05], [0.7, -4.4, 0.05], [0.1, -5.2, 0.05], [-0.4, -5.9, 0.05]]), x: 0, y: 0, g: 0 },
      ],
    };
  }
  return {
    ancho: 14.6,
    alto: 9.4,
    puestos: [
      { e: t, x: 4.5, y: 1.62, g: 0.05 },
      { e: pc, x: 0.45, y: 1.35, g: -0.045 },
      { e: pl, x: 5.35, y: -2.35, g: -0.11 },
      { e: b, x: 3.75, y: -2.35, g: 0.42 },
      { e: d1, x: 1.95, y: -2.35, g: 0.09 },
      { e: d2, x: -0.45, y: -2.0, g: -0.17 },
      { e: d3, x: -0.2, y: -3.3, g: 0.12 },
      { e: d4, x: -1.85, y: -2.6, g: 0.2 },
      { e: u1, x: 3.45, y: -0.86, g: 0.5 },
      { e: u2, x: 2.35, y: -3.65, g: -0.3 },
      { e: cable([[2.95, -2.2, 0.08], [3.2, -1.75, 0.05], [2.8, -1.15, 0.05], [2.45, -0.6, 0.05], [2.11, -0.2, 0.07]]), x: 0, y: 0, g: 0 },
      { e: cable([[0.22, -1.95, 0.06], [0.6, -1.5, 0.05], [0.25, -1.1, 0.05], [-0.6, -1.15, 0.05], [-1.37, -0.6, 0.07], [-1.19, -0.15, 0.08]]), x: 0, y: 0, g: 0 },
      { e: cable([[-1.2, -2.46, 0.06], [-0.98, -2.9, 0.05], [-1.5, -3.62, 0.05], [-2.3, -3.7, 0.05], [-2.75, -4.4, 0.05]]), x: 0, y: 0, g: 0 },
    ],
  };
}

const lienzo = document.querySelector('canvas')!;
const r = new WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(1);

async function pausa(): Promise<void> {
  await new Promise((f) => setTimeout(f, 0));
}

/** Suma muchas tomas con la luz en sitios distintos: sombras suaves de verdad. */
async function solida(puestos: Puesto[], ancho: number, alto: number, w: number): Promise<void> {
  const h = Math.round((w * alto) / ancho);
  r.setSize(w, h);
  r.shadowMap.enabled = true;
  r.shadowMap.type = PCFSoftShadowMap;
  const escena = new Scene();
  escena.background = new Color(0x060d18);
  const ruido = document.createElement('canvas');
  ruido.width = ruido.height = 512;
  const c = ruido.getContext('2d')!;
  const im = c.createImageData(512, 512);
  const a = azar(3);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = 214 + a() * 41;
    im.data.set([v, v, v, 255], i);
  }
  c.putImageData(im, 0, 0);
  const tx = new CanvasTexture(ruido);
  tx.wrapS = tx.wrapT = RepeatWrapping;
  tx.repeat.set(9, 6);
  const mesa = new Mesh(new PlaneGeometry(ancho * 2.4, alto * 2.4), new MeshStandardMaterial({ color: 0x0d2338, roughness: 0.9, map: tx, bumpMap: tx, bumpScale: 0.4 }));
  mesa.receiveShadow = true;
  escena.add(mesa);
  for (const p of puestos) {
    const g = new Group();
    g.add(p.e.solido);
    g.position.set(p.x, p.y, p.z ?? 0);
    g.rotation.z = p.g;
    escena.add(g);
  }
  const luz = (color: number, fuerza: number) => {
    const l = new DirectionalLight(color, fuerza);
    l.castShadow = true;
    l.shadow.mapSize.set(4096, 4096);
    Object.assign(l.shadow.camera, { left: -ancho * 0.62, right: ancho * 0.62, top: alto * 0.75, bottom: -alto * 0.75, near: 1, far: 60 });
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.004;
    escena.add(l, l.target);
    return l;
  };
  const cielo = luz(0xb4d8f0, 1.15);
  const clave = luz(0xfffaf2, 4.4);
  const entorno = new PMREMGenerator(r);
  escena.environment = entorno.fromScene(new RoomEnvironment(), 0.03).texture;
  escena.environmentIntensity = 0.2;
  const camara = new PerspectiveCamera(20, ancho / alto, 1, 100);
  camara.position.z = alto / 2 / Math.tan((10 * Math.PI) / 180);

  const muestra = new WebGLRenderTarget(w, h, { type: HalfFloatType, samples: 4 });
  const suma = new WebGLRenderTarget(w, h, { type: FloatType, depthBuffer: false });
  const plana = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const N = +(q.get('n') ?? 200);
  const acumular = new ShaderMaterial({ uniforms: { t: { value: muestra.texture }, k: { value: 1 / N } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(min(texture2D(t, vUv).rgb, vec3(6.)) * k, 1.); }', blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
  const final = new ShaderMaterial({
    uniforms: { t: { value: suma.texture } },
    vertexShader: vs,
    fragmentShader: `uniform sampler2D t; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(t, vUv).rgb * 1.05;
        c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
        // Luz de sala: cae hacia la izquierda, donde va el texto, y hacia los bordes.
        float v = smoothstep(1.2, .2, distance(vUv, vec2(.62, .55)) * 1.12);
        c *= mix(.34, 1., v);
        c = mix(c, vec3(dot(c, vec3(.3, .59, .11))) * vec3(.82, 1.02, 1.2), .4);
        c = mix(c, c * c * (3. - 2. * c), .45);
        gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
      }`,
    depthTest: false,
  });
  const cuadro = new Mesh(new PlaneGeometry(2, 2), acumular);
  const post = new Scene();
  post.add(cuadro);
  r.setRenderTarget(suma);
  r.setClearColor(0x000000, 0);
  r.clear();
  const s = azar(77);
  for (let i = 0; i < N; i++) {
    const u = (i + s()) / N;
    const g = i * 2.39996 + s() * 0.4;
    const ra = Math.sqrt(u) * 0.94;
    cielo.position.set(Math.cos(g) * ra * 30, Math.sin(g) * ra * 30, Math.sqrt(1 - ra * ra) * 30);
    const j = Math.sqrt(s()) * 4.2;
    const gj = s() * 6.2832;
    clave.position.set(-19 + Math.cos(gj) * j, 17 + Math.sin(gj) * j, 15);
    camara.setViewOffset(w, h, s() - 0.5, s() - 0.5, w, h);
    r.setRenderTarget(muestra);
    r.render(escena, camara);
    r.setRenderTarget(suma);
    r.autoClear = false;
    r.render(post, plana);
    r.autoClear = true;
    if (i % 20 === 0) await pausa();
  }
  cuadro.material = final;
  r.setRenderTarget(null);
  r.render(post, plana);
}

function rayos(puestos: Puesto[], ancho: number, alto: number, w: number): void {
  const h = Math.round((w * alto) / ancho);
  r.setSize(w, h);
  const motor = new MotorRayos(r, 4096);
  for (const p of puestos) {
    const g = new Group();
    g.add(p.e.terminar().rayos);
    g.position.set(p.x, p.y, p.z ?? 0);
    g.rotation.z = p.g;
    motor.agregar(g);
  }
  const camara = new PerspectiveCamera(20, ancho / alto, 1, 100);
  camara.position.z = alto / 2 / Math.tan((10 * Math.PI) / 180);
  Object.assign(motor.ajuste, { nivel: 0.46, ventana: 0.95, realce: 0.5, grano: 0.02, tinte: 1 }, JSON.parse(q.get('a') ?? '{}'));
  motor.dibujar(camara, w, h, { x: 0, y: 0, w, h }, 1);
}

/** Placas de los seis módulos. */
async function placa(id: string, w: number): Promise<void> {
  const h = Math.round(w * 1.2);
  r.setSize(w, h);
  const motor = new MotorRayos(r, 4096);
  const g = new Group();
  const poner = (e: Equipo, x: number, y: number, rz = 0, k = 1, rx = 0, ry = 0) => {
    const o = e.terminar().rayos;
    const c = new Group();
    c.add(o);
    c.position.set(x, y, 0);
    c.rotation.set(rx, ry, rz);
    c.scale.setScalar(k);
    g.add(c);
  };
  let campo = 6;
  const ajuste = { nivel: 0.46, ventana: 0.95, realce: 0.5, grano: 0.02, tinte: 0.75 };
  if (id === 'pacientes') {
    const toma = ESTUDIOS.mano;
    const m = cuerpoRayos(await cargarPaquete(mano), toma.receta);
    m.position.set(2.78, 4.28, -0.55);
    g.add(m);
    // Un anillo, como en la primera radiografía de la historia (1895).
    const anillo = new Equipo();
    anillo.aro(0.105, 0.021, 0, 0, 0, { mu: 26, rx: Math.PI / 2 });
    poner(anillo, 0.3, -0.475, 0.06, 0.94, 0.16);
    // Dedos hacia arriba y el corte del antebrazo fuera del cuadro.
    g.rotation.z = Math.PI;
    g.position.set(0.12, -0.2, 0);
    campo = 2.24;
    Object.assign(ajuste, toma.ajuste, { tinte: 0.75 });
  } else if (id === 'estudios') {
    g.add(cuerpoRayos(await cargarPaquete(torax), ESTUDIOS['torax-pa'].receta));
    g.position.y = 0.05;
    campo = 4.5;
    Object.assign(ajuste, ESTUDIOS['torax-pa'].ajuste, { tinte: 0.75 });
  } else if (id === 'usuarios') {
    poner(credencial(), -0.18, 1.02, 0.1);
    poner(candado(), 0.42, -1.28, -0.08);
    poner(llave(), -1.12, -1.3, 0.34);
    campo = 5.2;
  } else if (id === 'inventario') {
    poner(insumos(), 0, 0);
    campo = 5.5;
    ajuste.nivel = 0.4;
  } else if (id === 'administracion') {
    poner(calculadora(), -0.3, 0.12, 0.06);
    poner(esfero(), 1.28, -0.2, -0.12, 1.3);
    poner(clip(), -1.5, 1.35, 0.5, 1.1);
    poner(clip(), -1.62, 0.5, -0.4, 1.1);
    poner(clip(), 1.02, 1.5, 1.2, 1.1);
    campo = 4.6;
  } else {
    poner(mecanismo(1.5, 1.05, 0.25, 12), 0, 0, Math.PI / 2);
    campo = 1.84;
  }
  motor.agregar(g);
  const camara = new PerspectiveCamera(12, w / h, 1, 200);
  camara.position.z = campo / 2 / Math.tan((6 * Math.PI) / 180);
  Object.assign(motor.ajuste, ajuste, JSON.parse(q.get('a') ?? '{}'));
  motor.dibujar(camara, w, h, { x: 0, y: 0, w, h }, 1);
}

if (q.get('placa')) await placa(q.get('placa')!, +(q.get('w') ?? 900));
else {
  const f = q.get('formato') ?? 'ancho';
  const { puestos, ancho, alto } = escritorio(f);
  const w = +(q.get('w') ?? 1800);
  if (q.get('vista') === 'rayos') rayos(puestos, ancho, alto, w);
  else await solida(puestos, ancho, alto, w);
}
r.getContext().finish();
document.title = 'listo';
