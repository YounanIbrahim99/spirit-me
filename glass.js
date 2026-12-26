'use strict';
/* Draws a stained glass rose window with a Coptic cross at its heart.
   Every verse id gives its own window; the theme gives the glass colours. */
const GLASS = {
  courage:  { ground: '#081238', panes: ['#2456f5', '#ffc044', '#6cc6ff', '#dd2f4e'] },
  love:     { ground: '#2b0616', panes: ['#dc1f47', '#ffae48', '#ff7d9c', '#7630c2'] },
  kindness: { ground: '#2a1404', panes: ['#f0852a', '#ffd35c', '#d8432a', '#4f9448'] },
  peace:    { ground: '#03231f', panes: ['#0c9a74', '#f2cd58', '#7fe6bd', '#1a68ba'] },
  faith:    { ground: '#1b0a35', panes: ['#7440ea', '#ffcb58', '#cf3fae', '#3d7cf5'] },
  hope:     { ground: '#04283d', panes: ['#17a6d8', '#ffdc70', '#ff8b58', '#2b62dc'] }
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hash = s => [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

function design(v) {
  const h = hash(v.id), g = GLASS[v.theme], p = g.panes.map(rgb);
  const spin = h % 3, rest = [p[0], p[2], p[3]];
  return {
    shape: [[8, 12, 10, 16][(h >>> 3) % 4], (h >>> 6) % 97, ((h >>> 9) % 100) / 100, ((h >>> 17) % 100) / 100],
    colours: [rgb(g.ground), rest[spin], rest[(spin + 1) % 3], rest[(spin + 2) % 3], p[1]].flat()
  };
}

const FRAG = `
precision highp float;
uniform vec2 R; uniform vec3 C; uniform float T, F, L, FADE;
uniform vec4 SA, SB; uniform vec3 PA[5], PB[5];
const float PI = 3.14159265;
float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
float leaf(vec2 p, float mid, float len, float wid){
  p = abs(vec2(p.y, p.x - mid)); float r = (len*len + wid*wid) / (2.*wid), d = r - wid;
  return (p.y - len) * d > p.x * len ? length(p - vec2(0., len)) : length(p + vec2(d, 0.)) - r; }
float cross_(vec2 p){ p = abs(p); if (p.y > p.x) p = p.yx;
  vec2 b = abs(p - vec2(.07, 0.)) - vec2(.07, .024); float d = length(max(b, 0.)) + min(max(b.x, b.y), 0.);
  d = min(d, length(p - vec2(.158, 0.)) - .026); return min(d, length(p - vec2(.128, .034)) - .026); }
void lay(inout vec3 col, inout float edge, inout float id, float d, vec3 c, float i){
  if (d < 0.) { col = c; edge = -d; id = i; } else edge = min(edge, d); }
vec3 rose(vec2 p, vec4 S, vec3 g, vec3 a, vec3 b, vec3 c, vec3 gold, float lit){
  float r = length(p), n = S.x, w = 2.*PI/n, an = atan(p.x, -p.y);
  float k = floor(an/w + .5), f = an - k*w, k2 = floor(an/w), f2 = an - (k2+.5)*w;
  k = mod(k + n, n); k2 = mod(k2 + n, n);
  vec2 q = r*vec2(cos(f), sin(f)), q2 = r*vec2(cos(f2), sin(f2));
  float s = sin(w*.5);
  vec3 col = mod(k, 2.) < .5 ? c : mix(c, a, .55); float edge = min(1. - r, r*abs(sin(w*.5 - abs(f)))), id = k;
  lay(col, edge, id, abs(r - .965) - .035, mix(g, gold, .5), 90.);
  float cr = .80*s*(.72 + .2*S.z);
  lay(col, edge, id, leaf(q2, .66, .27, .62*s*.8), b, 100. + k2);
  lay(col, edge, id, leaf(q2, .68, .15, .62*s*.36), gold, 130. + k2);
  lay(col, edge, id, length(q - vec2(.80, 0.)) - cr, a, 160. + k);
  lay(col, edge, id, length(q - vec2(.80, 0.)) - cr*.5, mix(gold, b, step(.5, S.w)), 190. + k);
  lay(col, edge, id, leaf(q, .44, .20 + .05*S.z, .44*s*.86), a, 220. + k);
  lay(col, edge, id, leaf(q, .43, .11, .44*s*.4), c, 250. + k);
  lay(col, edge, id, r - .285, mix(g, b, .6), 280.);
  lay(col, edge, id, r - .235, mix(g, a, .75), 281.);
  lay(col, edge, id, cross_(p), mix(gold, vec3(1.), .35), 282.);
  float px = 1.3 / C.z;
  float pane = .72 + .5*h1(id + S.y);
  float ripple = .82 + .3*noise(p*vec2(26., 8.) + S.y) ;
  float sun = .78 + .62*smoothstep(.75, .1, length(p - .45*vec2(sin(T*.21), cos(T*.17))));
  float on = smoothstep(r - .25, r + .12, lit*1.3);
  col = col*pane*ripple*sun*on + col*col*.35*on*sun;
  col = mix(col, g*.5, 1. - smoothstep(.007, .007 + px, edge));
  return col; }
vec3 scene(vec2 p, vec4 S, vec3 P0, vec3 P1, vec3 P2, vec3 P3, vec3 P4, float turn, float zoom){
  float cs = cos(turn), sn = sin(turn), r0 = length(p); vec2 u = mat2(cs, -sn, sn, cs)*p/zoom;
  float r = length(u), an = atan(p.x, -p.y) + turn;
  vec3 hue = mix(mix(P1, P2, .5 + .5*sin(an*2. + S.y)), P3, .35 + .35*sin(an*3. + 1.7*S.y));
  float ray = .45 + .55*noise(vec2(an*5. + S.y, T*.12)) * (.6 + .8*noise(vec2(an*17., T*.2)));
  vec3 air = P0 + hue*(exp(-max(r - 1., 0.)*2.6)*.38 + ray*.34*exp(-max(r - 1., 0.)*1.1))*L;
  float px = 1.5/C.z;
  if (r < 1. + px) air = mix(rose(u, S, P0, P1, P2, P3, P4, L), air, smoothstep(1. - px, 1. + px, r));
  return air; }
void main(){
  vec2 f = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y); vec2 p = (f - C.xy)/C.z;
  float m = smoothstep(.22, .78, F); vec3 col = vec3(0.);
  if (m < 1.) col += (1. - m)*scene(p, SA, PA[0], PA[1], PA[2], PA[3], PA[4], F*1.3, 1. + F*.35);
  if (m > 0.) col += m*scene(p, SB, PB[0], PB[1], PB[2], PB[3], PB[4], (F - 1.)*1.3, 1. - (1. - F)*.3);
  vec3 g = mix(PA[0], PB[0], m);
  col = mix(col, g*.85 + col*.12, FADE*smoothstep(.15, 1.2, p.y));
  col += (h2(f + fract(T)) - .5)/128.;
  gl_FragColor = vec4(col, 1.); }`;

class Glass {
  constructor(canvas) {
    this.canvas = canvas;
    this.init();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; });
    canvas.addEventListener('webglcontextrestored', () => { this.init(); this.onrestore?.(); });
  }
  init() {
    const gl = this.canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    this.gl = null; if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['R', 'C', 'T', 'F', 'L', 'FADE', 'SA', 'SB', 'PA', 'PB'].map(n => [n, gl.getUniformLocation(pr, n)]));
    this.gl = gl;
  }
  size(w, h) { if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; } }
  /* a, b: verses; f: how far the swipe is from a to b; c: centre x, y and radius in canvas pixels */
  draw({ a, b = a, f = 0, c, time = 4, lit = 1, fade = 1 }) {
    const { gl, u } = this; if (!gl) return false;
    const A = design(a), B = design(b);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.R, this.canvas.width, this.canvas.height); gl.uniform3f(u.C, ...c);
    gl.uniform1f(u.T, time); gl.uniform1f(u.F, f); gl.uniform1f(u.L, lit); gl.uniform1f(u.FADE, fade);
    gl.uniform4f(u.SA, ...A.shape); gl.uniform4f(u.SB, ...B.shape);
    gl.uniform3fv(u.PA, A.colours); gl.uniform3fv(u.PB, B.colours);
    gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  }
}
