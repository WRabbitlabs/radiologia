import{d as e,n as t,s as n}from"./marco-w4uZwEoZ.js";import{Cr as r,Jn as i,Sr as a,_ as o,_r as s,a as c,br as l,c as u,ct as d,dr as f,fr as p,g as m,gr as h,h as g,hr as _,jn as v,l as y,lt as b,m as x,mr as S,n as C,pr as w,qn as T,r as E,t as ee,tt as D,u as O,ur as te,vr as k,xr as A,yr as j}from"./escena-wCEWGz2H.js";import{s as M}from"./datos-mluKkQvW.js";var N={dura:42,inicio:0,luces:[4.5,4.75,4.9,5.5],hoy:8,aire:16,quieto:17.5,letras:[19.5,20,20.5,21,21.5],respire:22,cruce:25,mensaje:28,lee:29,cita:33,aviso:35,final:38},P=[`7:00`,`7:20`,`7:40`,`8:00`,`8:20`,`8:40`,`9:00`,`9:20`,`9:40`,`10:00`,`10:20`],F=[120,526],I=160,L=75,R=e=>I+P.indexOf(e)*L,z=[[`rosa`,0,`7:00`,`Rosa Elvira Gómez`,`Tórax`,`llego`],[`jaime`,1,`7:20`,`Jaime Pardo`,`Abdomen`,`llego`],[`luz`,1,`7:20`,`Luz Dary Cortés`,`Abdomen`,``],[`nelson`,0,`8:00`,`Nelson Quiroga`,`Columna`,`falta`],[`hector`,0,`9:20`,`Héctor León`,`Cadera`,``],[`gloria`,1,`10:00`,`Gloria Mesa`,`Mama`,``],[`wilson`,0,`10:20`,`Wilson Torres`,`Mano`,`ojo`]],B=[[`nombre`,`Paciente`,`Laura M. Ríos`,`Paciente`,`Laura Marcela Ríos`],[`examen`,`Examen`,`Rx rodilla der.`,`Examen`,`Rayos X, rodilla derecha`],[`tomas`,`Proyección`,`AP y lateral`,`Tomas`,`De frente y de lado`],[`dx`,`Dx`,`M25.5`,`Diagnóstico`,`M25.5, dolor articular`],[`aut`,`Autorización`,`A-204817`,`Autorización`,`A-204817`]],V=`Laura, su cita es el martes a las 9:00 a. m. Rayos X de rodilla derecha. Traiga su documento.`,H=()=>`<div class="papel"><h5>Orden médica</h5>${B.map(([e,t,n])=>`<p>${t}<i data-k="${e}">${n}</i></p>`).join(``)}</div>`,U=()=>`<div class="foto">${H()}<div class="rayos"><div>${H()}</div></div><div class="luz"></div></div>`,W=e=>`<div class="ap-listo"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="23" fill="#f4573b"/><path d="M13 24l7 7 14-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>${e}</div>`;function G(){let e=document.createElement(`div`);return e.className=`ap`,e.setAttribute(`aria-hidden`,`true`),e.dataset.sala=`citas`,e.style.cssText=t(`citas`),e.innerHTML=`
${n(`citas`)}
<div class="ap-dia">
  <h2>Martes</h2><div class="cuenta"><span class="n">7</span> citas</div>
  <h3 style="left:${F[0]+4}px">Rayos X</h3><h3 style="left:${F[1]+4}px">Ecografía</h3>
  ${P.map(e=>`<div class="ap-hora" style="top:${R(e)}px">${e}</div>${F.map(t=>`<div class="ap-hueco" style="left:${t}px;top:${R(e)}px"></div>`).join(``)}`).join(``)}
  ${z.map(([e,t,n,r,i,a])=>`<div class="ap-cita ${a}" data-c="${e}" style="left:${F[t]}px;top:${R(n)}px"><b>${r}</b><span>${i}</span></div>`).join(``)}
  <div class="ap-cita nueva" data-c="laura" style="left:${F[0]}px;top:${R(`9:00`)}px"><b>Laura Ríos</b><span>Rodilla derecha</span></div>
</div>
<div class="ap-velo"></div>
<aside class="ap-panel">
  <div class="ap-hoja resumen"><h4>Así va el día</h4><ul class="ap-resumen">${[[`#1d0f47`,`Ya llegaron`,2],[`#fff3ea`,`Confirmadas`,3],[`#ffcbbd`,`Por confirmar`,1],[`#ffb52e`,`Falta la orden`,1]].map(([e,t,n])=>`<li><i style="background:${e}"></i>${t}<b>${n}</b></li>`).join(``)}</ul></div>
  <div class="ap-hoja cruce"><h4>Dos pacientes a las 7:20</h4><p>Jaime Pardo y Luz Dary Cortés quedaron en ecografía a la misma hora.</p><div class="ap-boton">Pasar a Luz Dary a las 7:40</div>${W(`Luz Dary pasó a las 7:40`)}</div>
  <div class="ap-hoja orden"><h4>Laura Ríos mandó su orden</h4><div class="ap-campos">${B.map(([e,,,t,n])=>`<div data-f="${e}"><small>${t}</small><b>${n}</b><span class="ap-raya"></span></div>`).join(``)}</div><div class="ap-boton">Crear la cita, 9:00</div></div>
  <div class="ap-hoja fin"><h4>Laura ya tiene su cita</h4>${W(`Mensaje enviado`)}<p class="ap-globo">${V}</p></div>
</aside>
${U()}
${B.map(([e,,t,,n])=>`<div class="ap-vuela" data-v="${e}"><i>${t}</i><b>${n}</b></div>`).join(``)}
<svg class="ap-cursor" viewBox="0 0 58 58"><path d="M14 8v36l9-8 6 14 8-3-6-14h12z" fill="#fff" stroke="#1d0f47" stroke-width="3" stroke-linejoin="round"/></svg>`,e}var K=(e,t)=>{let n=0,r=0;for(;e&&e!==t;e=e.offsetParent)n+=e.offsetLeft,r+=e.offsetTop;return{x:n,y:r}};function q(t){let n=e=>t.querySelector(e),r=e=>n(`[data-c="${e}"]`),i=e.timeline({paused:!0,defaults:{ease:`power3.out`,duration:.5}});z.forEach(([e],t)=>i.fromTo(r(e),{scale:.2,x:-260-t%3*60,y:90-t%4*60,opacity:.004},{scale:1,x:0,y:0,opacity:1,duration:.5,ease:`back.out(1.5)`},N.letras[4]+.1+t*.1));let a=r(`luz`),o=r(`jaime`);i.set(a,{zIndex:2},0),i.to(a,{x:26,y:52,rotation:2.4,duration:.3},N.respire+.8);let s=n(`.cruce`),c=n(`.orden`),l=n(`.fin`);i.to(n(`.resumen`),{y:1010,duration:.4,ease:`power3.in`},N.cruce-.35),i.set([c,l],{x:470},0),i.set(s,{x:470},0),i.to(s,{x:0,duration:.45},N.cruce),i.to([a,o],{keyframes:{x:[`+=0`,`+=12`,`-=20`,`+=14`,`-=6`]},duration:.45,ease:`none`},N.cruce),i.to([a,o],{backgroundColor:`#ffb52e`,color:`#1d0f47`,duration:.12,ease:`none`},N.cruce);let u=n(`.ap-cursor`),d=n(`.cruce .ap-boton`),f=n(`.cruce .ap-listo`);i.set(f,{opacity:.004,y:-60},0),i.fromTo(u,{x:900,y:1020},{x:1400,y:330,duration:.7,ease:`power2.inOut`},N.cruce+.95),i.to(d,{scale:.93,duration:.07,ease:`none`},N.cruce+1.7).to(d,{scale:1,opacity:0,duration:.2},N.cruce+1.8),i.to(f,{opacity:1,y:-78,duration:.35,ease:`back.out(2)`},N.cruce+1.9),i.to(a,{x:0,y:L,rotation:0,duration:.5,ease:`back.out(1.6)`},N.cruce+1.8),i.to(a,{backgroundColor:`#fff3ea`,duration:.2,ease:`none`},N.cruce+2),i.to(o,{x:0,backgroundColor:`#1d0f47`,color:`#fff3ea`,duration:.2,ease:`none`},N.cruce+2),i.to(u,{x:1180,y:1020,duration:.6,ease:`power2.in`},N.cruce+2.2);let p=n(`.foto`),m=n(`.foto .rayos`),h=n(`.foto .luz`),g=n(`.ap-velo`),_={x:330,y:236,w:700,h:490},v=N.lee+.45,y=N.lee+.65,b=N.lee+2.1;i.set(p,{x:_.x,y:_.y,transformOrigin:`0 0`,scale:.002,opacity:.004},0).set(p,{scale:1,opacity:1},v),i.fromTo(g,{opacity:0},{opacity:.62,duration:.3,ease:`none`},N.lee-.1),i.to(s,{y:1010,duration:.4,ease:`power3.in`},N.lee-.35).to(c,{x:0,duration:.5},N.lee),i.fromTo(h,{x:-30},{x:_.w+20,duration:b-y,ease:`none`},y),i.fromTo(m,{x:-_.w},{x:0,duration:b-y,ease:`none`},y).fromTo(m.firstElementChild,{x:_.w},{x:0,duration:b-y,ease:`none`},y),B.forEach(([e],r)=>{let a=n(`[data-v="${e}"]`),o=K(n(`.foto > .rayos [data-k="${e}"]`),t),s=n(`[data-f="${e}"] b`),c=K(s,t),l=y+.5+r*.25,u=n(`[data-f="${e}"] .ap-raya`);i.set(s,{opacity:.004},0).set(a,{opacity:.004,x:o.x+_.x,y:o.y+_.y+14},0),i.set(a,{opacity:1},l),i.to(a,{x:c.x,duration:.62,ease:`power2.inOut`},l).to(a,{y:c.y,duration:.62,ease:r<2?`power1.in`:`back.in(1.4)`},l),i.fromTo(a.querySelector(`b`),{opacity:0},{opacity:1,duration:.12,ease:`none`},l+.5).to(a.querySelector(`i`),{opacity:0,duration:.14,ease:`none`},l+.5),i.to(u,{opacity:0,duration:.15},l+.5),i.set(s,{opacity:1},l+.62).set(a,{opacity:0},l+.62),i.fromTo(s,{scale:1.14,transformOrigin:`0 50%`},{scale:1,duration:.3,immediateRender:!1},l+.62)});let x=n(`.orden .ap-boton`),S=r(`laura`),C=R(`9:00`);i.set(S,{opacity:.004},0),i.to(u,{x:1370,y:690,duration:.6,ease:`power2.inOut`},N.cita-.75),i.to(x,{scale:.93,duration:.07,ease:`none`},N.cita-.05).to(x,{scale:1,duration:.2},N.cita+.03),i.to(p,{x:208+F[0],y:C,scaleX:390/_.w,scaleY:65/_.h,duration:.55,ease:`power3.in`},N.cita),i.to(g,{opacity:0,duration:.5,ease:`none`},N.cita+.05),i.set(p,{scale:.002,opacity:.004},N.cita+.55).set(S,{opacity:1},N.cita+.55),i.fromTo(S,{scale:1.35,backgroundColor:`#ffffff`},{scale:1,backgroundColor:`#fff3ea`,duration:.6,ease:`back.out(2.4)`,immediateRender:!1},N.cita+.55);for(let[e,t]of[[`hector`,1],[`nelson`,-1]])i.to(r(e),{keyframes:{y:[0,12*t,0]},duration:.4,ease:`none`},N.cita+.6);return i.set(n(`.cuenta .n`),{textContent:`8`},N.cita+.6),i.to(u,{x:1180,y:1020,duration:.6,ease:`power2.in`},N.cita+.4),i.to(c,{y:1010,duration:.4,ease:`power3.in`},N.aviso-.6).to(l,{x:0},N.aviso-.2),i.set({},{},N.dura),i}var J=`
precision highp float;
in vec2 position; in vec4 aIni, aFin, aAzar;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uCae, uAnillo, uFin, uChupa;
uniform vec4 uMeta; // centro de la pantalla (x, y, z) y ancho
out vec3 vP, vN; out vec2 vU; flat out float vTipo; out float vDato;
const vec2 CEN = vec2(1.72, 1.02);
mat2 gira(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
void main() {
  float tau = uCae - aIni.w;
  float p = clamp(tau * (1.05 + .55 * aAzar.y) / max(.2, aIni.z - aFin.z), 0., 1.);
  vec3 c = mix(aIni.xyz, aFin.xyz, vec3(p));
  float aire = smoothstep(0., .03, p) * smoothstep(1., .88, p);
  float f = aAzar.y * 6.283 + tau * (2.1 + 1.6 * aAzar.z);
  c.x += sin(f) * .34 * aire;
  c.y += cos(f * .83 + 1.) * .24 * aire;
  c.z += abs(sin(f)) * .14 * aire;
  float yaw = aFin.w + (1. - p) * (3. + 5. * aAzar.z) * (aAzar.x > .5 ? 1. : -1.);
  float tx = sin(f + .7) * 1.05 * aire, ty = cos(f * .9) * .8 * aire;

  // El anillo se los traga
  float d0 = c.x - uAnillo;
  float s = smoothstep(2.6, .2, d0) * uChupa;
  vec2 q = c.yz - CEN;
  float r = length(q), a = atan(q.y, q.x) + s * s * 2.6;
  r = mix(r, min(r, .55 + 1.45 * aAzar.z), s);
  c.yz = mix(c.yz, CEN + r * vec2(cos(a), sin(a)), min(1., s * 4.));
  c.x -= s * .9;
  tx += s * (4. + 5. * aAzar.y); ty += s * 3. * (aAzar.z - .3);
  vDato = 0.;
  float tam = aAzar.w, cruza = aIni.x * 0. + (d0 + uAnillo) - .88;
  if (uChupa > .5 && uAnillo > cruza) {
    // Ya pasó: es un dato y vuela hacia la pantalla
    float u = clamp((uAnillo - cruza) / max(.8, uFin - cruza), 0., 1.);
    vDato = max(u, .001);
    vec3 P0 = vec3(cruza, c.yz);
    vec3 M = vec3(uMeta.x + (aAzar.y - .5) * uMeta.w * .86, uMeta.y, uMeta.z + (aAzar.z - .5) * uMeta.w * .5);
    vec3 C = vec3(mix(P0.x, M.x, .45), -1.4 - 1.5 * aAzar.y, 1.6 + 2.6 * aAzar.z);
    float e = u * u * (3. - 2. * u);
    c = mix(mix(P0, C, e), mix(C, M, e), e);
    tam *= mix(.62, .34, smoothstep(0., .5, u)) * smoothstep(1., .93, u);
    tx = mix(tx, 1.5708, smoothstep(0., .25, u)); ty *= 1. - smoothstep(0., .25, u); yaw = mix(yaw, 0., smoothstep(0., .25, u));
  }
  tam *= smoothstep(-.02, .05, tau);

  vec3 l = vec3(position * vec2(.23, .32) * tam, 0.);
  float curva = (.1 + .5 * sin(f * 1.3) * aire) * (vDato > 0. ? 0. : 1.);
  l.z += position.y * position.y * curva * .3;
  vec3 n = normalize(vec3(0., -2. * position.y * curva * .9, 1.));
  l.yz = gira(tx) * l.yz; n.yz = gira(tx) * n.yz;
  l.xz = gira(ty) * l.xz; n.xz = gira(ty) * n.xz;
  l.xy = gira(yaw) * l.xy; n.xy = gira(yaw) * n.xy;
  vP = c + l; vN = n;
  vU = vec2(position.x + .5, .5 - position.y);
  vTipo = floor(aAzar.x * 8.);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(vP, 1.);
}`,Y=`
${x}
uniform sampler2D tHojas;
in vec3 vP, vN; in vec2 vU; flat in float vTipo; in float vDato;
out vec4 sale;
vec3 papel() { return texture(tHojas, (vec2(mod(vTipo, 4.), floor(vTipo / 4.)) + clamp(vU, .01, .99)) * vec2(.25, .5)).rgb; }
`,ne=class{u={uCae:{value:0},uChupa:{value:0},uFin:{value:12.6},uMeta:{value:new i(7.35,.93,1.27,4)},tHojas:{value:null}};mallas=[];constructor(e,t,n=900,r=4.4){this.u.tHojas.value=t;let i=11,a=()=>(i=i*16807%0x7fffffff)/0x7fffffff,s=new b,c=[],l=[];for(let e=0;e<=5;e++)for(let t of[-.5,.5])c.push(t,e/5-.5);for(let e=0;e<5;e++){let t=e*2;l.push(t,t+1,t+3,t,t+3,t+2)}s.setAttribute(`position`,new D(c,2)),s.setIndex(l);let u=new Float32Array(n*4),f=new Float32Array(n*4),p=new Float32Array(n*4),h=new Map;for(let e=0;e<n;e++){let t=a()<.16,n=-1.6+12.4*a(),i=t?-2.2+2*a():.1+3.1*a(),o=n+(a()-.5)*.9,s=i+(a()-.5)*.5,c=-2.42;o>2.02&&o<3.98&&s>.86&&s<1.44?c=1.135:o>.02&&o<4.58&&s>.02&&s<3.38?c=.035:s>.16&&s<3.28&&(c=-.2);let l=`${Math.round(o*2)},${Math.round(s*2)},${c}`,d=h.get(l)??0;h.set(l,d+1),u.set([n,i,5.2+a()*.8,r*Math.sqrt(a())**1.15],e*4),f.set([o,s,c+d*.008,a()*6.28],e*4),p.set([a()*.999,a(),a(),.85+a()*.5],e*4)}s.setAttribute(`aIni`,new d(u,4)),s.setAttribute(`aFin`,new d(f,4)),s.setAttribute(`aAzar`,new d(p,4)),s.instanceCount=n,s.boundingSphere=new v(new T,1e4);let g=o(J,`
${Y}
void main() {
  float d = corte(vP);
  vec3 N = normalize(vN), V = normalize(uCam - vP);
  if (dot(N, V) < 0.) N = -N;
  vec3 c;
  if (vDato > 0.) {
    // Dato: ficha de color con esquinas redondas
    if (d > .05) discard;
    vec2 b = abs(vU - .5) * vec2(.23, .32) - vec2(.075, .12);
    if (length(max(b, 0.)) > .035) discard;
    float k = mod(vTipo, 4.);
    c = k < 1. ? vec3(1., .86, .76) : k < 2. ? vec3(1., .57, .05) : k < 3. ? vec3(.9, .16, .07) : vec3(1., .93, .86);
    c *= .9 + 1.4 * exp(-vDato * 9.);
  } else {
    if (d < uAncho * .4 * uRayos) discard;
    vec3 alb = gl_FrontFacing ? papel() : vec3(.84, .8, .7);
    float cae = dot(N, normalize(vec3(-.2, -.5, .85)));
    c = alb * (.17 + .5 * max(0., cae) + .26 * max(0., -cae) + .1 * abs(N.z)) * uLuzHoy;
    c += alb * luzAnillo(vP, N, d) * .5;
    c *= mix(1., smoothstep(uAncho * .38, uAncho, d), uRayos);
  }
  sale = vec4(guarda(c), 1.);
}`,this.u,{},{side:2}),_=o(J,`
${Y}
void main() {
  float d = corte(vP);
  if (vDato > 0. || d < 0. || d > uAncho) discard;
  vec2 b = min(vU, 1. - vU) * vec2(.23, .32);
  float filo = smoothstep(.009, .002, min(b.x, b.y));
  float tinta = smoothstep(.75, .3, dot(papel(), vec3(.33)));
  sale = vec4(TINTA * (.02 + .24 * filo + .2 * tinta) * smoothstep(uAncho, uAncho * .4, d) * uRayos, 0.);
}`,this.u,{},m);this.mallas=[e.agregar(s,g,2),e.agregar(s,_,12)]}ver(e){this.mallas[0].visible=e,this.mallas[1].visible=e&&g.uRayos.value>.001}},re={x:-4.9,y:1.72,z:1.02,az:-90,el:0,dist:17},X={x:7.35,y:1,z:1.02,az:0,el:3,dist:8.4},Z=[[N.hoy,{x:7.2,y:1,z:1.86,az:11,el:5,dist:8.6},{x:7.3,y:1,z:1.84,az:5,el:4,dist:8}],[N.hoy+2,{x:6.75,y:1,z:2.02,az:-14,el:3,dist:5.6},{x:6.65,y:1,z:2,az:-8,el:3,dist:4.9}],[N.hoy+4,{x:1.95,y:1.8,z:1.95,az:14,el:4,dist:9.8},{x:1.95,y:1.8,z:1.9,az:7,el:4,dist:9}],[N.hoy+6,{...E,z:1.75,dist:15.6,az:-5},{...E,z:1.7,dist:14.8,az:0}]],Q=[[N.aire,{...E,z:1.7,dist:14.8}],[N.quieto,{...E,z:1.7,dist:14.2,az:-3},a],[N.letras[0],{x:4.2,y:1.6,z:1.6,az:-20,el:9,dist:14.6},a],[N.letras[4]+.1,{x:4.6,y:1.6,z:1.7,az:-22,el:11,dist:15.6},a],[N.respire+1.05,{...E,z:1.2,el:8,dist:15.4},p],[N.cruce-.4,{...E,z:1.2,el:8,dist:14.9},a],[N.cruce+.5,{...X,az:-7},p],[N.mensaje-.5,{...X,az:-2,dist:8.2},a],[N.mensaje+.2,{x:2.15,y:1.1,z:1.3,az:10,el:4,dist:5.8},p],[N.lee-.15,{x:2.25,y:1.1,z:1.3,az:8,el:4,dist:5.55},a],[N.lee+.45,{...X,az:5},p],[N.cita-.2,{...X,az:-3,dist:8.2},a],[N.aviso-.5,{...X,az:-8,dist:8.3},a],[N.aviso+.4,{x:2.1,y:1.3,z:1.5,az:-8,el:4,dist:6.6},p],[N.final-.7,{x:2.2,y:1.3,z:1.5,az:-4,el:4,dist:6.2},a],[N.final+.35,{...E,z:1.15,el:7,dist:16.4},p],[N.dura,C,A]];function ie(e){if(e<N.hoy)return e?E:re;if(e<N.aire)return Z.findLast(t=>e>=t[0])[2];let t=0;return Q.forEach((n,r)=>{r&&n[2]===p&&e>=(Q[r-1][0]+n[0])/2&&(t=r)}),Q[t][1]}function ae(e){if(f)return ie(e);if(e<N.luces[0]){let t=_(e/N.luces[0]),n=s(a(t),p(t),.45);return{x:s(-4.9,E.x,a(_(n/.92))),y:s(1.72,E.y,n),z:s(1.02,E.z,n),az:-90+90*a(_((n-.46)/.54)),el:E.el*a(_((n-.5)/.5)),dist:s(17,E.dist,n)-11.2*Math.sin(Math.PI*n)**1.3}}if(e<N.hoy)return c(E,{...E,dist:14.3},r(e,N.luces[0],N.hoy,A));if(e<N.aire){let t=0;for(;Z[t+1]&&e>=Z[t+1][0];)t++;return c(Z[t][1],Z[t][2],r(e,Z[t][0],Z[t][0]+2,A))}let t=0;for(;Q[t+1]&&e>=Q[t+1][0];)t++;let n=Q[t],i=Q[t+1];return i?c(n[1],i[1],(i[2]??a)((e-n[0])/(i[0]-n[0]))):n[1]}var oe=[[N.aire,-4.9],[N.quieto-.1,-1.35,A],[N.letras[0]-.12,-1.35],[N.letras[0],.7,w],[N.letras[1],2.7,h],[N.letras[2],4.8,h],[N.letras[3],8,h],[N.letras[4],11,h],[N.respire+.2,15,h],[N.respire+1,26,w]],$=e=>e>1.25?{corre:-.4,sube:0}:{corre:0,sube:-.34},se=[N.hoy,N.hoy+2,N.hoy+4,N.hoy+6],ce=[[.04,.8],[N.luces[3],.35],[N.hoy,.4],[N.hoy+2,.4],[N.hoy+4,.45],[N.hoy+6,.55],[N.aire,.5],[N.quieto,1],...N.letras.map((e,t)=>[e,.7+t*.1]),[N.respire,.9],[N.final,1]];async function le(e,t){let n=e.m,i=new ne(n,await M(`hojas`)),a=document.createElement(`div`);a.className=`sala`,t.append(a);let o=G();n.lienzo.before(o);let c=q(o);await e.pantalla(5.347,4.006,.017,2.506,.99);let d=[],m=(e,t,r,i)=>d.push([e,t,new O(n,r,i)]);m(N.luces[0],N.hoy,[[{t:`Martes, 7:00 a. m.`}]],{ancho:.62,y:.07}),m(N.hoy+.1,N.hoy+2,[[{t:`Cada cita se escribe `},{t:`a mano.`,f:u,b:1,tam:.95}]],{ancho:.82,y:.055,fondo:1.5}),m(N.hoy+2.1,N.hoy+4,[[{t:`Se tacha. `},{t:`Se cruza.`,f:y,b:1,tam:1.25}]],{ancho:.66,y:.05,fondo:1.2,color2:`#ff5a3c`,brillo:1.15}),m(N.hoy+4.1,N.hoy+6,[[{t:`Y el paciente `},{t:`espera.`,f:u,b:1,tam:.95}]],{ancho:.74,y:.05,fondo:3}),m(N.hoy+6.1,N.aire,[[{t:`Y el papel se acumula.`}]],{ancho:.84,y:.055,fondo:-3.3}),m(N.aire,N.quieto,[[{t:`Tome aire.`}]],{ancho:.6,y:.03,fondo:-3.4,luz:!1,color:`#e6eff5`}),m(N.quieto,N.letras[0],[[{t:`No respire.`}]],{ancho:.68,y:.03,fondo:-3.4,luz:!1,color:`#dcf1ff`,brillo:1.5,rayos:!0});let v=document.createElement(`div`);v.className=`textos`,a.append(v);let b=new te(v,[{de:N.luces[3]+.3,a:N.hoy-.15,texto:`Así entendemos que trabajan hoy. Usted nos corrige.`,clase:`nota`},{de:N.respire+.3,a:N.cruce-.3,texto:`Ya puede respirar.`,clase:`ancha`},{de:N.cruce+.2,a:N.mensaje-.35,texto:`Si dos citas se cruzan, el sistema avisa.`,clase:`ficha`},{de:N.mensaje,a:N.lee+.1,texto:`Laura manda la foto de su orden.`,clase:`ficha`},{de:N.lee+.5,a:N.cita-.15,texto:`El sistema lee la letra del médico.`,clase:`ficha`},{de:N.cita,a:N.aviso-.35,texto:`Usted confirma y la cita queda.`,clase:`ficha`},{de:N.aviso+.05,a:N.final-.4,texto:`Laura recibe la hora y lo que debe llevar.`,clase:`ficha`},{de:N.final,a:N.dura-.1,texto:`Una foto entra. Una cita sale.`,clase:`ancha`}]),x=document.createElement(`div`);x.className=`vuela`,x.innerHTML=U();let C=document.createElement(`div`);C.className=`globo`,C.innerHTML=`<p>${V}</p>`;let T=document.createElement(`p`);T.className=`aviso`,T.textContent=ee,a.append(x,C,T);let E=C.firstElementChild,D=e.sis,P=e.letras,F=n.pos.final.uniforms,I=-1;function L(e,t=0,a=1){let o=n.vista,u=$(n.camara.aspect),m=f?+!e:1-r(e,0,1.5,p);Object.assign(o,ae(e)),o.mano=f?0:e<N.aire?e<N.hoy?.5:1.3:.45;let v=0;if(!f)for(let[t,n]of ce)v+=S(e,t,6.5)*n;o.sacude=Math.min(1.4,v),F.uGolpe.value=Math.min(.8,v);let y=0,x=u.corre*m;if(!f)for(let t of se){let n=r(e,t-.14,t,w),i=1-r(e,t,t+.24,l);e<t&&n>0&&(y=n*.07,x=-n*.5),e>=t&&i>0&&(y=i*.07,x=i*.5)}F.uBarrido.value=y,o.corre=x,o.sube=u.sube*m;let C=N.luces;g.uLuzHoy.value=e<C[0]?0:e<C[3]?e<C[0]+.07?.16:e<C[1]?.02:e<C[1]+.06?.3:e<C[2]?.04:e<C[2]+.1?.5:.1:e<N.quieto?k(e,[[C[3],1.5],[C[3]+.5,1,A],[N.aire,1],[N.quieto,.32]]):k(e,[[N.quieto+.4,.32],[N.quieto+.9,0,h]]),g.uLuzSistema.value=e<N.letras[0]-.02?0:1,g.uSuelo.value=r(e,N.aire,N.aire+.6),g.uAnillo.value=k(e,oe),g.uRayos.value=e<C[0]?s(.75,1,r(e,0,.4)):k(e,[[C[0],0],[N.aire,0],[N.aire+.4,.75],[N.quieto,1,h],[N.respire+.2,1],[N.respire+1,0]]),g.uAncho.value=e<C[0]?.01+40*a*a:k(e,[[N.quieto,1.7],[N.quieto+.45,34,w],[N.letras[0],34]]),g.uGiro.value=(e+t)*.55+k(e,[[N.letras[0],0],[N.respire,2.4]]),F.uBrillo.value=k(e,[[N.quieto,.5],[N.quieto+.05,1.1,h],[N.quieto+.9,.55],[N.respire,.5],[N.respire+1.2,.2]]),F.uNegro.value=0,i.u.uCae.value=k(e,[[N.hoy+.2,0],[N.hoy+5.8,1.7,h],[N.aire,3.7,h],[N.quieto,4.3,A]]),i.u.uChupa.value=+(e>N.quieto+.5),i.ver(e>N.hoy&&g.uAnillo.value<14),n.gente=t+(e<N.aire?e:e<N.quieto?k(e,[[N.aire,N.aire],[N.quieto,N.aire+.7,A]]):e<N.respire?N.aire+.7:N.aire+.7+e-N.respire);for(let[t,n,i]of d)i.u.uEntra.value=r(e,t,t+.75),i.u.uSale.value=r(e,n-.22,n);for(let t=1;t<P.n;t++){let n=N.letras[t-1],i=r(e,n-.04,n+.5);P.poner(t,0,0,-1.9*(1-j(i)),i>0?.6+.4*j(i):0,-.7*(1-l(i)),0,0,S(e,n,4.5)*1.1)}for(let t=1;t<D.n;t++){let n=D.centro(t),i=t===19?r(e,N.aviso+.9,N.aviso+1.5):_((g.uAnillo.value-n[0]-.15)/2.4),a=l(i);D.poner(t,0,-1.7*(1-a),.5*(1-a),i>0?.2+.8*j(i):0,0,0,(1-a)*(t%2?1.4:-1.4),t===19?S(e,N.aviso+1.3,2.4):(1-i)*.6)}b.poner(e),T.style.transform=`translateY(${(100-100*r(e,N.cruce-.2,N.cruce+.3,l)+100*r(e,N.final-.3,N.final,w)).toFixed(1)}%)`,e!==I&&(e>N.letras[2]||I<0||I>N.letras[2])&&c.time(e),I=e}function R(t){t>N.letras[2]?e.pegar(o,1600,1e3,5.35,4,.02,2.5,.998):e.guardar(o);let n=N.mensaje+.12,i=N.lee+.45;if(!(t>n&&t<i))e.guardar(x);else{let a=r(t,n,n+.45,j),o=r(t,i-.6,i,p),c=s(s(.1,1.12,a),1.75,o),l=c*.7,u=s(s(1.72,2.08,a),6.175,o),d=s(s(1.15,1.16,a),.695,o);e.pegar(x,700,490,u,c,d,l,s(.7,.998,o)-1.5*Math.sin(Math.PI*o))}let a=N.aviso+.3,c=N.final+.2;if(!(t>a&&t<c))e.guardar(C);else{e.pegar(C,560,300,2.05,1.5,1.28,.804,.7);let n=r(t,a,a+.5),i=r(t,c-.5,c-.15,w);E.style.transform=`scale(${(j(n)*(1-i)).toFixed(4)})`}}let z=[0,N.luces[0],N.hoy,N.aire,N.respire,N.cruce,N.mensaje,N.cita,N.final];return{dura:N.dura,momentos:z,prueba:[2.4,9,15.5,18.6,21,30],cuadro:L,pegar:R,activa:t=>{if(a.hidden=o.hidden=!t,e.ver(t),!t){i.ver(!1);for(let[,,e]of d)e.u.uSale.value=1}}}}export{$ as n,le as t};