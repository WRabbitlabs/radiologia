// Equipos del escritorio, pieza por pieza. Cada pieza existe dos veces: como
// sólido (si se ve por fuera) y como volumen que frena los rayos X.
// Unidades: decímetros. El eje z mira a la cámara; la mesa está en z = 0.
import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Curve,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { materialEspesor } from '../../src/escena/rayos';

export const MATERIALES = {
  grafito: new MeshStandardMaterial({ color: 0x27303a, roughness: 0.52, metalness: 0.1 }),
  negro: new MeshStandardMaterial({ color: 0x0d131b, roughness: 0.42, metalness: 0.05 }),
  tecla: new MeshStandardMaterial({ color: 0x141c27, roughness: 0.6, metalness: 0 }),
  aluminio: new MeshStandardMaterial({ color: 0x646c74, roughness: 0.36, metalness: 0.7 }),
  acero: new MeshStandardMaterial({ color: 0xb4c0cf, roughness: 0.24, metalness: 0.95 }),
  azul: new MeshStandardMaterial({ color: 0x14508c, roughness: 0.45, metalness: 0.1 }),
  blanco: new MeshStandardMaterial({ color: 0xc9d5e2, roughness: 0.7, metalness: 0 }),
  papel: new MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.95, metalness: 0 }),
  fibra: new MeshStandardMaterial({ color: 0x3a4757, roughness: 0.85, metalness: 0 }),
  cable: new MeshStandardMaterial({ color: 0x10161e, roughness: 0.6, metalness: 0 }),
} as const;
export type Solido = keyof typeof MATERIALES;

interface Ajuste {
  /** Atenuación por decímetro. 0 = transparente a los rayos X. */
  mu?: number;
  solido?: Solido | MeshStandardMaterial;
  rx?: number;
  ry?: number;
  rz?: number;
}

export const azar = (s: number) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Un equipo: agrupa sus piezas sólidas y las que frenan los rayos. */
export class Equipo {
  readonly solido = new Group();
  readonly rayos = new Group();
  private lotes = new Map<number, BufferGeometry[]>();

  pieza(g: BufferGeometry, x: number, y: number, z: number, a: Ajuste = {}): this {
    const m = new Matrix4().compose(
      new Vector3(x, y, z),
      new Quaternion().setFromEuler(new Euler(a.rx ?? 0, a.ry ?? 0, a.rz ?? 0)),
      new Vector3(1, 1, 1),
    );
    if (a.solido) {
      const s = new Mesh(g, typeof a.solido === 'string' ? MATERIALES[a.solido] : a.solido);
      s.applyMatrix4(m);
      s.castShadow = s.receiveShadow = true;
      this.solido.add(s);
    }
    if (a.mu) {
      const c = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m);
      for (const n of Object.keys(c.attributes)) if (n !== 'position' && n !== 'normal') c.deleteAttribute(n);
      c.clearGroups();
      if (!this.lotes.has(a.mu)) this.lotes.set(a.mu, []);
      this.lotes.get(a.mu)!.push(c);
    }
    return this;
  }
  caja(w: number, h: number, d: number, x: number, y: number, z: number, a: Ajuste = {}, r = 0): this {
    return this.pieza(r ? new RoundedBoxGeometry(w, h, d, 4, r) : new BoxGeometry(w, h, d), x, y, z, a);
  }
  /** Carcasa hueca: caja por fuera y hueco por dentro. */
  carcasa(w: number, h: number, d: number, x: number, y: number, z: number, pared: number, a: Ajuste & { mu: number }, r = 0.05): this {
    this.caja(w, h, d, x, y, z, a, r);
    return this.caja(w - pared * 2, h - pared * 2, d - pared * 2, x, y, z, { mu: -a.mu }, Math.max(0.004, r - pared));
  }
  /** Cilindro de pie: se ve como un círculo desde arriba. */
  disco(r: number, alto: number, x: number, y: number, z: number, a: Ajuste = {}, lados = 48): this {
    return this.pieza(new CylinderGeometry(r, r, alto, lados), x, y, z, { ...a, rx: Math.PI / 2 });
  }
  barra(r: number, largo: number, x: number, y: number, z: number, a: Ajuste = {}, lados = 20): this {
    return this.pieza(new CylinderGeometry(r, r, largo, lados), x, y, z, a);
  }
  aro(R: number, r: number, x: number, y: number, z: number, a: Ajuste = {}): this {
    return this.pieza(new TorusGeometry(R, r, 10, 56), x, y, z, a);
  }
  tubo(puntos: number[][], r: number, a: Ajuste = {}, tramos = 90): this {
    const c = new CatmullRomCurve3(puntos.map((p) => new Vector3(p[0], p[1], p[2])));
    return this.pieza(cerrar(new TubeGeometry(c, tramos, r, 8)), 0, 0, 0, a);
  }
  resorte(r: number, largo: number, vueltas: number, hilo: number, x: number, y: number, z: number, a: Ajuste = {}): this {
    class Helice extends Curve<Vector3> {
      constructor() {
        super();
      }
      override getPoint(t: number, o = new Vector3()): Vector3 {
        const g = t * vueltas * Math.PI * 2;
        return o.set(Math.cos(g) * r, (t - 0.5) * largo, Math.sin(g) * r);
      }
    }
    return this.pieza(cerrar(new TubeGeometry(new Helice(), vueltas * 14, hilo, 6)), x, y, z, a);
  }
  /** Circuito impreso con componentes repartidos en retícula. */
  circuito(w: number, h: number, x: number, y: number, z: number, n: number, s: number): this {
    this.caja(w, h, 0.016, x, y, z, { mu: 5 });
    const r = azar(s);
    for (let i = 0; i < n; i++) {
      const grande = r() > 0.9;
      const a = grande ? 0.08 + r() * 0.12 : 0.012 + r() * 0.035;
      const b = grande ? a * (0.7 + r() * 0.5) : 0.01 + r() * 0.03;
      const px = x + Math.round(((r() - 0.5) * (w - a - 0.04)) / 0.03) * 0.03;
      const py = y + Math.round(((r() - 0.5) * (h - b - 0.04)) / 0.03) * 0.03;
      const girado = r() > 0.5;
      this.caja(girado ? b : a, girado ? a : b, 0.014, px, py, z + 0.016, { mu: grande ? 13 : 22 });
      // Patas de los chips grandes.
      if (grande) for (let k = -3; k <= 3; k++) this.caja(0.005, b + 0.03, 0.005, px + (k * a) / 7.5, py, z + 0.012, { mu: 45 });
    }
    return this;
  }
  /** Copia otro equipo dentro de este. */
  incluir(o: Equipo, x: number, y: number, z: number, rz = 0, e = 1): this {
    const m = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, 0, rz)), new Vector3(e, e, e));
    for (const h of [...o.solido.children]) {
      h.applyMatrix4(m);
      this.solido.add(h);
    }
    for (const [mu, l] of o.lotes) {
      if (!this.lotes.has(mu)) this.lotes.set(mu, []);
      for (const g of l) this.lotes.get(mu)!.push(g.applyMatrix4(m));
    }
    return this;
  }
  /** Funde las piezas de igual densidad: una llamada de dibujo por material. */
  terminar(): this {
    for (const [mu, l] of this.lotes) this.rayos.add(new Mesh(mergeGeometries(l), materialEspesor('equipo', mu)));
    return this;
  }
}

