// Ecografías sintéticas.
//
// El equipo real barre un abanico de líneas y pinta el eco que vuelve. Aquí se
// hace igual: el grano se calcula en coordenadas de abanico (ángulo, profundidad)
// y por eso se estira hacia los lados con la profundidad, como en la pantalla.
// No representan a ningún paciente ni ningún hallazgo.

function semilla(a: number): () => number {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ruido(s: number): (x: number, y: number) => number {
  const r = semilla(s);
  const tabla = Float32Array.from({ length: 65536 }, () => r());
  const v = (x: number, y: number) => tabla[((x & 255) << 8) | (y & 255)];
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const u = fx * fx * (3 - 2 * fx);
    const w = fy * fy * (3 - 2 * fy);
    return (v(xi, yi) * (1 - u) + v(xi + 1, yi) * u) * (1 - w) + (v(xi, yi + 1) * (1 - u) + v(xi + 1, yi + 1) * u) * w;
  };
}

const paso = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Distancia con signo a una elipse girada (negativa por dentro). */
const elipse = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, g = 0) => {
  const c = Math.cos(g);
  const s = Math.sin(g);
  const dx = (x - cx) * c + (y - cy) * s;
  const dy = -(x - cx) * s + (y - cy) * c;
  return (Math.hypot(dx / rx, dy / ry) - 1) * Math.min(rx, ry);
};

interface Receta {
  /** Semiapertura del abanico en radianes; 0 = transductor lineal. */
  abanico: number;
  eco: (x: number, y: number, n: (x: number, y: number) => number) => number;
}

// Coordenadas: x de −1 a 1, y de 0 (piel) a 1 (fondo).
const RECETAS: Record<string, Receta> = {
  // Hígado y riñón derecho: parénquima uniforme, vasos sin eco y diafragma brillante.
  'eco-abdomen': {
    abanico: 0.62,
    eco(x, y, n) {
      let e = 0.44 + (n(x * 5, y * 5) - 0.5) * 0.16;
      if (y < 0.085) e = 0.55 + 0.35 * Math.sin(y * 210 + n(x * 6, 3) * 3);
      const onda = (n(x * 2.2, 8) - 0.5) * 0.05;
      const dia = Math.abs(y - (0.83 - 0.3 * (x + 0.12) ** 2 + onda));
      e += 0.7 * (1 - paso(0, 0.016, dia));
      if (y > 0.85 - 0.3 * (x + 0.12) ** 2 + onda) e *= 0.35;
      for (const [cx, cy, rx, ry, g] of [[-0.28, 0.42, 0.15, 0.022, 0.5], [-0.06, 0.52, 0.12, 0.028, -0.6], [-0.36, 0.6, 0.06, 0.02, 0.2], [0.06, 0.34, 0.08, 0.014, 0.9]]) {
        const d = elipse(x, y, cx, cy, rx, ry, g);
        e *= paso(-0.012, 0.006, d) * 0.9 + 0.1;
        e += 0.2 * (1 - paso(0, 0.012, Math.abs(d - 0.004)));
      }
      const ri = elipse(x, y, 0.33, 0.56, 0.23, 0.115, 0.34);
      if (ri < 0.02) {
        const seno = elipse(x, y, 0.33, 0.56, 0.135, 0.042, 0.34);
        e = ri < 0 ? 0.27 + (n(x * 9, y * 9) - 0.5) * 0.14 + 0.5 * (1 - paso(-0.02, 0.03, seno)) : e;
        e += 0.5 * (1 - paso(0, 0.012, Math.abs(ri - 0.004)));
      }
      return e * (1 - y * 0.28);
    },
  },
  // Tiroides: dos lóbulos a los lados de la tráquea y las carótidas sin eco.
  'eco-tiroides': {
    abanico: 0,
    eco(x, y, n) {
      let e = 0.3 + (n(x * 7, y * 12) - 0.5) * 0.2;
      if (y < 0.07) e = 0.62 + 0.3 * Math.sin(y * 260);
      e += 0.28 * paso(0.93, 1, Math.sin(y * 62 + n(x * 2, 2) * 2.2 - Math.abs(x) * 1.5)) * (1 - paso(0.28, 0.34, y));
      for (const lado of [-1, 1]) {
        const lo = elipse(x, y, lado * 0.33, 0.45, 0.235, 0.155, lado * -0.12);
        if (lo < 0) e = 0.6 + (n(x * 11, y * 11) - 0.5) * 0.1;
        e += 0.32 * (1 - paso(0, 0.012, Math.abs(lo)));
        const ca = elipse(x, y, lado * 0.69, 0.5, 0.085, 0.088);
        if (ca < 0) e = 0.04;
        e += 0.5 * (1 - paso(0, 0.016, Math.abs(ca)));
        if (y > 0.58 && Math.abs(x - lado * 0.69) < 0.07) e += 0.13;
      }
      const istmo = elipse(x, y, 0, 0.33, 0.2, 0.035);
      if (istmo < 0) e = 0.58 + (n(x * 11, y * 11) - 0.5) * 0.1;
      const tr = elipse(x, y, 0, 0.53, 0.16, 0.155);
      e += 0.85 * (1 - paso(0, 0.016, Math.abs(tr))) * (1 - paso(0.48, 0.55, y));
      if (tr < -0.012 || (Math.abs(x) < 0.12 && y > 0.5)) e = 0.07 + 0.22 * paso(0.9, 1, Math.sin(y * 92)) * (1 - y);
      return e * (1 - y * 0.32);
    },
  },
  // Hombro: piel, deltoides fibrilar, tendón y superficie del hueso con sombra.
  'eco-hombro': {
    abanico: 0,
    eco(x, y, n) {
      let e = 0.34 + (n(x * 6, y * 14) - 0.5) * 0.18;
      if (y < 0.06) e = 0.66 + 0.28 * Math.sin(y * 280);
      const capa = (c: number) => y - (c - 0.17 * Math.cos(x * 1.35 + 0.35) + 0.17);
      const mus = capa(0.16);
      if (mus > 0 && capa(0.36) < 0) e = 0.22 + 0.3 * paso(0.72, 1, Math.sin((y + x * 0.07) * 150 + n(x * 3, y * 9) * 3.5));
      const ten = capa(0.4);
      if (ten > 0 && capa(0.52) < 0) e = 0.56 + 0.22 * Math.sin((capa(0.4) + x * 0.012) * 330 + n(x * 5, y * 5) * 2);
      const os = capa(0.545);
      e += 1.1 * (1 - paso(0, 0.016, Math.abs(os)));
      if (os > 0.014) e = 0.05 * (1 - y);
      e += 0.5 * (1 - paso(0, 0.008, Math.abs(capa(0.385))));
      return e * (1 - y * 0.2);
    },
  },
};

