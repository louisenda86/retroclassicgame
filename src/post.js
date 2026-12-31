// The picture tube. Native 384x216 frame -> smooth light -> VHS signal -> CRT glass. Everything is a fragment pass, so it holds 60fps.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
const VS = `precision highp float; in vec3 position; out vec2 uv; void main(){ uv = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }`;
const HEAD = `precision highp float; in vec2 uv; out vec4 o;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
`;
const DOWN = HEAD + `uniform sampler2D t; uniform vec2 px; uniform float lin;
void main(){ vec3 s=vec3(0.); vec2 d=px; vec3 a=texture(t,uv).rgb;
 vec3 q=texture(t,uv+d*vec2(-1,-1)).rgb+texture(t,uv+d*vec2(1,-1)).rgb+texture(t,uv+d*vec2(-1,1)).rgb+texture(t,uv+d*vec2(1,1)).rgb;
 vec3 e=texture(t,uv+d*vec2(-2,0)).rgb+texture(t,uv+d*vec2(2,0)).rgb+texture(t,uv+d*vec2(0,2)).rgb+texture(t,uv+d*vec2(0,-2)).rgb;
 s=a*.25+q*.125+e*.0625; if(lin>.5) s=pow(s,vec3(2.2)); o=vec4(s,1.); }`;
const UP = HEAD + `uniform sampler2D t, b; uniform vec2 px; uniform float k;
void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); s+=w*texture(t,uv+vec2(x,y)*px).rgb; } o=vec4(texture(b,uv).rgb + s/16.*k,1.); }`;
// scene: crisp native pixels + smooth light, in linear light
const SCENE = HEAD + `
uniform sampler2D tC, tG, tB0, tB1; uniform vec2 nat; uniform float soft, bloomA, bloomB, time, shaft, shaftLen; uniform vec2 shaftP; uniform vec3 shaftC;
uniform vec4 L[14]; uniform vec4 LC[14]; uniform int nL; uniform vec4 Bm[6]; uniform vec4 BmD[6]; uniform vec3 BmC[6]; uniform int nB; uniform vec3 fogC; uniform float fog, fogY;
vec3 px(vec2 p){ vec2 q=p*nat, f=fract(q-.5), i=floor(q-.5); f=smoothstep(.5-soft,.5+soft,f);
 vec3 a=texelFetch(tC,ivec2(clamp(i,vec2(0),nat-1.)),0).rgb,b=texelFetch(tC,ivec2(clamp(i+vec2(1,0),vec2(0),nat-1.)),0).rgb,c=texelFetch(tC,ivec2(clamp(i+vec2(0,1),vec2(0),nat-1.)),0).rgb,d=texelFetch(tC,ivec2(clamp(i+vec2(1,1),vec2(0),nat-1.)),0).rgb;
 a=pow(a,vec3(2.2));b=pow(b,vec3(2.2));c=pow(c,vec3(2.2));d=pow(d,vec3(2.2)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
void main(){ vec2 p=vec2(uv.x,1.-uv.y); vec2 P=p*nat; vec3 c=px(p), l=vec3(0.);
 for(int i=0;i<nL;i++){ vec2 d=P-L[i].xy; float r=length(d)/L[i].z; float f=max(0.,1.-r); f=f*f*(.75+.25*f); f*=.92+.08*vn(P*.05+float(i)*7.+time); l+=LC[i].rgb*f*LC[i].a; c*=1.+f*L[i].w; }
 for(int i=0;i<nB;i++){ vec2 d=P-Bm[i].xy; float a=atan(d.y,d.x)-Bm[i].z; a=mod(a+3.14159265,6.2831853)-3.14159265; float r=length(d)/BmD[i].x; float e=1.-smoothstep(Bm[i].w*BmD[i].z,Bm[i].w,abs(a)); float f=e*pow(max(0.,1.-r),BmD[i].y)*smoothstep(0.,.02,r); f*=.72+.28*vn(vec2(a*38.,r*3.-time*.2))+.1*vn(P*.22+time); l+=BmC[i]*f*BmD[i].w; c*=1.+f*1.3; }
 if(shaft>0.){ vec2 sp=vec2(shaftP.x,nat.y-shaftP.y)/nat; vec2 q=uv; vec2 dt=(sp-uv)*shaftLen/56.; float w=1., s=0.; vec3 acc=vec3(0.); q+=dt*h21(gl_FragCoord.xy+time); for(int i=0;i<56;i++){ acc+=texture(tB0,q).rgb*w; s+=w; q+=dt; w*=.965; } l+=acc/s*shaft*shaftC*(.8+.2*vn(P*.08)); }
 vec3 b0=texture(tB0,uv).rgb, b1=texture(tB1,uv).rgb; vec3 b=(b0*bloomA+b1*bloomB)*vec3(1.,.94,.80); b=b/(1.+.55*b);
 float fg=fog*smoothstep(fogY,1.,p.y)*(.55+.45*vn(vec2(P.x*.018+time*.1,P.y*.05))); l+=fogC*fg;
 o=vec4(c+b+l,1.); }`;
