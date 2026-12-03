// Cientos de placas que salen de los equipos, vuelan y se ordenan en el muro.
// Una sola malla repetida: la posición de cada copia se calcula en la tarjeta gráfica.
import { ImageBitmapLoader, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, Vector2, WebGLRenderer } from 'three';

export interface Ficha {
  /** Salida y llegada en píxeles del escenario (centro de la placa). */
  desde: [number, number];
  hasta: [number, number];
  tam: [number, number];
  celda: [number, number];
}

const vertice = /* glsl */ `
  attribute vec2 aDesde, aHasta, aTam, aCelda;
  attribute vec4 aAzar;
  uniform float uAvance, uAlto;
  uniform vec2 uCentro;
  varying vec2 vUv, vCelda;
  varying float vLuz, vLlega;
  mat3 girar(vec3 e, float a) {
    float s = sin(a), c = cos(a), o = 1.0 - c;
    return mat3(o*e.x*e.x+c, o*e.x*e.y+e.z*s, o*e.z*e.x-e.y*s, o*e.x*e.y-e.z*s, o*e.y*e.y+c, o*e.y*e.z+e.x*s, o*e.z*e.x+e.y*s, o*e.y*e.z-e.x*s, o*e.z*e.z+c);
  }
  void main() {
    float t = clamp((uAvance - aAzar.x * 0.42) / 0.58, 0.0, 1.0);
    float e = t * t * (3.0 - 2.0 * t);
    float arco = sin(t * 3.14159);
    // Primero se elevan del equipo, después viajan y al final se acomodan.
    vec2 p = mix(aDesde, aHasta, smoothstep(0.08, 1.0, e));
    p += (aAzar.yz - 0.5) * vec2(0.55, 0.5) * uAlto * arco * arco;
    float z = arco * uAlto * (0.22 + aAzar.w * 0.5);
    vec3 eje = normalize(vec3(aAzar.y - 0.5, aAzar.z - 0.3, aAzar.w - 0.5) + 0.01);
    mat3 m = girar(eje, (1.0 - e) * (2.2 + aAzar.w * 3.2));
    float crece = smoothstep(0.0, 0.22, t);
    vec3 v = m * vec3(position.xy * aTam * mix(0.15, mix(1.9, 1.0, smoothstep(0.45, 1.0, t)), crece), 0.0);
    vec3 n = m * vec3(0.0, 0.0, 1.0);
    vLuz = 0.62 + 0.38 * abs(n.z) + pow(abs(n.x), 6.0) * 0.6;
    vLlega = e * step(0.001, t);
    vUv = uv;
    vCelda = aCelda;
    vec3 w = vec3(p.x - uCentro.x, uCentro.y - p.y, z + aAzar.x * 2.0) + v;
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
    if (t <= 0.0 || aTam.x < 1.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;
const fragmento = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uLuz;
  varying vec2 vUv, vCelda;
  varying float vLuz, vLlega;
  void main() {
    vec2 q = abs(vUv - 0.5) * vec2(0.8, 1.0);
    vec2 d = max(q - vec2(0.4, 0.5) + 0.055, 0.0);
    if (length(d) > 0.055) discard;
    vec2 u = (vCelda + vec2(vUv.x, 1.0 - vUv.y)) / vec2(8.0, 6.0);
    vec3 c = texture2D(uAtlas, vec2(u.x, 1.0 - u.y)).rgb;
    // En el aire reflejan la luz fría del cuarto; en el muro la reciben por detrás.
    float borde = smoothstep(0.36, 0.4, max(q.x, q.y * 0.8));
    c = c * vLuz * 1.08 + vec3(0.10, 0.22, 0.38) * borde * (1.0 - uLuz);
    c = mix(c, c * 1.1 + vec3(0.002, 0.006, 0.016), uLuz * vLlega);
    gl_FragColor = vec4(max(c, 0.0), 1.0);
    #include <colorspace_fragment>
  }
`;

export class Vuelo {
  private escena = new Scene();
  private camara = new PerspectiveCamera(30, 1, 10, 9000);
  private material: ShaderMaterial;
  private malla?: Mesh;
  private ancho = 1;
  private alto = 1;

  constructor(
    readonly renderer: WebGLRenderer,
    atlas: string,
  ) {
    // La imagen se descomprime en otro hilo y sube a la tarjeta antes de usarse: así no hay tirón al bajar.
    const t = new Texture<ImageBitmap>();
    new ImageBitmapLoader().setOptions({ imageOrientation: 'flipY' }).load(atlas, (imagen) => {
      t.image = imagen;
      t.needsUpdate = true;
      renderer.initTexture(t);
    });
    t.flipY = false;
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = 4;
    this.material = new ShaderMaterial({
      uniforms: { uAtlas: { value: t }, uAvance: { value: 0 }, uLuz: { value: 0 }, uAlto: { value: 1 }, uCentro: { value: new Vector2() } },
      vertexShader: vertice,
      fragmentShader: fragmento,
      side: 2,
    });
    renderer.setClearColor(0x000000, 0);
  }

  static crear(lienzo: HTMLCanvasElement, atlas: string): Vuelo {
    return new Vuelo(new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }), atlas);
  }

  medir(ancho: number, alto: number, densidad: number, fichas: Ficha[]): void {
    this.ancho = ancho;
    this.alto = alto;
    this.renderer.setPixelRatio(densidad);
    this.renderer.setSize(ancho, alto, false);
    this.camara.aspect = ancho / alto;
    // A esta distancia, un píxel de la página mide lo mismo en la escena.
    this.camara.position.z = alto / 2 / Math.tan((15 * Math.PI) / 180);
    this.camara.updateProjectionMatrix();
    this.material.uniforms.uAlto.value = alto;
    this.material.uniforms.uCentro.value.set(ancho / 2, alto / 2);

    const n = fichas.length;
    const g = new InstancedBufferGeometry();
    const base = new PlaneGeometry(1, 1);
    g.index = base.index;
    g.setAttribute('position', base.getAttribute('position'));
    g.setAttribute('uv', base.getAttribute('uv'));
    const plano = (f: (x: Ficha) => [number, number]) => new InstancedBufferAttribute(new Float32Array(fichas.flatMap(f)), 2);
    g.setAttribute('aDesde', plano((x) => x.desde));
    g.setAttribute('aHasta', plano((x) => x.hasta));
    g.setAttribute('aTam', plano((x) => x.tam));
    g.setAttribute('aCelda', plano((x) => x.celda));
    const azar = new Float32Array(n * 4);
    let s = 7;
    for (let i = 0; i < azar.length; i++) azar[i] = (s = (s * 16807) % 2147483647) / 2147483647;
    g.setAttribute('aAzar', new InstancedBufferAttribute(azar, 4));
    g.instanceCount = n;
    if (this.malla) {
      this.malla.geometry.dispose();
      this.malla.geometry = g;
    } else {
      this.malla = new Mesh(g, this.material);
      this.malla.frustumCulled = false;
      this.escena.add(this.malla);
      void this.renderer.compileAsync(this.escena, this.camara);
    }
  }

  dibujar(avance: number, luz: number): void {
    this.material.uniforms.uAvance.value = avance;
    this.material.uniforms.uLuz.value = luz;
    this.renderer.render(this.escena, this.camara);
  }
}