/** Tapa los extremos de un tubo: el motor exige mallas cerradas. */
function cerrar(g: TubeGeometry): BufferGeometry {
  const p = g.parameters as { path: Curve<Vector3>; tubularSegments: number; radius: number; radialSegments: number };
  const tapa = (t: number) => {
    const q = p.path.getPointAt(t);
    const e = new SphereGeometry(p.radius, p.radialSegments, 6);
    return e.translate(q.x, q.y, q.z);
  };
  const base = g.toNonIndexed();
  const partes = [base, tapa(0).toNonIndexed(), tapa(1).toNonIndexed()];
  return mergeGeometries(partes);
}

export function forma(puntos: number[][], alto: number): BufferGeometry {
  const s = new Shape();
  puntos.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new ExtrudeGeometry(s, { depth: alto, bevelEnabled: false });
}

/** Cinta de papel con un rótulo escrito a mano. */
export function cinta(e: Equipo, texto: string, w: number, h: number, x: number, y: number, z: number, rz = 0, tono = '#d9dfe2'): void {
  const l = document.createElement('canvas');
  l.width = 1024;
  l.height = Math.round((1024 * h) / w);
  const c = l.getContext('2d')!;
  c.fillStyle = tono;
  c.fillRect(0, 0, l.width, l.height);
  const r = azar(texto.length * 91 + 7);
  for (let i = 0; i < 240; i++) {
    c.fillStyle = `rgba(90,105,120,${r() * 0.05})`;
    c.fillRect(r() * l.width, 0, 1 + r() * 5, l.height);
  }
  c.fillStyle = '#131c2a';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let t = l.height * 0.66;
  do c.font = `${(t *= 0.97)}px Marcador`;
  while (c.measureText(texto).width > l.width * 0.88);
  c.fillText(texto, l.width / 2, l.height * 0.54);
  const tx = new CanvasTexture(l);
  tx.colorSpace = SRGBColorSpace;
  tx.anisotropy = 8;
  const lisa = new MeshStandardMaterial({ color: tono, roughness: 0.9 });
  const m = new Mesh(new BoxGeometry(w, h, 0.006), [lisa, lisa, lisa, lisa, new MeshStandardMaterial({ map: tx, roughness: 0.9 }), lisa]);
  m.position.set(x, y, z);
  m.rotation.z = rz;
  m.castShadow = m.receiveShadow = true;
  e.solido.add(m);
}

