// La scène 3D : verre soufflé en temps réel (three.js r188, copie locale dans v/, licence MIT).
//
// Une image se construit en quatre temps :
//   1. le décor (four, scène sombre ou table de lumière) flouté comme par un objectif, la canne, les braises -> texture A
//   2. la paroi du FOND de la pièce, qui réfracte A               -> texture B
//   3. la paroi de FACE, qui réfracte B                           -> texture C
//   4. halo lumineux, tons, vignette                              -> écran
// Chaque paroi connaît la longueur de verre traversée : teinte, bords sombres et incandescence en découlent.
import { WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, OrthographicCamera, Mesh, Points, Group, BufferGeometry, BufferAttribute, PlaneGeometry, CylinderGeometry, ShaderMaterial, DataTexture, Vector2, Vector3, Matrix4, FloatType, HalfFloatType, UnsignedByteType, RGBAFormat, NearestFilter, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, AdditiveBlending, FrontSide, DoubleSide } from './v/three.min.js';
import { FORMES, COULEURS, profil, NPOINTS, doux } from './souffle-forme.js';

const TOUR = 112, N = 56, NL = 5, NI = 40;
const FOYER = [.50, .22, -1.5]; // là où la flamme enveloppe le verre
const mix = (a, b, t) => a + (b - a) * t, vers = (a, b, dt, v) => mix(a, b, 1 - Math.exp(-dt * v));

const PLEIN = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const COMMUN = `
precision highp float;
#define PI 3.14159265
uniform float uJour,uTh,uT,uGeste,uAube; // uGeste : 1 au chalumeau, 0 à la canne
// uJour : lagon ; uTh : scène sombre de la révélation ; le reste : devant le four. uAube : le matin qui se lève derrière la pièce finie, dans la même scène
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
vec3 braise(float t){ // couleur du verre selon sa température : 0 = éteint, 1 = 1 150 °C
  vec3 c=mix(vec3(.016,.0006,.0),vec3(.32,.020,.002),ss(.08,.36,t)); c=mix(c,vec3(1.25,.19,.012),ss(.32,.62,t));
  c=mix(c,vec3(2.7,.98,.13),ss(.58,.90,t)); return mix(c,vec3(5.2,3.9,2.0),ss(.88,1.28,t)); }`;

// Textures fabriquées une seule fois sur la carte graphique : grain de matière et studio d'éclairage.
const MATIERE = COMMUN + `
varying vec2 vUv;
vec2 h22(vec2 p){ return vec2(h21(p),h21(p+17.17)); }
float vn(vec2 p,float n){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(mod(i,n)),h21(mod(i+vec2(1,0),n)),f.x),mix(h21(mod(i+vec2(0,1),n)),h21(mod(i+vec2(1,1),n)),f.x),f.y); }
void main(){
  float f=0.,a=.5,n=6.; for(int i=0;i<5;i++){ f+=a*vn(vUv*n,n); a*=.5; n*=2.; }
  vec2 p=vUv*12.+.35*vec2(vn(vUv*24.,24.),vn(vUv*24.+7.,24.)),i=floor(vUv*12.); float d1=9.,d2=9.,id=0.; vec2 q=vUv*12.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); vec2 o=.2+.6*h22(mod(c,12.)); float d=length(c+o-q); if(d<d1){d2=d1;d1=d;id=h21(mod(c,12.)+3.7);}else d2=min(d2,d); }
  gl_FragColor=vec4(f,d1,id,clamp(d2-d1,0.,1.)); }`;
const STUDIO = COMMUN + `
varying vec2 vUv;
float bo(vec2 a,vec2 c,vec2 d,float f){ vec2 q=abs(a-c); q.x=min(q.x,360.-q.x); q=ss(0.,1.,0.)+smoothstep(d+f,d-f,q); return q.x*q.y; }
void main(){
  // Azimut en degrés : 90 = côté caméra, 270 = derrière la pièce.
  vec2 a=vec2(vUv.x*360.,vUv.y*180.-90.); vec3 c; float croix=(1.-.72*bo(a,vec2(137.,31.),vec2(.8,40.),1.1))*(1.-.72*bo(a,vec2(137.,31.),vec2(40.,1.),1.3));
  if(uJour>.5){
    c=mix(vec3(.80,.90,.88),vec3(.93,.985,.98),ss(-30.,50.,a.y));
    c*=1.-.84*bo(a,vec2(8.,5.),vec2(17.,70.),9.); c*=1.-.84*bo(a,vec2(172.,5.),vec2(15.,70.),9.); // volets sombres : ils dessinent le contour
    c*=1.-.45*bo(a,vec2(90.,-48.),vec2(170.,10.),8.);
    c+=vec3(11.5,12.2,12.)*(.35+.65*ss(4.,54.,a.y))*bo(a,vec2(137.,30.),vec2(11.,24.),4.5)*croix; // fenêtre à croisillons
    c+=vec3(8.,7.8,7.2)*bo(a,vec2(46.,14.),vec2(2.4,42.),1.2);
    c+=vec3(5.)*bo(a,vec2(90.,76.),vec2(80.,6.),3.);
    c+=vec3(.2,1.1,1.1)*bo(a,vec2(200.,-10.),vec2(12.,22.),12.);
  }else if(uTh>.5){
    c=mix(vec3(.010,.022,.026),vec3(.03,.055,.06),ss(-50.,60.,a.y));
    c+=vec3(12.,12.6,12.4)*(.4+.6*ss(4.,52.,a.y))*bo(a,vec2(140.,30.),vec2(9.,23.),4.)*croix;           // la fenêtre de l'atelier
    c+=vec3(9.,10.,10.)*bo(a,vec2(176.,8.),vec2(3.2,58.),2.); c+=vec3(9.,7.6,5.6)*bo(a,vec2(6.,8.),vec2(3.2,58.),2.); // deux lames de lumière : le liseré
    c+=vec3(12.)*bo(a,vec2(90.,74.),vec2(60.,5.),2.); c+=vec3(.9,1.1,1.1)*bo(a,vec2(270.,6.),vec2(34.,26.),22.);
  }else if(uGeste>.5){ // l'établi : flamme bleue en bas à droite, porte sur le lagon, lampe d'architecte
    c=mix(vec3(.010,.012,.015),vec3(.026,.036,.042),ss(-40.,60.,a.y));
    c+=vec3(1.2,4.2,13.)*bo(a,vec2(48.,-22.),vec2(5.,30.),5.); c+=vec3(.25,.8,2.4)*bo(a,vec2(40.,-20.),vec2(34.,34.),26.);
    c+=vec3(11.,17.,18.)*bo(a,vec2(143.,26.),vec2(8.,26.),1.4)*(1.-.94*bo(a,vec2(143.,30.),vec2(20.,1.),.5))*(1.-.94*bo(a,vec2(143.,30.),vec2(.6,40.),.4));
    c+=vec3(24.,17.,10.)*bo(a,vec2(70.,58.),vec2(12.,5.),2.); c+=vec3(2.,3.,3.2)*bo(a,vec2(186.,6.),vec2(3.,50.),3.); c+=vec3(1.6,.8,.35)*bo(a,vec2(300.,10.),vec2(30.,20.),18.);
  }else{
    c=mix(vec3(.012,.007,.006),vec3(.035,.020,.016),ss(-40.,60.,a.y));
    c+=vec3(7.,2.5,.5)*bo(a,vec2(300.,8.),vec2(24.,24.),7.); c+=vec3(2.2,.55,.08)*bo(a,vec2(290.,0.),vec2(60.,44.),40.);
    c+=vec3(9.,3.1,.6)*bo(a,vec2(20.,4.),vec2(5.,46.),5.);       // lueur du four sur le bord droit
    c+=vec3(9.,17.,19.)*bo(a,vec2(143.,26.),vec2(5.,26.),1.4)*(1.-.94*bo(a,vec2(143.,30.),vec2(20.,1.),.5)); // la porte ouverte sur le lagon
    c+=vec3(24.,19.,13.)*bo(a,vec2(78.,62.),vec2(20.,3.),1.6);   // le néon de l'atelier
    c+=vec3(30.,22.,13.)*bo(a,vec2(52.,30.),vec2(2.2,2.2),1.2);  // une ampoule
  }
  gl_FragColor=vec4(c/8.,1.); }`;

