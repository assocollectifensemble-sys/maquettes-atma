// Accueil : une goutte de verre en fusion au bout de la canne. On garde le doigt, elle gonfle, puis elle ouvre le module.
// WebGL seul, sans bibliothèque ; à défaut, la goutte se dessine en CSS (.gz.plat).
(() => {
const z = document.querySelector('.gz'); if (!z) return;
const hero = z.closest('.hero'), cv = hero.querySelector('canvas'), mot = z.querySelector('span'), but = z.dataset.vers;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (matchMedia('(pointer:fine)').matches) mot.textContent = 'Gardez le clic sur le verre';
const depart = mot.textContent;
let g = 0, v = 0, tenu = 0, fini = 0, vu = 1, boucle = 0, avant = 0, t = 0, dessine;

const FS = `precision highp float;uniform vec2 uR,uC;uniform float uS,uT,uG,uB,uD,uH;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float k){float e=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,e)-k*e*(1.-e);}
float corps(vec2 p){vec2 q=p-uC;float a=atan(q.x,q.y);
 float r=uS*(1.+(1.-uG*.7)*(.014*sin(uT*1.6+a*2.)+.01*sin(uT*2.3-a*3.)));
 float d=length(q*vec2(1.,mix(.9,.98,uG)))-r;
 float y=clamp(p.y,uB,uC.y),w=uS*mix(.3,.13,uG)+4.;
 return sm(d,length(p-vec2(uC.x,y))-w,uS*.42);}
vec3 feu(float x){x=clamp(x,0.,1.1);return vec3(mix(.5,1.,smoothstep(.1,.45,x)),pow(x,1.55)*.86,pow(x,4.2)*.7);}
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uD;vec4 o=vec4(0.);
 float d=corps(p);
 float lueur=exp(-max(d,0.)/(uS*.5+14.))*(.4+.14*uH);o=vec4(vec3(1.,.44,.13)*lueur,lueur);
 float cx=p.x-uC.x,cl=6.5,dc=max(abs(cx)-cl,p.y-uB-5.);
 if(dc<1.){float u=clamp(cx/cl,-1.,1.),c=smoothstep(.7,-.7,dc);
  vec3 m=vec3(.2,.17,.16)+.55*exp(-pow((u+.38)*3.6,2.))+.16*exp(-pow((u-.7)*5.,2.));
  m=mix(m,vec3(1.,.36,.08),.92*exp(-max(uB-p.y,0.)/34.));o=mix(o,vec4(m,1.),c);}
 if(d<1.){vec2 e=vec2(1.,0.);vec2 gr=vec2(corps(p+e)-corps(p-e),corps(p+e.yx)-corps(p-e.yx));gr/=max(length(gr),1e-4);
  float k=clamp(-d/uS,0.,1.),ro=1.-k,nz=sqrt(max(1.-ro*ro,0.));vec3 n=vec3(gr*ro,nz);
  float lo=atan(n.x,nz+.15)+uT*.35;
  float ve=br(vec2(lo*2.2,n.y*2.6+uT*.12))*.6+br(vec2(lo*5.,n.y*6.-uT*.2))*.4;
  float plein=.5+.5*nz,creux=.5+.42*pow(1.-nz,1.3)+.1*smoothstep(-.2,1.,n.y);
  float x=mix(plein,creux,uG)+(ve-.5)*mix(.24,.15,uG)+.07*uH;
  x-=.12*smoothstep(uC.y-uS*.8,uB,p.y);
  vec3 c=feu(x);float al=mix(1.,.97-.27*nz,uG);
  vec3 r=vec3(2.*nz*n.xy,2.*nz*nz-1.);
  vec2 f=(r.xy-vec2(-.62,-.6))*mat2(.94,.34,-.34,.94);
  float fen=smoothstep(.27,.21,abs(f.x))*smoothstep(.36,.3,abs(f.y))*smoothstep(.012,.035,abs(f.x))*step(0.,r.z+.35);
  float bas=smoothstep(.5,.9,n.y)*smoothstep(.98,.8,ro)*smoothstep(.3,.75,ro)*.22;
  float fr=pow(1.-nz,3.2)*.34;
  c=mix(c,vec3(1.,.985,.95),fen*.8);c+=vec3(1.,.82,.55)*bas;c=mix(c,vec3(.93,1.,.97),fr*(1.-fen));al=max(al,fen*.9);
  float bo=smoothstep(.8,-.8,d);o=mix(o,vec4(c*al,al)+o*(1.-al),bo);}
 gl_FragColor=min(o,vec4(1.));}`;

function gl3() {
  const gl = !/[?&]plat/.test(location.search) && cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) {
    const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return; }
    gl.attachShader(pr, o);
  }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['uR', 'uC', 'uS', 'uT', 'uG', 'uB', 'uD', 'uH']) U[n] = gl.getUniformLocation(pr, n);
  let L, H, D, m;
  const mesure = () => {
    const h = hero.getBoundingClientRect(), r = z.getBoundingClientRect(); L = h.width; H = h.height;
    D = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.6e6 / (L * H)));
    cv.width = Math.round(L * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height);
    m = { x: r.left - h.left + r.width / 2, y: r.top - h.top, c: Math.min(r.width, r.height) };
  };
  new ResizeObserver(() => { mesure(); dessine && dessine(); }).observe(hero); mesure();
  cv.addEventListener('webglcontextlost', () => { dessine = 0; z.classList.add('plat'); });
  return () => {
    const s = m.c * (.2 + .22 * g) * (1 + (tenu || calme ? 0 : .02 * Math.sin(t * 1.5))), b = m.y + m.c * .06;
    gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform2f(U.uC, m.x, b + s * 1.2); gl.uniform1f(U.uS, s); gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uG, g); gl.uniform1f(U.uB, b); gl.uniform1f(U.uD, D); gl.uniform1f(U.uH, Math.min(1, v * 2.4));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