// signal + glass
const TUBE = HEAD + `
uniform sampler2D tS; uniform vec2 nat,res; uniform float time,curve,edge,vig,scan,mask,chroma,shift,noise,jit,head,drop,sharp,gain,black,sat,glass,roll; uniform vec4 trk[3]; uniform float warm,over;
vec3 toY(vec3 c){ return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312))); }
vec3 toR(vec3 y){ return vec3(y.x+.956*y.y+.621*y.z,y.x-.272*y.y-.647*y.z,y.x-1.106*y.y+1.703*y.z); }
vec3 S(vec2 p){ vec3 c=texture(tS,vec2(p.x,1.-p.y)).rgb; c=c/(1.+max(vec3(0.),c-.72)*.55); return pow(max(c,0.),vec3(1./2.2)); }
void main(){
 vec2 p=vec2(uv.x,1.-uv.y), c=p-.5; float asp=res.x/res.y; vec2 k=c*vec2(1.,1.); float r2=dot(k,k); vec2 w=c*(1.+curve*(r2*1.6+.0))*(1.-curve*over)+.5; 
 vec2 e=smoothstep(vec2(0.),vec2(.0035),w)*smoothstep(vec2(0.),vec2(.0035),1.-w); float inside=e.x*e.y; vec2 cr=abs(w-.5)*vec2(asp,1.); vec2 cq=vec2(asp,1.)*.5-edge; float cd=length(max(cr-cq,0.))-edge; if(edge>0.) inside*=1.-smoothstep(-.004,.003,cd);
 w.y=fract(w.y+roll);
 float ln=floor(w.y*nat.y), dx=0.; dx+=(vn(vec2(ln*.21,time*3.))-.5)*jit*2.+(h21(vec2(ln,floor(time*60.)))-.5)*jit*.6; float nz=0.,burst=0.;
 for(int i=0;i<3;i++){ if(trk[i].w<=0.) continue; float d=(w.y-trk[i].x)/trk[i].y; float m=exp(-d*d*3.); dx+=m*trk[i].z*(.35+.65*vn(vec2(ln*.7,time+float(i))))-m*trk[i].z*.3; burst=max(burst,m*trk[i].w); }
 if(head>0.){ float hs=smoothstep(1.-head/nat.y,1.,w.y); dx+=hs*(18.+10.*h21(vec2(ln,time)))+(hs>0.?(h21(vec2(ln,3.+time))-.5)*6.*hs:0.); burst=max(burst,hs*.55); }
 vec2 q=vec2(w.x+dx/nat.x,w.y); vec2 n=1./nat;
 vec3 a=S(q); float Y=toY(a).x; float yl=toY(S(q-vec2(n.x*.7,0.))).x, yr=toY(S(q+vec2(n.x*.7,0.))).x, y2=toY(S(q-vec2(n.x*2.2,0.))).x; Y=mix(Y,(yl+Y*2.+yr)*.25,.35*chroma); Y+=sharp*(Y-y2)*.35;
 vec2 iq=vec2(0.); float ws=0.; for(int i=-4;i<=4;i++){ float x=float(i); float g=exp(-x*x*.12); iq+=toY(S(q+vec2((x*1.15*chroma-shift)*n.x,0.))).yz*g; ws+=g; } iq/=ws; iq=mix(toY(a).yz,iq,clamp(chroma,0.,1.)); 
 vec2 ng=vec2(floor(w.x*nat.x*1.5),ln); float gr=h21(ng+floor(time*60.)*vec2(17.,31.)); float lum=clamp(Y,0.,1.); Y+=(gr-.5)*noise*(.35+2.2*lum*(1.15-lum)); float cn=vn(vec2(w.x*14.,ln*.6+time*20.)); iq+=(vec2(cn,vn(vec2(w.x*11.+9.,ln*.5-time*13.)))-.5)*noise*.55*(.3+lum);
 if(burst>0.){ float s=h21(vec2(floor(w.x*nat.x*.5)+ln*3.,ln+time)); float st=vn(vec2(w.x*26.+ln*7.,ln*1.3+time*9.)); Y=mix(Y,Y*.6+step(.62,st)*(.35+.65*s),burst*.8); iq*=1.-burst*.7; }
 if(drop>0.){ float ds=h21(vec2(ln,floor(time*24.)+5.)); if(ds>1.-drop){ float x0=h21(vec2(ln,2.+time)), len=.02+.1*h21(vec2(ln,7.)); float in_=step(x0,w.x)*step(w.x,x0+len); Y=mix(Y,.92,in_*(.5+.5*h21(vec2(floor(w.x*nat.x),ln)))); iq*=1.-in_; } }
 vec3 col=toR(vec3(Y,iq*sat)); col=max(col,0.);
 float fy=fract(w.y*nat.y)-.5; float L=clamp(dot(col,vec3(.3,.59,.11)),0.,1.); float bw=mix(.30,.62,L); float sl=exp(-fy*fy/(2.*bw*bw)); sl/=mix(.82,.93,L); col*=mix(1.,sl,scan);
 float mx=mod(gl_FragCoord.x,3.); vec3 mk=mx<1.?vec3(1.16,.92,.92):mx<2.?vec3(.92,1.16,.92):vec3(.92,.92,1.16); col*=mix(vec3(1.),mk,mask);
 col*=gain; col+=black*vec3(.9,1.,1.05); col*=1.+warm*vec3(.035,.005,-.05);
 float v=1.-vig*smoothstep(.22,.98,length(c*vec2(1.05,1.15))*1.32); col*=v;
 if(glass>0.){ float gl=smoothstep(.0,1.,1.-length((p-vec2(.2,.12))*vec2(1.1,1.9)))*.5; float bar=smoothstep(.0,.35,sin((p.x*1.7+p.y*.75)*3.3+.6)-.55); col+=glass*(gl*.06+bar*.022)*vec3(.75,.85,1.); }
 col*=inside; col+=(1.-inside)*vec3(.006,.007,.009); col+=(h21(gl_FragCoord.xy+time)-.5)/170.; o=vec4(clamp(col,0.,1.),1.); }`;