// Le lieu : l'atelier devant le four, la scène sombre, la table de lumière. Un seul calcul, en demi-définition.
const LIEU = COMMUN + `
varying vec2 vUv; uniform mat4 uInv; uniform vec3 uCam,uTeinte; uniform sampler2D tMat,tSil; uniform float uOmbre,uH,uPied,uLueur,uFeu,uLampe; uniform vec2 uCentre; uniform float uQ,uChaud,uAsp,uCaus,uSoir,uPh;
float eau(vec2 w){ return pow(1.-min(texture2D(tMat,w+vec2(uT*.006,uT*.004)).a,texture2D(tMat,w*1.27+vec2(.4-uT*.005,uT*.007)).a),7.); }
// Reflet de la pièce dans le sol poli : le rayon repart vers le haut et traverse la vraie silhouette.
vec4 reflet(vec3 p,vec3 d){ if(uOmbre<.01||p.z<0.) return vec4(0.); float t=p.z/max(.05,-d.z),h=(-d.y*t-uPied)/uH,x=abs(p.x+d.x*t); if(h<0.||h>1.) return vec4(0.);
  float r=texture2D(tSil,vec2(h,.5)).r*1.275,f=.015+.10*h,k=x/max(r,.02); return vec4(mix(uTeinte,vec3(2.2,.75,.14),min(1.,uChaud*1.5))*(.55+.55*ss(.35,.9,k))+.35*ss(.80,.97,k),ss(r+f,r-f,x)*uOmbre*(1.-.75*h)); }
// La caustique : la lumière traverse le verre et pose sa couleur au sol, en nappe, en croissants et en filaments. Elle tourne avec la pièce (uPh).
vec3 nappe(vec3 p,vec3 L,vec3 tc,float pente){
  float rm=max(.12,max(texture2D(tSil,vec2(.3,.5)).r,texture2D(tSil,vec2(.6,.5)).r)*1.275); vec2 ax=normalize(-L.xz),q=p.xz-ax*(rm*.55+(uPied+uH*.5)*pente); q=vec2(dot(q,ax),dot(q,vec2(-ax.y,ax.x)))/rm; q.x*=.62;
  float cp=cos(uPh),sp=sin(uPh); vec2 t=mat2(cp,-sp,sp,cp)*q; float w=texture2D(tMat,t*.10+.3).r-.47,k=length(q+.10*vec2(cp,sp))+w*.55,an=atan(t.y,t.x+.35)+w*1.2,f=ss(1.45,.25,k); // q : repère de la tache, étiré dans le sens de la lumière
  float cr=exp(-pow((k-.80-.10*cos(an*3.+w*5.))*9.,2.))+.8*exp(-pow((k-.42-.10*sin(an*2.+1.))*11.,2.)),fi=eau(t*.085+.2)+.7*eau(t*.17+.6);
  return (tc*1.35+.10)*uCaus*uOmbre*(f*.34+cr*(.40+.6*ss(-1.,.8,q.x))+f*fi*2.6)*exp(-uPied*.4); }
vec3 jour(vec3 o,vec3 d){
  float up=d.y; vec3 mur=mix(vec3(.80,.905,.88),vec3(.715,.862,.835),ss(-.1,.55,up)); mur+=.12*exp(-dot(d.xy-vec2(-.12,.02),d.xy-vec2(-.12,.02))*9.);
  { // la fenêtre et une palme dessinées par le soleil sur le mur
    vec2 w=(o+d*((-4.6-o.z)/d.z)).xy; w.x+=w.y*.34+.5; w.y-=2.2; vec2 b=abs(w); float pan=ss(1.35,1.15,b.x)*ss(1.9,1.65,b.y)*(1.-ss(.13,.04,abs(b.x-.02)))*(1.-ss(.13,.04,abs(abs(w.y)-.62)));
    vec2 q=w-vec2(1.5,-1.6); float an=atan(q.y,q.x)+.03*sin(uT*.6+length(q)); float palme=ss(.35,.75,abs(fract(an*5.5+length(q)*.55)-.5)*2.)*ss(3.4,2.2,length(q)); mur+=vec3(.105,.095,.07)*pan*(1.-.7*palme); }
  mur*=mix(vec3(1.),vec3(.76,.80,.80)+vec3(.20,.13,.06)*exp(-dot(d.xy-vec2(-.10,.0),d.xy-vec2(-.10,.0))*7.),uSoir); mur*=1.-vec3(.24,.19,.17)*ss(.6,.78,min(uTeinte.r,min(uTeinte.g,uTeinte.b))); // le cristal se lit sur un mur plus soutenu
  // fin d'après-midi : le mur se tait, la pièce prend la lumière
  if(d.y>-.002) return mur;
  float t=-o.y/d.y; vec3 p=o+d*t; float loin=ss(5.,17.,t);
  vec3 sol=vec3(.90,.955,.94);
  { // béton ciré clair : nuages de lissage, grain fin, éclats de corail et joints de coulage
    float ma=texture2D(tMat,p.xz*.085).r,gf=texture2D(tMat,p.xz*.9).r; vec4 ec=texture2D(tMat,p.xz*.55+.2); vec2 jt=abs(fract(p.xz*vec2(.24,.24)+vec2(.5,.36))-.5);
    float net=1.-loin; sol*=1.+((ma-.47)*.20+(gf-.47)*.085)*net; sol=mix(sol,mix(vec3(.70,.80,.78),vec3(1.,.985,.95),step(.5,ec.b)),ss(.17,.12,ec.g)*step(.62,ec.b)*.42*net);
    sol*=1.-.20*net*ss(.0055,.0015,min(jt.x,jt.y)); }
  sol*=mix(vec3(1.),vec3(.62,.66,.66)+vec3(.27,.21,.15)*exp(-dot(p.xz-vec2(-.25,.15),p.xz-vec2(-.25,.15))*.30),uSoir);
  float ea=eau(p.xz*.11); sol+=vec3(.75,1.,.95)*.13*ea*(1.-loin)*ss(.2,3.2,length(p.xz)); // reflets d'eau du lagon
  // Ombre colorée : on remonte vers la lumière à travers la vraie silhouette de la pièce.
  vec3 L=normalize(mix(vec3(-.62,1.,.34),vec3(-.66,1.,-.40),uSoir)); float dens=0.,foyer=0.; // en fin de jour, contre-jour : la couleur vient vers nous
  if(uOmbre>.01&&length(p.xz)<6.){
    for(int i=0;i<14;i++){ float y=(float(i)+.5)/14.; vec3 q=p+L*((y*uH+uPied)/L.y); float r=texture2D(tSil,vec2(y,.5)).r,b=length(q.xz),flou=.05+.11*(y*uH+uPied);
      float in0=ss(r+flou,r-flou,b); dens=max(dens,in0*(.55+.45*ss(r*.45,r,b))); foyer+=in0*exp(-b*b/(r*r*.10+.004))/14.; }
    vec3 om=mix(vec3(1.),mix(vec3(.55,.62,.61),uTeinte*.9+.12,.72),dens*uOmbre*.82);
    sol*=om; sol+=(uTeinte*.8+.30)*foyer*uOmbre*(.62+3.*ea);
    float ct=length(p.xz)/max(.2,texture2D(tSil,vec2(.05,.5)).r); sol*=1.-.58*uOmbre*exp(-max(0.,ct-.8)*4.2)*exp(-uPied*6.);
    if(uQ>.5){ vec4 re=reflet(p,d); sol=mix(sol,re.rgb,re.a*.26); }
    if(uCaus>.01) sol+=nappe(p,L,pow(uTeinte,vec3(.8)),mix(.70,.77,uSoir))*mix(.45,.80,uSoir);
    sol+=vec3(1.,.78,.45)*uLampe*.35*exp(-dot(p.xz,p.xz)*.55);
  }
  return mix(sol,mur,loin);
}
// La révélation : un faisceau, un fond qui s'éclaire derrière le verre, un sol poli.
vec3 theatre(vec3 o,vec3 d){
  float cy=uPied+uH*.5; vec2 w=(o+d*((-3.4-o.z)/d.z)).xy-vec2(0.,cy+.15); float serre=1.+2.2*(1.-ss(.5,.95,uAsp)); /* cadre étroit : faisceau plus serré, le fond reste sombre */ float e=dot(w*vec2(1.,.82),w*vec2(1.,.82))*serre;
  vec3 mur=vec3(.0045,.013,.016)+vec3(.21,.31,.32)*exp(-e*.80)+vec3(.012,.040,.046)*exp(-e*.16); mur*=.88+.24*texture2D(tMat,w*.05).r;
  // Le matin : une clarté crème monte derrière le verre, qui la laisse passer ; les bords restent bruns et profonds.
  float lv=uAube*uAube*(3.-2.*uAube),ea2=dot((w+vec2(0.,1.1*(1.-lv)))*vec2(1.,.80),(w+vec2(0.,1.1*(1.-lv)))*vec2(1.,.80))*(1.+.9*(1.-ss(.5,.95,uAsp)));
  mur=mix(mur,vec3(.030,.013,.008)+vec3(.84,.70,.54)*exp(-ea2*.46)+vec3(.21,.088,.036)*exp(-ea2*.10),lv)*(1.+lv*.22*(texture2D(tMat,w*.09+.3).r-.47));
  { float ray=ss(.55,1.,sin(atan(w.y+3.2,w.x+3.4)*21.+1.2)*.5+.5); mur+=vec3(.10,.070,.040)*ray*lv*exp(-ea2*.22); }
  vec3 c=mur;
  if(d.y<-.002){ float t=-o.y/d.y; vec3 p=o+d*t; float l=length(p.xz); if(p.z>-3.4){
    vec3 sol=vec3(.010,.020,.023)+vec3(.36,.40,.39)*exp(-l*l*.42*(1.+.5*(serre-1.))); sol=mix(sol,vec3(.040,.020,.013)+vec3(.60,.46,.34)*exp(-l*l*.27),lv); sol*=.62+.78*texture2D(tMat,p.xz*.12).r+.30*(texture2D(tMat,p.xz*.95).r-.47); vec3 L=normalize(vec3(-.52,1.,-.36)); float dens=0.,foyer=0.;
    if(uOmbre>.01&&l<5.) for(int i=0;i<14;i++){ float y=(float(i)+.5)/14.; vec3 q=p+L*((y*uH+uPied)/L.y); float r=texture2D(tSil,vec2(y,.5)).r*1.2,b=length(q.xz),f=.03+.07*(y*uH+uPied); float k=ss(r+f,r-f,b); dens=max(dens,k*(.6+.4*ss(r*.5,r,b))); foyer+=k*exp(-b*b/(r*r*.12+.004))/14.; }
    vec3 tc=mix(uTeinte,vec3(1.,.42,.12),min(1.,uChaud*1.7)); sol*=mix(vec3(1.),tc*.75+.03,dens*uOmbre*.92); sol+=vec3(1.5,.42,.07)*min(1.,uChaud)*uOmbre*exp(-l*l*.75)*.55; sol+=(tc*1.1+.22)*foyer*uOmbre*(.45+3.6*eau(p.xz*.13));
    if(uCaus>.01)sol+=nappe(p,L,tc,.63);
    float ct=l/max(.2,texture2D(tSil,vec2(.05,.5)).r*1.2); sol*=1.-.7*uOmbre*exp(-max(0.,ct-.8)*4.)*exp(-uPied*6.);
    float F=.10+.55*pow(1.-clamp(-d.y,0.,1.),5.); vec2 m=w; m.y=-(o.y+d.y*((-3.4-o.z)/d.z))-cy-.15; float em=dot(m*vec2(1.,.6),m*vec2(1.,.6))*serre; sol+=mix(vec3(.21,.31,.32),vec3(.80,.62,.45),lv)*exp(-em*mix(.80,.5,lv))*F; // le fond se mire dans le sol
    vec4 re=reflet(p,d); sol=mix(sol,re.rgb*.9,re.a*(.22+F)); sol+=vec3(1.,.66,.28)*uLampe*.55*exp(-l*l*.6); c=mix(mur,sol,ss(-3.4,-1.6,p.z)); } }
  vec2 b=(o+d*(-o.z/d.z)).xy-vec2(-1.75,cy+4.4),ax=normalize(vec2(1.75,-4.4)); float s=dot(b,ax),la=abs(dot(b,vec2(ax.y,-ax.x)))/(.12+.17*max(s,0.)); // le faisceau et sa poussière
  float pou=.62+.75*texture2D(tMat,b*.16+vec2(uT*.008,-uT*.012)).r; c+=mix(vec3(.72,.86,.84),vec3(1.,.80,.56),lv)*.17*exp(-la*la*2.4)*ss(0.,.7,s)*exp(-s*.16)*pou;
  return c; }
// Le four : une gueule ronde, profonde, cerclée de réfractaire et d'une plaque d'acier.
const float RG=.92;
vec3 nuit(vec3 o,vec3 d){
  float Z=-5.2,t=(Z-o.z)/d.z; vec3 p=o+d*t; vec2 q=p.xy-uCentre; float n=texture2D(tMat,p.xy*.17).r,fin=texture2D(tMat,p.xy*.9).r,r=length(q)+(n-.47)*.10;
  float feu=.93+.05*sin(uT*7.3+sin(uT*3.1)*2.)+.03*sin(uT*13.7); vec3 c;
  if(r<RG){ // dans la gueule : parois cylindriques puis fond, plus chaud en profondeur
    vec2 dd=d.xy/max(-d.z,.05); float A=dot(dd,dd)+1e-5,B=dot(q,dd),C=dot(q,q)-RG*RG,pr=min((-B+sqrt(max(0.,B*B-A*C)))/A,3.4); vec2 h=q+dd*pr; float an=atan(h.y,h.x)/(2.*PI),pf=pr/3.4;
    float f1=texture2D(tMat,vec2(h.x*.16+.03*sin(uT*1.7),h.y*.10-uT*.17)).r,f2=texture2D(tMat,vec2(h.x*.34+f1*.22,h.y*.21-uT*.31)).r,fl=ss(.36,.72,f1*.55+f2*.55); // deux nappes de flammes
    float br=texture2D(tMat,vec2(an*3.,pf*.8)).a; float ch=.52+.34*pf+.46*fl*ss(.1,.8,pf)-.16*ss(.25,.0,br)*(1.-pf); c=braise(ch)*feu*(.75+.45*pf); c+=vec3(1.5,1.0,.42)*fl*fl*.8*pf;
    c*=.45+.55*ss(RG,RG-.10,r); }
  else { float a=r-RG; float an=atan(q.y,q.x),jo=abs(fract(an*12./(2.*PI))-.5)*2.;
    float lum=exp(-a*1.55)*feu; vec3 chaux=vec3(.30,.205,.15)*(.55+.9*fin)*(1.-.75*ss(.93,.985,jo)); // couronne réfractaire
    vec3 cour=chaux*vec3(1.5,.40,.075)*lum*1.7+braise(.86*exp(-a*3.4)+.05*n)*.75;
    float tr=a-.42; vec3 revenu=mix(vec3(.42,.20,.30),mix(vec3(.16,.22,.40),vec3(.34,.30,.27),ss(.35,1.,tr)),ss(.0,.40,tr)); // couleurs de revenu de l'acier chauffé
    float bros=texture2D(tMat,vec2(p.x*.05,p.y*1.4)).r; vec3 acier=revenu*(.35+1.1*bros)*vec3(1.7,.50,.12)*lum*.85+vec3(.010,.0075,.0075)*(.4+bros);
    float kr=(fract(an*10./(2.*PI))-.5)*2.*PI/10.*r; vec2 riv=vec2(kr,tr-.26); float dr=length(riv); acier*=1.+1.6*ss(.075,.05,dr)*ss(.02,-.06,riv.y)-.6*ss(.10,.07,dr)*ss(.05,.075,dr); acier*=1.-.8*ss(.05,.0,abs(tr));
    vec2 bo=abs(q)-vec2(1.60,1.56); float hors=ss(-.03,.03,max(bo.x,bo.y)); vec2 bq=vec2(p.x*1.4+.5*mod(floor(p.y*3.1),2.),p.y*3.1),bf=abs(fract(bq)-.5); float joint=ss(.5,.43,bf.x)*ss(.5,.40,bf.y);
    vec3 mur=(vec3(.085,.034,.021)+vec3(1.05,.27,.05)*exp(-a*.95)*feu)*(.22+.78*joint)*(.35+1.3*n)*(.75+.5*h21(floor(bq)));
    c=mix(mix(cour,acier,ss(-.02,.02,tr)),mur,hors);
    float mo=texture2D(tMat,vec2(q.x*.30+.05*sin(uT*1.3),q.y*.17-uT*.36)).r; c+=braise(.95)*ss(.0,.35,mo-.30-a*.85)*ss(.1,.9,q.y)*ss(1.1,.5,abs(q.x))*.75; } // les flammes lèchent le haut de la gueule
  // La porte ouverte sur le lagon, l'étagère de pièces : au loin, dans le flou
  vec2 po=p.xy-vec2(-5.1,.9); c+=vec3(.16,.62,.66)*ss(.85,.75,abs(po.x))*ss(2.1,2.0,abs(po.y))*mix(.35,1.1,ss(-1.,1.6,po.y));
  for(int i=0;i<9;i++){ float k=float(i); vec2 b=vec2(3.35+mod(k,3.)*.78+.12*sin(k*4.),-.15+floor(k/3.)*1.05); vec2 e=(p.xy-b)*vec2(1.,.8+.2*sin(k)); float ra=.17+.10*fract(k*.37),de=length(e); vec3 ti=k<3.?vec3(.10,.55,.62):k<6.?vec3(.85,.34,.07):vec3(.16,.26,.75); c=mix(c,ti*(.10+.65*ss(ra*.4,ra,de))+.5*ss(.05,.02,length(e+vec2(.06,-.07))),ss(ra+.02,ra-.02,de)*.8); }
  float ys=-1.05; // sol de béton ciré : la gueule s'y étire en reflet
  if(d.y<-.002){ float ts=(ys-o.y)/d.y; if(ts>0.&&ts<t){ vec3 s=o+d*ts; vec2 m=vec2(p.x,2.*ys-p.y)-uCentre; float g=texture2D(tMat,s.xz*.21).r,g2=texture2D(tMat,s.xz*1.1).r; float rm=length(m*vec2(1.,.52)+vec2((g-.47)*1.1,0.)); 
    c=vec3(.016,.010,.009)*(.5+g2)+vec3(1.9,.62,.11)*exp(-rm*rm*.42)*(.16+.75*g*g2*2.)*feu+vec3(.55,.13,.02)*exp((Z-s.z)*.55)*exp(-(s.x-uCentre.x)*(s.x-uCentre.x)*.25)*(.4+g2); } }
  // Le marbre : la table d'acier où le verrier roule sa paraison
  { float yt=-.62,tt=(yt-o.y)/d.y; vec3 s=o+d*tt; vec2 b=abs(s.xz-vec2(2.55,-3.0))-vec2(1.35,.62); if(d.y<0.&&max(b.x,b.y)<0.){ vec2 m=vec2(p.x,2.*yt-p.y)-uCentre; float g=texture2D(tMat,s.xz*vec2(.3,1.7)).r; c=vec3(.035,.024,.022)*(.5+g)+vec3(2.2,.78,.16)*exp(-dot(m,m)*.30)*(.35+.8*g)*feu; }
    else { float tf=(-2.38-o.z)/d.z; vec3 f=o+d*tf; if(abs(f.x-2.55)<1.35&&f.y<yt&&f.y>yt-.16)c=vec3(.03,.017,.013)+vec3(.35,.12,.03)*ss(yt-.03,yt,f.y); else if(abs(abs(f.x-2.55)-1.22)<.06&&f.y<yt)c*=.15; } }
  return c*vec3(uFeu,pow(uFeu,1.35),pow(uFeu,1.7))+vec3(1.,.33,.05)*uLueur*.035; }
// L'établi du chalumeau : mur d'atelier, fenêtre, bocaux de baguettes de couleur, plan de travail où la flamme se mire.
vec3 etabli(vec3 o,vec3 d){
  float t=(-5.2-o.z)/d.z; vec3 p=o+d*t; float n=texture2D(tMat,p.xy*.13).r,fi=texture2D(tMat,p.xy*.7).r;
  vec3 c=vec3(.030,.044,.050)*(.35+1.3*n)*(.8+.4*fi); c+=vec3(.62,.33,.13)*exp(-dot((p.xy-vec2(3.,2.7))*vec2(.55,.62),(p.xy-vec2(3.,2.7))*vec2(.55,.62)))*(.5+n)*.75;
  vec2 f=abs(p.xy-vec2(-2.35,1.55)); float vit=ss(.98,.94,f.x)*ss(1.42,1.38,f.y)*(1.-ss(.05,.03,abs(f.x-.02)))*(1.-ss(.05,.03,abs(f.y-.46)));
  c=mix(c,mix(vec3(.10,.42,.46),vec3(.42,.78,.80),ss(.4,2.6,p.y))*.85,vit); c+=vec3(.05,.16,.17)*exp(-dot(p.xy-vec2(-2.35,1.4),p.xy-vec2(-2.35,1.4))*.35);
  for(int e=0;e<2;e++){ float ye=e==0?-.42:1.18; // deux étagères de baguettes
    float x=p.x-(e==0?.15:.75),l=ss(2.9,2.85,abs(x-1.1)); c=mix(c,vec3(.085,.055,.036)*(.5+fi)+vec3(.10,.06,.03),l*ss(.05,.035,abs(p.y-ye)));
    float k=floor(x/.62),lx=fract(x/.62)*.62-.31,hb=.30+.10*h21(vec2(k,3.+float(e))),y=p.y-ye-.04; if(l>.5&&y>0.&&h21(vec2(k,9.+float(e)))>.14){
      float br=floor((lx+y*.10*(h21(vec2(k,1.))-.5)+.31)/.045),hr=hb+.25+.55*h21(vec2(br,k+7.*float(e))); vec3 ti=.5+.5*cos(6.283*(h21(vec2(k,21.+float(e)))+.12*h21(vec2(br,k))+vec3(.0,.33,.62)));
      float s=abs(fract((lx+y*.10*(h21(vec2(k,1.))-.5)+.31)/.045)-.5); if(abs(lx)<.17&&y<hr)c=mix(c,ti*(.13+.30*ss(.45,.05,s)),.9);
      if(abs(lx)<.21&&y<hb)c=c*.72+vec3(.03,.05,.055)+vec3(.35,.42,.42)*ss(.03,.0,abs(lx+.15))*.5; } }
  float ys=-1.05; if(d.y<-.002){ float ts=(ys-o.y)/d.y; if(ts<t){ vec3 q=o+d*ts; float g=texture2D(tMat,q.xz*vec2(.10,.62)).r,g2=texture2D(tMat,q.xz*vec2(.45,2.6)).r,pl=ss(.0,.022,abs(fract(q.z*.62+.3)-.5));
    vec3 bois=mix(vec3(.050,.030,.020),vec3(.115,.066,.038),g)*(.55+.9*g2)*(.35+.65*pl); vec2 e=q.xz-vec2(.95,-1.45); // plateau de bois brûlé, plaque de graphite sous la flamme
    float gr=ss(.03,-.03,max(abs(e.x+.25)-.95,abs(e.y)-.62)); bois=mix(bois,vec3(.024,.025,.028)*(.6+.8*g2),gr);
    c=bois*(.55+vec3(1.,.62,.32)*exp(-dot(q.xz-vec2(2.2,-2.4),q.xz-vec2(2.2,-2.4))*.22)*1.5); vec2 m=vec2(p.x,2.*ys-p.y);
    c+=vec3(.05,.17,.62)*exp(-dot(e,e)*1.5)*(.35+g2)*(1.+gr); c+=vec3(.95,.30,.05)*uLueur*exp(-dot(q.xz-vec2(.2,-.5),q.xz-vec2(.2,-.5))*.75)*(.12+.35*g2);
    c+=vec3(.10,.30,.32)*exp(-dot((m-vec2(-2.35,1.4))*vec2(1.,.5),(m-vec2(-2.35,1.4))*vec2(1.,.5))*.9)*(.2+.5*g); } }
  return c+vec3(1.,.36,.07)*uLueur*.018; }
void main(){ vec4 w=uInv*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(w.xyz/w.w-uCam),c;
  float wn=max(0.,1.-uJour-uTh); c=vec3(0.); if(uJour>.002)c+=jour(uCam,d)*uJour*uJour*uJour; if(uTh>.002)c+=theatre(uCam,d)*uTh*uTh; if(wn>.002)c+=(uGeste>.5?etabli(uCam,d):nuit(uCam,d))*wn*wn;
  gl_FragColor=vec4(c+(h21(gl_FragCoord.xy)-.5)*.003,1.); }`;