try { dessine = gl3(); } catch (e) {}
if (!dessine) z.classList.add('plat');

function image(n) {
  boucle = 0; const dt = Math.min(.05, (n - avant) / 1000 || 0); avant = n; t += dt;
  v += ((tenu ? .42 : g > 0 ? -.05 : 0) - v) * Math.min(1, dt * 5);   // l'élan du souffle, puis la goutte se resserre doucement
  if (!fini) g = Math.min(1, Math.max(0, g + v * dt));
  z.style.setProperty('--gg', g.toFixed(3)); dessine && dessine();
  if (g >= 1 && !fini) ouvrir();
  if (vu && !document.hidden && (!calme || tenu || g > 0)) lance();
}
const lance = () => { boucle = boucle || requestAnimationFrame(image); };
const reveil = () => { avant = performance.now(); lance(); };

function ouvrir() {
  fini = 1; lache(); mot.textContent = 'À vous de choisir sa forme'; navigator.vibrate && navigator.vibrate([20, 40, 60]);
  if (calme) return void (location.href = but);
  const r = z.getBoundingClientRect(), e = document.createElement('i'); e.className = 'eclat';
  e.style.left = r.left + r.width / 2 + 'px'; e.style.top = r.top + r.height * .55 + 'px'; document.body.append(e);
  setTimeout(() => { e.classList.add('va'); setTimeout(() => location.href = but, 620); }, 420);
}
function prend() { if (fini || tenu) return; tenu = 1; v = Math.max(v, .2); z.classList.add('tenu'); mot.textContent = 'Il grandit, gardez encore'; navigator.vibrate && navigator.vibrate(12); reveil(); }
function lache() { if (!tenu) return; tenu = 0; z.classList.remove('tenu'); if (!fini) mot.textContent = g > .04 ? 'Encore un souffle' : depart; }
z.addEventListener('pointerdown', e => { if (e.button) return; try { z.setPointerCapture(e.pointerId); } catch (x) {} prend(); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) z.addEventListener(k, lache);
z.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); prend(); } });
z.addEventListener('keyup', lache); z.addEventListener('contextmenu', e => e.preventDefault());
// Lecteur d'écran : l'activation arrive en simple clic, sans appui tenu ; elle ouvre directement le module.
z.addEventListener('click', e => { if (e.detail === 0 && !fini && !tenu) location.href = but; });
new IntersectionObserver(x => { vu = x[0].isIntersecting; vu && reveil(); }).observe(hero);
document.addEventListener('visibilitychange', () => document.hidden || reveil());
addEventListener('pageshow', e => { if (!e.persisted) return; g = v = fini = 0; mot.textContent = depart; document.querySelectorAll('.eclat').forEach(x => x.remove()); reveil(); });
window.__goutte = { get g() { return g; }, get gl() { return !!dessine; } };
reveil();
})();
