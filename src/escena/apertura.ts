// Apertura: el torso girando, por fuera en toda la pantalla y en rayos X dentro
// de la placa. La cámara es la misma, así que las dos imágenes encajan al píxel.
import { Group, Mesh, PerspectiveCamera, Scene, ShaderMaterial, Vector3, WebGLRenderer } from 'three';
import { cargarPaquete } from './paquete';
import { relieve } from './relieve';
import { mallaPieza, MotorRayos, type Rect } from './rayos';
import { cuerpoRayos } from './torso';

const FOV = 16;

const piel = () =>
  new ShaderMaterial({
    uniforms: {
      uPlaca: { value: new Vector3(0, 0, -20) },
      uLuz: { value: 0 },
      uAlfa: { value: 1 },
      uBase: { value: -2.2 },
      uTope: { value: 2.42 },
    },
    vertexShader: /* glsl */ `
      attribute float aCurva;
      varying vec3 vN, vP;
      varying float vY, vC;
      void main() {
        vC = aCurva;
        vec4 m = modelMatrix * vec4(position, 1.0);
        vec4 mv = viewMatrix * m;
        vP = mv.xyz;
        vY = m.y;
        vN = normalMatrix * normal;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uPlaca;
      uniform float uLuz, uAlfa, uBase, uTope;
      varying vec3 vN, vP;
      varying float vY, vC;
      float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec3 N = normalize(vN);
        vec3 V = normalize(-vP);
        float nv = max(dot(N, V), 0.0);
        // Cavidades: donde la superficie se hunde entra menos luz.
        float hueco = clamp(0.82 + vC * 0.16, 0.2, 1.35);
        // Luz de sala: una ventana alta a la izquierda y un contraluz frío a la derecha.
        vec3 K = normalize(vec3(-0.93, 0.5, 0.1));
        float clave = pow(max(dot(N, K) * 0.82 + 0.18, 0.0), 2.3);
        float brillo = pow(max(dot(N, normalize(K + V)), 0.0), 14.0);
        float contra = pow(max(dot(N, normalize(vec3(0.97, 0.24, -0.12))), 0.0), 2.4);
        float borde = pow(1.0 - nv, 3.2);
        vec3 c = vec3(0.0024, 0.0058, 0.0125) * (0.6 + 0.4 * N.y);
        c += vec3(0.030, 0.070, 0.135) * clave;
        c += vec3(0.020, 0.045, 0.080) * brillo * clave * 2.0;
        c += vec3(0.030, 0.095, 0.260) * contra;
        c += vec3(0.10, 0.26, 0.52) * borde * (0.12 + clave + contra);
        c *= hueco;
        // La placa está encendida: su luz se derrama sobre la piel cercana.
        vec3 L = uPlaca - vP;
        float d2 = dot(L, L);
        float der = max(dot(N, normalize(L)), 0.0) / (0.6 + d2 * d2 * 0.55);
        c += vec3(0.014, 0.060, 0.115) * der * uLuz;
        c = pow(c, vec3(0.4545));
        c += (azar(gl_FragCoord.xy) - 0.5) * 0.011;
        float a = smoothstep(uBase, uBase + 1.1, vY) * smoothstep(uTope, uTope - 0.75, vY) * uAlfa;
        gl_FragColor = vec4(c * a, a);
      }
    `,
    transparent: true,
    premultipliedAlpha: true,
  });

export interface Toma {
  /** 0 = composición de portada, 1 = torso centrado y cercano. */
  acerca: number;
  giro: number;
  placa: Rect;
  luz: number;
  revelado: number;
  /** Oscurece la radiografía para que el texto se lea encima. */
  penumbra: number;
  tiempo: number;
}

export class Apertura {
  private escena = new Scene();
  private camara = new PerspectiveCamera(FOV, 1, 1, 60);
  private solido = new Group();
  private interior = new Group();
  private material = piel();
  private motor: MotorRayos;
  private ancho = 1;
  private alto = 1;

  private constructor(readonly renderer: WebGLRenderer) {
    this.motor = new MotorRayos(renderer, 1500);
    Object.assign(this.motor.ajuste, { nivel: 0.55, ventana: 0.86, realce: 0.6, grano: 0.03 });
    this.escena.add(this.solido);
    this.motor.agregar(this.interior);
  }

  static async crear(lienzo: HTMLCanvasElement, modelo: string, conservar = false): Promise<Apertura> {
    const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: conservar });
    renderer.setClearColor(0x000000, 0);
    const a = new Apertura(renderer);
    const piezas = await cargarPaquete(modelo);
    const m: Mesh = mallaPieza({ ...piezas.piel, geometria: piezas.piel.geometria.clone() }, a.material);
    relieve(m.geometry);
    a.solido.add(m);
    a.interior.add(cuerpoRayos(piezas));
    return a;
  }

  medir(ancho: number, alto: number, densidad: number): void {
    this.ancho = ancho;
    this.alto = alto;
    this.renderer.setPixelRatio(densidad);
    this.renderer.setSize(ancho, alto, false);
    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
  }

  /** Centro del pecho y escala (px por decímetro) en la toma actual. */
  referencia(acerca: number): { x: number; y: number; dm: number } {
    const c = this.composicion(acerca);
    return { x: this.ancho / 2 + c.x * c.dm, y: this.alto / 2 - c.y * c.dm, dm: c.dm };
  }

  private composicion(acerca: number): { x: number; y: number; alto: number; dm: number } {
    const razon = this.ancho / this.alto;
    const vertical = razon < 0.9;
    const cerca = vertical ? 4.2 : 4.0;
    const lejos = vertical ? 7.6 : Math.max(4.62, 8.1 / razon);
    const alto = lejos + (cerca - lejos) * acerca;
    const w = alto * razon;
    const x = (vertical ? 0 : w * 0.215) * (1 - acerca);
    const y = (vertical ? 1.42 : 0.02) * (1 - acerca);
    return { x, y, alto, dm: this.alto / alto };
  }

  dibujar(t: Toma): void {
    const c = this.composicion(t.acerca);
    this.camara.position.set(0, 0, c.alto / 2 / Math.tan((FOV * Math.PI) / 360));
    for (const g of [this.solido, this.interior]) {
      g.position.set(c.x, c.y, 0);
      g.rotation.y = t.giro;
    }
    const u = this.material.uniforms;
    const px = t.placa.x + t.placa.w / 2;
    const py = t.placa.y + t.placa.h / 2;
    u.uPlaca.value.set((px - this.ancho / 2) / c.dm, (this.alto / 2 - py) / c.dm, 1.75 - this.camara.position.z);
    u.uLuz.value = t.luz;
    u.uTope.value = c.y + 2.46;
    u.uBase.value = this.ancho / this.alto < 0.9 ? c.y - 2.5 : -9;

    this.renderer.setViewport(0, 0, this.ancho, this.alto);
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    const llena = t.placa.x <= 0 && t.placa.y <= 0 && t.placa.x + t.placa.w >= this.ancho && t.placa.y + t.placa.h >= this.alto;
    if (!llena) this.renderer.render(this.escena, this.camara);
    const a = this.motor.ajuste;
    a.revelado = t.revelado;
    a.nivel = 0.55 + t.penumbra * 0.3;
    a.ventana = 0.86 + t.penumbra * 0.5;
    this.motor.esquina = llena ? 0 : 11;
    if (t.placa.w > 2) this.motor.dibujar(this.camara, this.ancho, this.alto, t.placa, t.tiempo);
  }

  liberar(): void {
    this.motor.liberar();
    this.material.dispose();
    this.renderer.dispose();
  }
}