const ENV = `
uniform sampler2D tNuit,tJour,tTh; uniform float uBal;
vec3 env(vec3 d,float l){ vec2 e=vec2(atan(d.z,d.x)/(2.*PI),asin(clamp(d.y,-1.,1.))/PI+.5); vec3 c=vec3(0.); float wn=1.-uJour-uTh; if(wn>.002)c+=textureLod(tNuit,e,l).rgb*wn; if(uJour>.002)c+=textureLod(tJour,e,l).rgb*uJour; if(uTh>.002)c+=(textureLod(tTh,e+vec2(uBal,0.),l).rgb*mix(vec3(1.),vec3(1.06,.96,.84),uAube)+uAube*vec3(.036,.028,.021)*smoothstep(-.4,.5,d.y))*uTh; return c*8.; }`;

const VERRE_V = `
attribute vec2 aP; // indice dans le profil, position le long de la paroi
uniform sampler2D tProfil; uniform float uHaut,uOrg,uGonf,uFait; uniform vec2 uMou,uSem; varying vec3 vN,vP; varying vec2 vQ; varying float vR,vNr,vY;
void main(){ vec4 q=texelFetch(tProfil,ivec2(int(aP.x+.5),0),0); float a=position.x,c=cos(a),s=sin(a),y=q.y;
  // Le geste de la main : lobes légers, qui tournent avec la pièce, et une masse encore molle qui penche.
  float p1=2.*a+y*2.1+1.+uSem.x,p2=3.*a-y*3.7+uSem.y,p3=a+y*4.3+uSem.x*.5,lob=uOrg*(.55*sin(p1)+.30*sin(p2)+.40*sin(p3)),dl=uOrg*(1.10*cos(p1)+.90*cos(p2)+.40*cos(p3));
  float r=q.x*(1.+lob+uGonf*smoothstep(uHaut,uHaut*.4,y)),d=max(0.,uHaut-y),dans=step(60.5,aP.x)*step(aP.x,100.5); r+=dans*uFait*1.15*sin(a+uSem.y+y*1.7)*smoothstep(.05,.3,q.x); // la paroi varie d'épaisseur
  vY=y; y+=uFait*(1.1*sin(a+uSem.x)+.7*sin(2.*a+uSem.y))*smoothstep(.70,1.,aP.y); vec3 p=vec3(r*c,y,r*s); p.xz+=uMou*d*d; vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz;
  vN=mat3(modelMatrix)*(vec3(q.z*c,q.w,q.z*s)+q.z*dl*vec3(s,0.,-c)); vQ=vec2(a/6.2831853,aP.y); vR=q.x; vNr=abs(q.z); gl_Position=projectionMatrix*viewMatrix*w; }`;
const VERRE_F = COMMUN + ENV + `
varying vec3 vN,vP; varying vec2 vQ; varying float vR,vNr,vY; uniform float uEtir,uCol,uFil,uFlash,uBris,uFait,uHaut,uBraise,uLitF,uLitU; uniform vec2 uSem;
uniform sampler2D tFond,tMat; uniform vec2 uTaille; uniform vec3 uTeinte; uniform float uDens,uEp,uChaud,uLampe,uDecor,uDecorF,uBasOuv,uMat,uQ,uRond; uniform vec3 uLampePos;
void main(){
  float ab=vQ.x*2.*PI,yc=uHaut-.25*min(1.,uBris*1.5)+uBris*(.020*abs(sin(ab*3.5+1.))+.016*abs(sin(ab*6.5+4.))+.010*sin(ab*17.)),vif=0.; // le coup sec : un bord vif, en dents, que le four arrondit
  if(uBris>.01){ if(vY>yc)discard; vif=ss(.030,.004,yc-vY)*ss(.0,.35,uBris); }
  vec3 V=normalize(cameraPosition-vP),n=normalize(vN); float c=clamp(dot(n,V),0.,1.),u=vQ.y,colF=ss(uHaut-.66,uHaut-.30,vY);
  float e=uEp*(1.+1.9*exp(-u*8.)*(1.-uBasOuv)),R=max(vR/max(vNr,.35),e*1.3),ri=R-e;
  // Longueur de verre traversée par le regard, exacte pour une coque ronde.
  #ifdef FACE
    float lg=R*c-sqrt(max(0.,ri*ri-R*R*(1.-c*c)));
  #else
    float lg=sqrt(max(0.,R*R-ri*ri*(1.-c*c)))-ri*c;
  #endif
  lg=mix(lg,e*(1.+.5*(1.-c)),ss(.75,.2,vNr)*.7);
  vec2 q=vec2(vQ.x,u); float on=texture2D(tMat,q*vec2(2.,1.)).r; n=normalize(n+(on-.47)*mix(.040,.020,uRond)*vec3(1.,.5,-1.)); // le verre fait main ondule un peu
  if(uFait>.0005){ float st=texture2D(tMat,vec2(q.x*5.+q.y*.8+uSem.x,q.y*.45+uSem.y)).r-.47; n=normalize(n+st*uFait*5.*vec3(1.,.15,-1.)); } // stries de cueillage
  vec3 nv=mat3(viewMatrix)*n; vec2 suv=gl_FragCoord.xy/uTaille; float rasant=1.-c;
  vec2 dev=-nv.xy*vec2(uTaille.y/uTaille.x,1.)*(.012+.16*rasant*rasant*rasant+min(lg,.5)*.13);
  float amas=ss(.39,.56,texture2D(tMat,q*vec2(1.,.7)+uSem*.013+.11).r*.78+texture2D(tMat,q*vec2(3.,2.)+.37).r*.22); // la main ne répartit rien également : nuages et zones claires
  // Bulles prises dans la masse
  float bul=0.,bs=0.,br=0.;
  if(uDecor>2.5&&uDecor<3.5){ vec2 g=q*vec2(3.,2.); vec4 m=texture2D(tMat,g); float r=.12+.23*fract(m.b*7.3); r*=step(.22,m.b); float w=fwidth(m.g)+.012; r*=mix(.62,1.,uEtir)*mix(.10,1.22,amas); bul=ss(r+w,r-w,m.g)*ss(0.,.25,uDecorF*1.25-fract(m.b*5.)); br=bul*ss(r*.45,r*.95,m.g); bs=bul*ss(.075,.02,texture2D(tMat,g+vec2(.006,-.010)).g-.02); dev+=nv.yx*bul*.02;
    vec2 g3=q*vec2(6.,4.)+nv.xy*.05+.41; vec4 m3=texture2D(tMat,g3); float r3=.13+.18*fract(m3.b*5.1); r3*=step(.40,m3.b)*ss(0.,.3,uDecorF*1.3-fract(m3.b*9.))*mix(.62,1.,uEtir)*mix(.25,1.15,amas); float w3=fwidth(m3.g)+.015,b3=ss(r3+w3,r3-w3,m3.g)*.75; br=max(br,b3*ss(r3*.35,r3*.95,m3.g)*.8); bs+=b3*ss(.07,.02,texture2D(tMat,g3+vec2(.005,-.008)).g)*.6; dev+=nv.yx*b3*.03; }
  if(uFait>.0005&&(uDecor<2.5||uDecor>3.5)){ vec2 g=q*vec2(4.,3.)+uSem*.37; vec4 m=texture2D(tMat,g); float r=.085*step(.90,m.b),w=fwidth(m.g)+.01; float b1=ss(r+w,r-w,m.g)*step(.90,m.b); br=b1*ss(r*.3,r,m.g)*.7; bs=b1*ss(.05,.0,m.g)*.7; dev+=nv.yx*b1*.03; } // trois ou quatre bulles d'air, comme dans tout verre soufflé
  float pm=ss(0.,.10,uDecorF*1.35-.20-texture2D(tMat,q*vec2(2.,1.)+.5).r); // la part déjà ramassée sur le marbre
  vec3 fond=texture2D(tFond,clamp(suv+dev,.002,.998)).rgb; if(uQ>1.5){ fond.r=texture2D(tFond,clamp(suv+dev*.95,.002,.998)).r; fond.b=texture2D(tFond,clamp(suv+dev*1.06,.002,.998)).b; } // légère dispersion
  vec3 rd=refract(-V,n,.70); fond=mix(fond,min(env(rd,2.5),vec3(1.6))*.85,ss(.60,1.,rasant)*.62);
  float sombre=ss(.42,.12,dot(uTeinte,vec3(.30,.55,.15))),ep=lg*uDens*9.; ep/=1.+ep*.55*sombre; // les teintes profondes gardent leur transparence : l'absorption plafonne
  vec3 col=fond*pow(uTeinte,vec3(ep)); col+=pow(uTeinte,vec3(.62))*sombre*(uTh*.10+uAube*.10+uJour*.05)*(1.-min(1.,uChaud))*min(1.,lg*3.)*(.45+.9*ss(-.5,.8,dot(nv.xy,vec2(.6,-.6)))); // la lumière traverse et se rassemble du côté opposé à la fenêtre
  // Décor dans l'épaisseur
  float bord=ss(0.,.10,u)*ss(1.,.90,u); vec3 lum=min(vec3(.20)+env(n,6.5)*.55,vec3(1.02)); float hd=0.,opd=0.; // hd, opd : ce que le décor change à l'incandescence
  if(uDecor>.5&&uDecor<1.5){ // torsade : des cannes d'ivoire étirées à la main, chacune sa largeur, son pas et son fil
    float vn=texture2D(tMat,vec2(q.x,q.y*.35+.2)).r-.47,vf=texture2D(tMat,vec2(q.x*2.,q.y*.9+.6)).r-.47,s=(q.x+q.y*(.52+.20*sin(q.y*4.+uSem.x)+.08*sin(q.y*11.+uSem.y))*mix(.06,1.,uEtir)+.15*(ss(.62,1.,q.y)-ss(.34,0.,q.y))+vn*.13)*7.,id=mod(floor(s),7.),h1=h21(vec2(id,3.1)),h2=h21(vec2(id,8.7)),f=abs(fract(s)-.5+(h2-.5)*.22),w=fwidth(s)*1.1+.004;
    float la=(.055+.135*h1)*mix(1.45,1.,uEtir)*max(.25,1.+1.5*vf+.38*sin(q.y*(5.+7.*h2)+h1*19.))*mix(1.,.45,ss(.55,1.,u)),k=ss(la+w,la-w,f),coeur=ss(la,.0,f),fil=ss(.016+w,.016-w,abs(f-la-.075-.05*h2))*step(.35,h2)*.8,vo=ss(la*2.6,la,f)*.16; // ruban, fil, voile laiteux
    float m=max(max(k*(.62+.36*coeur),fil),vo)*ss(.01,.14,u)*pm;
  #ifndef FACE
    m*=.5;
  #endif
  hd=m*1.5-.62*min(1.,uDecorF*1.6)*(1.-m); opd=m*.95; col=mix(col,mix(vec3(1.,.95,.84),vec3(.90,.88,.84),h2)*lum*(.86+.20*coeur),m*.92); }
  else if(uDecor>1.5&&uDecor<2.5){ // fritte : des grains ramassés sur le marbre, fondus dans la paroi, étirés par le souffle
    float tot=0.,cl=0.; vec3 cf=vec3(0.); vec2 et=vec2(1.,mix(1.,.60,uEtir));
    for(int i=0;i<3;i++){ float k=float(i); vec2 g=q*et*(i==0?vec2(2.,1.4):i==1?vec2(4.,3.):vec2(7.,5.))+vec2(0.,.37*k)+nv.xy*.012*k; vec4 a=texture2D(tMat,g); float w=fwidth(a.g)+.02,id=fract(a.b*7.31),al=step(i==0?.34:.26,a.b);
      float ra=(i==0?.30:i==1?.27:.22)*(.45+.75*id)+(texture2D(tMat,g*2.3).r-.47)*.30,arr=ss(0.,.25,uDecorF*1.25-id),serre=ra*=mix(1.40,1.,uEtir)*mix(1.,mix(.74,1.62,amas),uEtir),m=ss(ra+w+.02,ra-w-(i==0?.17:.10)*mix(.6,1.,uEtir),a.g)*al*arr*ss(.03,.09,ra),ha=ss(ra+(i==0?.36:.24),ra-.06,a.g)*al*arr*(i==0?.36:.28)*ss(.03,.12,ra); // serrés sur la paraison, écartés par le souffle ; un halo fond chaque grain dans le verre
      vec3 ct=id<.55?vec3(1.,.96,.87):id<.80?mix(uTeinte*1.3+.08,vec3(1.),.18):vec3(1.,.74,.34); ct*=(.74+.42*ss(ra,.0,a.g))*pow(uTeinte,vec3(.04+.26*fract(a.b*13.1))); /* chaque grain à sa profondeur, sous plus ou moins de verre coloré */ float mm=max(m*(i==2?.80:.95),ha); cf=mix(cf,ct,mm/max(tot+mm,1e-3)); tot=max(tot,mm); cl=max(cl,m); }
  #ifndef FACE
    tot*=.6;
  #endif
    col=mix(col,cf*lum,tot); hd=(cl*1.5-.5)*min(1.,uDecorF*1.6); opd=tot*.9; }
  else if(uDecor>3.5){ // feuille de métal : déchirée par le soufflage, en lambeaux, craquelures et poussière
    vec4 b=texture2D(tMat,q*vec2(7.,5.)); vec2 qd=q-nv.xy*vec2(.030,.045)+(vec2(b.r,texture2D(tMat,q.yx*vec2(6.,7.)+.31).r)-.47)*.085; float arg=step(4.5,uDecor); vec4 a=texture2D(tMat,qd*mix(vec2(2.,1.4),vec2(1.,.8),arg)+.13),k=texture2D(tMat,qd*vec2(3.,2.6)+.41);
    float dech=a.r*(.62+.14*arg)+b.r*(.30-.14*arg)+texture2D(tMat,q*vec2(19.,14.)).r*.16*(1.-.7*step(4.5,uDecor))+.052*arg+.17*(1.-uEtir),w=fwidth(dech)+.012; float m=ss(.525-w,.535+w,dech)*mix(.50,1.,ss(.53,.60,dech+(b.g-.4)*.05));
    m*=mix(1.,ss(.0,.03+fwidth(k.a),k.a-.035*b.r),ss(.10,.7,uEtir)); float gr=ss(.10+fwidth(b.g),.05,b.g)*step(.62,b.b)*ss(.44,.52,dech)*(1.-step(4.5,uDecor)); m=max(m*(.80+.20*b.r),gr)*bord*pm;
    float pli=texture2D(tMat,qd*vec2(9.,6.)+.7).r-.47; // l'argent : plis plus vifs, creux gris, bords jaunis au contact du verre
    vec3 nm=normalize(n+(vec3(b.r,texture2D(tMat,q.yx*6.).r,a.r)-.47)*(.95+.55*arg)+pli*.7*arg),f0=mix(vec3(.98,.67,.27),mix(vec3(.90,.92,.94),vec3(.93,.80,.52),ss(.10,.0,dech-.535)*.40),arg); vec3 re=min(env(reflect(-V,nm),mix(3.5,2.2,arg)),vec3(3.6)); re=mix(re,re*re/(re+.85),arg); vec3 mt=f0*(re*mix(.80,1.05,arg)+min(env(nm,6.),vec3(1.1))*mix(.55,.13,arg)+.08*(1.-arg))*mix(1.,.80+.75*ss(-.16,.22,pli),arg)+arg*vec3(.030,.033,.036)*(uJour+uTh*.5); { vec3 R=reflect(-V,nm); mt*=mix(1.,mix(.13,2.05,ss(-.22,.34,sin(R.y*4.5+R.x*2.2+pli*6.))),arg); } mt*=1.+.22*(1.-arg)+.40*uAube; mt+=f0*mix(3.0,5.0,arg)*pow(clamp(dot(reflect(-V,nm),normalize(vec3(-.5,.6,.6))),0.,1.),24.)*(uJour+uTh+.4); mt*=mix(vec3(1.),pow(uTeinte,vec3(.55)),mix(.34,.14,arg)*(1.+.9*rasant)); col=mix(col,mt,m*(1.-.30*rasant*rasant)); hd=-.86*m; opd=m*.9; }
  col=mix(col,col*.50+env(reflect(-V,normalize(n-.5*nv.yxz)),4.)*.10,br*.95)+bs*(uJour*1.7+uTh*1.3+.6); if(uDecor>2.5&&uDecor<3.5)hd=min(bs,1.)*.9-br*.75;
  // Lampe ou bougie : le verre s'allume dans la masse
  if(uLampe>.01){ float dl=length(vP-uLampePos); col+=mix(pow(uTeinte,vec3(.55)),vec3(1.),.22*uAube)*vec3(1.25,.92,.62)*uLampe*(.10+.16*uAube+lg*1.7*(1.+.9*uAube))/(.35+dl*dl*1.6); }
  // Incandescence
  if(max(uChaud,uBraise)>.004){ // la masse épaisse brille au cœur ; la peau, le col près de la canne et les bords refroidissent d'abord
    float lent=texture2D(tMat,q*vec2(1.,.6)+.23).r-.47, t=uChaud*(1.06-.68*ss(.35,1.,u)-.10*ss(.3,.0,u)*(1.-ss(.0,.35,uDens*lg)))+uChaud*(.34*lent+.16*(on-.47)); t+=.16*uChaud*min(lg*2.6,1.)-.40*uChaud*pow(rasant,1.7); t*=max(0.,1.-uCol*colF*.97); t=max(t,uBraise*.66*ss(.30,.02,u)*(.75+.5*lent)); // le col refroidit seul ; au repos, le fond épais garde la dernière braise
    float op=1.-exp(-lg*(3.2+8.*max(t,0.))); op=max(op,opd)*ss(.03,.30,t); vec3 em=braise(t)*(1.+hd)*(.50+.75*min(1.,lg*3.6)); col=mix(col,em,op); col+=braise(t*.9)*.035; hd=0.; }
  { float li=vY-(uHaut-.25),lb=.006*sin(ab*3.+1.); col*=1.-.92*uFil*ss(.022,.010,abs(li+lb)); col+=vec3(1.35,1.45,1.40)*uFil*uFil*(.8+.35*sin(uT*9.))*ss(.016,.003,abs(li+lb-.026)); col+=vec3(.10,.16,.17)*uFil*ss(.16,.0,abs(li)); } // la ligne de coupe
  col+=vif*(1.+4.*uFlash)*(vec3(.55,.62,.62)+min(env(reflect(-V,normalize(n+vec3(sin(ab*31.),1.5,cos(ab*27.)))),1.),vec3(4.))*.9);
  if(uLitF>.004)col+=(pow(uTeinte,vec3(.6))*.75+.18)*uLitF*exp(-pow((u-uLitU)*8.,2.)); // toucher la signature allume l'anneau soufflé à cet instant
  // Reflets des deux faces de la paroi
  float F=.04+.96*pow(rasant,5.); vec3 r=reflect(-V,n); 
  vec3 n2=normalize(n+(on-.47)*.14*vec3(1.,-1.,.6)); float F2=.035+.55*pow(rasant,5.);
  vec3 ref=min(env(r,uMat)*F,vec3(3.4))+min(env(reflect(-V,n2),1.4)*F2,vec3(1.8))*pow(uTeinte,vec3(lg*uDens*6.))*.75;
  #ifndef FACE
    ref*=.72;
  #endif
  #ifdef FACE
    float clr=ss(.6,.78,min(uTeinte.r,min(uTeinte.g,uTeinte.b))); col*=1.-(uJour*.50+uTh*.34)*(1.-min(1.,uChaud)*.9)*ss(mix(.66,.50,clr),.97,rasant)*(1.-uTeinte*.35*(1.-clr))*(1.+.35*clr); // liseré sombre : il détache le verre du fond clair
    col=mix(col,vec3(.10,.17,.19),clr*(1.-min(1.,uChaud))*(uJour*1.25+uTh*.52*(1.-.6*uAube))*(ss(mix(.34,.64,ss(0.,.85,u))+(on-.47)*.16,mix(.80,.92,u),rasant)*mix(1.18,.62,ss(.1,.95,u))*(1.-.40*ss(.92,1.,rasant)))+clr*uJour*.30*ss(.10,.0,u)); // le cristal, comme au studio : volets noirs, puis un filet clair au bord
  #endif
  col+=ref*(1.-min(1.,uChaud)*.45*ss(.55,.95,rasant))*(1.+1.5*min(1.,uChaud)*(1.-uJour)); // la peau du verre chaud est un miroir : néon, porte et four s'y lisent
  gl_FragColor=vec4(min(col,vec3(14.)),1.); }`;

