// La placa: un rectángulo que sigue al puntero y deja ver lo de adentro.
// Sirve igual para el torso en 3D y para las imágenes del escritorio.
export interface OpcionesPlaca {
  /** Tamaño en píxeles según el escenario. */
  tam: (ancho: number, alto: number) => [number, number];
  /** Recorrido propio cuando nadie la mueve. Devuelve el centro en píxeles. */
  ruta: (t: number, ancho: number, alto: number) => [number, number];
  /** Rapidez con que alcanza al puntero. */
  soltura?: number;
  /** Segundos sin tocarla antes de volver a su recorrido. */
  descanso?: number;
}

export class Placa {
  x = 0;
  y = 0;
  w = 0;
  h = 0;
  ancho = 1;
  alto = 1;
  /** La mueve el visitante (puntero, dedo o un botón). */
  ocupada = false;
  private fx = 0;
  private fy = 0;
  private hasta = 0;
  private fija = false;
  private lista = false;

  constructor(
    readonly zona: HTMLElement,
    readonly marco: HTMLElement,
    private o: OpcionesPlaca,
  ) {
    const seguir = (e: PointerEvent) => {
      const r = zona.getBoundingClientRect();
      // Con el dedo, la placa va un poco más arriba para que no quede tapada.
      this.ir(e.clientX - r.left, e.clientY - r.top - (e.pointerType === 'touch' ? this.h * 0.42 : 0));
    };
    zona.addEventListener('pointermove', seguir, { passive: true });
    zona.addEventListener('pointerdown', seguir, { passive: true });
    new ResizeObserver(() => this.medir()).observe(zona);
    this.medir();
  }

  medir(): void {
    this.ancho = this.zona.clientWidth || 1;
    this.alto = this.zona.clientHeight || 1;
    [this.w, this.h] = this.o.tam(this.ancho, this.alto);
    this.marco.style.width = `${this.w}px`;
    this.marco.style.height = `${this.h}px`;
  }

  /** Lleva el centro de la placa a un punto. Con `fija` se queda ahí hasta el próximo gesto. */
  ir(x: number, y: number, fija = false): void {
    this.fx = x;
    this.fy = y;
    this.ocupada = true;
    this.fija = fija;
    this.hasta = performance.now() / 1000 + (this.o.descanso ?? 4);
  }
  soltar(): void {
    this.ocupada = this.fija = false;
  }

  avanzar(t: number, dt: number): void {
    if (this.ocupada && !this.fija && t > this.hasta) this.ocupada = false;
    if (!this.ocupada) [this.fx, this.fy] = this.o.ruta(t, this.ancho, this.alto);
    const k = this.lista ? 1 - Math.exp(-dt * (this.ocupada ? (this.o.soltura ?? 9) : 2.2)) : 1;
    this.lista = true;
    this.x += (this.fx - this.x) * k;
    this.y += (this.fy - this.y) * k;
  }
  saltar(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.lista = true;
  }

  get rect(): { x: number; y: number; w: number; h: number } {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
}