/** Mecanismo de un disco duro: platos, eje, brazo lector e imanes. */
export function mecanismo(w: number, h: number, d: number, s: number): Equipo {
  const e = new Equipo();
  e.carcasa(w, h, d, 0, 0, 0, d * 0.13, { mu: 5 }, 0.03);
  const R = Math.min(w, h) * 0.465;
  const px = -w / 2 + R + h * 0.035;
  for (const z of [-d * 0.1, d * 0.16]) e.disco(R, 0.011, px, 0, z, { mu: 13 }, 96);
  e.disco(R * 0.27, d * 0.62, px, 0, 0, { mu: 5 });
  e.disco(R * 0.17, d * 0.64, px, 0, 0, { mu: 11 });
  e.aro(R * 0.215, R * 0.018, px, 0, 0, { mu: 40 });
  for (let i = 0; i < 6; i++) e.disco(R * 0.032, d * 0.66, px + Math.cos((i * Math.PI) / 3) * R * 0.215, Math.sin((i * Math.PI) / 3) * R * 0.215, 0, { mu: 26 });
  // Brazo lector: pivote, brazo, cabeza y bobina entre imanes.
  const [ax, ay] = [w / 2 - h * 0.25, -h * 0.2];
  e.disco(h * 0.085, d * 0.6, ax, ay, 0, { mu: 9 }).disco(h * 0.04, d * 0.64, ax, ay, 0, { mu: 24 });
  const g = Math.atan2(R * 0.2 - ay, px + R * 0.42 - ax);
  const L = Math.hypot(px + R * 0.42 - ax, R * 0.2 - ay);
  const brazo = forma([[0, -h * 0.07], [L * 0.62, -h * 0.026], [L, -h * 0.01], [L, h * 0.01], [L * 0.62, h * 0.026], [0, h * 0.07]], d * 0.3);
  e.pieza(brazo, ax, ay, -d * 0.15, { mu: 8, rz: g });
  e.caja(h * 0.035, h * 0.028, d * 0.34, ax + Math.cos(g) * L, ay + Math.sin(g) * L, 0, { mu: 38, rz: g });
  const arco = new Shape();
  arco.absarc(0, 0, h * 0.235, Math.PI + g - 0.62, Math.PI + g + 0.62, false);
  arco.absarc(0, 0, h * 0.12, Math.PI + g + 0.62, Math.PI + g - 0.62, true);
  e.pieza(new ExtrudeGeometry(arco, { depth: d * 0.26, bevelEnabled: false, curveSegments: 20 }), ax, ay, -d * 0.13, { mu: 20 });
  e.circuito(w * 0.42, h * 0.5, w * 0.2, h * 0.2, -d * 0.36, 34, s);
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0.1, -1], [0.1, 1]]) e.disco(0.028, d * 0.8, sx * (w / 2 - 0.05), sy * (h / 2 - 0.045), 0, { mu: 14 }, 16);
  return e;
}

export function discoExterno(grande: boolean, tono: Solido, s: number, rotulo?: [string, number]): Equipo {
  const e = new Equipo();
  const [w, h, d] = grande ? [2.02, 1.34, 0.4] : [1.36, 0.96, 0.2];
  e.carcasa(w, h, d, 0, 0, d / 2, 0.022, { mu: 2.2, solido: tono }, grande ? 0.07 : 0.06);
  e.incluir(mecanismo(grande ? 1.5 : 1.06, grande ? 1.05 : 0.74, d * 0.62, s), grande ? -0.14 : -0.08, 0, d / 2);
  e.circuito(grande ? 0.24 : 0.14, h * 0.6, w / 2 - (grande ? 0.2 : 0.13), 0, d * 0.4, 16, s + 5);
  e.caja(0.09, 0.13, 0.05, w / 2 - 0.05, h * 0.14, d / 2, { mu: 34 });
  // Nervios de ventilación de la tapa.
  for (let i = 0; i < (grande ? 9 : 5); i++) e.caja(0.02, h * 0.5, 0.008, w / 2 - 0.16 - i * 0.05, 0, d + 0.001, { solido: 'negro' });
  if (rotulo) cinta(e, rotulo[0], grande ? 1.24 : 0.84, grande ? 0.34 : 0.25, grande ? -0.22 : -0.16, grande ? 0.1 : 0.04, d + 0.005, rotulo[1]);
  return e;
}