const METAL_V = `varying vec3 vN,vP,vL; varying vec2 vUv; void main(){ vUv=uv; vL=position; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }`;
const METAL_F = COMMUN + ENV + `
varying vec3 vN,vP,vL; varying vec2 vUv; uniform vec3 uF0; uniform float uBout,uMat,uAcier; uniform sampler2D tMat;
void main(){ vec3 n=normalize(vN),V=normalize(cameraPosition-vP); float an=atan(vL.z,vL.x)/(2.*PI),g=texture2D(tMat,vec2(an*2.,vL.y*.55)).r,fil=texture2D(tMat,vec2(an*1.,vL.y*6.)).r; n=normalize(n+vec3((g-.47)*.10,(fil-.47)*.16*uAcier,(g-.47)*.10));
  float c=max(dot(n,V),0.),y=max(0.,-vL.y); vec3 f0=uF0; f0=mix(f0,f0*mix(vec3(.50,.48,.95),vec3(1.1,.80,.45),ss(.5,1.3,y)),uAcier*ss(1.7,.4,y)*.7); // acier bleui puis paille près du feu
  vec3 col=(f0+(1.-f0)*pow(1.-c,5.))*(min(env(reflect(-V,n),uMat),vec3(5.-2.8*uAcier))*.62+min(env(n,7.),vec3(1.2))*.22)*(.55+.8*g);
  col+=uAcier*(braise(uBout*.92*exp(-y*2.3)+(g-.47)*.08)*(.55+.45*c)*ss(1.1,.1,y)+vec3(.9,.27,.04)*f0*uBout*exp(-y*1.9)*(.25+.5*c)); gl_FragColor=vec4(col,1.); }`;
// Le marbre (à la canne) ou la plaque de graphite (au chalumeau) : la matière y attend, la paraison la ramasse en roulant.
const MARBRE_F = COMMUN + ENV + `varying vec3 vN,vP,vL; varying vec2 vUv; uniform sampler2D tMat; uniform float uDecor,uDecorF,uChaud; uniform vec3 uTeinte; uniform vec2 uMasse;
void main(){ vec3 n=normalize(vN),V=normalize(cameraPosition-vP); vec2 p=vP.xz; float g=texture2D(tMat,p*vec2(.12,1.5)).r,g2=texture2D(tMat,p*.7).r,haut=step(.5,n.y);
  vec3 c=mix(vec3(.050,.042,.040),vec3(.020,.021,.024),uGeste)*(.5+g)+min(env(reflect(-V,normalize(n+vec3((g2-.47)*.10,0.,(g-.47)*.16))),4.),vec3(2.5))*.13;
  vec2 e=vec2(max(abs(p.x-uMasse.x+.52)-.42,0.),p.y-uMasse.y); float d2=dot(e,e); vec3 lu=vec3(2.3,.70,.10)*exp(-d2*4.)*min(1.,uChaud),l=vec3(.34,.33,.32)+lu*.8; c+=lu*(.10+.22*g)*(.35+.65*haut);
  if(haut>.5){ vec2 q=p+vec2(.08,0.); float z=ss(.66,.60,abs(q.y))*ss(.50,.45,abs(q.x)+(g2-.47)*.06),reste=uDecorF*1.06;
    if(uDecor<.5){} else if(uDecor<1.5){ float k=floor(q.y/.078),f=abs(fract(q.y/.078)-.5)*.078,m=ss(.022,.018,f)*step(reste,h21(vec2(k,3.7)))*step(abs(q.x),.44+.05*h21(vec2(k,1.)))*step(abs(q.y),.62); c=mix(c,vec3(1.,.94,.82)*l*(1.15-f*f*1500.),m); }
    else if(uDecor<2.5){ for(int i=0;i<2;i++){ vec4 a=texture2D(tMat,p*(i==0?1.05:1.9)+float(i)*.31); float id=fract(a.b*7.31),r=.20+.13*id,m=ss(r+.03,r-.03,a.g)*step(reste,fract(a.b*13.7))*z; vec3 ct=id<.55?vec3(1.,.96,.87):id<.80?uTeinte*.9+.06:vec3(1.,.70,.30); c*=1.-.5*z*ss(r+.18,r,a.g)*step(reste,fract(a.b*13.7)); c=mix(c,ct*l*(1.25-a.g*2.2),m); } }
    else if(uDecor<3.5){ vec2 k=fract(q/.105)-.5; float d=length(k); c*=1.-.6*z*ss(.42,.2,d); c+=z*(l*1.6*ss(.17,.05,length(k+vec2(.03,.05)))+vec3(.10)*ss(.24,.18,d)); }
    else { float b=texture2D(tMat,p*1.7).r,k=texture2D(tMat,p*.55+.2).r,bo=max(abs(q.x)-.50,abs(q.y)-.58)+(b-.47)*.10,m=ss(.01,-.01,bo)*ss(-.03,.03,k+(b-.47)*.4-.12-reste*.62); vec3 nm=normalize(n+vec3(b-.47,0.,texture2D(tMat,p.yx*2.3).r-.47)*1.1),f0=uDecor<4.5?vec3(1.,.66,.20):vec3(.90,.92,.94); c=mix(c,f0*(min(env(reflect(-V,nm),3.),vec3(3.))*1.15+l*(.55+1.5*b)),m); }
    c*=(1.-.42*exp(-d2*13.))*(1.-.86*exp(-d2*150.)); c+=vec3(1.5,.40,.05)*min(1.,uChaud)*.16*exp(-pow((sqrt(d2)-.19)*9.,2.)); } // l'appui : une ombre courte et noire, puis la lueur du verre
  gl_FragColor=vec4(c,1.); }`;
