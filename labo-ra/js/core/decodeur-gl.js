// Labo RA — filtre décodeur WebGL : fait ressortir l'encre « sarcelle » (vert > rouge) de la feuille secrète
const VS = `attribute vec2 p; varying vec2 uv; uniform vec4 cadre; void main(){ uv = cadre.xy + (p*0.5+0.5)*cadre.zw; uv.y = 1.0-uv.y; gl_Position = vec4(p,0.,1.); }`;
const FS = `precision mediump float; varying vec2 uv; uniform sampler2D tex; uniform float t; uniform float revele; uniform float miroir; uniform vec2 taille;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 u = uv; if (miroir > .5) u.x = 1.0 - u.x;
  if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) { gl_FragColor = vec4(.04,.02,.1,1.); return; }
  vec3 c = texture2D(tex, u).rgb;
  // flou léger 5 points : lisse les confettis pour des lettres pleines
  vec2 px = 3.0/taille;
  vec3 m = c;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) m += texture2D(tex, u + vec2(float(i), float(j)) * px).rgb;
  m /= 26.0;
  float d = m.g - m.r;                          // encre bleue ≈ +0.2, violet ≈ -0.15, rouge ≈ -0.5, blanc ≈ 0
  float msg = smoothstep(0.05, 0.14, d) * smoothstep(0.25, 0.5, m.b);
  float lum = dot(c, vec3(.3,.59,.11));
  vec3 fond = mix(vec3(.04,.02,.1), vec3(.16,.09,.3), lum) * (0.55 + 0.45*(1.0-revele));
  vec3 brut = c;
  float scint = .85 + .15*sin(t*6.0 + uv.x*40.0 + uv.y*30.0);
  vec3 or = mix(vec3(1.,.78,.35), vec3(1.,.97,.85), smoothstep(.3,1.,msg)) * scint;
  vec3 dec = fond + or * msg * 1.25 + vec3(.35,.2,.6) * msg * .35;
  // balayage de révélation
  float ligne = smoothstep(.02, 0., abs(uv.y - fract(t*.25)));
  dec += vec3(.4,.8,1.) * ligne * .25;
  dec += (h(uv*taille + t) - .5) * .04;
  gl_FragColor = vec4(mix(brut, dec, revele), 1.);
}`;

export class Decodeur {
  constructor(canvas) {
    this.cv = canvas;
    const gl = this.gl = canvas.getContext("webgl", { premultipliedAlpha: false, preserveDrawingBuffer: false }) || canvas.getContext("experimental-webgl");
    if (!gl) throw new Error("WebGL indisponible");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = this.pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.u = n => gl.getUniformLocation(pr, n);
    this.revele = 1; this.miroir = 0;
  }
  // dessine la source (video ou image) en mode « cover »
  dessiner(src, t) {
    const gl = this.gl, cv = this.cv;
    const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
    if (!sw || !sh) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    const ra = cv.width / cv.height, rs = sw / sh;
    let cadre = [0, 0, 1, 1];
    // « contain » : toute l'image caméra reste visible (la feuille entière tient à l'écran)
    if (rs > ra) { const h = rs / ra; cadre = [0, (1 - h) / 2, 1, h]; } else { const w = ra / rs; cadre = [(1 - w) / 2, 0, w, 1]; }
    gl.uniform4fv(this.u("cadre"), cadre);
    gl.uniform1f(this.u("t"), t / 1000);
    gl.uniform1f(this.u("revele"), this.revele);
    gl.uniform1f(this.u("miroir"), this.miroir);
    gl.uniform2f(this.u("taille"), sw, sh);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

// Analyse CPU rapide : part de pixels « message » au centre (sert à savoir si la feuille est bien visée)
const cvA = document.createElement("canvas"); cvA.width = 96; cvA.height = 128;
const gA = cvA.getContext("2d", { willReadFrequently: true });
export function analyserFeuille(src) {
  const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
  if (!sw) return { part: 0, ok: false };
  const r = Math.min(sw / 96, sh / 128) * 0.85;
  gA.drawImage(src, (sw - 96 * r) / 2, (sh - 128 * r) / 2, 96 * r, 128 * r, 0, 0, 96, 128);
  const d = gA.getImageData(0, 0, 96, 128).data;
  let msg = 0, rouge = 0;
  for (let i = 0; i < d.length; i += 4) {
    const R = d[i], G = d[i + 1], B = d[i + 2];
    if (G - R > 22 && B > R) msg++;
    if (R - G > 30) rouge++;
  }
  const n = d.length / 4;
  const part = msg / n, partRouge = rouge / n;
  return { part, partRouge, ok: part > 0.03 && part < 0.5 && partRouge > 0.15 };
}
