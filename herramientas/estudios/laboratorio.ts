// Dibuja un estudio del catálogo (?id=torax-pa) y lo deja listo para exportar.
// Los ajustes se pueden probar sin tocar código: ?a={"nivel":0.5}&r={"piel":{"mu":0.4}}
import { Group, PerspectiveCamera, WebGLRenderer } from 'three';
import { cargarPaquete } from '../../src/escena/paquete';
import { MotorRayos } from '../../src/escena/rayos';
import { cuerpoRayos } from '../../src/escena/torso';
import { ESTUDIOS } from './estudios';
import { ecografia } from './ecografia';
import torax from '../modelos/torax.bin?url';
import mano from '../modelos/mano.bin?url';
import rodilla from '../modelos/rodilla.bin?url';
import pelvis from '../modelos/pelvis.bin?url';

const q = new URLSearchParams(location.search);
const id = q.get('id') ?? 'torax-pa';
const lienzo = document.querySelector('canvas')!;

if (id.startsWith('eco')) {
  ecografia(lienzo, id);
} else {
  const toma = structuredClone(ESTUDIOS[id]);
  const w = +(q.get('w') ?? toma.ancho);
  const h = Math.round((w * toma.alto) / toma.ancho);
  const r = new WebGLRenderer({ canvas: lienzo, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(w, h);

  const motor = new MotorRayos(r, 4096);
  for (const [k, v] of Object.entries(JSON.parse(q.get('r') ?? '{}'))) Object.assign(toma.receta[k], v);
  const cuerpo = cuerpoRayos(await cargarPaquete({ torax, mano, rodilla, pelvis }[toma.paquete]), toma.receta);

  // La mano cuelga de lado: se gira sobre su centro hasta quedar de frente.
  const pivote = new Group();
  const giro = JSON.parse(q.get('g') ?? 'null') ?? toma.giro ?? [0, 0, 0];
  const c0 = JSON.parse(q.get('p') ?? 'null') ?? (toma.paquete === 'mano' ? [-2.78, -4.35, 0.55] : [0, 0, 0]);
  cuerpo.position.set(-c0[0], -c0[1], -c0[2]);
  pivote.add(cuerpo);
  pivote.rotation.set(giro[0], giro[1], giro[2], 'ZYX');
  motor.agregar(pivote);

  const centro = JSON.parse(q.get('c') ?? 'null') ?? toma.centro;
  const camara = new PerspectiveCamera(+(q.get('fov') ?? toma.fov) * 1.0, w / h, 0.1, 100);
  camara.position.set(centro[0], centro[1], toma.distancia);
  Object.assign(motor.ajuste, toma.ajuste, JSON.parse(q.get('a') ?? '{}'));
  motor.dibujar(camara, w, h, { x: 0, y: 0, w, h }, 1);
  r.getContext().finish();
}
document.title = 'listo';
