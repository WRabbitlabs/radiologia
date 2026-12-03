// Torso de la apertura: qué densidad tiene cada pieza en la radiografía.
import { Group } from 'three';
import type { Pieza } from './paquete';
import { mallaPieza, materialEspesor, type Capa } from './rayos';

export interface Densidad {
  capa: Capa;
  /** Atenuación por decímetro de material. */
  mu: number;
  /** Espesor de la corteza del hueso, en decímetros. */
  pared?: number;
  /** Cuánto de la densidad se quita por dentro (0 = macizo). */
  medula?: number;
}

export const RECETA_TORSO: Record<string, Densidad> = {
  piel: { capa: 'blando', mu: 0.38 },
  corazon: { capa: 'blando', mu: 0.5 },
  vasos: { capa: 'blando', mu: 1.7 },
  bronquios: { capa: 'aire', mu: -0.9 },
  abdomen: { capa: 'blando', mu: 0.1 },
  pulmones: { capa: 'aire', mu: -0.36 },
  costillas: { capa: 'hueso', mu: 3.6, pared: 0.014, medula: 0.72 },
  columna: { capa: 'hueso', mu: 1.5, pared: 0.02, medula: 0.5 },
  escapulas: { capa: 'hueso', mu: 2.6, pared: 0.01, medula: 0.5 },
  anteriores: { capa: 'hueso', mu: 2.2, pared: 0.022, medula: 0.6 },
  cartilagos: { capa: 'hueso', mu: 0.35 },
};

/** Monta las piezas como un cuerpo radiografiable. */
export function cuerpoRayos(piezas: Record<string, Pieza>, receta: Record<string, Densidad> = RECETA_TORSO): Group {
  const g = new Group();
  for (const [nombre, p] of Object.entries(piezas)) {
    const r = receta[nombre];
    if (!r) continue;
    g.add(mallaPieza(p, materialEspesor(r.capa, r.mu)));
    // El hueso es una corteza densa con médula más clara: se resta el interior.
    if (r.pared) g.add(mallaPieza(p, materialEspesor(r.capa, -r.mu * (r.medula ?? 0.6), r.pared)));
  }
  return g;
}
