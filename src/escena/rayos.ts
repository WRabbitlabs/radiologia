// Motor de rayos X en tiempo real.
//
// Una radiografía no muestra superficies: muestra cuánto material atravesó cada
// rayo. Aquí se mide ese espesor en la tarjeta gráfica, en dos pases:
//
//   1. Espesor. Cada malla cerrada suma la distancia a su cara trasera y resta
//      la de su cara delantera (mezcla aditiva). La suma es el espesor exacto,
//      multiplicado por la densidad del material.
//   2. Película. Ley de Beer–Lambert (1 − e^−espesor), realce de detalle y
//      curva de ventana, igual que en un visor de radiología.
import {
  AddEquation,
  CustomBlending,
  DoubleSide,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  OneFactor,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  type Object3D,
  type PerspectiveCamera,
  type WebGLRenderer,
} from 'three';
import type { Pieza } from './paquete';

/** Capas de densidad: cada material escribe en la suya. */
export type Capa = 'blando' | 'hueso' | 'equipo' | 'aire';
const CANAL: Record<Capa, [number, number, number, number]> = {
  blando: [1, 0, 0, 0],
  hueso: [0, 1, 0, 0],
  equipo: [0, 0, 1, 0],
  aire: [0, 0, 0, 1],
};

const vertice = /* glsl */ `
  uniform float uEncoge;
  varying vec3 vVista;
  void main() {
    #ifdef USE_INSTANCING
      vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    #else
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
    #endif
    if (uEncoge > 0.0) mv.xyz -= normalize(normalMatrix * normal) * uEncoge;
    vVista = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;
const fragmento = /* glsl */ `
  uniform vec4 uCanal;
  uniform float uDensidad;
  uniform float uRef;
  varying vec3 vVista;
  void main() {
    // Se resta la distancia de referencia para conservar precisión en 16 bits.
    float d = length(vVista) - uRef;
    gl_FragColor = uCanal * (gl_FrontFacing ? -d : d) * uDensidad;
  }