export function ecografia(lienzo: HTMLCanvasElement, id: string): void {
  const r = RECETAS[id] ?? RECETAS['eco-abdomen'];
  const W = 1200;
  const H = 1000;
  lienzo.width = W;
  lienzo.height = H;
  const ctx = lienzo.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const n = ruido(11);
  const g1 = ruido(29);
  const g2 = ruido(47);
  const arriba = 46;
  const fondo = H - 50;
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      let x: number;
      let y: number;
      let borde: number;
      let angulo: number;
      let prof: number;
      if (r.abanico) {
        // Abanico con vértice por encima de la imagen y boca curva.
        const vx = W / 2;
        const vy = arriba - 250;
        const radio = Math.hypot(px - vx, py - vy);
        angulo = Math.atan2(px - vx, py - vy);
        const r0 = 270;
        const r1 = fondo - vy;
        prof = (radio - r0) / (r1 - r0);
        borde = Math.min(paso(0, 0.004, prof), paso(0, 0.004, 1 - prof), paso(0, 0.004, r.abanico - Math.abs(angulo)));
        y = prof;
        x = (px - vx) / (W * 0.46);
      } else {
        const ancho = 880;
        x = (px - W / 2) / (ancho / 2);
        y = (py - arriba) / (fondo - arriba);
        prof = y;
        angulo = x * 0.5;
        borde = Math.min(paso(0, 0.004, 1 - Math.abs(x)), paso(0, 0.004, y), paso(0, 0.004, 1 - y));
      }
      let v = 0;
      if (borde > 0) {
        // El tejido no tiene bordes perfectos: se muestrea con un leve temblor.
        const tx = (g1(angulo * 34 + 60, prof * 60) - 0.5) * 0.03 + (g2(angulo * 120, prof * 190) - 0.5) * 0.022;
        const ty = (g2(angulo * 30 + 20, prof * 52) - 0.5) * 0.02 + (g1(angulo * 110 + 8, prof * 170) - 0.5) * 0.01;
        const eco = Math.max(0, r.eco(x + tx, y + ty, n));
        // Grano: fino en profundidad y ancho a lo largo del haz.
        const s1 = g1(angulo * 118 + 400, prof * 250 + 9);
        const s2 = g2(angulo * 62 + 900, prof * 128 + 77);
        const grano = Math.pow(s1 * 0.58 + s2 * 0.42, 1.7) * 2.3;
        v = Math.pow(Math.min(1.15, eco * (0.3 + grano * 0.95)), 1.2) * borde * (0.86 + 0.14 * Math.sin(angulo * 260));
      }
      const k = (py * W + px) * 4;
      const t = Math.min(1, v);
      img.data[k] = 255 * (t * 0.97);
      img.data[k + 1] = 255 * (t * 0.985);
      img.data[k + 2] = 255 * Math.min(1, t * 1.02 + 0.012);
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // El equipo promedia líneas vecinas: un desenfoque mínimo sobre la propia imagen.
  ctx.globalAlpha = 0.55;
  ctx.filter = 'blur(1.6px)';
  ctx.drawImage(lienzo, 0, 0);
  ctx.filter = 'none';
  ctx.globalAlpha = 1;
}