export function memoria(tono: Solido, s: number): Equipo {
  const e = new Equipo();
  e.carcasa(0.46, 0.2, 0.08, 0, 0, 0.05, 0.012, { mu: 2.4, solido: tono }, 0.03);
  e.carcasa(0.17, 0.125, 0.048, 0.3, 0, 0.05, 0.006, { mu: 30, solido: 'acero' }, 0.005);
  e.circuito(0.4, 0.14, 0.02, 0, 0.045, 9, s);
  e.caja(0.15, 0.12, 0.014, -0.06, 0, 0.066, { mu: 16 });
  e.aro(0.04, 0.012, -0.25, 0, 0.05, { mu: 20, solido: 'acero' });
  return e;
}

function ventilador(R: number, d: number): Equipo {
  const e = new Equipo();
  e.aro(R, R * 0.045, 0, 0, 0, { mu: 5 });
  e.disco(R * 0.3, d, 0, 0, 0, { mu: 5 }).disco(R * 0.1, d * 1.1, 0, 0, 0, { mu: 26 });
  e.aro(R * 0.2, R * 0.05, 0, 0, 0, { mu: 18 });
  for (let i = 0; i < 9; i++) {
    const g = (i * Math.PI * 2) / 9;
    const pala = forma([[R * 0.28, -R * 0.06], [R * 0.62, -R * 0.02], [R * 0.93, R * 0.14], [R * 0.9, R * 0.36], [R * 0.55, R * 0.2], [R * 0.28, R * 0.13]], d * 0.16);
    e.pieza(pala, 0, 0, -d * 0.08, { mu: 7, rz: g });
  }
  return e;
}

export function torre(): Equipo {
  const e = new Equipo();
  const [w, h, d] = [4.0, 3.7, 1.5];
  e.carcasa(w, h, d, 0, 0, d / 2, 0.016, { mu: 5.2, solido: 'grafito' }, 0.05);
  // Tapa lateral con rejilla.
  e.caja(w - 0.26, h - 0.26, 0.014, 0, 0, d + 0.002, { solido: 'negro' }, 0.006);
  for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) if ((i - 6) ** 2 + (j - 6) ** 2 < 44) e.disco(0.028, 0.012, -0.35 + (i - 6) * 0.082, 0.55 + (j - 6) * 0.082, d + 0.008, { solido: 'cable' }, 12);
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) e.disco(0.045, 0.02, x * (w / 2 - 0.2), y * (h / 2 - 0.2), d + 0.012, { solido: 'acero', mu: 18 }, 20);
  cinta(e, 'NO APAGAR', 1.75, 0.42, -0.55, -1.0, d + 0.012, 0.035);
  cinta(e, 'Equipo 2', 0.78, 0.26, 1.42, 1.45, d + 0.012, -0.05, '#c9d6de');
  // Placa base y disipador.
  e.circuito(2.3, 2.3, -0.5, 0.48, 0.16, 150, 3);
  for (let i = 0; i < 26; i++) e.caja(0.86, 0.008, 0.5, -0.35, 0.16 + i * 0.032, 0.6, { mu: 4 });
  for (const x of [-0.62, -0.44, -0.26, -0.08]) e.barra(0.026, 0.96, x, 0.56, 0.5, { mu: 15 });
  e.incluir(ventilador(0.46, 0.2), -0.35, 0.56, 1.0);
  for (let i = 0; i < 4; i++) {
    e.caja(0.045, 1.2, 0.3, 0.34 + i * 0.1, 0.62, 0.32, { mu: 4 });
    for (let k = 0; k < 8; k++) e.caja(0.06, 0.1, 0.16, 0.34 + i * 0.1, 0.14 + k * 0.137, 0.33, { mu: 9 });
  }
  // Tarjeta de video.
  e.caja(2.15, 0.07, 0.86, -0.62, -0.62, 0.62, { mu: 4.5 });
  for (let k = 0; k < 22; k++) e.caja(0.05 + (k % 4) * 0.02, 0.1, 0.06, -1.55 + k * 0.088, -0.6, 0.3 + (k % 5) * 0.14, { mu: 11 });
  // Fuente de poder: transformadores, condensadores y ventilador.
  const [fx, fy] = [-1.05, -1.3];
  e.carcasa(1.5, 0.86, 1.2, fx, fy, 0.7, 0.014, { mu: 6 }, 0.02);
  e.circuito(1.3, 0.72, fx, fy, 0.24, 44, 8);
  e.aro(0.13, 0.055, fx - 0.42, fy + 0.14, 0.5, { mu: 14 }).aro(0.1, 0.042, fx - 0.4, fy - 0.2, 0.5, { mu: 14 });
  e.caja(0.34, 0.3, 0.3, fx + 0.06, fy + 0.1, 0.5, { mu: 5.5 }).caja(0.14, 0.34, 0.2, fx + 0.06, fy + 0.1, 0.5, { mu: 9 });
  for (const [x, y, r] of [[0.42, 0.2, 0.11], [0.42, -0.06, 0.09], [0.6, 0.12, 0.06], [0.6, -0.04, 0.06], [0.22, -0.24, 0.07], [0.38, -0.27, 0.05]]) e.disco(r, 0.4, fx + x, fy + y, 0.5, { mu: 2.8 }).aro(r, 0.008, fx + x, fy + y, 0.5, { mu: 40 });
  // Dos discos internos, unidad óptica y ventilador frontal.
  e.incluir(mecanismo(1.1, 0.9, 0.26, 31), 1.32, -0.36, 0.6);
  e.incluir(mecanismo(1.1, 0.9, 0.26, 37), 1.32, -1.32, 0.6);
  e.carcasa(1.16, 1.06, 0.4, 1.3, 1.1, 0.7, 0.012, { mu: 4 }, 0.01);
  e.disco(0.42, 0.012, 1.24, 1.1, 0.76, { mu: 6 }, 80).disco(0.1, 0.1, 1.24, 1.1, 0.74, { mu: 12 });
  for (const s of [-0.34, 0.34]) e.barra(0.016, 0.9, 1.24 + s, 1.1, 0.62, { mu: 24 });
  // Manojos de cables.
  const r = azar(5);
  for (let i = 0; i < 15; i++) {
    const a = r() * 0.16;
    e.tubo([[fx + 0.7, fy + 0.25 - i * 0.028, 0.9], [fx + 1.15, fy + 0.5 + a, 1.15], [0.52 + a, -0.2 + i * 0.03, 1.05], [0.72, 0.1 + i * 0.06, 0.5 + a]], 0.011, { mu: 24 }, 40);
  }
  for (let i = 0; i < 7; i++) e.tubo([[0.6, 1.2 - i * 0.02, 0.4], [0.92, 0.7, 0.9], [1.0 + i * 0.016, 0.1, 0.7], [0.82, -0.3 - i * 0.02, 0.55]], 0.009, { mu: 22 }, 36);
  for (let i = 0; i < 8; i++) e.disco(0.045, 0.06, -w / 2 + 0.14 + (i % 2) * 0.1, h / 2 - 0.4 - i * 0.3, 0.6, { mu: 16 }, 14);
  return e;
}

