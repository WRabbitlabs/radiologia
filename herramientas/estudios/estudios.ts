// Catálogo de imágenes sintéticas: qué paquete, qué densidades y qué encuadre.
import type { Densidad } from '../../src/escena/torso';
import type { AjustePelicula } from '../../src/escena/rayos';

export interface Toma {
  paquete: 'torax' | 'mano' | 'rodilla' | 'pelvis';
  receta: Record<string, Densidad>;
  ancho: number;
  alto: number;
  fov: number;
  distancia: number;
  centro: [number, number];
  /** Giros en radianes: x, y, z. */
  giro?: [number, number, number];
  ajuste: Partial<AjustePelicula>;
}

const hueso = (mu: number, pared: number, medula: number): Densidad => ({ capa: 'hueso', mu, pared, medula });

const torax: Record<string, Densidad> = {
  piel: { capa: 'blando', mu: 0.46 },
  corazon: { capa: 'blando', mu: 0.62 },
  vasos: { capa: 'blando', mu: 1.9 },
  bronquios: { capa: 'aire', mu: -1.1 },
  abdomen: { capa: 'blando', mu: 0.12 },
  pulmones: { capa: 'aire', mu: -0.5 },
  costillas: hueso(2.2, 0.014, 0.72),
  columna: hueso(1.1, 0.02, 0.5),
  escapulas: hueso(1.7, 0.01, 0.5),
  anteriores: hueso(1.7, 0.022, 0.6),
  cartilagos: { capa: 'hueso', mu: 0.25 },
};

const pelvis: Record<string, Densidad> = {
  piel: { capa: 'blando', mu: 0.34 },
  organos: { capa: 'blando', mu: 0.07 },
  columna: hueso(1.9, 0.022, 0.55),
  discos: { capa: 'blando', mu: 0.1 },
  cadera: hueso(2.1, 0.026, 0.62),
  costillas: hueso(2.4, 0.014, 0.7),
};

export const ESTUDIOS: Record<string, Toma> = {
  'torax-pa': {
    paquete: 'torax',
    receta: torax,
    ancho: 1200,
    alto: 1320,
    fov: 12,
    distancia: 19,
    centro: [0, 0.1],
    ajuste: { nivel: 0.52, ventana: 0.82, realce: 0.5, grano: 0.03, tinte: 0.35 },
  },
  // El tórax que se arma en el cierre: cinco placas de ancho por tres de alto.
  cierre: {
    paquete: 'torax',
    receta: torax,
    ancho: 1600,
    alto: 1280,
    fov: 10,
    distancia: 19,
    centro: [0, 0.3],
    ajuste: { nivel: 0.57, ventana: 0.98, realce: 0.5, grano: 0.02, tinte: 0.7 },
  },
  mano: {
    paquete: 'mano',
    receta: { piel: { capa: 'blando', mu: 1.15 }, hueso: hueso(8.5, 0.011, 0.62) },
    ancho: 1000,
    alto: 1320,
    fov: 6.6,
    distancia: 20,
    centro: [0.05, -0.12],
    ajuste: { nivel: 0.42, ventana: 0.9, realce: 0.55, grano: 0.025, tinte: 0.35 },
  },
  // La mano que sostiene el celular en el portal del paciente.
  'mano-celular': {
    paquete: 'mano',
    receta: { piel: { capa: 'blando', mu: 1.15 }, hueso: hueso(8.5, 0.011, 0.62) },
    ancho: 1500,
    alto: 1800,
    fov: 7.4,
    distancia: 20,
    centro: [-0.02, 0.1],
    giro: [0, 0, Math.PI - 0.12],
    ajuste: { nivel: 0.42, ventana: 0.9, realce: 0.55, grano: 0.02, tinte: 1 },
  },
  rodilla: {
    paquete: 'rodilla',
    receta: { piel: { capa: 'blando', mu: 0.62 }, hueso: hueso(2.6, 0.026, 0.66) },
    ancho: 1000,
    alto: 1320,
    fov: 6.1,
    distancia: 18,
    centro: [-0.8, -8.02],
    ajuste: { nivel: 0.5, ventana: 0.9, realce: 0.5, grano: 0.025, tinte: 0.35 },
  },
  lumbar: {
    paquete: 'pelvis',
    receta: pelvis,
    ancho: 900,
    alto: 1320,
    fov: 8.6,
    distancia: 19,
    centro: [0, -2.45],
    ajuste: { nivel: 0.62, ventana: 0.72, realce: 0.55, grano: 0.03, tinte: 0.35 },
  },
  // Columna lumbar de perfil: L1 a L5 son las cinco etapas del proyecto.
  etapas: {
    paquete: 'pelvis',
    receta: {
      piel: { capa: 'blando', mu: 0.02 },
      columna: hueso(2.5, 0.024, 0.6),
      discos: { capa: 'blando', mu: 0.16 },
      cadera: hueso(0.42, 0.03, 0.5),
      costillas: hueso(0.6, 0.014, 0.5),
    },
    ancho: 1400,
    alto: 2200,
    fov: 8.2,
    distancia: 19,
    centro: [0.15, -2.2],
    giro: [0, Math.PI / 2, 0],
    ajuste: { nivel: 0.42, ventana: 0.95, realce: 0.6, grano: 0.02, tinte: 0.6 },
  },
  pelvis: {
    paquete: 'pelvis',
    receta: pelvis,
    ancho: 1320,
    alto: 1060,
    fov: 7.7,
    distancia: 19,
    centro: [0, -3.18],
    ajuste: { nivel: 0.62, ventana: 0.74, realce: 0.5, grano: 0.03, tinte: 0.35 },
  },
};
