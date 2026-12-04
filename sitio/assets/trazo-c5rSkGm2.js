import{I as e,N as t,R as n,_ as r,m as i,qn as a,tt as o}from"./escena-wCEWGz2H.js";var s=`
precision highp float;
in vec3 position; in vec2 aS;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec2 vS; out vec3 vP;
void main() { vS = aS; vP = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`,c=`
${i}
uniform vec3 uColor; uniform float uDe, uA, uLado;
in vec2 vS; in vec3 vP; out vec4 sale;
void main() {
  if (vS.x > uA || vS.x < uDe || (vP.x - uAnillo) * uLado < 0.) discard;
  float k = smoothstep(1., .72, abs(vS.y) + .16 * sin(vS.x * 63.) * vS.y);
  sale = vec4(guarda(uColor * (uLado > 0. ? mix(.25, 1., min(1., uLuzHoy)) : uLuzSistema)) * k, k);
}`,l=class{u;malla;constructor(i,l,u,d={}){let f=new e(u.map(([e,t])=>new a(e+i.x0,l,t)),!1,`centripetal`),p=Math.max(40,u.length*10),m=(d.ancho??.05)/2,h=f.getSpacedPoints(p),g=f.getLength(),_=[],v=[],y=[];h.forEach((e,t)=>{let n=f.getTangentAt(t/p),r=t/p*g,i=m*Math.min(1,.4+r*12,.4+(g-r)*7)*(1+.1*Math.sin(r*5)+.07*Math.sin(r*13+1));for(let r of[-1,1])_.push(e.x-n.z*i*r,e.y,e.z+n.x*i*r),v.push(t/p,r);t&&y.push(t*2-2,t*2-1,t*2+1,t*2-2,t*2+1,t*2)});let b=new t;b.setAttribute(`position`,new o(_,3)),b.setAttribute(`aS`,new o(v,2)),b.setIndex(y),this.u={uColor:{value:new n(d.color??`#e8231c`)},uDe:{value:0},uA:{value:0},uLado:{value:d.sistema?-1:1}},this.malla=i.m.agregar(b,r(s,c,this.u,{},{transparent:!0,blending:5,blendSrc:201,blendDst:205,blendSrcAlpha:d.sistema?201:200,blendDstAlpha:d.sistema?205:201,depthWrite:!1,side:2}),5),this.malla.visible=!1}poner(e,t=0){this.u.uA.value=e,this.u.uDe.value=t,this.malla.visible=e>t}},u=(e,t,n,r)=>Array.from({length:30},(i,a)=>{let o=2.2-a*.243,s=1+.05*Math.sin(a*.7)+a*.004;return[e+Math.cos(o)*n*s/2,t+Math.sin(o)*r*s/2]});export{u as n,l as t};