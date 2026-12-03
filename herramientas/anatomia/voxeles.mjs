// Rejillas de vóxeles: relleno de sólidos, morfología, suavizado y extracción
// de superficie. Todo en milímetros, con el eje z hacia arriba.

export class Rejilla {
  /** @param {number[]} caja [x0,y0,z0,x1,y1,z1] @param {number} paso tamaño del vóxel en mm */
  constructor(caja, paso) {
    this.min = caja.slice(0, 3);
    this.paso = paso;
    this.n = [0, 1, 2].map((e) => Math.ceil((caja[3 + e] - caja[e]) / paso) + 1);
    this.d = new Float32Array(this.n[0] * this.n[1] * this.n[2]);
  }
  gemela() {
    const r = Object.create(Rejilla.prototype);
    r.min = this.min;
    r.paso = this.paso;
    r.n = this.n;
    r.d = new Float32Array(this.d.length);
    return r;
  }
  i(x, y, z) {
    return x + this.n[0] * (y + this.n[1] * z);
  }
}

/** Marca con 1 el interior de una malla cerrada (número de vueltas por columna). */
export function rellenar(rej, malla, valor = 1) {
  const { min, paso, n, d } = rej;
  const columnas = new Map();
  const { v, f } = malla;
  for (let t = 0; t < f.length; t += 3) {
    const a = f[t] * 3;
    const b = f[t + 1] * 3;
    const c = f[t + 2] * 3;
    const ax = (v[a] - min[0]) / paso;
    const ay = (v[a + 1] - min[1]) / paso;
    const bx = (v[b] - min[0]) / paso;
    const by = (v[b + 1] - min[1]) / paso;
    const cx = (v[c] - min[0]) / paso;
    const cy = (v[c + 1] - min[1]) / paso;
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 1e-12) continue;
    // Desfase mínimo para que una columna no caiga justo en una arista.
    const ex = 1.37e-4;
    const ey = 2.71e-4;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - ex));
    const x1 = Math.min(n[0] - 1, Math.floor(Math.max(ax, bx, cx) - ex));
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - ey));
    const y1 = Math.min(n[1] - 1, Math.floor(Math.max(ay, by, cy) - ey));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + ex;
        const py = y + ey;
        const w0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area;
        const w1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = (w0 * v[a + 2] + w1 * v[b + 2] + w2 * v[c + 2] - min[2]) / paso;
        const k = x + n[0] * y;
        let l = columnas.get(k);
        if (!l) columnas.set(k, (l = []));
        l.push([z, area > 0 ? -1 : 1]); // +1: cara inferior, se entra al sólido
      }
    }
  }
  for (const [k, l] of columnas) {
    l.sort((p, q) => p[0] - q[0]);
    let vueltas = 0;
    for (let i = 0; i + 1 < l.length; i++) {
      vueltas += l[i][1];
      if (vueltas <= 0) continue;
      const z0 = Math.max(0, Math.ceil(l[i][0]));
      const z1 = Math.min(n[2] - 1, Math.floor(l[i + 1][0]));
      for (let z = z0; z <= z1; z++) d[k + n[0] * n[1] * z] = valor;
    }
  }
  return rej;
}

/** Relleno por cortes horizontales: lo que no se alcanza desde el borde es interior. */
export function rellenarCortes(rej) {
  const { n, d } = rej;
  const sal = rej.gemela();
  const cola = new Int32Array(n[0] * n[1]);
  const visto = new Uint8Array(n[0] * n[1]);
  for (let z = 0; z < n[2]; z++) {
    const base = n[0] * n[1] * z;
    visto.fill(0);
    let fin = 0;
    const meter = (x, y) => {
      const k = x + n[0] * y;
      if (visto[k] || d[base + k] > 0) return;
      visto[k] = 1;
      cola[fin++] = k;
    };
    for (let x = 0; x < n[0]; x++) {
      meter(x, 0);
      meter(x, n[1] - 1);
    }
    for (let y = 0; y < n[1]; y++) {
      meter(0, y);
      meter(n[0] - 1, y);
    }
    for (let i = 0; i < fin; i++) {
      const x = cola[i] % n[0];
      const y = (cola[i] / n[0]) | 0;
      if (x > 0) meter(x - 1, y);
      if (x < n[0] - 1) meter(x + 1, y);
      if (y > 0) meter(x, y - 1);
      if (y < n[1] - 1) meter(x, y + 1);
    }
    for (let k = 0; k < visto.length; k++) sal.d[base + k] = visto[k] ? 0 : 1;
  }
  return sal;
}