export const LOOK = {
  // levels: the picture stays sharp and fills 16:9. menus: the full tube.
  level: { soft: .20, bloomA: .30, bloomB: .16, curve: .035, over: .8, edge: 0, vig: .30, scan: .20, mask: .16, chroma: .40, shift: .35, noise: .022, jit: .05, head: 0, drop: 0, sharp: .22, gain: 1.05, black: .004, sat: 1.05, glass: 0, warm: .4 },
  menu: { soft: .30, bloomA: .22, bloomB: .11, curve: .075, over: .42, edge: .035, vig: .50, scan: .20, mask: .16, chroma: .80, shift: .7, noise: .040, jit: .12, head: 4, drop: .006, sharp: .2, gain: 1.05, black: .006, sat: 1.05, glass: .6, warm: .8 },
};
export class Post {
  constructor(canvas, w = 1920, h = 1080) {
    this.w = w; this.h = h; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
    this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const M = (fs, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    const U = v => ({ value: v }), V2 = (a = 0, b = 0) => new THREE.Vector2(a, b), arr = (n, f) => Array.from({ length: n }, f);
    this.down = M(DOWN, { t: U(null), px: U(V2()), lin: U(0) }); this.up = M(UP, { t: U(null), b: U(null), px: U(V2()), k: U(1) });
    this.scene = M(SCENE, { tC: U(null), tG: U(null), tB0: U(null), tB1: U(null), nat: U(V2()), soft: U(0), bloomA: U(0), bloomB: U(0), time: U(0), shaft: U(0), shaftLen: U(.8), shaftP: U(V2()), shaftC: U(new THREE.Vector3(1, 1, 1)), L: U(arr(14, () => new THREE.Vector4())), LC: U(arr(14, () => new THREE.Vector4())), nL: U(0), Bm: U(arr(6, () => new THREE.Vector4())), BmD: U(arr(6, () => new THREE.Vector4())), BmC: U(arr(6, () => new THREE.Vector3())), nB: U(0), fogC: U(new THREE.Vector3()), fog: U(0), fogY: U(.5) });
    const tu = {}; for (const k of ['time', 'curve', 'edge', 'vig', 'scan', 'mask', 'chroma', 'shift', 'noise', 'jit', 'head', 'drop', 'sharp', 'gain', 'black', 'sat', 'glass', 'roll', 'warm', 'over']) tu[k] = U(0);
    this.tube = M(TUBE, { tS: U(null), nat: U(V2()), res: U(V2(w, h)), trk: U(arr(3, () => new THREE.Vector4())), ...tu });
    const RT = (a, b) => new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
    this.mips = [0, 1, 2, 3, 4, 5].map(i => [RT(w >> (i + 1), h >> (i + 1)), RT(w >> (i + 1), h >> (i + 1))]); this.rtS = RT(w, h);
  }
  tex(px, which) { const t = new THREE.DataTexture(px.bytes(which), px.w, px.h, THREE.RGBAFormat); t.magFilter = which === 'g' ? THREE.LinearFilter : THREE.NearestFilter; t.minFilter = t.magFilter; t.flipY = false; t.needsUpdate = true; return t; }
  pass(m, rt) { this.quad.material = m; this.r.setRenderTarget(rt); this.r.render(this.sc, this.cam); }
  render(px, o = {}) {
    const O = { ...(LOOK[o.look || 'level']), ...o }, d = this.down.uniforms, u = this.up.uniforms, s = this.scene.uniforms, t = this.tube.uniforms;
    // glow texture is authored top-down; flip once here so uv stays bottom-up in the bloom chain
    const g = px.clone(); for (let y = 0; y < px.h; y++) g.g.set(px.g.subarray((px.h - 1 - y) * px.w, (px.h - y) * px.w), y * px.w);
    const tC = this.tex(px, 'c'), tG = this.tex(g, 'g');
    d.t.value = tG; d.px.value.set(.75 / px.w, .75 / px.h); d.lin.value = 1; this.pass(this.down, this.mips[0][0]); d.lin.value = 0;
    for (let i = 1; i < 6; i++) { const src = this.mips[i - 1][0]; d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); this.pass(this.down, this.mips[i][0]); }
    let last = this.mips[5][0]; for (let i = 4; i >= 0; i--) { u.t.value = last.texture; u.b.value = this.mips[i][0].texture; u.px.value.set(1 / last.width, 1 / last.height); u.k.value = [1, .95, .9, .9, .9][i]; this.pass(this.up, this.mips[i][1]); last = this.mips[i][1]; if (i === 2) this.wide = last; }
    s.tC.value = tC; s.tB0.value = this.mips[0][1].texture; s.tB1.value = this.wide.texture; s.nat.value.set(px.w, px.h); for (const k of ['soft', 'bloomA', 'bloomB']) s[k].value = O[k]; s.time.value = O.time || 1.37;
    const c3 = c => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255].map(v => Math.pow(v, 2.2));
    const Ls = O.lights || []; s.nL.value = Ls.length; Ls.forEach((l, i) => { s.L.value[i].set(l.x, l.y, l.r, l.lift || 0); const c = c3(l.c); s.LC.value[i].set(c[0], c[1], c[2], l.i ?? .5); });
    const Bs = O.beams || []; s.nB.value = Bs.length; Bs.forEach((b, i) => { s.Bm.value[i].set(b.x, b.y, b.a, b.w); s.BmD.value[i].set(b.len, b.pow ?? 1, b.hard ?? .3, b.i ?? .5); s.BmC.value[i].set(...c3(b.c)); });
    const F = O.fogc; s.fog.value = F ? F.i : 0; if (F) { s.fogC.value.set(...c3(F.c)); s.fogY.value = F.y ?? .5; }
    const sh = O.shaftOpt; s.shaft.value = sh ? sh.i : 0; if (sh) { s.shaftP.value.set(sh.x, sh.y); s.shaftLen.value = sh.len ?? .8; s.shaftC.value.set(...c3(sh.c ?? 0xffffff)); }
    this.pass(this.scene, this.rtS);
    t.tS.value = this.rtS.texture; t.nat.value.set(px.w, px.h); for (const k in t) if (typeof O[k] === 'number') t[k].value = O[k]; t.time.value = O.time || 1.37; t.roll.value = O.roll || 0;
    for (let i = 0; i < 3; i++) { const k = (O.track || [])[i]; k ? t.trk.value[i].set(k.y, k.h, k.dx, k.n) : t.trk.value[i].set(0, 1, 0, 0); }
    this.pass(this.tube, null); tC.dispose(); tG.dispose();
  }
}