`;

const distanciaRef = { value: 10 };

/** Material que suma espesor. `encoge` dibuja la pared interior del hueso. */
export function materialEspesor(capa: Capa, densidad: number, encoge = 0): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uCanal: { value: new Vector4(...CANAL[capa]) },
      uDensidad: { value: densidad },
      uEncoge: { value: encoge },
      uRef: distanciaRef,
    },
    vertexShader: vertice,
    fragmentShader: fragmento,
    side: DoubleSide,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    forceSinglePass: true,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneFactor,
  });
}

/** Malla de una pieza del paquete, ya colocada en su sitio. */
export function mallaPieza(p: Pieza, material: ShaderMaterial): Mesh {
  const m = new Mesh(p.geometria, material);
  m.matrix = new Matrix4().makeScale(p.escala, p.escala, p.escala).setPosition(...p.min);
  m.matrixAutoUpdate = false;
  return m;
}

export interface AjustePelicula {
  /** Peso de cada capa: blando, hueso, equipo, aire. */
  pesos: [number, number, number, number];
  nivel: number;
  ventana: number;
  realce: number;
  grano: number;
  /** 0 = placa sin exponer, 1 = imagen revelada. */
  revelado: number;
  /** 0 = blanco y negro neutro, 1 = azul de película. */
  tinte: number;
}

export const PELICULA: AjustePelicula = {
  pesos: [1, 1, 1, 1],
  nivel: 0.5,
  ventana: 1,
  realce: 0.35,
  grano: 0.035,
  revelado: 1,
  tinte: 1,
};

const compuesto = /* glsl */ `
  uniform sampler2D uEspesor;
  uniform vec4 uPesos;
  uniform float uNivel, uVentana, uRealce, uGrano, uRevelado, uTinte, uTiempo;
  uniform vec2 uTam;
  uniform float uEsquina;
  varying vec2 vUv;

  float azar(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float densidad(vec4 e) { return 1.0 - exp(-max(dot(e, uPesos), 0.0)); }

  void main() {
    // Esquinas redondas, como las de una placa.
    vec2 q = abs(vUv - 0.5) * uTam - uTam * 0.5 + uEsquina;
    if (length(max(q, 0.0)) > uEsquina) discard;
    float d = densidad(texture2D(uEspesor, vUv));
    // Realce de detalle: la misma placa, difuminada, se resta de sí misma.
    float suave = densidad(textureLod(uEspesor, vUv, 4.0)) * 0.5 + densidad(textureLod(uEspesor, vUv, 5.5)) * 0.5;
    float v = d + uRealce * (d - suave);
    v = clamp((v - uNivel) / uVentana + 0.5, 0.0, 1.0);
    v = v * v * (3.0 - 2.0 * v) * 0.35 + v * 0.65;
    // Revelado: la imagen aparece primero donde hay más densidad.
    float r = smoothstep(1.0 - uRevelado * 1.35, 1.35 - uRevelado * 1.35, v + 0.12);
    v *= mix(r, 1.0, step(0.999, uRevelado));
    v += (azar(gl_FragCoord.xy + fract(uTiempo) * 61.0) - 0.5) * uGrano * (0.35 + v);
    vec3 neutro = vec3(v);
    vec3 pelicula = mix(vec3(0.012, 0.030, 0.062), vec3(0.085, 0.215, 0.400), smoothstep(0.0, 0.42, v));
    pelicula = mix(pelicula, vec3(0.500, 0.690, 0.860), smoothstep(0.32, 0.74, v));
    pelicula = mix(pelicula, vec3(0.965, 0.985, 1.000), smoothstep(0.66, 1.0, v));
    gl_FragColor = vec4(mix(neutro, pelicula, uTinte), 1.0);
  }
`;

/** Rectángulo en píxeles CSS, con el origen arriba a la izquierda. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class MotorRayos {
  readonly escena = new Scene();
  readonly ajuste: AjustePelicula = { ...PELICULA };
  /** Radio de las esquinas, en píxeles CSS. */
  esquina = 0;
  private destino: WebGLRenderTarget;
  private cuadro = new Scene();
  private plana = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private material: ShaderMaterial;
  private tam = new Vector2();

  constructor(
    private renderer: WebGLRenderer,
    private maximo = 1400,
  ) {
    this.destino = new WebGLRenderTarget(4, 4, {
      type: HalfFloatType,
      format: RGBAFormat,
      minFilter: LinearMipmapLinearFilter,
      magFilter: LinearFilter,
      generateMipmaps: true,
      depthBuffer: false,
    });
    this.material = new ShaderMaterial({
      uniforms: {
        uEspesor: { value: this.destino.texture },
        uPesos: { value: new Vector4(1, 1, 1, 1) },
        uNivel: { value: 0.5 },
        uVentana: { value: 1 },
        uRealce: { value: 0.35 },
        uGrano: { value: 0.03 },
        uRevelado: { value: 1 },
        uTinte: { value: 1 },
        uTiempo: { value: 0 },
        uTam: { value: this.tam },
        uEsquina: { value: 0 },
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: compuesto,
      depthTest: false,
      depthWrite: false,
    });
    const m = new Mesh(new PlaneGeometry(2, 2), this.material);
    m.frustumCulled = false;
    this.cuadro.add(m);
  }

  agregar(o: Object3D): void {
    this.escena.add(o);
  }

  /** Dibuja la radiografía dentro de un rectángulo del lienzo. */
  dibujar(camara: PerspectiveCamera, ancho: number, alto: number, rect: Rect, tiempo = 0): void {
    const x = Math.max(0, Math.floor(rect.x));
    const y = Math.max(0, Math.floor(rect.y));
    const w = Math.min(ancho, Math.ceil(rect.x + rect.w)) - x;
    const h = Math.min(alto, Math.ceil(rect.y + rect.h)) - y;
    if (w < 2 || h < 2) return;

    const dpr = this.renderer.getPixelRatio();
    const escala = Math.min(dpr, this.maximo / Math.max(w, h));
    const tw = Math.max(2, Math.round(w * escala));
    const th = Math.max(2, Math.round(h * escala));
    if (this.destino.width !== tw || this.destino.height !== th) this.destino.setSize(tw, th);

    // 1. Espesor: solo la parte de la escena que cae dentro de la placa.
    camara.setViewOffset(ancho, alto, x, y, w, h);
    distanciaRef.value = camara.position.length();
    const auto = this.renderer.autoClear;
    const alfa = this.renderer.getClearAlpha();
    this.renderer.autoClear = false;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setRenderTarget(this.destino);
    this.renderer.clear();
    this.renderer.render(this.escena, camara);
    this.renderer.setRenderTarget(null);
    this.renderer.setClearAlpha(alfa);
    camara.clearViewOffset();

    // 2. Película.
    const u = this.material.uniforms;
    const a = this.ajuste;
    u.uPesos.value.set(...a.pesos);
    u.uNivel.value = a.nivel;
    u.uVentana.value = a.ventana;
    u.uRealce.value = a.realce;
    u.uGrano.value = a.grano;
    u.uRevelado.value = a.revelado;
    u.uTinte.value = a.tinte;
    u.uTiempo.value = tiempo;
    this.tam.set(w, h);
    u.uEsquina.value = this.esquina;
    const yGl = alto - y - h;
    this.renderer.setViewport(x, yGl, w, h);
    this.renderer.setScissor(x, yGl, w, h);
    this.renderer.setScissorTest(true);
    this.renderer.render(this.cuadro, this.plana);
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, ancho, alto);
    this.renderer.autoClear = auto;
  }

  liberar(): void {
    this.destino.dispose();
    this.material.dispose();
    this.escena.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        (m.material as ShaderMaterial).dispose();
      }
    });
  }
}