export function portatil(hoja: CanvasTexture): Equipo {
  const e = new Equipo();
  const [w, h] = [3.2, 2.14];
  // Base
  const by = -h / 2 - 0.05;
  e.carcasa(w, h, 0.15, 0, by, 0.085, 0.012, { mu: 3.4, solido: 'aluminio' }, 0.05);
  e.caja(w - 0.34, h * 0.5, 0.006, 0, by + 0.36, 0.163, { solido: 'negro' }, 0.002);
  for (let f = 0; f < 6; f++)
    for (let c = 0; c < 15; c++) {
      if (f === 0 && c > 3 && c < 10) continue;
      e.caja(0.162, f === 5 ? 0.09 : 0.148, 0.018, -1.295 + c * 0.185, by - 0.1 + f * 0.178 - (f === 5 ? 0.02 : 0), 0.172, { solido: 'tecla', mu: 4 }, 0.007);
      e.caja(0.09, 0.07, 0.004, -1.295 + c * 0.185, by - 0.1 + f * 0.178, 0.15, { mu: 26 });
    }
  e.caja(1.01, 0.148, 0.018, -0.09, by - 0.1, 0.172, { solido: 'tecla', mu: 4 }, 0.007);
  e.caja(0.96, 0.58, 0.005, 0, by - 0.62, 0.162, { solido: 'aluminio' }, 0.002);
  for (let i = 0; i < 4; i++) e.caja(0.58, 0.64, 0.05, -0.93 + i * 0.62, by - 0.6, 0.07, { mu: 7 }, 0.012);
  e.circuito(1.9, 0.8, 0.28, by + 0.52, 0.06, 110, 17);
  e.incluir(ventilador(0.25, 0.05), -1.2, by + 0.6, 0.08);
  e.incluir(ventilador(0.25, 0.05), 1.24, by + 0.6, 0.08);
  e.tubo([[-1.0, by + 0.74, 0.08], [-0.3, by + 0.8, 0.08], [0.3, by + 0.62, 0.08], [1.02, by + 0.74, 0.08]], 0.03, { mu: 14 });
  for (const s of [-1, 1]) e.disco(0.1, 0.06, s * 1.4, by - 0.5, 0.08, { mu: 12 }).aro(0.1, 0.014, s * 1.4, by - 0.5, 0.08, { mu: 34 });
  // Bisagras
  for (const s of [-1, 1]) e.barra(0.05, 0.46, s * 1.02, 0, 0.1, { mu: 16, solido: 'acero', rz: Math.PI / 2 });
  // Pantalla con la hoja de cálculo
  const py = h / 2 + 0.05;
  e.carcasa(w, h, 0.07, 0, py, 0.06, 0.01, { mu: 3.4, solido: 'negro' }, 0.03);
  const p = new Mesh(new BoxGeometry(w - 0.22, h - 0.26, 0.004), new MeshStandardMaterial({ map: hoja, emissiveMap: hoja, emissive: 0xffffff, emissiveIntensity: 0.62, roughness: 0.3 }));
  p.position.set(0, py + 0.02, 0.097);
  p.receiveShadow = true;
  e.solido.add(p);
  e.caja(w - 0.3, 0.06, 0.012, 0, py - h / 2 + 0.11, 0.05, { mu: 12 });
  for (let i = 0; i < 26; i++) e.caja(0.05, 0.03, 0.012, -1.35 + i * 0.108, py - h / 2 + 0.11, 0.06, { mu: 26 });
  e.disco(0.03, 0.03, 0, py + h / 2 - 0.07, 0.06, { mu: 30 }, 20);
  for (let i = 0; i < 12; i++) e.disco(0.022, 0.1, (i % 6) * 0.6 - 1.5, by + (i < 6 ? -0.98 : 0.98), 0.08, { mu: 24 }, 12);
  return e;
}

