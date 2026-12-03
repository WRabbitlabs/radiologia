// Filas: pacientes, estudios, personal, inventario, administración, almacenamiento.
const [CW, CH] = [192, 240];
const lienzo = document.querySelector('canvas')!;
const base = lienzo.dataset.base!;
lienzo.width = CW * 8;
lienzo.height = CH * 6;
const c = lienzo.getContext('2d')!;
c.imageSmoothingQuality = 'high';

const cargar = async (n: string) => {
  const i = new Image();
  i.src = `${base}/${n}.webp`;
  await i.decode();
  return i;
};
let s = 12;
const azar = () => {
  s = (s * 16807) % 2147483647;
  return s / 2147483647;
};
const fondo = '#050c17';
const trazo = (a: number) => `rgba(170, 210, 250, ${a})`;

/** Dibuja dentro de una celda, con las esquinas y el borde de una placa. */
function celda(col: number, fila: number, f: (w: number, h: number) => void): void {
  c.save();
  c.translate(col * CW, fila * CH);
  c.beginPath();
  c.rect(0, 0, CW, CH);
  c.clip();
  c.fillStyle = fondo;
  c.fillRect(0, 0, CW, CH);
  f(CW, CH);
  c.restore();
}
/** Recorte de una placa grande, girado y escalado. */
function recorte(i: HTMLImageElement, cx: number, cy: number, escala: number, giro = 0, espejo = false): void {
  const k = (CW / i.width) * escala;
  c.translate(CW / 2, CH / 2);
  c.rotate(giro);
  c.scale(espejo ? -k : k, k);
  c.drawImage(i, -i.width * cx, -i.height * cy);
}

const ids = ['torax-pa', 'mano', 'eco-abdomen', 'lumbar', 'rodilla', 'eco-tiroides', 'pelvis', 'eco-hombro'];
const estudios = await Promise.all(ids.map((i) => cargar(`estudios/${i}`)));
const [usuarios, inventario, administracion, datos] = await Promise.all(['usuarios', 'inventario', 'administracion', 'datos'].map((i) => cargar(`placas/${i}`)));

for (let k = 0; k < 8; k++) {
  // Pacientes: ficha con su estudio principal y los datos de contacto.
  celda(k, 0, (w, h) => {
    const i = estudios[(k * 3 + 1) % 8];
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0d2340');
    g.addColorStop(1, '#07142a');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.save();
    c.beginPath();
    c.roundRect(16, 16, 68, 84, 5);
    c.clip();
    c.drawImage(i, 16 - 8, 16 - 8, 84, (84 * i.height) / i.width);
    c.restore();
    c.fillStyle = trazo(0.95);
    c.fillRect(96, 24, 52 + azar() * 26, 9);
    c.fillStyle = trazo(0.5);
    for (let j = 0; j < 4; j++) c.fillRect(96, 46 + j * 14, 34 + azar() * 44, 5);
    for (let j = 0; j < 5; j++) {
      c.fillStyle = trazo(0.14);
      c.fillRect(16, 118 + j * 22, w - 32, 1.4);
      c.fillStyle = trazo(j === 0 ? 0.8 : 0.42);
      c.fillRect(16, 126 + j * 22, 24 + azar() * 16, 5);
      c.fillRect(62, 126 + j * 22, 50 + azar() * 50, 5);
    }
  });
  // Estudios.
  celda(k, 1, (w, h) => {
    const i = estudios[k];
    const e = Math.max(w / i.width, h / i.height);
    c.drawImage(i, (w - i.width * e) / 2, (h - i.height * e) / 2, i.width * e, i.height * e);
  });
  // Personal: credenciales, llaves y candados.
  celda(k, 2, () => {
    if (k % 4 === 3) recorte(usuarios, 0.6, 0.76, 1.9, k * 0.2);
    else if (k % 4 === 2) recorte(usuarios, 0.2, 0.76, 2.3, k * 0.3);
    else recorte(usuarios, 0.5, 0.28, 1.55, k * 0.16 - 0.5);
  });
  // Inventario.
  celda(k, 3, () => recorte(inventario, ...([[0.2, 0.22, 2.2], [0.66, 0.26, 1.9], [0.28, 0.76, 2.0], [0.78, 0.58, 2.1], [0.2, 0.56, 2.6], [0.5, 0.5, 1.02], [0.76, 0.84, 2.0], [0.34, 0.24, 1.7]] as [number, number, number][])[k], k % 3 ? 0 : 0.12));
  // Administración: hojas con totales y gráficas, y la calculadora.
  celda(k, 4, (w, h) => {
    if (k % 4 === 1) return recorte(administracion, 0.5, 0.48, 1.5, k * 0.1);
    c.fillStyle = '#0a1c36';
    c.fillRect(0, 0, w, h);
    c.fillStyle = trazo(0.85);
    c.fillRect(18, 22, 60 + azar() * 40, 9);
    if (k % 2) {
      c.strokeStyle = trazo(0.95);
      c.lineWidth = 3.4;
      c.lineJoin = 'round';
      c.beginPath();
      for (let j = 0; j < 9; j++) c.lineTo(20 + j * 19, 128 - j * 5 - azar() * 34);
      c.stroke();
    } else
      for (let j = 0; j < 8; j++) {
        const a = 22 + azar() * 72;
        c.fillStyle = trazo(j === 5 ? 1 : 0.5);
        c.fillRect(20 + j * 20, 138 - a, 12, a);
      }
    c.fillStyle = trazo(0.22);
    c.fillRect(18, 144, w - 36, 1.6);
    for (let j = 0; j < 4; j++) {
      c.fillStyle = trazo(0.42);
      c.fillRect(18, 162 + j * 17, 50 + azar() * 36, 5);
      c.fillStyle = trazo(0.8);
      c.fillRect(w - 52 - azar() * 10, 162 + j * 17, 32, 5);
    }
  });
  // Almacenamiento y respaldo: discos.
  celda(k, 5, () => recorte(datos, 0.5, k % 2 ? 0.5 : 0.56, k % 3 === 2 ? 1.9 : 1.12, ((k % 4) * Math.PI) / 2 + (k % 3) * 0.06));
}
document.title = 'listo';

export {};
