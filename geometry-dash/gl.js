// WebGL2 renderer for the deco: every object is one quad with an analytic shape (square, triangle, disc, ring, glow), then one screen pass for the shader triggers.
(function () {
'use strict';
const VS = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec4 pos; layout(location=2) in vec2 ax2; layout(location=3) in vec4 col; layout(location=4) in vec2 kind;
uniform vec4 cam; uniform vec4 scr; out vec2 p; out vec4 c; flat out vec2 len; flat out vec2 k;
void main(){ vec2 A=pos.zw, B=ax2; float s=length(cam.zw); len=max(vec2(length(A),length(B))*s,vec2(.01)); vec2 e=1.+1./len; p=q*e; vec2 w=pos.xy+A*p.x+B*p.y-cam.xy; w=vec2(w.x*cam.z-w.y*cam.w,w.x*cam.w+w.y*cam.z)+scr.zw; gl_Position=vec4(w/scr.xy*2.,0.,1.); c=col; k=kind; }`;
const FS = `#version 300 es
precision highp float; in vec2 p; in vec4 c; flat in vec2 len; flat in vec2 k; out vec4 o;
void main(){ float a; int s=int(k.x+.5);
 if(s==0){ vec2 d=(1.-abs(p))*len; a=clamp(d.x+.5,0.,1.)*clamp(d.y+.5,0.,1.)*min(1.,min(len.x,len.y)*2.); }
 else if(s==1){ float h=(p.x-p.y)/length(1./len); a=clamp(min(min((1.-p.x)*len.x,(1.+p.y)*len.y),h)+.5,0.,1.); }
 else { float r=length(p); if(s==4){ r=min(r,1.); a=1.-r; a=a*a*(1.+r); } else { float g=length(p/len)/max(r,1e-4); float m=1./max(g,1e-6); a=clamp((1.-r)*m+.5,0.,1.); if(s==3) a*=clamp((r-.93)*m+.5,0.,1.); } }
 a*=c.a; if(a<.002) discard; o=vec4(c.rgb*a, k.y>.5?0.:a); }`;
const PV = `#version 300 es
layout(location=0) in vec2 q; out vec2 u; void main(){ u=q*.5+.5; gl_Position=vec4(q,0.,1.); }`;
const PF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 res; uniform vec4 a; uniform vec4 b; uniform vec4 s; uniform vec2 ctr; uniform float time;
// a: invert, gray, chroma (units), glitch   b: radial blur, bulge, pixel, hue   s: shock radius, width, strength
float h(float n){ return fract(sin(n*127.1)*43758.5453); }
vec3 g(vec2 v){ return texture(t,v).rgb; }
void main(){ vec2 v=u; float ar=res.x/res.y; if(b.z>1.){ vec2 n=vec2(320.*ar,320.)/b.z; v=(floor(v*n)+.5)/n; }
 if(a.w>0.){ float f=floor(time*14.), y=floor(v.y*18.+h(f)*3.), r=h(y+f*7.); if(r>.62) v.x+=(h(y*3.+f)-.5)*.11*a.w; }
 vec2 d=v-ctr; d.x*=ar; float L=length(d);
 if(s.z>0.){ float w=1.-min(1.,abs(L-s.x)/s.y); v-=d/max(L,1e-3)*w*w*s.z*vec2(1./ar,1.); }
 if(b.y!=0.) { float w=max(0.,1.-L/.9); v=ctr+(v-ctr)*(1.-b.y*w*w); }
 float x=a.z/320./ar; vec3 c;
 if(b.x>0.){ c=vec3(0.); for(int i=0;i<9;i++){ float f=1.-b.x*float(i)/9.; vec2 w=ctr+(v-ctr)*f; c+=vec3(g(w+vec2(x,0.)).r,g(w).g,g(w-vec2(x,0.)).b); } c/=9.; }
 else if(x!=0.) c=vec3(g(v+vec2(x,0.)).r,g(v).g,g(v-vec2(x,0.)).b); else c=g(v);
 float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l),a.y); if(b.w!=0.){ float q=b.w*.0174533,C=cos(q),S=sin(q); c=c*C+cross(vec3(.57735),c)*S+vec3(.57735)*dot(vec3(.57735),c)*(1.-C); } c=mix(c,1.-c,a.x); o=vec4(c,1.); }`;
const F = 14; // floats per quad
class GL {
  constructor(cv, D, px) {
    const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
    this.cv = cv; this.D = D; this.S = new FX.State(D, px); this.N = D.o.length / 12; this.low = 0; this.buf = new Float32Array(9000 * F); this.lost = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true });
    const pg = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n) } return { p, u } };
    this.p1 = pg(VS, FS); this.p2 = pg(PV, PF); const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    let o = 0; [4, 2, 4, 2].forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, F * 4, o * 4); gl.vertexAttribDivisor(i + 1, 1); o += n });
    this.vao2 = gl.createVertexArray(); gl.bindVertexArray(this.vao2); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.tex = gl.createTexture(); this.fb = gl.createFramebuffer(); this.w = this.h = 0;
    // which objects can be seen at which time: lists of 48 ticks, already in drawing order
    const end = px.length, B = this.B = Array.from({ length: Math.ceil(end / 48) + 1 }, () => []), O = D.o; for (let i = 0; i < this.N; i++) for (let b = Math.max(0, O[i * 12 + 10] / 48 | 0); b <= Math.min(B.length - 1, O[i * 12 + 11] / 48 | 0); b++) B[b].push(i);
  }
  size(w, h) { if (w === this.w && h === this.h) return; const gl = this.gl; this.w = this.cv.width = w; this.h = this.cv.height = h; gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0) }
  quad(n, x, y, ax, ay, bx, by, r, g, b, a, s, add) { const f = this.buf; let j = n * F; f[j++] = x; f[j++] = y; f[j++] = ax; f[j++] = ay; f[j++] = bx; f[j++] = by; f[j++] = r; f[j++] = g; f[j++] = b; f[j++] = a; f[j++] = s; f[j++] = add; return n + 1 }
  // v = { x, y: middle of the screen, w: visible width, cam, post, prims: [[shape, x, y, sx, sy, rot, [r,g,b], a, add], …] for the player }
  draw(k, y, v) {
    const gl = this.gl, S = this.S, D = this.D, O = D.o, col = S.colors(k), list = this.B[Math.min(this.B.length - 1, k / 48 | 0)], front = D.front, lim = 8800; S.y = y; for (const m of S.memo) m.k = -1; let n = 0, put = 0; const hw = v.w / 2 / Math.min(1, v.cam.z) + 30, hh = hw * this.h / this.w + 30, x0 = v.x - hw, x1 = v.x + hw, y0 = v.y - hh, y1 = v.y + hh;
    const player = () => { put = 1; for (const q of v.prims) { const r = q[5], c = Math.cos(r), s = Math.sin(r); n = this.quad(n, q[1], q[2], c * q[3], s * q[3], -s * q[4], c * q[4], q[6][0], q[6][1], q[6][2], q[7], q[0], q[8]) } };
    for (const i of list) {
      if (n > lim) break; if (!put && i >= front) player(); const j = i * 12; if (k < O[j + 10] || k > O[j + 11] || this.low && O[j + 9]) continue; const ch = O[j + 6] * 4; let a = col[ch + 3]; if (a <= .004) continue;
      let X = O[j + 1] / 20, Y = O[j + 2] / 20, w = O[j + 3] / 200, h = O[j + 4] / 200; const rr = O[j + 5] / 100 * -Math.PI / 180; let c = 1, s = 0; if (rr) { c = Math.cos(rr); s = Math.sin(rr) }
      for (let q = 7; q < 9; q++) { const g = O[j + q]; if (g < 0) continue; const m = S.group(g, k); a *= m.a; if (m.s || m.c !== 1) { const G = D.gr[g], dx = X - G[0], dy = Y - G[1]; X = G[0] + dx * m.c - dy * m.s; Y = G[1] + dx * m.s + dy * m.c; const u = c * m.c - s * m.s; s = c * m.s + s * m.c; c = u } X += m.x; Y += m.y }
      if (a <= .004) continue; const e = Math.abs(w * c) + Math.abs(h * s), f = Math.abs(w * s) + Math.abs(h * c); if (X + e < x0 || X - e > x1 || Y + f < y0 || Y - f > y1) continue;
      n = this.quad(n, X, Y, c * w, s * w, -s * h, c * h, col[ch], col[ch + 1], col[ch + 2], a, O[j], D.ch[ch / 4][4]);
    }
    if (!put) player(); this.count = n;
    const P = v.post, fx = P && (P.inv || P.gray || P.chr || P.glitch || P.blur || P.bulge || P.pix > 1 || P.hue || P.shock), z = this.w / v.w * v.cam.z, r = v.cam.r * Math.PI / 180;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fx ? this.fb : null); gl.viewport(0, 0, this.w, this.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.p1.p); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.buf, 0, n * F); gl.uniform4f(this.p1.u.cam, v.x, v.y, z * Math.cos(r), z * Math.sin(r)); gl.uniform4f(this.p1.u.scr, this.w, this.h, v.cam.sx * z, v.cam.sy * z); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    if (fx) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(this.p2.p); gl.bindVertexArray(this.vao2); const u = this.p2.u, s = P.shock; gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform2f(u.res, this.w, this.h); gl.uniform4f(u.a, P.inv || 0, P.gray || 0, P.chr || 0, P.glitch || 0); gl.uniform4f(u.b, P.blur || 0, P.bulge || 0, P.pix || 0, P.hue || 0); gl.uniform4f(u.s, s ? s[0] * s[1] : 0, .16, s ? .05 * s[2] : 0, 0); gl.uniform2f(u.ctr, v.pc[0], v.pc[1]); gl.uniform1f(u.time, k / 240); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
  }
}
window.GLR = GL;
})();