export function esfero(): Equipo {
  const e = new Equipo();
  e.barra(0.052, 1.2, 0, 0, 0.06, { mu: 2.2, solido: 'azul' });
  e.barra(0.036, 1.16, 0, 0, 0.06, { mu: -2.2 });
  e.pieza(new CylinderGeometry(0.05, 0.012, 0.16, 20), 0, -0.68, 0.06, { mu: 12, solido: 'acero' });
  e.barra(0.016, 1.0, 0, -0.06, 0.06, { mu: 12 });
  e.resorte(0.026, 0.24, 11, 0.0045, 0, -0.44, 0.06, { mu: 50 });
  e.caja(0.026, 0.46, 0.02, 0, 0.36, 0.125, { mu: 22, solido: 'acero' }, 0.006);
  e.barra(0.028, 0.1, 0, 0.64, 0.06, { mu: 16, solido: 'acero' });
  return e;
}

export function planillas(hoja: CanvasTexture): Equipo {
  const e = new Equipo();
  e.caja(2.3, 3.1, 0.032, 0, 0, 0.016, { mu: 3.4, solido: 'fibra' }, 0.012);
  for (let i = 0; i < 4; i++) e.caja(2.08, 2.74, 0.004, (i - 1.5) * 0.012, -0.1 + (i % 2) * 0.01, 0.036 + i * 0.005, { mu: 1.4, solido: 'papel', rz: (i - 2) * 0.006 });
  const m = new Mesh(new BoxGeometry(2.08, 2.74, 0.004), new MeshStandardMaterial({ map: hoja, roughness: 0.95 }));
  m.position.set(0.01, -0.1, 0.058);
  m.rotation.z = 0.008;
  m.receiveShadow = m.castShadow = true;
  e.solido.add(m);
  // Pinza de acero con su resorte.
  e.caja(1.18, 0.34, 0.026, 0, 1.34, 0.078, { mu: 26, solido: 'acero' }, 0.012);
  e.barra(0.045, 1.06, 0, 1.42, 0.12, { mu: 18, solido: 'acero', rz: Math.PI / 2 });
  e.resorte(0.03, 0.5, 14, 0.008, 0, 1.42, 0.12, { mu: 46, rz: Math.PI / 2 });
  for (const s of [-1, 1]) e.disco(0.045, 0.05, s * 0.48, 1.3, 0.09, { mu: 40, solido: 'acero' }, 20);
  return e;
}

/** Cable con funda, hilos de cobre y conector en cada punta. */
export function cable(puntos: number[][], r = 0.028): Equipo {
  const e = new Equipo();
  e.tubo(puntos, r, { mu: 1.6, solido: 'cable' }, 140);
  for (const d of [-0.4, 0.4]) e.tubo(puntos.map(([x, y, z], i) => [x + d * r * Math.cos(i), y + d * r * Math.sin(i), z]), r * 0.26, { mu: 30 }, 140);
  return e;
}

// ---------------------------------------------------- Objetos de los módulos

