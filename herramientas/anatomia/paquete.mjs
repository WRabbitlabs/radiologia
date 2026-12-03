// Simplifica mallas y las guarda en un único archivo binario comprimido.
import { writeFileSync } from 'node:fs';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;

/** Reduce triángulos sin abrir la malla. */
export function simplificar(malla, triangulos, error = 0.02) {
  if (malla.f.length / 3 <= triangulos) return compactar(malla);
  const [f] = MeshoptSimplifier.simplify(malla.f, malla.v, 3, triangulos * 3, error, []);
  return compactar({ v: malla.v, f });
}

/** Quita los vértices que ya no usa ningún triángulo. */
export function compactar({ v, f }) {
  const nuevo = new Int32Array(v.length / 3).fill(-1);
  const nv = [];
  const nf = new Uint32Array(f.length);
  for (let i = 0; i < f.length; i++) {
    let j = nuevo[f[i]];
    if (j < 0) {
      j = nv.length / 3;
      nuevo[f[i]] = j;
      nv.push(v[f[i] * 3], v[f[i] * 3 + 1], v[f[i] * 3 + 2]);
    }
    nf[i] = j;
  }
  return { v: Float32Array.from(nv), f: nf };
}

/**
 * Guarda las piezas con posiciones de 16 bits y compresión meshopt.
 * Formato: [largo de la cabecera][cabecera JSON][bloques].
 * Convierte de mm con z hacia arriba a decímetros con y hacia arriba.
 */
export function guardarPaquete(ruta, piezas, centro) {
  const bloques = [];
  let desde = 0;
  const cabecera = { piezas: [] };
  const poner = (buf) => {
    const relleno = (4 - (buf.length % 4)) % 4;
    const b = Buffer.concat([Buffer.from(buf), Buffer.alloc(relleno)]);
    bloques.push(b);
    const inicio = desde;
    desde += b.length;
    return [inicio, buf.length];
  };
  for (const [nombre, malla] of Object.entries(piezas)) {
    const nv = malla.v.length / 3;
    const pos = new Float32Array(malla.v.length);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < nv; i++) {
      const x = (malla.v[i * 3] - centro[0]) / 100;
      const y = (malla.v[i * 3 + 2] - centro[2]) / 100;
      const z = -(malla.v[i * 3 + 1] - centro[1]) / 100;
      [x, y, z].forEach((c, e) => {
        pos[i * 3 + e] = c;
        min[e] = Math.min(min[e], c);
        max[e] = Math.max(max[e], c);
      });
    }
    const escala = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 65535;
    const q = new Uint16Array(nv * 4);
    for (let i = 0; i < nv; i++) for (let e = 0; e < 3; e++) q[i * 4 + e] = Math.round((pos[i * 3 + e] - min[e]) / escala);
    // Reordenar mejora la compresión y la caché de vértices.
    const indices = new Uint32Array(malla.f);
    const [orden, unicos] = MeshoptEncoder.reorderMesh(indices, true, true);
    const q2 = new Uint16Array(unicos * 4);
    for (let i = 0; i < nv; i++) if (orden[i] !== 0xffffffff) q2.set(q.subarray(i * 4, i * 4 + 4), orden[i] * 4);
    const bv = MeshoptEncoder.encodeVertexBuffer(new Uint8Array(q2.buffer), unicos, 8);
    const bi = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(indices.buffer), indices.length, 4);
    cabecera.piezas.push({ nombre, vertices: unicos, indices: indices.length, min: min.map((x) => +x.toFixed(5)), escala, v: poner(bv), i: poner(bi) });
  }
  const j = Buffer.from(JSON.stringify(cabecera));
  const rellenoJ = Buffer.alloc((4 - ((j.length + 4) % 4)) % 4, 32);
  const largo = Buffer.alloc(4);
  largo.writeUInt32LE(j.length + rellenoJ.length);
  const total = Buffer.concat([largo, j, rellenoJ, ...bloques]);
  writeFileSync(ruta, total);
  return total.length;
}