/** Inunda en 3D desde las semillas sin atravesar paredes. */
export function inundar(paredes, semillas) {
  const { n, d } = paredes;
  const sal = paredes.gemela();
  const cola = new Int32Array(d.length);
  let fin = 0;
  const meter = (k) => {
    if (sal.d[k] || d[k] > 0) return;
    sal.d[k] = 1;
    cola[fin++] = k;
  };
  for (const s of semillas) meter(s);
  const plano = n[0] * n[1];
  for (let i = 0; i < fin; i++) {
    const k = cola[i];
    const x = k % n[0];
    const y = ((k / n[0]) | 0) % n[1];
    const z = (k / plano) | 0;
    if (x > 0) meter(k - 1);
    if (x < n[0] - 1) meter(k + 1);
    if (y > 0) meter(k - n[0]);
    if (y < n[1] - 1) meter(k + n[0]);
    if (z > 0) meter(k - plano);
    if (z < n[2] - 1) meter(k + plano);
  }
  sal.alcanzados = fin;
  return sal;
}

/** Distancia (en mm) al vóxel marcado más cercano (Felzenszwalb y Huttenlocher). */
export function distancia(rej, dentro = true) {
  const { n, d, paso } = rej;
  const INF = 1e12;
  const sal = rej.gemela();
  for (let i = 0; i < d.length; i++) sal.d[i] = d[i] > 0 === dentro ? 0 : INF;
  const pasada = (largo, salto, inicios) => {
    const f = new Float64Array(largo);
    const vv = new Int32Array(largo);
    const zz = new Float64Array(largo + 1);
    for (const o of inicios) {
      for (let q = 0; q < largo; q++) f[q] = sal.d[o + q * salto];
      let k = 0;
      vv[0] = 0;
      zz[0] = -INF;
      zz[1] = INF;
      for (let q = 1; q < largo; q++) {
        let s = (f[q] + q * q - (f[vv[k]] + vv[k] * vv[k])) / (2 * q - 2 * vv[k]);
        while (s <= zz[k]) {
          k--;
          s = (f[q] + q * q - (f[vv[k]] + vv[k] * vv[k])) / (2 * q - 2 * vv[k]);
        }
        k++;
        vv[k] = q;
        zz[k] = s;
        zz[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < largo; q++) {
        while (zz[k + 1] < q) k++;
        sal.d[o + q * salto] = (q - vv[k]) ** 2 + f[vv[k]];
      }
    }
  };
  const plano = n[0] * n[1];
  const ix = [];
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) ix.push(n[0] * y + plano * z);
  pasada(n[0], 1, ix);
  const iy = [];
  for (let z = 0; z < n[2]; z++) for (let x = 0; x < n[0]; x++) iy.push(x + plano * z);
  pasada(n[1], n[0], iy);
  const iz = [];
  for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) iz.push(x + n[0] * y);
  pasada(n[2], plano, iz);
  for (let i = 0; i < sal.d.length; i++) sal.d[i] = Math.sqrt(sal.d[i]) * paso;
  return sal;
}

export function dilatar(rej, mm) {
  const dist = distancia(rej);
  for (let i = 0; i < dist.d.length; i++) dist.d[i] = dist.d[i] <= mm ? 1 : 0;
  return dist;
}