export function credencial(): Equipo {
  const e = new Equipo();
  e.caja(2.3, 1.45, 0.04, 0, 0, 0, { mu: 3.6 }, 0.018);
  // Antena: una espiral continua de hilo de cobre que termina en el chip.
  const espira: number[][] = [];
  for (let i = 0; i <= 900; i++) {
    const v = (i / 900) * 6;
    const [a, b, q] = [1.07 - v * 0.034, 0.645 - v * 0.034, 0.16];
    // Rectángulo de esquinas redondas recorrido a velocidad constante.
    const [lx, ly, arc] = [2 * (a - q), 2 * (b - q), (Math.PI / 2) * q];
    let s = (v % 1) * (2 * lx + 2 * ly + 4 * arc);
    const tramos: [number, number, number, number][] = [[lx, 1, -(a - q), -b], [ly, 0, a, -(b - q)], [lx, 3, a - q, b], [ly, 2, -a, b - q]];
    for (const [largo, , x0, y0] of tramos) {
      const k = tramos.findIndex((m) => m[2] === x0 && m[3] === y0);
      const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k];
      if (s <= largo) {
        espira.push([x0 + dx * s, y0 + dy * s, 0]);
        break;
      }
      s -= largo;
      if (s <= arc) {
        const g = s / q;
        const [cx, cy] = [x0 + dx * largo - dy * q, y0 + dy * largo + dx * q];
        espira.push([cx + q * (dy * Math.cos(g) + dx * Math.sin(g)), cy + q * (-dx * Math.cos(g) + dy * Math.sin(g)), 0]);
        break;
      }
      s -= arc;
    }
  }
  espira.push([-0.86, -0.3, 0], [-0.72, -0.1, 0]);
  e.tubo(espira, 0.0065, { mu: 44 }, 2200);
  e.caja(0.36, 0.3, 0.02, -0.62, 0.06, 0, { mu: 16 }, 0.008);
  for (const y of [-0.08, 0, 0.08]) e.caja(0.36, 0.012, 0.03, -0.62, 0.06 + y, 0, { mu: -10 });
  e.caja(0.12, 0.14, 0.03, -0.62, 0.06, 0, { mu: 14 });
  e.aro(0.16, 0.022, 0, 0.95, 0, { mu: 26 });
  e.caja(0.22, 0.42, 0.05, 0, 1.28, 0, { mu: 14 }, 0.02).disco(0.04, 0.07, 0, 1.36, 0, { mu: 24 }, 20);
  return e;
}

export function candado(): Equipo {
  const e = new Equipo();
  e.caja(1.5, 1.2, 0.46, 0, -0.5, 0, { mu: 1.5 }, 0.12);
  const arco = [[-0.5, -0.1, 0], [-0.5, 0.5, 0], [-0.46, 0.86, 0], [-0.26, 1.08, 0], [0, 1.16, 0], [0.26, 1.08, 0], [0.46, 0.86, 0], [0.5, 0.5, 0], [0.5, 0.02, 0]];
  e.tubo(arco, 0.085, { mu: 5 }, 160);
  // Cilindro con sus pernos y resortes: lo que reconoce a cada llave.
  e.barra(0.16, 0.92, 0, -0.62, 0, { mu: 1.9 });
  [0.07, 0.11, 0.05, 0.13, 0.08].forEach((a, i) => {
    const y = -0.92 + i * 0.15;
    e.barra(0.028, 0.14 + a, 0.1 + a / 2, y, 0, { mu: 13, rz: Math.PI / 2 });
    e.resorte(0.028, 0.2, 7, 0.007, 0.34, y, 0, { mu: 60, rz: Math.PI / 2 });
  });
  e.caja(0.22, 0.1, 0.12, -0.36, -0.12, 0, { mu: 9 });
  return e;
}

export function llave(): Equipo {
  const e = new Equipo();
  e.aro(0.24, 0.07, 0, 0.5, 0, { mu: 6 });
  e.pieza(forma([[-0.07, 0.3], [-0.07, -0.86], [0, -0.94], [0.08, -0.86], [0.08, -0.72], [0.04, -0.66], [0.1, -0.58], [0.1, -0.48], [0.05, -0.42], [0.11, -0.34], [0.11, -0.22], [0.06, -0.14], [0.08, 0.3]], 0.05), 0, 0, -0.025, { mu: 15 });
  return e;
}

