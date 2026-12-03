// Lectura y limpieza de mallas OBJ de BodyParts3D.
import { readFileSync } from 'node:fs';

/** Lee un OBJ y devuelve posiciones (mm) e índices de triángulos. */
export function leerObj(ruta) {
  const texto = readFileSync(ruta, 'latin1');
  const v = [];
  const f = [];
  for (const linea of texto.split('\n')) {
    if (linea.startsWith('v ')) {
      const p = linea.split(/\s+/);
      v.push(+p[1], +p[2], +p[3]);
    } else if (linea.startsWith('f ')) {
      const p = linea.trim().split(/\s+/).slice(1).map((x) => parseInt(x) - 1);
      for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]);
    }
  }
  return soldar({ v: Float32Array.from(v), f: Uint32Array.from(f) });
}

/** Une vértices repetidos y quita triángulos sin área. */
export function soldar({ v, f }, precision = 1000) {
  const mapa = new Map();
  const nuevo = new Uint32Array(v.length / 3);
  const nv = [];
  for (let i = 0; i < v.length / 3; i++) {
    const clave = `${Math.round(v[i * 3] * precision)},${Math.round(v[i * 3 + 1] * precision)},${Math.round(v[i * 3 + 2] * precision)}`;
    let j = mapa.get(clave);
    if (j === undefined) {
      j = nv.length / 3;
      mapa.set(clave, j);
      nv.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
    }
    nuevo[i] = j;
  }
  const nf = [];
  for (let i = 0; i < f.length; i += 3) {
    const a = nuevo[f[i]];
    const b = nuevo[f[i + 1]];
    const c = nuevo[f[i + 2]];
    if (a !== b && b !== c && a !== c) nf.push(a, b, c);
  }
  return { v: Float32Array.from(nv), f: Uint32Array.from(nf) };
}

/** Junta varias mallas en una sola. */
export function unir(lista) {
  const nv = lista.reduce((s, m) => s + m.v.length, 0);
  const nf = lista.reduce((s, m) => s + m.f.length, 0);
  const v = new Float32Array(nv);
  const f = new Uint32Array(nf);
  let a = 0;
  let b = 0;
  for (const m of lista) {
    v.set(m.v, a);
    for (let i = 0; i < m.f.length; i++) f[b + i] = m.f[i] + a / 3;
    a += m.v.length;
    b += m.f.length;
  }
  return { v, f };
}

export function caja({ v }) {
  const c = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < v.length; i += 3) {
    for (let e = 0; e < 3; e++) {
      c[e] = Math.min(c[e], v[i + e]);
      c[3 + e] = Math.max(c[3 + e], v[i + e]);
    }
  }
  return c;
}
