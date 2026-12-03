// Suaviza las normales de una malla y mide sus hundimientos, para que la luz
// dibuje los músculos sin que se note la retícula del modelo.
import { BufferAttribute, type BufferGeometry } from 'three';

export function relieve(g: BufferGeometry, pasadas = 5): void {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const ix = g.getIndex()!.array;
  const total = p.count;
  let N = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) {
    N[i * 3] = n.getX(i);
    N[i * 3 + 1] = n.getY(i);
    N[i * 3 + 2] = n.getZ(i);
  }
  // Aristas (cada una aparece en dos triángulos: no importa, pesa igual en todas).
  const aristas = new Uint32Array(ix.length * 2);
  for (let t = 0, k = 0; t < ix.length; t += 3)
    for (let e = 0; e < 3; e++) {
      aristas[k++] = ix[t + e];
      aristas[k++] = ix[t + ((e + 1) % 3)];
    }
  const difundir = (v: Float32Array, ancho: number): Float32Array => {
    const s = new Float32Array(v.length);
    const c = new Uint16Array(total);
    for (let k = 0; k < aristas.length; k += 2) {
      const a = aristas[k];
      const b = aristas[k + 1];
      for (let j = 0; j < ancho; j++) {
        s[a * ancho + j] += v[b * ancho + j];
        s[b * ancho + j] += v[a * ancho + j];
      }
      c[a]++;
      c[b]++;
    }
    for (let i = 0; i < total; i++) for (let j = 0; j < ancho; j++) s[i * ancho + j] = v[i * ancho + j] * 0.4 + (s[i * ancho + j] / Math.max(1, c[i])) * 0.6;
    return s;
  };
  for (let i = 0; i < pasadas; i++) N = difundir(N, 3) as typeof N;
  for (let i = 0; i < total; i++) {
    const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1;
    N[i * 3] /= l;
    N[i * 3 + 1] /= l;
    N[i * 3 + 2] /= l;
  }
  // Curvatura: si las normales vecinas se abren, es un bulto; si se cierran, un surco.
  const r = g.boundingSphere?.radius ?? 1;
  let C = new Float32Array(total);
  const c = new Uint16Array(total);
  for (let k = 0; k < aristas.length; k += 2) {
    const a = aristas[k];
    const b = aristas[k + 1];
    const dx = p.getX(a) - p.getX(b);
    const dy = p.getY(a) - p.getY(b);
    const dz = p.getZ(a) - p.getZ(b);
    const d = ((N[a * 3] - N[b * 3]) * dx + (N[a * 3 + 1] - N[b * 3 + 1]) * dy + (N[a * 3 + 2] - N[b * 3 + 2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-9);
    C[a] += d;
    C[b] += d;
    c[a]++;
    c[b]++;
  }
  for (let i = 0; i < total; i++) C[i] = (C[i] / Math.max(1, c[i])) * r;
  for (let i = 0; i < 6; i++) C = difundir(C, 1) as typeof C;
  g.setAttribute('normal', new BufferAttribute(N, 3));
  g.setAttribute('aCurva', new BufferAttribute(C, 1));
}