export function insumos(): Equipo {
  const e = new Equipo();
  e.carcasa(4.3, 4.9, 1.6, 0, 0, 0, 0.03, { mu: 1.3 }, 0.03);
  // Frascos de gel conductor
  for (const [x, a] of [[-1.5, 0], [-0.72, 0.06]]) {
    e.barra(0.33, 1.5, x, 1.12 + a, 0, { mu: 0.75 }, 40).barra(0.12, 0.3, x, 2.0 + a, 0, { mu: 2 }, 30);
    e.pieza(new CylinderGeometry(0.03, 0.1, 0.2, 20), x, 2.24 + a, 0, { mu: 2.6 });
  }
  // Jeringas con aguja
  for (let i = 0; i < 4; i++) {
    const y = 1.9 - i * 0.42;
    const a = { rz: Math.PI / 2 };
    e.barra(0.1, 1.0, 0.86, y, 0.1, { mu: 1.6, ...a }).barra(0.08, 0.98, 0.86, y, 0.1, { mu: -1.0, ...a });
    e.barra(0.07, 0.5 + i * 0.08, 1.3 - i * 0.02, y, 0.1, { mu: 2.4, ...a }).barra(0.13, 0.03, 1.66, y, 0.1, { mu: 3, ...a });
    e.barra(0.009, 0.5, 0.08, y, 0.1, { mu: 60, ...a }).barra(0.035, 0.14, 0.3, y, 0.1, { mu: 7, ...a });
  }
  // Marcadores de plomo: la D y la I que llevan todas las placas.
  const aroD = new Shape();
  aroD.moveTo(-0.2, -0.3).lineTo(0.02, -0.3).absarc(0.02, 0, 0.3, -Math.PI / 2, Math.PI / 2, false).lineTo(-0.2, 0.3).closePath();
  const hueco = new Shape();
  hueco.moveTo(-0.09, -0.19).lineTo(0.02, -0.19).absarc(0.02, 0, 0.19, -Math.PI / 2, Math.PI / 2, false).lineTo(-0.09, 0.19).closePath();
  aroD.holes.push(hueco);
  e.pieza(new ExtrudeGeometry(aroD, { depth: 0.04, bevelEnabled: false, curveSegments: 24 }), -1.62, -0.42, 0.2, { mu: 60 });
  e.caja(0.11, 0.6, 0.04, -1.0, -0.42, 0.22, { mu: 60 });
  // Ampollas de medio de contraste: son lo más denso de la caja.
  for (let i = 0; i < 5; i++) e.barra(0.14, 0.52, -1.66 + i * 0.36, -1.42, 0, { mu: 5.5 }, 30).barra(0.07, 0.14, -1.66 + i * 0.36, -1.1, 0, { mu: 4 }).barra(0.085, 0.06, -1.66 + i * 0.36, -1.02, 0, { mu: 22 });
  // Rollo de papel térmico y cinta
  e.disco(0.44, 0.7, 0.72, -0.66, 0, { mu: 0.5 }, 60).disco(0.12, 0.74, 0.72, -0.66, 0, { mu: 0.8 }, 40).disco(0.1, 0.8, 0.72, -0.66, 0, { mu: -1.3 }, 40);
  e.aro(0.34, 0.06, 1.62, -0.66, 0, { mu: 2.4 });
  // Guantes apilados
  for (let i = 0; i < 7; i++) e.caja(1.5, 0.05, 1.0, 1.1, -1.5 - i * 0.07, 0, { mu: 0.35, rz: (i % 3) * 0.01 }, 0.02);
  for (const [x, y] of [[-2, 2.3], [2, 2.3], [-2, -2.3], [2, -2.3]]) for (let k = 0; k < 3; k++) e.caja(0.16, 0.018, 0.02, x, y + (k - 1) * 0.12, 0.78, { mu: 50 });
  return e;
}

export function calculadora(): Equipo {
  const e = new Equipo();
  e.carcasa(1.7, 2.7, 0.24, 0, 0, 0, 0.018, { mu: 2.6 }, 0.1);
  e.caja(1.36, 0.46, 0.03, 0, 0.94, 0.06, { mu: 9 }, 0.01);
  for (let i = 0; i < 9; i++) {
    const x = -0.56 + i * 0.14;
    for (const [dx, dy, w, h] of [[0, 0.13, 0.07, 0.014], [0, 0, 0.07, 0.014], [0, -0.13, 0.07, 0.014], [-0.045, 0.065, 0.014, 0.1], [0.045, 0.065, 0.014, 0.1], [-0.045, -0.065, 0.014, 0.1], [0.045, -0.065, 0.014, 0.1]]) if ((i * 7 + dx * 100 + dy * 60) % 5 > -3) e.caja(w, h, 0.012, x + dx, 0.94 + dy, 0.09, { mu: 34 });
  }
  for (let f = 0; f < 5; f++)
    for (let c = 0; c < 4; c++) {
      e.caja(0.27, 0.22, 0.06, -0.54 + c * 0.36, 0.38 - f * 0.34, 0.1, { mu: 3.4 }, 0.02);
      e.disco(0.06, 0.012, -0.54 + c * 0.36, 0.38 - f * 0.34, 0.04, { mu: 26 }, 24);
    }
  e.circuito(1.4, 1.75, 0, -0.32, -0.03, 60, 41);
  e.disco(0.2, 0.05, 0.5, 0.5, -0.05, { mu: 22 }, 50);
  for (const [x, y] of [[-0.7, 1.2], [0.7, 1.2], [-0.7, -1.2], [0.7, -1.2]]) e.disco(0.03, 0.14, x, y, 0, { mu: 24 }, 14);
  return e;
}

/** Clip de alambre, doblado como los de papelería. */
export function clip(): Equipo {
  const e = new Equipo();
  e.tubo([[0.1, -0.2, 0], [0.1, 0.26, 0], [0.06, 0.36, 0], [-0.04, 0.36, 0], [-0.09, 0.26, 0], [-0.09, -0.34, 0], [-0.03, -0.45, 0], [0.1, -0.45, 0], [0.16, -0.34, 0], [0.16, 0.36, 0]], 0.011, { mu: 60 }, 160);
  return e;
}
