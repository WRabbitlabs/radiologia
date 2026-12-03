import { Apertura } from '../../src/escena/apertura';

const q = new URLSearchParams(location.search);
const vista = q.get('vista') ?? 'fuera';
const vertical = q.get('formato') === 'alto';
const lienzo = document.querySelector('canvas')!;
const w = +(q.get('w') ?? (vertical ? 1100 : 1920));
const h = +(q.get('h') ?? (vertical ? 2000 : 1080));

const a = await Apertura.crear(lienzo, `${import.meta.env.BASE_URL.replace(/\/$/, '')}/modelos/torso.bin`, true);
a.medir(w, h, 1);
const r = a.referencia(+(q.get('acerca') ?? 0));
const placa =
  vista === 'dentro' ? { x: 0, y: 0, w, h } : vista === 'mixta' ? { x: r.x - r.dm * 0.95, y: r.y - r.dm * 1.3, w: r.dm * 1.9, h: r.dm * 2.4 } : { x: -10, y: -10, w: 0, h: 0 };
a.dibujar({ acerca: +(q.get('acerca') ?? 0), giro: +(q.get('giro') ?? -0.3), placa, luz: vista === 'mixta' ? 1 : +(q.get('luz') ?? 0), revelado: 1, penumbra: 0, tiempo: 1 });
a.renderer.getContext().finish();
document.title = 'listo';
