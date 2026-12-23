// Verre soufflé virtuel : une surface de révolution calculée dans un seul fragment shader.
(()=>{const S=document.getElementById('souffle');if(!S)return;const cv=S.querySelector('canvas'),bt=S.querySelector('.souf'),et=S.querySelector('.etat'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const g=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
const st={t:.5,ch:.15,rot:0,souffle:0,vu:0},val=n=>S.querySelector(`[name=${n}]:checked`);
const nom=()=>{const f=val('forme').nextElementSibling.textContent,m=val('metal');return `${f}, ${val('couleur').dataset.n.toLowerCase()}${+m.value?`, feuille d'${m.nextElementSibling.textContent.toLowerCase()}`:''}, environ ${Math.round(6+st.t*16)} cm`};
function dire(){const n=nom();et.textContent=n+'.';try{sessionStorage.piece=n}catch(e){}const p=document.getElementById('piece');if(p)p.value=n}
const go=e=>{e&&e.preventDefault();st.souffle=1;bt.textContent='Soufflez…';lance()},stop=()=>{if(!st.souffle)return;st.souffle=0;bt.textContent=st.t>.97?'Recommencer':'Maintenir pour souffler';dire()};
const debut=e=>{if(st.t>.97)st.t=.3;go(e)};
bt.addEventListener('pointerdown',debut);cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')debut(e)});addEventListener('pointerup',stop);addEventListener('pointercancel',stop);addEventListener('blur',stop);bt.addEventListener('contextmenu',e=>e.preventDefault());
bt.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)debut(e);else if(e.key===' '||e.key==='Enter')e.preventDefault()});bt.addEventListener('keyup',stop);
S.addEventListener('change',()=>{dire();lance()});
let raf=0,av=0;function lance(){if(!raf&&g&&st.vu){av=performance.now();raf=requestAnimationFrame(tour)}}
if(!g){cv.remove();return}
const V='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',F=`precision highp float;uniform vec2 r;uniform float t,ch,rot,fo,me;uniform vec3 co;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 fond(vec2 p){vec3 c=mix(vec3(.012,.12,.105),vec3(.05,.30,.26),smoothstep(.9,-.7,length(p-vec2(-.15,.05))));c+=vec3(1.,.36,.10)*ch*.38*exp(-3.*length(p-vec2(0.,-.05)));return c;}
float L;float w(float u){if(u<=0.||u>=1.)return 0.;float R=L*.5;float b=R*sqrt(max(0.,1.-(2.*u-1.)*(2.*u-1.)));
float d=R*.92*pow(max(0.,sin(3.14159*pow(u,1.9))),.72)+.035*(1.-smoothstep(.0,.5,u));
float k=smoothstep(.30,.52,u);float f=mix(.055+.05*(1.-smoothstep(0.,.10,u)),R*.80*sqrt(max(0.,1.-pow(max(0.,(u-.60)/.40),4.))),k);
float co2=.026+.05*exp(-u*L*16.);return fo<.5?max(b,co2*step(u,.3)):(fo<1.5?max(d,co2*step(u,.3)):f);}
void main(){vec2 p=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);p/=1.06;L=mix(.5,1.38,t)*(fo<.5?1.:1.12);float top=.60;float u=(top-p.y)/L;vec3 c=fond(p);
float pw=.022;if(p.y>top-.012&&abs(p.x)<pw){float z=sqrt(1.-pow(p.x/pw,2.));c=mix(vec3(.05,.06,.06),vec3(.62,.66,.65),pow(z,3.)*.8+.15*step(.3,p.x/pw));c+=vec3(1.,.3,.05)*ch*smoothstep(top+.3,top,p.y);}
float W=w(u),px=2.2/min(r.x,r.y);float a=smoothstep(0.,px*1.5,W-abs(p.x));
if(a>0.){float x=p.x/W,z=sqrt(max(0.,1.-x*x));float dw=(w(u+.006)-w(u-.006))/(.012*L);vec3 N=normalize(vec3(x,clamp(dw,-4.,4.),z+.001));
vec3 T=refract(vec3(0,0,-1),N,.72);vec2 q=p+T.xy*W*1.5;vec3 b=fond(q*vec2(-1.,1.));
float an=atan(x,z)+rot,ab=atan(x,-z)+rot;float s1=n(vec2(an*2.6+u*5.,u*3.5-an)),s2=n(vec2(ab*2.6+u*5.,u*3.5-ab));
float v=smoothstep(.45,.72,s1)*.75+smoothstep(.45,.72,s2)*.45;float ep=1.-z;
vec3 tr=mix(vec3(1.),co,clamp(.50+v*.5+ep*.35,0.,1.));vec3 g=(b*1.7+vec3(.25,.29,.28))*tr+co*(.10+.25*v);
if(me>.5){vec3 m=me<1.5?vec3(1.,.72,.25):vec3(.88,.92,.95);vec2 mq=vec2(an*4.,u*8.);mq+=2.2*vec2(n(mq*1.7+3.),n(mq*1.9+11.));float k=smoothstep(.60,.66,n(mq*1.3)*.62+n(mq*4.1)*.38);g=mix(g,m*(.55+.6*max(0.,N.y*.5+N.x*-.4+.5)),k*.9);}
vec2 bu=vec2(an*7.,u*L*13.),id=floor(bu);vec2 o=vec2(h(id),h(id+7.))*.6+.2;float br=.06+.07*h(id+3.),bd=length(fract(bu)-o);g+=step(.72,h(id+1.))*(smoothstep(br,br*.7,bd)-smoothstep(br*.75,br*.4,bd))*.35;
float fr=pow(1.-z*clamp(N.z*1.4,0.,1.),3.);g+=vec3(.75,.95,.92)*fr*.55;
vec2 f1=vec2(x*.9+.42,N.y-.42);float fe=smoothstep(.17,.13,abs(f1.x))*smoothstep(.27,.22,abs(f1.y))*(1.-.7*smoothstep(.012,.006,abs(f1.x+.01)));g+=fe*.75;g+=.35*smoothstep(.10,.0,length(vec2(x-.55,N.y+.5)));
float he=ch*(.75+.35*smoothstep(0.,1.,z)-.25*u);vec3 em=mix(vec3(.95,.13,.01),vec3(1.,.80,.30),clamp(he*z*1.1+.12*n(vec2(an*3.,u*6.)),0.,1.));g=mix(g,em+fe*.25,clamp(he*1.05,0.,.94));c=mix(c,g,a);}
gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.92)),1.);}`;
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,V));g.attachShader(pr,sh(g.FRAGMENT_SHADER,F));g.linkProgram(pr);g.useProgram(pr);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'a');g.vertexAttribPointer(g.getAttribLocation(pr,'a'),2,g.FLOAT,false,0,0);
const U={};['r','t','ch','rot','fo','me','co'].forEach(k=>U[k]=g.getUniformLocation(pr,k));
function dessine(){const k=Math.min(devicePixelRatio||1,1.5),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.viewport(0,0,W,H);const c=val('couleur').value;g.uniform2f(U.r,W,H);g.uniform1f(U.t,st.t);g.uniform1f(U.ch,st.ch);g.uniform1f(U.rot,st.rot);g.uniform1f(U.fo,+val('forme').value);g.uniform1f(U.me,+val('metal').value);g.uniform3f(U.co,...[1,3,5].map(i=>Math.pow(parseInt(c.substr(i,2),16)/255,1.3)));g.drawArrays(g.TRIANGLES,0,3)}
function tour(m){raf=0;const d=Math.min(.05,(m-av)/1000);av=m;if(st.souffle){st.t=Math.min(1,st.t+d*.24);st.ch+=(1-st.ch)*d*5}else st.ch*=Math.exp(-d*.75);if(!calme)st.rot+=d*(st.souffle?1.6:.35);dessine();if(st.vu&&(!calme||st.souffle||st.ch>.01))raf=requestAnimationFrame(tour)}
new IntersectionObserver(x=>{st.vu=x[0].isIntersecting;lance()}).observe(cv);window.__souffle=st})();