// Le coup sec : une poignée d'éclats de verre, qui tournent, brillent et tombent.
const ECLATS_V = `attribute vec4 aB; uniform float uEcl,uDpr; uniform vec3 uOri; varying float vA,vR; void main(){ float t=uEcl,an=aB.x*6.2832,v=.55+1.1*aB.y; vec3 p=uOri+vec3(cos(an)*v*t,(.35+1.3*aB.z)*t-2.6*t*t,sin(an)*v*t+.25*t); vR=aB.w*6.28+t*(5.+9.*aB.x); vA=smoothstep(0.,.02,t)*smoothstep(1.05,.55,t)*(.55+.45*sin(t*31.+aB.w*40.)); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=uDpr*(13.+22.*aB.y*aB.w)*5./-m.z; }`;
const ECLATS_F = `precision highp float; varying float vA,vR; void main(){ vec2 p=gl_PointCoord-.5; p=mat2(cos(vR),-sin(vR),sin(vR),cos(vR))*p; p.x*=1.9; float d=max(p.y*.5+abs(p.x)*.87,-p.y)-.20,a=smoothstep(.02,-.02,d); gl_FragColor=vec4((vec3(.55,.62,.62)+vec3(4.,3.2,2.2)*smoothstep(-.09,-.0,d))*a*vA,1.); }`;
const FLAMME_V = `uniform float uTailleF; varying vec2 vUv; void main(){ vUv=uv; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy*uTailleF; gl_Position=projectionMatrix*c; }`;
const FLAMME_F = COMMUN + `varying vec2 vUv; uniform float uLampe,uType; 
void main(){ vec2 p=vUv*2.-1.; vec3 c; if(uType<1.5){ p.x+=.05*sin(uT*5.+p.y*3.)*(p.y+.6); float y=(p.y+.52)/.85,w=.17*sqrt(max(0.,y))*(1.-ss(.25,1.,y))*1.9; float f=ss(w,w*.35,abs(p.x))*step(0.,y)*ss(1.02,.8,y); c=mix(vec3(4.,1.5,.25),vec3(5.,3.6,1.7),ss(.9,.2,y))*f; c+=vec3(1.2,.55,.14)*.55*exp(-dot(p,p)*5.); }
  else { float d=length(p); c=vec3(5.,3.9,2.4)*ss(.30,.22,d)+vec3(1.6,.95,.42)*.7*exp(-d*d*6.); } gl_FragColor=vec4(c*uLampe*ss(1.,.6,length(p)),1.); }`;
// Verre plein ou tube : bélière, tube du chalumeau. Réfraction simple, arêtes vives, bout incandescent.
const BAGUETTE_F = COMMUN + ENV + `varying vec3 vN,vP,vL; varying vec2 vUv; uniform sampler2D tFond; uniform vec2 uTaille; uniform vec3 uTeinte; uniform float uDens,uCreux,uBoutB;
void main(){ vec3 n=normalize(vN),V=normalize(cameraPosition-vP),nv=mat3(viewMatrix)*n; float c=clamp(dot(n,V),0.,1.),ra=1.-c; vec2 uv=clamp(gl_FragCoord.xy/uTaille-nv.xy*vec2(uTaille.y/uTaille.x,1.)*mix(.030,.012,uCreux),.002,.998);
  vec3 col=texture2D(tFond,uv).rgb*mix(pow(uTeinte,vec3(uDens*.75)),vec3(.90,.97,.97),uCreux); float bord=ss(.30,.48,ra)*ss(.80,.60,ra); col*=1.-.38*bord*mix(.6,1.,uCreux); col=mix(col,min(env(refract(-V,n,.7),3.),vec3(1.2))*.7,ss(.55,1.,ra)*.5);
  col+=min(env(reflect(-V,n),.8)*(.045+.95*pow(ra,5.)),vec3(3.))+min(env(reflect(-V,normalize(n*vec3(-1.,1.,1.))),2.)*.03,vec3(.8));
  float t=uBoutB*mix(1.,exp(vL.y*2.6),uCreux); float op=ss(.10,.55,t)*.9; col=mix(col,braise(t*.95)*(.6+.5*c),op); gl_FragColor=vec4(col,1.); }`;
// La flamme du chalumeau : dards bleu-blanc au ras du bec, panache bleu, queue orangée quand elle enveloppe le verre.
const DARD_V = `uniform vec3 uBec,uAxe; uniform float uLong,uLarg; varying vec2 vUv; void main(){ vUv=uv; vec4 b=viewMatrix*vec4(uBec+uAxe*uLong*uv.y,1.); vec3 a=mat3(viewMatrix)*uAxe; b.xyz+=normalize(cross(a,b.xyz))*position.x*uLarg; gl_Position=projectionMatrix*b; }`;
const DARD_F = COMMUN + `varying vec2 vUv; uniform sampler2D tMat; uniform float uContact,uAvant,uVif,uRayon,uLarg,uLong;
void main(){ float y=vUv.y,x=vUv.x*2.-1.; vec2 q=vec2(x*uLarg,y*uLong-1.029); float tr=texture2D(tMat,vec2(x*.22+.13,y*.55-uT*1.7)).r-.47,tf=texture2D(tMat,vec2(x*.6+.5,y*1.1-uT*2.6)).r-.47; x+=tr*.42*y*(.4+uContact);
  float w=.13+.30*ss(0.,.55,y)+.34*uContact*ss(.34,.70,y),pan=exp(-x*x/(w*w)*1.7)*ss(1.,.28,y+tr*.75)*ss(0.,.03,y); vec3 c=vec3(.055,.17,.80)*pan*.95;
  c+=vec3(.16,.50,1.9)*exp(-x*x/.011)*ss(.62,.06,y+tf*.25)*.75;
  for(int i=0;i<5;i++){ float k=float(i)-2.,l=.155-.016*abs(k)+.012*tf,h=y/l,d=abs(x-k*.046*(1.+y)); c+=vec3(1.5,3.0,5.4)*ss(.026*(1.-h)+.004,.0,d)*step(h,1.)*(.55+.45*h); }
  c+=vec3(2.5,.86,.12)*uContact*exp(-x*x/(w*w)*1.5)*ss(.40,.68,y+tf*.2)*ss(1.02,.62,y+tr*.9)*(.65+1.3*max(0.,tf+.25));
  // la rencontre : le dard porte jusqu'à la surface du verre, s'y écrase, puis la flamme s'enroule autour et se rejoint derrière
  float rr=length(q),co=-q.y/max(rr,.001),s=rr-uRayon+tf*.07,ep=.075+.085*(1.-co),av=ss(.0,.35,co);
  vec3 lien=vec3(1.7,2.2,3.2)*exp(-q.x*q.x/.012)*ss(-.05,.02,s)*av*ss(.10,.30,y)*.9;
  lien+=vec3(1.5,2.1,3.2)*exp(-q.x*q.x/(.05+.10*uRayon*uRayon))*exp(-s*s/.0035)*av;
  lien+=mix(vec3(2.3,.74,.10),vec3(1.1,1.2,2.2),ss(.75,1.,co))*ss(-.09,.01,s)*exp(-max(s,0.)*max(s,0.)/(ep*ep))*ss(-1.15,.55,co)*(.6+1.1*max(0.,tf+.3));
  c*=mix(1.,.62*ss(.26,.44,y),uAvant); c+=lien*uContact*mix(.55,.75,uAvant);
  c*=uVif*ss(1.,.8,abs(vUv.x*2.-1.)); gl_FragColor=vec4(c,1.); }`;
const BRAISES_V = `attribute vec4 aB; uniform float uT,uDpr,uForce,uTh; varying float vA,vF; void main(){ float t=fract(aB.w+uT*(.03+.07*aB.z)*(1.-uTh*.8)),pres=step(.86,aB.z); vec3 p=vec3(aB.x*3.2+.35*sin(uT*.7+aB.w*40.)*t+.12*sin(uT*2.3+aB.w*90.),-1.+t*5.4,mix(-4.6+aB.y*4.,3.6,pres)); vF=pres; vA=sin(t*3.1416)*uForce*(.45+.55*sin(uT*(2.+aB.z*7.)+aB.w*60.))*mix(1.,.16,pres); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=uDpr*mix(1.3+aB.z*2.6,13.,pres)*8./-m.z; }`;
const BRAISES_F = `precision highp float; uniform float uTh; varying float vA,vF; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(mix(vec3(3.4,1.05,.18),vec3(.55,.62,.60),uTh)*mix(smoothstep(.5,.0,d),smoothstep(.5,.42,d)*(.6+.8*d),vF)*vA,1.); }`;
// Flou d'objectif : disque de points en spirale, pondéré par la lumière. L'air chaud fait trembler l'image.
const OBJECTIF = COMMUN + `varying vec2 vUv; uniform sampler2D tFond,tMat; uniform float uFlou,uBrume,uAsp,uQ;
void main(){ vec2 uv=vUv; if(uBrume>.001){ float k=uBrume*ss(.0,.35,vUv.y); uv+=k*.0085*(vec2(texture2D(tMat,vec2(vUv.x*.9*uAsp,vUv.y*.55-uT*.14)).r,texture2D(tMat,vec2(vUv.x*.8*uAsp+.4,vUv.y*.6-uT*.19)).r)-.47); }
  vec3 c=vec3(0.); float s=0.; int nb=uQ>2.5?40:uQ>.5?26:14; float tour=h21(gl_FragCoord.xy)*.9; for(int i=0;i<40;i++){ if(i>=nb)break; float k=(float(i)+.5)/float(nb),a=float(i)*2.39996+tour; vec3 x=min(texture2D(tFond,clamp(uv+vec2(cos(a)/uAsp,sin(a))*sqrt(k)*uFlou,.001,.999)).rgb,vec3(7.)); float w=.35+max(x.r,x.b); c+=x*w; s+=w; } gl_FragColor=vec4(c/s,1.); }`;
const COPIE = 'precision highp float; varying vec2 vUv; uniform sampler2D tFond; void main(){ gl_FragColor=texture2D(tFond,vUv); }';
const CLAIR = 'precision highp float; varying vec2 vUv; uniform sampler2D tFond; uniform vec2 uPas; uniform float uSeuil; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.); c+=min(texture2D(tFond,vUv+o*uPas).rgb,vec3(6.)); } c*=.25; float m=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(uSeuil,uSeuil+.9,m),1.); }';
const FLOU = 'precision highp float; varying vec2 vUv; uniform sampler2D tFond; uniform vec2 uPas; void main(){ vec3 c=texture2D(tFond,vUv).rgb*.2042; c+=(texture2D(tFond,vUv+uPas*1.4).rgb+texture2D(tFond,vUv-uPas*1.4).rgb)*.3034; c+=(texture2D(tFond,vUv+uPas*3.3).rgb+texture2D(tFond,vUv-uPas*3.3).rgb)*.0945; gl_FragColor=vec4(c,1.); }';
const FINAL = COMMUN + `varying vec2 vUv; uniform sampler2D tFond,tHalo; uniform float uHalo,uVoile,uNoir;
void main(){ vec3 c=texture2D(tFond,vUv).rgb+texture2D(tHalo,vUv).rgb*uHalo; 
  vec2 p=vUv-.5; c*=1.-(1.-uJour)*min(.9,1.35*dot(p,p)+1.1*dot(p,p)*dot(p,p));
  float m=max(c.r,max(c.g,c.b)),k=m>.76?.76+.24*(1.-exp(-(m-.76)/.62)):m; c*=k/max(m,1e-4); c=mix(c,vec3(k),ss(1.6,7.,m)*.75); // les tons clairs restent exacts, les éclats s'arrondissent
  c*=1.-uNoir; c=mix(c,vec3(1.),uVoile); c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c+(h21(gl_FragCoord.xy+fract(uT)*61.)-.5)*mix(.026,.010,uJour),1.); }`;

const NIVEAUX = [{ dpr: .8, ms: 0, halo: 0 }, { dpr: 1.1, ms: 0, halo: 1 }, { dpr: 1.5, ms: 4, halo: 1 }, { dpr: 2, ms: 4, halo: 1 }];

