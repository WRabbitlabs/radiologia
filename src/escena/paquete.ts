// Lee los paquetes de mallas comprimidas que genera herramientas/anatomia.
import { BufferAttribute, BufferGeometry } from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export interface Pieza {
  geometria: BufferGeometry;
  min: [number, number, number];
  escala: number;
}

interface Cabecera {
  piezas: {
    nombre: string;
    vertices: number;
    indices: number;
    min: [number, number, number];
    escala: number;
    v: [number, number];
    i: [number, number];
  }[];
}

/** Descarga un paquete y devuelve sus piezas por nombre. */
export async function cargarPaquete(url: string): Promise<Record<string, Pieza>> {
  const [respuesta] = await Promise.all([fetch(url), MeshoptDecoder.ready]);
  if (!respuesta.ok) throw new Error(`No se pudo cargar el modelo (${respuesta.status})`);
  const datos = await respuesta.arrayBuffer();
  const largo = new DataView(datos).getUint32(0, true);
  const cabecera = JSON.parse(new TextDecoder().decode(new Uint8Array(datos, 4, largo))) as Cabecera;
  const base = 4 + largo;
  const salida: Record<string, Pieza> = {};
  for (const p of cabecera.piezas) {
    const v = new Uint8Array(p.vertices * 8);
    MeshoptDecoder.decodeVertexBuffer(v, p.vertices, 8, new Uint8Array(datos, base + p.v[0], p.v[1]));
    const i = new Uint8Array(p.indices * 4);
    MeshoptDecoder.decodeIndexBuffer(i, p.indices, 4, new Uint8Array(datos, base + p.i[0], p.i[1]));
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Uint16Array(v.buffer), 4));
    g.setIndex(new BufferAttribute(new Uint32Array(i.buffer), 1));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    salida[p.nombre] = { geometria: g, min: p.min, escala: p.escala };
  }
  return salida;
}
