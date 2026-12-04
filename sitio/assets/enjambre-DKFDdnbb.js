import{At as e,R as t,_ as n,ct as r,j as i,jn as a,lt as o,m as s,qn as c,yt as l}from"./escena-wCEWGz2H.js";var u=`
precision highp float;
in vec3 position, normal; in vec4 aDe, aA, aMed; in vec4 aCol;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uVa, uViaje, uX, uLlega; uniform vec3 uProp;
out vec3 vC, vP, vN; out vec2 vU; out float vE;
vec3 camino(float e) { return mix(mix(aDe.xyz, aMed.xyz, e), mix(aMed.xyz, aA.xyz, e), e); }
mat2 gira(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
void main() {
  float p = clamp((uVa * (1. + uViaje) - aDe.w) / uViaje, 0., 1.), e = p * p * (3. - 2. * p);
  vE = e; vC = aCol.rgb; vU = position.xz * 2.;
  float nace = smoothstep(0., .08, p), t = mix(aMed.w, aA.w, e) * nace * mix(1., step(p, .999), uLlega);
  vec3 c = camino(e);
  #ifdef LUZ
    // La chispa se estira en la dirección en que viaja
    vec4 a = projectionMatrix * viewMatrix * modelMatrix * vec4(c + vec3(uX, 0., 0.), 1.);
    vec4 b = projectionMatrix * viewMatrix * modelMatrix * vec4(camino(max(0., e - .05 * (1. - e))) + vec3(uX, 0., 0.), 1.);
    float asp = projectionMatrix[1][1] / projectionMatrix[0][0];
    vec2 d = (a.xy / a.w - b.xy / b.w) * vec2(asp, 1.), n = length(d) > 1e-5 ? normalize(d) : vec2(0., 1.);
    float r = t * projectionMatrix[1][1] / a.w;
    vec2 q = position.x * vec2(-n.y, n.x) * r + (position.z * r + (position.z < 0. ? -length(d) : 0.)) * n;
    vP = c; vN = normal;
    gl_Position = vec4(a.xy + q / vec2(asp, 1.) * a.w, a.z, a.w);
  #else
    vec3 l = position * uProp * t, m = normal;
    float k = (1. - e) * (aCol.a - .5) * 16.;
    l.yz = gira(k) * l.yz; m.yz = gira(k) * m.yz;
    l.xy = gira(k * .7) * l.xy; m.xy = gira(k * .7) * m.xy;
    vP = c + l + vec3(uX, 0., 0.); vN = m;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(vP, 1.);
  #endif
}`,d=`
${s}
uniform vec3 uVuela; uniform float uBrilla;
in vec3 vC, vP, vN; in vec2 vU; in float vE;
out vec4 sale;
void main() {
  vec3 c = mix(uVuela, vC, smoothstep(.55, 1., vE));
  #ifdef LUZ
    float r = dot(vU, vU);
    if (r > 1.) discard;
    sale = vec4(c * uBrilla * (exp(-r * 5.) + .6 * exp(-r * 40.)) * (1. - r), 0.);
  #else
    vec3 N = normalize(vN);
    float luz = .55 + .4 * max(0., dot(N, normalize(vec3(-.35, -.75, .55)))) + .12 * max(0., N.z);
    sale = vec4(guarda(c * luz * uBrilla * (1. + .5 * exp(-abs(vP.x - uAnillo) * 2.) * uRayos)), 1.);
  #endif
}`,f=class{malla;u;constructor(s,f,p,m={}){let h=m.forma??`ficha`,g=h===`luz`,_=h===`cubo`?new i(1,1,1):new e(g?2:1,g?2:1).rotateX(Math.PI/2),v=new o;v.index=_.index,v.setAttribute(`position`,g?_.attributes.position.clone().applyMatrix4(new l().makeScale(.5,.5,.5)):_.attributes.position),v.setAttribute(`normal`,_.attributes.normal);let y=7919,b=()=>(y=y*16807%0x7fffffff)/0x7fffffff,x=m.revuelo??1.2,S=new t,C=new Float32Array(f*4),w=new Float32Array(f*4),T=new Float32Array(f*4),E=new Float32Array(f*4);for(let e=0;e<f;e++){let t=p(e,b),n=t.curva??[(t.de[0]+t.a[0])/2+(b()-.5)*x*2,(t.de[1]+t.a[1])/2-b()*x,(t.de[2]+t.a[2])/2+(b()-.15)*x];C.set([...t.de,t.turno??b()],e*4),w.set([...t.a,t.tam],e*4),T.set([...n,t.sale??t.tam],e*4),S.set(t.color),E.set([S.r,S.g,S.b,b()],e*4)}for(let[e,t]of[[`aDe`,C],[`aA`,w],[`aMed`,T],[`aCol`,E]])v.setAttribute(e,new r(t,4));v.instanceCount=f,v.boundingSphere=new a(new c,1e4),this.u={uX:{value:s.x0},uVa:{value:0},uViaje:{value:m.viaje??.5},uLlega:{value:0},uProp:{value:new c(...m.proporcion??[1,1,1])},uVuela:{value:new t(m.vuela??`#bfe4ff`)},uBrilla:{value:m.brillo??1}},this.malla=s.m.agregar(v,n(u,d,this.u,g?{LUZ:1}:{},g?{transparent:!0,blending:5,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,depthWrite:!1,side:2}:{side:2}),g?13:2),this.malla.visible=!1}poner(e,t=!1){this.u.uVa.value=e,this.u.uLlega.value=+!!t,this.malla.visible=e>0&&!(t&&e>=1)}};export{f as t};