/** Suavizado gaussiano separable. */
export function suavizar(rej, sigma) {
  const { n } = rej;
  const radio = Math.ceil(sigma * 3);
  const nucleo = [];
  let suma = 0;
  for (let i = -radio; i <= radio; i++) {
    const p = Math.exp(-(i * i) / (2 * sigma * sigma));
    nucleo.push(p);
    suma += p;
  }
  for (let i = 0; i < nucleo.length; i++) nucleo[i] /= suma;
  let origen = rej.d;
  const plano = n[0] * n[1];
  for (const [eje, salto] of [[0, 1], [1, n[0]], [2, plano]]) {
    const destino = new Float32Array(origen.length);
    for (let z = 0; z < n[2]; z++) {
      for (let y = 0; y < n[1]; y++) {
        for (let x = 0; x < n[0]; x++) {
          const k = x + n[0] * y + plano * z;
          const pos = eje === 0 ? x : eje === 1 ? y : z;
          let s = 0;
          for (let i = -radio; i <= radio; i++) {
            const q = pos + i;
            if (q < 0 || q >= n[eje]) continue;
            s += origen[k + i * salto] * nucleo[i + radio];
          }
          destino[k] = s;
        }
      }
    }
    origen = destino;
  }
  const sal = rej.gemela();
  sal.d = origen;
  return sal;
}

/** Extrae la superficie del campo en un nivel dado (surface nets). */
export function superficie(rej, nivel = 0.5) {
  const { n, d, min, paso } = rej;
  const plano = n[0] * n[1];
  const indice = new Int32Array(d.length).fill(-1);
  const v = [];
  const f = [];
  const esquinas = [0, 1, n[0], n[0] + 1, plano, plano + 1, plano + n[0], plano + n[0] + 1];
  const aristas = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  const pos = (e) => [e & 1, (e >> 1) & 1, (e >> 2) & 1];
  for (let z = 0; z < n[2] - 1; z++) {
    for (let y = 0; y < n[1] - 1; y++) {
      for (let x = 0; x < n[0] - 1; x++) {
        const k = x + n[0] * y + plano * z;
        let mascara = 0;
        for (let e = 0; e < 8; e++) if (d[k + esquinas[e]] >= nivel) mascara |= 1 << e;
        if (mascara === 0 || mascara === 255) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let c = 0;
        for (const [a, b] of aristas) {
          if (((mascara >> a) & 1) === ((mascara >> b) & 1)) continue;
          const va = d[k + esquinas[a]];
          const vb = d[k + esquinas[b]];
          const t = (nivel - va) / (vb - va);
          const pa = pos(a);
          const pb = pos(b);
          sx += pa[0] + t * (pb[0] - pa[0]);
          sy += pa[1] + t * (pb[1] - pa[1]);
          sz += pa[2] + t * (pb[2] - pa[2]);
          c++;
        }
        indice[k] = v.length / 3;
        v.push(min[0] + (x + sx / c) * paso, min[1] + (y + sy / c) * paso, min[2] + (z + sz / c) * paso);
      }
    }
  }
  const cara = (a, b, c, e, invertir) => {
    if (a < 0 || b < 0 || c < 0 || e < 0) return;
    if (invertir) f.push(a, c, b, b, c, e);
    else f.push(a, b, c, b, e, c);
  };
  for (let z = 1; z < n[2] - 1; z++) {
    for (let y = 1; y < n[1] - 1; y++) {
      for (let x = 1; x < n[0] - 1; x++) {
        const k = x + n[0] * y + plano * z;
        const dentro = d[k] >= nivel;
        if (dentro !== d[k + 1] >= nivel) cara(indice[k - n[0] - plano], indice[k - plano], indice[k - n[0]], indice[k], !dentro);
        if (dentro !== d[k + n[0]] >= nivel) cara(indice[k - 1 - plano], indice[k - plano], indice[k - 1], indice[k], dentro);
        if (dentro !== d[k + plano] >= nivel) cara(indice[k - 1 - n[0]], indice[k - n[0]], indice[k - 1], indice[k], !dentro);
      }
    }
  }
  return { v: Float32Array.from(v), f: Uint32Array.from(f) };
}

/** Volumen con signo en cm³: sirve para comprobar que la orientación es correcta. */
export function volumen({ v, f }) {
  let s = 0;
  for (let i = 0; i < f.length; i += 3) {
    const [a, b, c] = [f[i] * 3, f[i + 1] * 3, f[i + 2] * 3];
    s += (v[a] * (v[b + 1] * v[c + 2] - v[b + 2] * v[c + 1]) - v[a + 1] * (v[b] * v[c + 2] - v[b + 2] * v[c]) + v[a + 2] * (v[b] * v[c + 1] - v[b + 1] * v[c])) / 6;
  }
  return s / 1000;
}