export class SceneVerre {
  constructor(canvas, o = {}) {
    this.canvas = canvas; this.o = o; this.calme = !!o.calme;
    const r = this.r = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    r.autoClear = false; const gl = r.getContext(); this.hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? HalfFloatType : UnsignedByteType;
    // État visé et état affiché ; chaque valeur glisse de l'un vers l'autre.
    this.piece = { forme: 0, couleur: 0, decor: 0, g: 1, ouv: 1, emp: [4, 4, 4, 4, 4, 4] };
    this.vise = { jour: 1, chaud: 0, canne: 0, pose: 1, fini: 1, tangage: .2, zoom: 1, dx: 0, dy: 0, cadre: 1, tour: .25, feu: 1, loin: 0, az: 0, th: 0, masse: 1, pont: 0, tourne: 0, noir: 0, serre: 0, froid: 0, fil: 0, bris: 0, couche: 0, gros: 0, pince: 0, soir: 0, aube: 0, profil: 0, ecart: 0 };
    this.prise = 1; this.sem = [0, 0]; this.choc = 0; this.ecl = 9; this.reste = 0; this.braise = 0; this.lit = 0; this.litU = .5; this.a = { ...this.vise }; this.vit = {}; this.lacet = .6; this.elan = 0; this.lueur = 0; this.voile = 0; this.mou = 0; this.t = 0; this.apparait = 1; this.rythme = {};
    this.niveau = o.niveau ?? (innerWidth < 800 ? 3 : 2); this.fixe = o.niveau !== undefined; this.plafond = 3; this.mesures = []; this.encours = [];
    this.profA = new Float32Array(NPOINTS * 4); this.profB = new Float32Array(NPOINTS * 4); this.prof = new Float32Array(NPOINTS * 4); this.morph = 1;
    this.teinte = new Vector3(...COULEURS[0].c); this.dens = 1; this.decorVu = 0; this.decorF = 0;
    this.construire(); this.redimensionner();
  }
  construire() {
    const U = this.U = { uT: { value: 0 }, uJour: { value: 1 }, uTh: { value: 0 }, uQ: { value: 2 }, uOrg: { value: 0 }, uGonf: { value: 0 }, uFlou: { value: 0 }, uBrume: { value: 0 }, uAsp: { value: 1 }, tTh: { value: null }, tMat: { value: null }, tNuit: { value: null }, tJour: { value: null }, tSil: { value: null }, tProfil: { value: null }, tFond: { value: null }, tHalo: { value: null }, uTeinte: { value: this.teinte }, uDens: { value: 1 }, uEp: { value: .04 }, uChaud: { value: 0 }, uLampe: { value: 0 }, uLampePos: { value: new Vector3() }, uDecor: { value: 0 }, uDecorF: { value: 0 }, uBasOuv: { value: 0 }, uMat: { value: .4 }, uTaille: { value: new Vector2() }, uHaut: { value: 1 }, uMou: { value: new Vector2() }, uInv: { value: new Matrix4() }, uCam: { value: new Vector3() }, uOmbre: { value: 1 }, uH: { value: 1 }, uPied: { value: 0 }, uLueur: { value: 0 }, uFeu: { value: 1 }, uCentre: { value: new Vector2() }, uBout: { value: 0 }, uPas: { value: new Vector2() }, uSeuil: { value: 1 }, uHalo: { value: 1 }, uVoile: { value: 0 }, uNoir: { value: 0 }, uCaus: { value: 0 }, uBal: { value: 0 }, uGeste: { value: 0 }, uAube: { value: 0 }, uFlash: { value: 0 }, uRond: { value: 0 }, uContact: { value: 0 }, uVif: { value: 0 }, uBoutB: { value: 0 }, uDpr: { value: 1 }, uForce: { value: 1 }, uSoir: { value: 0 }, uPh: { value: 0 }, uFait: { value: 0 }, uSem: { value: new Vector2() }, uEtir: { value: 1 }, uCol: { value: 0 }, uFil: { value: 0 }, uBris: { value: 0 }, uBraise: { value: 0 }, uLitF: { value: 0 }, uLitU: { value: .5 }, uMasse: { value: new Vector2() }, uEcl: { value: 9 }, uOri: { value: new Vector3() } };
    const mat = (v, f, o = {}, u = {}) => new ShaderMaterial({ uniforms: { ...U, ...u }, vertexShader: v, fragmentShader: f, ...o });
    this.ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new Mesh(new PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sQuad = new Scene(); this.sQuad.add(this.quad);
    const pl = f => mat(PLEIN, f, { depthTest: false, depthWrite: false });
    this.m = { lieu: pl(LIEU), copie: pl(COPIE), clair: pl(CLAIR), flou: pl(FLOU), objectif: pl(OBJECTIF), final: pl(FINAL) };
    // Textures d'atelier
    const cuire = (f, w, h, jour, type, rep) => { const rt = new WebGLRenderTarget(w, h, { type, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: rep ? RepeatWrapping : undefined }); U.uJour.value = jour === 1 ? 1 : 0; U.uTh.value = jour === 2 ? 1 : 0; U.uGeste.value = jour === 3 ? 1 : 0; const m = pl(f); this.passe(m, rt); m.dispose(); return rt; };
    this.rtFixes = [cuire(MATIERE, 1024, 1024, 0, UnsignedByteType, 1), cuire(STUDIO, 1024, 512, 0, this.hdr), cuire(STUDIO, 1024, 512, 1, this.hdr), cuire(STUDIO, 1024, 512, 2, this.hdr), cuire(STUDIO, 1024, 512, 3, this.hdr)];
    U.tMat.value = this.rtFixes[0].texture; U.tNuit.value = this.rtFixes[1].texture; U.tJour.value = this.rtFixes[2].texture; U.tTh.value = this.rtFixes[3].texture; U.tMat.value.anisotropy = 4;
    this.texProf = new DataTexture(this.prof, NPOINTS, 1, RGBAFormat, FloatType); this.texProf.minFilter = this.texProf.magFilter = NearestFilter; U.tProfil.value = this.texProf;
    this.sil = new Uint8Array(64 * 4); this.texSil = new DataTexture(this.sil, 64, 1, RGBAFormat, UnsignedByteType); this.texSil.minFilter = this.texSil.magFilter = LinearFilter; U.tSil.value = this.texSil;
    // Le verre : une grille (profil x tour) que la carte graphique plie selon le profil.
    const paroi = (idx, us) => { const g = new BufferGeometry(), n = idx.length, p = new Float32Array(n * (TOUR + 1) * 3), q = new Float32Array(n * (TOUR + 1) * 2), I = []; let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j <= TOUR; j++, k++) { p[k * 3] = j / TOUR * Math.PI * 2; q[k * 2] = idx[i]; q[k * 2 + 1] = us[i]; if (i < n - 1 && j < TOUR) { const a = k, b = k + TOUR + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } } g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('aP', new BufferAttribute(q, 2)); g.setIndex(I); return g; };
    const suite = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), D = N + NL, fin = D + NI - 1;
    const u = i => i < N ? i / (N - 1) : i < D ? 1 : i <= fin ? 1 - (i - D) / (NI - 1) : 0;
    this.gPiece = new Group(); this.gPiece.matrixAutoUpdate = false;
    const fermeture = [...suite(fin, NPOINTS - 1), 0], ext = suite(0, D), inte = suite(D - 1, fin);
    const verre = def => mat(VERRE_V, VERRE_F, { side: FrontSide, defines: def });
    this.mFace = verre({ FACE: 1 }); this.mFond = verre({});
    this.face = [new Mesh(paroi(ext, ext.map(u)), this.mFace), new Mesh(paroi(fermeture, fermeture.map(() => 0)), this.mFace)]; this.dos = new Mesh(paroi(inte, inte.map(u)), this.mFond);
    this.sFace = new Scene(); this.sDos = new Scene(); for (const m of [...this.face, this.dos]) { m.frustumCulled = false; m.matrixAutoUpdate = false; } this.sFace.add(...this.face); this.sDos.add(this.dos);
    // Objets opaques : canne, cordon, douille, bougie
    this.sA = new Scene(); const metal = (f0, mt, ac = 0) => mat(METAL_V, METAL_F, {}, { uF0: { value: new Vector3(...f0) }, uMat: { value: mt }, uAcier: { value: ac } }), acier = metal([.56, .54, .52], 2.2, 1), laiton = metal([.86, .60, .24], 2.6), noir = metal([.035, .03, .028], 5), cire = metal([.80, .74, .62], 7);
    const cyl = (a, b, h, m, s = 40) => { const x = new Mesh(new CylinderGeometry(a, b, h, s, 1), m); this.sA.add(x); return x; };
    // La canne, tournée d'une pièce : lèvre, mors renflé, tube, manchon. Origine au bout chaud, axe vers le bas.
    const tourner = (pts, m, S = 48, sc = this.sA) => { const n = pts.length, g = new BufferGeometry(), p = [], no = [], uv = [], I = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nr = (a[1] - b[1]) / l, ny = (b[0] - a[0]) / l; for (let j = 0; j <= S; j++) { const w = j / S * Math.PI * 2; p.push(pts[i][0] * Math.cos(w), pts[i][1], pts[i][0] * Math.sin(w)); no.push(nr * Math.cos(w), ny, nr * Math.sin(w)); uv.push(j / S, i / n); if (i < n - 1 && j < S) { const k = i * (S + 1) + j; I.push(k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1); } } } g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(no), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(I); const x = new Mesh(g, m); x.frustumCulled = false; x.matrixAutoUpdate = false; m.side = DoubleSide; sc.add(x); return x; };
    // Un tore ou un tuyau : une section ronde le long d'un tracé plan.
    const tuyau = (P, ray, m, boucle, sc = this.sA, S = 18) => { const n = P.length, g = new BufferGeometry(), p = [], no = [], uv = [], I = []; for (let i = 0; i < n; i++) { const a = P[boucle ? (i + n - 2) % (n - 1) : Math.max(0, i - 1)], b = P[boucle ? (i + 1) % (n - 1) : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / l, v = (b[0] - a[0]) / l; for (let j = 0; j <= S; j++) { const w = j / S * Math.PI * 2, c = Math.cos(w), s = Math.sin(w); p.push(P[i][0] + u * c * ray, P[i][1] + v * c * ray, (P[i][2] || 0) + s * ray); no.push(u * c, v * c, s); uv.push(i / n, j / S); if (i < n - 1 && j < S) { const k = i * (S + 1) + j; I.push(k, k + S + 1, k + 1, k + 1, k + S + 1, k + S + 2); } } } g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(no), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(I); const x = new Mesh(g, m); m.side = DoubleSide; x.frustumCulled = false; x.matrixAutoUpdate = false; sc.add(x); return x; };
    const cercle = (rx, ry, y0, n = 40) => Array.from({ length: n + 1 }, (_, i) => [rx * Math.cos(i / n * 6.2831853), y0 + ry * Math.sin(i / n * 6.2831853)]);
    // La bélière : une goutte de verre posée sur le col, étirée puis refermée en anneau ; un fil de lin la traverse.
    const plein = creux => mat(METAL_V, BAGUETTE_F, {}, { uCreux: { value: creux } }), mAnse = plein(0);
    this.anse = [tourner([[.001, .050], [.044, .046], [.074, .024], [.090, -.006], [.095, -.034]], mAnse, 32, this.sFace), tuyau(cercle(.086, .098, .136), .031, mAnse, true, this.sFace)];
    this.fil = tuyau(cercle(.020, .27, .285, 48), .0075, metal([.42, .33, .22], 7), true);
    // Le tube de verre soufflé, puis le chalumeau : bec percé, corps, pied, deux tuyaux.
    this.tube = tourner([[.050, .03], [.084, .0], [.074, -.10], [.066, -.24], [.066, -9]], plein(1), 40, this.sFace);
    // Le pontil d'acier (à la canne) ou la baguette de verre (au chalumeau), et la pastille de verre chaud qui les colle au fond.
    this.baguette = tourner([[.001, .0], [.050, -.004], [.050, -9]], this.tube.material, 32, this.sFace); this.pontil = tourner([[.001, -.03], [.052, -.03], [.056, -.06], [.046, -.12], [.046, -9]], acier);
    this.pastille = tourner([[.001, .012], [.085, .012], [.098, -.012], [.086, -.045], [.052, -.085]], mAnse, 32, this.sFace);
    // L'anneau de verre resté sur la canne après le coup sec, les pinces qui ouvrent le col, la table où la paraison roule.
    this.anneau = tourner([[.066, -.02], [.108, -.02], [.116, .012], [.106, .034], [.112, .050], [.094, .044], [.078, .058], [.070, .02]], mAnse, 32, this.sFace);
    const lame = [[0, 0], [.055, -.004], [.105, -.03], [.142, -.08], [.155, -.15], [.146, -.24], [.120, -.40], [.098, -.58], [.080, -.76], [.052, -.94], [.020, -1.12], [0, -1.30]], pin = metal([.60, .58, .55], 2.2);
    this.pinces = [0, 1].map(() => tuyau(lame, .026, pin, false, this.sFace)); this.pinces.push(tourner([[.001, .045], [.030, .040], [.046, .018], [.046, -.018], [.030, -.040], [.001, -.045]], metal([.86, .60, .24], 2.6), 20, this.sFace)); // un seul outil : deux lames plates, un ressort en U, une bague de laiton où elles s'articulent
    const mMarbre = mat(METAL_V, MARBRE_F, { side: DoubleSide }); this.table = [new Mesh(new PlaneGeometry(2.7, 1.75), mMarbre), new Mesh(new PlaneGeometry(2.7, .13), mMarbre)]; for (const x of this.table) { x.frustumCulled = false; x.matrixAutoUpdate = false; this.sA.add(x); }
    { const b = new Float32Array(11 * 4).map(() => Math.random()), g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(33), 3)); g.setAttribute('aB', new BufferAttribute(b, 4)); this.eclats = new Points(g, mat(ECLATS_V, ECLATS_F, { blending: AdditiveBlending, transparent: true, depthWrite: false, depthTest: false })); this.eclats.frustumCulled = false; this.sFace.add(this.eclats); }
    const L1 = Math.hypot(.46, 1), axe = this.axe = new Vector3(-.46 / L1, 1 / L1, 0), bec = this.bec = new Vector3(FOYER[0] + .43, FOYER[1] - .935, FOYER[2]); const penche = new Matrix4().makeTranslation(bec.x, bec.y, bec.z).multiply(new Matrix4().makeRotationZ(Math.atan2(.46, 1)));
    const inox = metal([.60, .59, .57], 2.4), cuivre = metal([.88, .58, .26], 2.6); this.bruleur = [tourner([[.001, -.004], [.098, -.004], [.108, .0], [.120, -.012], [.124, -.05], [.124, -.17], [.112, -.19]], cuivre), tourner([[.112, -.17], [.092, -.20], [.092, -.46], [.120, -.48], [.120, -.60], [.085, -.63], [.085, -.80]], inox)]; this.bruleur.forEach(x => x.matrix.copy(penche));
    const pied = tourner([[.001, .10], [.06, .10], [.07, .05], [.26, .035], [.28, .0], [.28, -.03]], noir); pied.matrix.makeTranslation(bec.x + .24, -1.05, bec.z); this.bruleur.push(pied);
    const cable = (x0, y0, dz) => Array.from({ length: 26 }, (_, i) => { const t = i / 25; return [x0 + t * 3.2, y0 + (-1.02 - y0) * Math.min(1, t * 3) ** .6 + .03 * Math.sin(t * 9), dz * t]; });
    [[.0, metal([.42, .05, .04], 6)], [.10, metal([.05, .13, .42], 6)]].forEach(([d, m]) => { const x = tuyau(cable(bec.x + .30 + d * .3, bec.y - .62 - d, .5 + d * 4), .030, m); x.matrix.makeTranslation(0, 0, bec.z); this.bruleur.push(x); });
    const dard = (av, sc) => { const x = new Mesh(new PlaneGeometry(2, 1, 1, 1), mat(DARD_V, DARD_F, { blending: AdditiveBlending, transparent: true, depthWrite: false, depthTest: !av, side: DoubleSide }, { uBec: { value: bec }, uAxe: { value: axe }, uLong: { value: 2.15 }, uLarg: { value: .72 }, uRayon: { value: .3 }, uAvant: { value: av } })); x.frustumCulled = false; sc.add(x); return x; };
    this.dards = [dard(0, this.sA), dard(1, this.sFace)];
    this.canne = tourner([[.045, 0], [.072, .0], [.088, -.018], [.092, -.05], [.092, -.42], [.086, -.47], [.070, -.52], [.066, -.56], [.066, -1.9], [.076, -1.93], [.080, -1.96], [.080, -2.02], [.076, -2.05], [.066, -2.08], [.066, -4.4], [.10, -4.45], [.10, -9.5]], acier); this.cordon = cyl(.012, .012, 9, noir, 10); this.douille = cyl(.095, .13, .22, laiton); this.bougie = cyl(.17, .17, .24, cire);
    this.flamme = new Mesh(new PlaneGeometry(2, 2), mat(FLAMME_V, FLAMME_F, { blending: AdditiveBlending, transparent: true, depthWrite: false, side: DoubleSide }, { uTailleF: { value: .42 }, uType: { value: 1 } })); this.flamme.frustumCulled = false; this.sA.add(this.flamme);
    const nb = 96, b = new Float32Array(nb * 4).map((_, i) => i % 4 < 2 ? Math.random() * 2 - 1 : Math.random()), gb = new BufferGeometry(); gb.setAttribute('position', new BufferAttribute(new Float32Array(nb * 3), 3)); gb.setAttribute('aB', new BufferAttribute(b, 4));
    this.braises = new Points(gb, mat(BRAISES_V, BRAISES_F, { blending: AdditiveBlending, transparent: true, depthWrite: false })); this.braises.frustumCulled = false; this.sA.add(this.braises);
    this.cam = new PerspectiveCamera(26, 1, .1, 60);
    this.geler();
  }
  passe(m, rt) { this.quad.material = m; this.r.setRenderTarget(rt); this.r.render(this.sQuad, this.ortho); }
  cibles(w, h, ms) {
    this.rts?.forEach(t => t.dispose()); const c = (a, b, o = {}) => new WebGLRenderTarget(Math.max(2, Math.round(a)), Math.max(2, Math.round(b)), { type: this.hdr, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, ...o });
    this.rts = [c(w / 2, h / 2), c(w, h, { depthBuffer: true, samples: ms }), c(w, h, { depthBuffer: true }), c(w, h, { depthBuffer: true, samples: ms }), c(w / 4, h / 4), c(w / 4, h / 4), c(w / 10, h / 10), c(w / 10, h / 10), c(w / 2, h / 2)];
  }
  // Netteté maximale sur les plans posés (composer, fiche) ; un cran plus léger devant le feu, où tout bouge.
  get qualite() { return this.fixe || this.enPhoto ? this.niveau : Math.min(this.niveau, this.plafond); }
  redimensionner(w = this.canvas.clientWidth, h = this.canvas.clientHeight, dpr) {
    if (!w || !h) return; const q = this.qualite, n = NIVEAUX[q]; dpr = dpr || Math.min(n.dpr, Math.max(1, devicePixelRatio) * (q ? 1 : .8), Math.sqrt(2.6e6 / (w * h)));
    const cle = [w, h, dpr, n.ms, q].join(); if (cle === this.cle) return; this.cle = cle;
    this.w = w; this.h = h; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.U.uDpr.value = dpr; const W = Math.round(w * dpr), H = Math.round(h * dpr); this.U.uTaille.value.set(W, H); this.cibles(W, H, n.ms);
    if (this.id && !this.enPhoto) this.image(0); // changer de taille vide le canvas : on redessine dans la foulée, sans image vide
  }
  // Changer la pièce : le profil se transforme en douceur, la teinte glisse, le décor se fond.
  changer(p, vite) { const f = p.forme !== undefined && p.forme !== this.piece.forme; if (f) { this.profA.set(this.prof); this.morph = vite || this.calme ? 1 : 0; } Object.assign(this.piece, p); if (vite) { this.teinte.set(...COULEURS[this.piece.couleur].c); this.dens = COULEURS[this.piece.couleur].d; this.decorVu = this.piece.decor; this.decorF = this.piece.decor ? 1 : 0; } }
  viser(o, vite) { if (o.jour === 0 && this.vise.jour) this.flam = undefined; /* le geste (canne ou chalumeau) se relit au départ : forme changée juste avant, appareil lent */ Object.assign(this.vise, o); if (vite) { Object.assign(this.a, o); this.vit = {}; this.flam = undefined; } } // vite : une coupe franche
  casser() { Object.assign(this.a, { bris: 1, fil: 0 }); Object.assign(this.vise, { bris: 1, fil: 0 }); this.ecl = 0; this.choc = this.calme ? 0 : 1; this.reste = 1; } // le coup sec
  geler() { // recalcule le profil et la silhouette de l'ombre
    const i = this.infos = profil(this.piece, this.profB); const m = this.morph >= 1 ? 1 : doux(0, 1, this.morph);
    if (m >= 1) this.prof.set(this.profB); else for (let k = 0; k < this.prof.length; k++) this.prof[k] = mix(this.profA[k], this.profB[k], m);
    let haut = 0; for (let k = 0; k < N; k++) haut = Math.max(haut, this.prof[k * 4 + 1]); this.haut = haut; this.texProf.needsUpdate = true;
    for (let k = 0, j = 0; k < 64; k++) { const y = k / 63 * haut; while (j < N - 2 && this.prof[(j + 1) * 4 + 1] < y) j++; const a = this.prof[j * 4 + 1], b = this.prof[(j + 1) * 4 + 1], t = Math.min(1, Math.max(0, (y - a) / (b - a || 1))); this.sil[k * 4] = Math.min(255, mix(this.prof[j * 4], this.prof[(j + 1) * 4], t) * 200); }
    this.texSil.needsUpdate = true; return i;
  }
  image(dt) { // avance d'un pas puis dessine
    dt = Math.min(dt, .3); this.t += dt; /* les suivis sont exponentiels, donc stables : la mise en scène garde l'heure réelle sur un appareil lent */ const a = this.a, v = this.vise, U = this.U, f = FORMES[this.piece.forme], rap = this.calme ? 14 : 1;
    if (this.morph < 1) this.morph = Math.min(1, this.morph + dt / .75);
    for (const k in v) a[k] = vers(a[k], v[k], dt, rap * ({ jour: 2.2, th: 3.4, az: 1.5, masse: 5, feu: 2, chaud: 2.4, canne: 5, pose: 2.6, fini: 4, dx: 4, dy: 4, cadre: 3, loin: 2.6, tangage: 5, pont: 2.6, tourne: 2.4, noir: v.noir ? 9 : 1.5, serre: 4, froid: 2.2, fil: 3, bris: 1.6, couche: 3.2, gros: 3, pince: 3, soir: 2, aube: v.aube ? 1.05 : 4, profil: 2.4, ecart: 7, ...this.rythme }[k] || 5));
    for (const k of ['jour', 'th']) if (Math.abs(a[k] - v[k]) < .004) a[k] = v[k];
    const c = COULEURS[this.piece.couleur]; this.teinte.lerp(new Vector3(...c.c), 1 - Math.exp(-dt * 6 * rap)); this.dens = vers(this.dens, c.d, dt, 6);
    if (this.decorVu !== this.piece.decor) { this.decorF -= dt * 5 * rap; if (this.decorF <= 0) { this.decorF = 0; this.decorVu = this.piece.decor; } } else this.decorF = Math.min(this.decorVu ? 1 : 0, this.decorF + dt * 1.5);
    this.lacet += dt * (this.calme ? 0 : a.tour) + this.elan * dt; this.elan *= Math.exp(-dt * 2.4); this.voile = Math.max(0, this.voile - dt * 1.6); this.choc *= Math.exp(-dt * 16); this.ecl += dt; this.lit = Math.max(0, this.lit - dt * .9); this.braise = a.chaud > this.braise ? a.chaud : vers(this.braise, a.chaud, dt, .55); if (a.jour > .5 || a.th > .5) { const e = this.piece.emp; this.sem = [e.reduce((s, v, i) => s + v * (i + 1) * 1.7, 0), e.reduce((s, v, i) => s + v * (7 - i) * 2.3, 0)]; }
    const inf = this.geler(), pend = f.pend ? 1 : 0, H = this.haut, pied = pend * .62, tip = -.18;
    // Placement : tête en bas sur la canne (pose 0), puis posée ou suspendue (pose 1).
    const pose = doux(0, 1, a.pose), yc = mix(tip + H / 2 - .05, pied + H / 2, pose), tourne = doux(0, 1, a.tourne), ang = (1 - Math.max(pose, tourne)) * Math.PI;
    const balance = pend && !this.calme ? Math.sin(this.t * .9) * .018 * pose : 0, trou = [-.55, 1.4], lo = doux(0, 1, a.loin);
    // Le geste : la canne s'incline et plonge au cœur du four, le verre tourne toujours.
    if (a.jour > .6 || this.flam === undefined) this.flam = !!f.flamme; const flam = this.flam, inc = 1.12 * lo; // le décor change quand la scène est au jour
    const co = doux(0, 1, a.couche), RT = .335, YT = -.72, roule = .42 * Math.sin(this.prise * Math.PI * 2 - .9); if (co > .5 && !this.calme) this.lacet += (roule - (this.roule ?? roule)) / RT; this.roule = roule; // la paraison couchée roule sans glisser
    const G = flam ? new Matrix4().makeTranslation((FOYER[0] - Math.sin(inc) * H * .5) * lo, mix(tip, FOYER[1] - Math.cos(inc) * H * .5, lo) + .22 * Math.sin(lo * Math.PI), FOYER[2] * lo).multiply(new Matrix4().makeRotationZ(-inc)).multiply(new Matrix4().makeTranslation(0, -tip, 0)) : new Matrix4().makeTranslation(trou[0] * lo, mix(tip, trou[1] - .25, lo) + .25 * Math.sin(lo * Math.PI), -6.1 * lo).multiply(new Matrix4().makeRotationX(-1.18 * lo)).multiply(new Matrix4().makeTranslation(0, -tip, 0));
    if (co > .001) G.premultiply(new Matrix4().makeTranslation(.52 * co, mix(tip, YT + RT, co) + .15 * Math.sin(co * Math.PI), roule * co).multiply(new Matrix4().makeRotationZ(co * Math.PI / 2)).multiply(new Matrix4().makeTranslation(0, -tip, 0)));
    // Le coup sec se lit de profil : canne, col et pontil sur une même diagonale. L'assemblage pivote autour du milieu de la pièce.
    const pf = doux(0, 1, a.profil), phi = -pf * (this.w > this.h ? 1.12 : .72), ax0 = tip + H * .42, incl = new Matrix4().makeTranslation(0, ax0, 0).multiply(new Matrix4().makeRotationZ(phi)).multiply(new Matrix4().makeTranslation(0, -ax0, 0)); if (pf > .001) G.premultiply(incl);
    const ms = Math.max(.001, a.masse), M = G.clone().multiply(new Matrix4().makeTranslation(0, tip * (1 - ms), 0)).multiply(new Matrix4().makeScale(ms, ms, ms)).multiply(new Matrix4().makeTranslation(0, yc + Math.sin(pose * Math.PI) * .35, 0)).multiply(new Matrix4().makeRotationZ(ang + balance)).multiply(new Matrix4().makeRotationY(this.lacet)).multiply(new Matrix4().makeTranslation(0, -H / 2, 0));
    for (const m of [...this.face, this.dos]) { m.matrix.copy(M); m.matrixWorldNeedsUpdate = true; }
    // Cadrage : la caméra garde toute la pièce visible, quel que soit l'écran.
    const Hf = mix(f.H, H, a.serre), Rf = mix(f.R, inf.rayon, a.serre), mini = mix(1.3, .2, a.serre), vie = this.calme ? 0 : 1 - a.jour, cible = new Vector3(0, mix(tip + Hf * .46, pied + Hf / 2 + pend * .06, pose), 0), tan = Math.tan(this.cam.fov * Math.PI / 360), asp = this.w / this.h;
    if (this.naitre) cible.y = this.vit.y; else { // la naissance rejouée : la caméra reste en place, la pièce grandit dans le cadre
    this.vit.hc = vers(this.vit.hc ?? Hf, Math.max(Hf + (pend && !f.lum ? .2 : 0), mini), dt, 4 * rap); this.vit.rc = vers(this.vit.rc ?? Rf, Rf, dt, 4 * rap); this.vit.y = vers(this.vit.y ?? cible.y, cible.y, dt, 5 * rap); cible.y = this.vit.y; }
    this.vit.z = vers(this.vit.z ?? (this.o.zone || 1), this.o.zone || 1, dt, 4 * rap); this.vit.zx = vers(this.vit.zx ?? (this.o.zoneX || 1), this.o.zoneX || 1, dt, 4 * rap);
    const zone = this.vit.z, lp = H / 2 + .55, cp = Math.cos(phi), sp = Math.abs(Math.sin(phi)), Dp = Math.max((lp * cp + inf.rayon * sp) / tan / zone, (lp * sp + inf.rayon * cp) / (tan * asp) / this.vit.zx) * 1.10, tg = a.tangage; let D = mix(Math.max(this.vit.hc / 2 / tan / zone, this.vit.rc / (tan * asp) / this.vit.zx) * 1.34 * a.cadre / a.zoom * mix(1, .56, doux(0, 1, a.gros)), Dp / a.zoom, pf);
    const az = a.az + vie * .022 * Math.sin(this.t * .37), te = tg + vie * .010 * Math.sin(this.t * .53 + 1); // caméra à l'épaule, à peine
    if (flam) { cible.x += FOYER[0] * .8 * lo; cible.y = mix(cible.y, FOYER[1], lo * .85); cible.z += FOYER[2] * .9 * lo; } else { cible.x += trou[0] * .8 * lo; cible.y = mix(cible.y, trou[1] - .1, lo * .8); cible.z -= 3.6 * lo; } // travelling vers la gueule du four
    if (co > .001) { cible.y = mix(cible.y, YT + .26, co); } if (a.gros > .001) cible.y = mix(cible.y, tip + .42, doux(0, 1, a.gros));
    if (pf > .001) cible.y = mix(cible.y, ax0, pf);
    const cz = this.choc > .02 ? this.choc : 0; cible.x += cz * .030 * Math.sin(this.t * 173); cible.y += cz * .022 * Math.sin(this.t * 139 + 1);
    // Les pinces : l'outil pivote autour de sa bague, ses pointes s'appuient au plus étroit de la gorge, de l'intérieur.
    const pc = doux(0, 1, a.pince), eo = .9, rl = Math.max(.012, inf.gorge - .013 - .026 * eo), tp = Math.asin(Math.min(.9, rl / (1.30 * eo))), outilP = av => G.clone().multiply(new Matrix4().makeTranslation(1.5 * (1 - av), yc + H / 2 - .11 + 1.7 * (1 - av), 0)).multiply(new Matrix4().makeRotationX(.62)).multiply(new Matrix4().makeTranslation(0, 1.30 * eo * Math.cos(tp), 0));
    // Le col s'ouvre dans le cadre : lèvre, corps et outil sont projetés, la caméra recule juste ce qu'il faut, avec une marge.
    const wo = lo * tourne * (1 - pose); if (wo > .001) {
      const R = new Vector3(Math.cos(az), 0, -Math.sin(az)), F = new Vector3(Math.sin(az) * Math.cos(te), Math.sin(te), Math.cos(az) * Math.cos(te)), V = new Vector3().crossVectors(F, R), pts = [], tx = tan * asp * this.vit.zx * .84, ty = tan * zone * .84;
      const N4 = this.prof, tour = (r, y) => { for (let i = 0; i < 12; i++) pts.push(new Vector3(r * Math.cos(i * .5236), y, r * Math.sin(i * .5236)).applyMatrix4(M)); };
      for (const k of [6, 18, 30, 42, 50, N - 1]) tour(N4[k * 4], N4[k * 4 + 1]);
      if (!flam && !f.bas) { const O = outilP(1); for (const c of [-1, 1]) pts.push(new Vector3(c * rl, -1.30 * eo * Math.cos(tp), 0).applyMatrix4(O), new Vector3(c * .16 * eo, -.15 * eo, 0).applyMatrix4(O)); pts.push(new Vector3(0, .05 * eo, 0).applyMatrix4(O)); }
      let d = -1e9, g = -1e9, h = -1e9, b = -1e9; for (const p of pts) { const x = p.dot(R), y = p.dot(V), z = p.dot(F); d = Math.max(d, x + tx * z); g = Math.max(g, tx * z - x); h = Math.max(h, y + ty * z); b = Math.max(b, ty * z - y); }
      const K = Math.max((d + g) / 2 / tx, (h + b) / 2 / ty) / a.zoom, kc = cible.dot(F), but = R.multiplyScalar((d - g) / 2).add(V.multiplyScalar((h - b) / 2)).add(F.multiplyScalar(kc)); cible.lerp(but, wo); D = mix(D, K - kc, wo);
    }
    this.cam.position.set(cible.x + Math.sin(az) * Math.cos(te) * D, cible.y + Math.sin(te) * D, cible.z + Math.cos(az) * Math.cos(te) * D); this.cam.lookAt(cible); this.cam.aspect = asp; this.cam.setViewOffset(this.w, this.h, a.dx * this.w, a.dy * this.h, this.w, this.h); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    U.uInv.value.multiplyMatrices(this.cam.matrixWorld, this.cam.projectionMatrixInverse); U.uCam.value.copy(this.cam.position);
    const lum = f.lum ? a.fini * pose * (.92 + (f.lum === 1 && !this.calme ? .08 * Math.sin(this.t * 9 + Math.sin(this.t * 5) * 2) : 0)) : 0;
    U.uT.value = this.calme ? 3 : this.t; U.uJour.value = a.jour; U.uDens.value = this.dens; U.uEp.value = f.ep * mix(2.4, 1, doux(0, .9, this.piece.g)) * (1 + .5 * (1 - doux(0, .35, this.piece.g))); U.uChaud.value = Math.max(0, a.chaud + this.lueur * .22 * Math.min(1, a.chaud * 2)); U.uDecor.value = this.decorVu; U.uDecorF.value = this.decorF * this.prise; U.uEtir.value = doux(0, .85, this.piece.g); U.uSoir.value = a.soir; U.uAube.value = a.aube * (f.lum ? .62 : .45); U.uPh.value = this.calme ? .6 : this.lacet; U.uCol.value = a.froid; U.uFil.value = a.fil; U.uBris.value = a.bris < .02 ? 0 : a.bris; U.uBraise.value = this.braise * a.th; U.uLitF.value = this.lit; U.uLitU.value = this.litU; U.uSem.value.set(...this.sem); U.uFait.value = f.flamme ? 0 : .0175; U.uBasOuv.value = f.bas ? doux(.25, .6, this.piece.ouv) : 0;
    U.uHaut.value = H; U.uOmbre.value = doux(.75, 1, a.pose) * Math.min(1, a.jour + a.th) * this.apparait; U.uH.value = H; U.uPied.value = pied; U.uLueur.value = a.chaud * (.4 + this.lueur); U.uFeu.value = a.feu * (1 + .10 * this.lueur) * (1 - .52 * lo); U.uCentre.value.set(trou[0], trou[1]); U.uLampe.value = lum; U.uForce.value = (1 - a.jour) * (.6 + this.lueur + lo); U.uBout.value = a.chaud; U.uVoile.value = this.voile * this.voile; U.uHalo.value = NIVEAUX[this.qualite].halo ? mix(.55, .30, a.jour) : 0; U.uSeuil.value = mix(1.0, 1.35, a.jour);
    const mol = Math.min(1, a.chaud) * (1 - pose), ph = this.lacet, pen = this.calme ? .3 : 1, k = mol * pen * (1 - tourne) * (f.ronde ? .3 : 1) / Math.max(.5, H * H); // la masse penche : une part tourne avec la canne, une part suit la pesanteur
    const wx = .055 * Math.sin(this.t * .9), wz = .05; U.uMou.value.set(k * (.085 + this.mou * 2 + wx * Math.cos(ph) - wz * Math.sin(ph)), k * (.018 + wx * Math.sin(ph) + wz * Math.cos(ph)));
    U.uOrg.value = f.ronde ? mix(.0012, .003, mol) : f.flamme ? mix(.0032, .010, mol) : mix(f.larg || f.id === 'flacon' ? .0165 : .0140, .036, mol); U.uRond.value = f.flamme ? 1 : 0; U.uGeste.value = flam ? 1 : 0; U.tNuit.value = this.rtFixes[flam ? 4 : 1].texture; U.uGonf.value = this.lueur * mol * (f.ronde ? .012 : .022); U.uNoir.value = a.noir; U.uCaus.value = (a.th + a.jour * mix(.5, 1, a.soir)) * Math.max(0, 1 - a.chaud * 1.6); U.uBal.value = this.calme ? 0 : .055 * Math.sin(this.t * .7) * a.th; U.uTh.value = a.th; U.uAsp.value = asp; U.uQ.value = this.qualite;
    const nuit = Math.max(0, 1 - a.jour - a.th); U.uFlou.value = nuit * mix(.011, .0030, lo) + a.th * .004; U.uBrume.value = this.calme ? 0 : nuit;
    const voir0 = a.masse > .02, tenu = a.canne > .02 && nuit > .12; this.canne.visible = tenu && !flam; this.tube.visible = tenu && flam; const outil = flam ? this.tube : this.canne; outil.matrix.copy(G).multiply(new Matrix4().makeTranslation(0, tip + .16 - .46 * a.ecart - 7 * (1 - doux(0, 1, a.canne)), 0)).multiply(new Matrix4().makeRotationY(this.lacet)); outil.matrixWorldNeedsUpdate = true;
    for (const x of this.bruleur) { x.visible = flam && nuit > .12; x.matrixWorldNeedsUpdate = true; } this.dards.forEach((x, i) => { x.visible = flam && nuit > .12 && (!i || lo > .05); });
    U.uVif.value = nuit * nuit * (.92 + .08 * Math.sin(this.t * 17) * (this.calme ? 0 : 1)); U.uContact.value = doux(.45, 1, lo); U.uBoutB.value = a.chaud; /* la bélière refroidit au rythme de la boule */
    // Le pontil : il touche le fond de la pièce et la suit partout, retournement compris.
    const pris = a.pont > .02 && nuit > .12 && voir0; this.pontil.visible = pris && !flam; this.baguette.visible = pris && flam; this.pastille.visible = pris;
    if (pris) { const P = M.clone().multiply(new Matrix4().makeTranslation(0, inf.bas - 6 * (1 - doux(0, 1, a.pont)), 0)); for (const x of [this.pontil, this.baguette, this.pastille]) { x.matrix.copy(P); x.matrixWorldNeedsUpdate = true; } }
    this.anneau.visible = !!this.reste && tenu; this.anneau.matrix.copy(outil.matrix); this.anneau.matrixWorldNeedsUpdate = true;
    for (const [i, x] of this.table.entries()) { x.visible = co > .01 && nuit > .12; const y = YT - 2.2 * (1 - co); x.matrix.makeTranslation(-.02, y - (i ? .065 : 0), i ? .875 : 0); if (!i) x.matrix.multiply(new Matrix4().makeRotationX(-Math.PI / 2)); x.matrixWorldNeedsUpdate = true; } U.uMasse.value.set(.52, roule);
    const Op = outilP(pc);
    this.pinces.forEach((x, i) => { x.visible = pc > .01 && nuit > .12 && !f.bas; const c = i ? 1 : -1; x.matrix.copy(Op); if (i < 2) x.matrix.multiply(new Matrix4().makeRotationZ(c * tp)).multiply(new Matrix4().makeScale(c * eo, eo, eo * 1.7)); else x.matrix.multiply(new Matrix4().makeRotationX(Math.PI / 2)).multiply(new Matrix4().makeScale(eo, eo * 1.5, eo)); x.matrixWorldNeedsUpdate = true; });
    this.eclats.visible = this.ecl < 1.1; U.uEcl.value = this.ecl; U.uOri.value.set(0, tip + .2, .1).applyMatrix4(G); U.uFlash.value = Math.exp(-this.ecl * 3.2);
    this.dards.forEach(x => { x.material.uniforms.uLarg.value = .72 * mix(1, 1.45, Math.min(1, inf.rayon / .76)); x.material.uniforms.uRayon.value = inf.rayon * ms; }); // une grande boule reçoit une flamme plus large
    const fin = a.fini * doux(.9, 1, a.pose); this.cordon.visible = !!pend && fin > .05; const anse = !!pend && !f.lum; this.cordon.position.set(0, pied + H + (anse ? 5.13 : 4.45) + (1 - fin) * 3, 0); this.cordon.scale.set(anse ? .8 : 1, 1, anse ? .8 : 1); this.douille.visible = !!pend && !!f.lum && fin > .05;
    const va = anse ? doux(.35, 1, this.piece.ouv) * (1 - .999 * (1 - doux(.0, .5, Math.max(a.jour + a.th, a.pose)))) : 0; // la bélière se forme à la flamme, avec le col
    for (const x of this.anse) { x.visible = va > .03; x.matrix.copy(M).multiply(new Matrix4().makeTranslation(0, H, 0)).multiply(new Matrix4().makeScale(va, va, va)); x.matrixWorldNeedsUpdate = true; }
    this.fil.visible = anse && fin > .05; this.fil.matrix.makeTranslation(0, pied + H + .165 + (1 - fin) * 3, 0).multiply(new Matrix4().makeRotationY(1.35)); this.fil.matrixWorldNeedsUpdate = true;
    const voir = a.masse > .02; for (const x of [...this.face, this.dos]) x.visible = voir; this.douille.position.set(0, pied + H + .03 + (1 - fin) * 3, 0); this.douille.scale.setScalar(f.lum ? 1.05 : .82);
    this.bougie.visible = f.lum === 1 && fin > .6; this.bougie.position.y = .20; this.flamme.visible = lum > .05; this.flamme.position.y = f.lum === 1 ? .48 : pied + .72; this.flamme.material.uniforms.uType.value = f.lum || 1; this.flamme.material.uniforms.uTailleF.value = f.lum === 1 ? .36 : .62; U.uLampePos.value.set(0, this.flamme.position.y, 0);
    this.braises.visible = a.jour < .95; this.dessiner(this.apparait > .02 && H > .01 && (voir || this.tube.visible)); return inf;
  }
  dessiner(piece) {
    const r = this.r, U = this.U, [L, A, B, C, h1, h2, g1, g2, Lb] = this.rts, vue = (sc, rt) => { r.setRenderTarget(rt); r.clearDepth(); r.render(sc, this.cam); }, copie = (de, a) => { U.tFond.value = de.texture; this.passe(this.m.copie, a); };
    this.passe(this.m.lieu, L); if (U.uFlou.value > .0008) { U.tFond.value = L.texture; this.passe(this.m.objectif, Lb); copie(Lb, A); } else copie(L, A); vue(this.sA, A); let der = A;
    if (piece) { copie(A, B); U.tFond.value = A.texture; vue(this.sDos, B); copie(B, C); U.tFond.value = B.texture; vue(this.sFace, C); der = C; }
    if (NIVEAUX[this.qualite].halo) { const f = (de, a, x, y) => { U.tFond.value = de.texture; U.uPas.value.set(x / a.width, y / a.height); this.passe(this.m.flou, a); }; U.tFond.value = der.texture; U.uPas.value.set(.25 / h1.width, .25 / h1.height); this.passe(this.m.clair, h1); f(h1, h2, 1, 0); f(h2, h1, 0, 1); f(h1, g1, 1, 0); f(g1, g2, 0, 1.); f(g2, g1, 1.6, 0); f(g1, g2, 0, 1.6); U.tHalo.value = g2.texture; }
    U.tFond.value = der.texture; this.passe(this.m.final, null);
  }
  // Boucle : tourne seulement quand la scène est visible. Une image part quand la carte graphique a fini les précédentes : la file reste courte, la page reste libre.
  demarrer(suivi) {
    if (this.id) return; let av = 0, der = 0, nb = 0;
    const tic = t => {
      this.id = requestAnimationFrame(tic);
      if (av && t - av < 10) return; // écran à 120 Hz : une image sur deux suffit
      const pas = av ? (t - av) / 1000 : .016; av = t;
      for (let r = Math.min(pas, .8); suivi && r > 0; r -= .05) suivi(Math.min(r, .05)); // temps réel en petits pas : la pièce grandit au même rythme sur un appareil lent
      const dt = der ? (t - der) / 1000 : .016; if (this.occupee(dt)) return;
      der = t; this.image(dt); this.jalon(); if (++nb > (dt > .5 ? 1 : 2)) this.alleger(dt);
    };
    this.id = requestAnimationFrame(tic);
  }
  // Une seule image en attente sur la carte graphique ; deux dès qu'elle a prouvé sa vitesse (image finie en moins de 50 ms).
  occupee(dt) {
    const gl = this.r.getContext(), f = this.encours; if (dt > (this.delai < 1 ? 5 : 30)) { f.forEach(x => gl.deleteSync(x.s)); f.length = 0; }
    while (f.length && gl.getSyncParameter(f[0].s, gl.SYNC_STATUS) !== gl.UNSIGNALED) { const x = f.shift(); gl.deleteSync(x.s); this.delai = (performance.now() - x.t) / 1000; }
    return f.length >= (this.delai < .05 ? 2 : 1);
  }
  jalon() { const gl = this.r.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (s) { this.encours.push({ s, t: performance.now() }); gl.flush(); } }
  // La cadence décide de la finesse : 45 images, ou une seconde et demie sur un appareil lent.
  alleger(dt) {
    if (this.fixe) return; const l = this.mesures; l.push(dt); if (l.length < 45 && (l.length < (dt > .5 ? 2 : 3) || l.reduce((a, b) => a + b) < 1.5)) return;
    const m = l.sort((a, b) => a - b)[Math.floor(l.length * .64)], q = this.qualite; this.mesures = [];
    const presse = l.length < 45;
    if (m > .0215 && q > 0) { const essai = this.remonte; this.remonte = false; this.retour = presse && this.retour === undefined ? this.niveau : 0; this.niveau = Math.max(0, q - (m > .07 && !essai ? 2 : 1)); this.redimensionner(); }
    else if (!presse && m < .018 && this.retour > this.niveau) { this.niveau++; this.remonte = true; this.redimensionner(); } // simple à-coup au chargement : la finesse revient par paliers
  }
  arreter() { cancelAnimationFrame(this.id); this.id = 0; this.mesures = []; }
  quitter() { this.arreter(); this.r.forceContextLoss(); }
  photo(w, h) { // une image nette pour la carte partagée, puis retour à l'écran
    this.enPhoto = 1;
    const s = { w: this.w, h: this.h, n: this.niveau, a: { ...this.a }, vit: { ...this.vit }, t: this.t, l: this.lacet, v: this.voile, zo: this.o.zone, zx: this.o.zoneX }; this.niveau = 3; this.voile = 0; this.o.zone = .70; this.o.zoneX = .9; this.redimensionner(w, h, 1); Object.assign(this.a, this.vise, { dx: 0, dy: .055, zoom: 1, cadre: 1, az: 0 }); const vs = { ...this.vise }; Object.assign(this.vise, { dx: 0, dy: .055, zoom: 1, cadre: 1, az: 0 }); this.vit = {}; this.image(0);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(this.canvas, 0, 0, w, h);
    this.vise = vs; this.a = s.a; this.vit = s.vit; this.t = s.t; this.lacet = s.l; this.voile = s.v; this.o.zone = s.zo; this.o.zoneX = s.zx; this.niveau = s.n; this.enPhoto = 0; this.redimensionner(s.w, s.h); this.image(0); return c;
  }
}
