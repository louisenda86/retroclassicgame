// The picture tube, live. 384x216 pixels + smooth light -> tape signal -> glass. No allocation per frame.
// Light is worked out small (it is smooth anyway) and only the last two passes run at full size.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
const VS = `precision highp float; in vec3 position; out vec2 uv; void main(){ uv = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }`;
const HEAD = `precision highp float; precision highp int; in vec2 uv; out vec4 o;
float hi(uint a,uint b){ uint h=a*374761393u+b*668265263u; h=(h^(h>>13))*1274126177u; h^=h>>16; return float(h&0xffffu)/65535.; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
`;
const DOWN = HEAD + `uniform sampler2D t; uniform vec2 px; uniform float raw;
vec3 T(vec2 u){ return raw>.5?texture(t,vec2(u.x,1.-u.y)).bgr:texture(t,u).rgb; }
void main(){ vec2 d=px; vec3 a=T(uv);
 vec3 q=T(uv+d*vec2(-1,-1))+T(uv+d*vec2(1,-1))+T(uv+d*vec2(-1,1))+T(uv+d*vec2(1,1));
 vec3 e=T(uv+d*vec2(-2,0))+T(uv+d*vec2(2,0))+T(uv+d*vec2(0,2))+T(uv+d*vec2(0,-2));
 vec3 s=a*.25+q*.125+e*.0625; if(raw>.5) s=pow(s,vec3(2.2)); o=vec4(s,1.); }`;
const UP = HEAD + `uniform sampler2D t, b; uniform vec2 px; uniform float k;
void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); s+=w*texture(t,uv+vec2(x,y)*px).rgb; } o=vec4(texture(b,uv).rgb + s/16.*k,1.); }`;
const LIGHT = HEAD + `uniform sampler2D tB0; uniform vec2 nat; uniform float time, shaft, shaftLen, fog, fogY; uniform vec2 shaftP; uniform vec3 shaftC, fogC;
uniform vec4 L[14]; uniform vec4 LC[14]; uniform int nL; uniform vec4 Bm[6]; uniform vec4 BmD[6]; uniform vec3 BmC[6]; uniform int nB;
void main(){ vec2 p=vec2(uv.x,1.-uv.y); vec2 P=p*nat; vec3 l=vec3(0.); float m=1.;
 for(int i=0;i<14;i++){ if(i>=nL) break; vec2 d=P-L[i].xy; float r=length(d)/L[i].z; if(r>=1.) continue; float f=1.-r; f=f*f*(.75+.25*f); f*=.92+.08*vn(P*.05+float(i)*7.+time); l+=LC[i].rgb*f*LC[i].a; m*=1.+f*L[i].w; }
 for(int i=0;i<6;i++){ if(i>=nB) break; vec2 d=P-Bm[i].xy; float a=atan(d.y,d.x)-Bm[i].z; a=mod(a+3.14159265,6.2831853)-3.14159265; float r=length(d)/BmD[i].x; if(r>=1.||abs(a)>Bm[i].w) continue; float e=1.-smoothstep(Bm[i].w*BmD[i].z,Bm[i].w,abs(a)); float f=e*pow(1.-r,BmD[i].y)*smoothstep(0.,.02,r); f*=.72+.28*vn(vec2(a*38.,r*3.-time*.2))+.1*vn(P*.22+time); l+=BmC[i]*f*BmD[i].w; m*=1.+f*1.3; }
 if(shaft>0.){ vec2 sp=vec2(shaftP.x,nat.y-shaftP.y)/nat; vec2 q=uv; vec2 dt=(sp-uv)*shaftLen/40.; float w=1., s=0.; vec3 acc=vec3(0.); q+=dt*h21(gl_FragCoord.xy+time); for(int i=0;i<40;i++){ acc+=texture(tB0,q).rgb*w; s+=w; q+=dt; w*=.951; } l+=acc/s*shaft*shaftC*(.8+.2*vn(P*.08)); }
 if(fog>0.){ float fg=fog*smoothstep(fogY,1.,p.y)*(.55+.45*vn(vec2(P.x*.018+time*.1,P.y*.05))); l+=fogC*fg; }
 o=vec4(l,m); }`;
// the picture in real light, once per game pixel, so that nothing has to be converted once per screen pixel
const LIN = HEAD + `uniform sampler2D t; void main(){ o=vec4(pow(texelFetch(t,ivec2(gl_FragCoord.xy),0).bgr,vec3(2.2)),1.); }`;
const SCENE = HEAD + `uniform sampler2D tC, tL, tB0, tB1; uniform vec2 nat; uniform float soft, bloomA, bloomB;
void main(){ vec2 p=vec2(uv.x,1.-uv.y); vec2 q=p*nat-.5, i=floor(q), f=smoothstep(.5-soft,.5+soft,q-i);
 vec3 c=texture(tC,(i+f+.5)/nat).rgb; vec4 l=texture(tL,uv);
 vec3 b=(texture(tB0,uv).rgb*bloomA+texture(tB1,uv).rgb*bloomB)*vec3(1.,.94,.80); b=b/(1.+.55*b); c=c*l.a+b+l.rgb; c=c/(1.+max(vec3(0.),c-.72)*.55); o=vec4(pow(max(c,0.),vec3(1./2.2)),1.); }`;
const TUBE = HEAD + `
uniform sampler2D tS; uniform vec2 nat,res,shk; uniform float time,curve,edge,vig,scan,mask,chroma,shift,noise,jit,head,drop,sharp,gain,black,sat,glass,roll,key,zoom,white,pinch,tear,fade; uniform vec4 trk[3]; uniform float warm,over; uniform vec3 eyes;
vec3 toY(vec3 c){ return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312))); }
vec3 toR(vec3 y){ return vec3(y.x+.956*y.y+.621*y.z,y.x-.272*y.y-.647*y.z,y.x-1.106*y.y+1.703*y.z); }
vec3 S(vec2 p){ return texture(tS,vec2(p.x,1.-p.y)).rgb; }
void main(){
 vec2 p=vec2(uv.x,1.-uv.y), c=p-.5; float asp=res.x/res.y; float r2=dot(c,c); vec2 w=c*(1.+curve*(r2*1.6))*(1.-curve*over)+.5;
 vec2 e=smoothstep(vec2(0.),vec2(.0035),w)*smoothstep(vec2(0.),vec2(.0035),1.-w); float inside=e.x*e.y; vec2 cr=abs(w-.5)*vec2(asp,1.); vec2 cq=vec2(asp,1.)*.5-edge; float cd=length(max(cr-cq,0.))-edge; if(edge>0.) inside*=1.-smoothstep(-.004,.003,cd);
 if(pinch<1.){ float py=max(pinch,.004); w.y=(w.y-.5)/py+.5; w.x=(w.x-.5)/max(.02,smoothstep(0.,.35,pinch)*.98+.02)+.5; if(w.y<0.||w.y>1.||w.x<0.||w.x>1.){ o=vec4(vec3(.006,.007,.009),1.); return; } }
 w=(w-.5)*zoom+.5; w.x=(w.x-.5)*(1.+key*(w.y-.5))+.5; w+=shk/nat; if(zoom!=1.||key!=0.){ vec2 z=step(vec2(0.),w)*step(w,vec2(1.)); inside*=z.x*z.y; }
 w.y=fract(w.y+roll);
 float ln=floor(w.y*nat.y), dx=0.; dx+=(vn(vec2(ln*.21,time*3.))-.5)*jit*2.+(h21(vec2(ln,floor(time*60.)))-.5)*jit*.6; if(tear>0.) dx+=tear*(vn(vec2(ln*.13,time*11.))-.5)*60.; float burst=0.;
 for(int i=0;i<3;i++){ if(trk[i].w<=0.) continue; float d=(w.y-trk[i].x)/trk[i].y; float m=exp(-d*d*3.); dx+=m*trk[i].z*(.35+.65*vn(vec2(ln*.7,time+float(i))))-m*trk[i].z*.3; burst=max(burst,m*trk[i].w); }
 if(head>0.){ float hs=smoothstep(1.-head/nat.y,1.,w.y); dx+=hs*(18.+10.*h21(vec2(ln,time)))+(hs>0.?(h21(vec2(ln,3.+time))-.5)*6.*hs:0.); burst=max(burst,hs*.55); }
 vec2 q=vec2(w.x+dx/nat.x,w.y); vec2 n=1./nat;
 vec3 a=S(q); float Y=toY(a).x; float yl=toY(S(q-vec2(n.x*.7,0.))).x, yr=toY(S(q+vec2(n.x*.7,0.))).x, y2=toY(S(q-vec2(n.x*2.2,0.))).x; Y=mix(Y,(yl+Y*2.+yr)*.25,.35*chroma); Y+=sharp*(Y-y2)*.35;
 vec2 iq=vec2(0.); float ws=0.; for(int i=-4;i<=4;i+=2){ float x=float(i); float g=exp(-x*x*.12); iq+=toY(S(q+vec2((x*1.15*chroma-shift)*n.x,0.))).yz*g; ws+=g; } iq/=ws; iq=mix(toY(a).yz,iq,clamp(chroma,0.,1.));
 vec2 ng=vec2(floor(w.x*nat.x*1.5),ln); float gr=h21(ng+floor(time*60.)*vec2(17.,31.)); float lum=clamp(Y,0.,1.); Y+=(gr-.5)*noise*(.35+2.2*lum*(1.15-lum)); float cn=vn(vec2(w.x*14.,ln*.6+time*20.)); iq+=(vec2(cn,vn(vec2(w.x*11.+9.,ln*.5-time*13.)))-.5)*noise*.55*(.3+lum);
 if(burst>0.){ float s=h21(vec2(floor(w.x*nat.x*.5)+ln*3.,ln+time)); float st=vn(vec2(w.x*26.+ln*7.,ln*1.3+time*9.)); Y=mix(Y,Y*.6+step(.62,st)*(.35+.65*s),burst*.8); iq*=1.-burst*.7; }
 if(drop>0.){ uint ul=uint(ln)+7u, ut=uint(time*24.); float ds=hi(ul,ut); if(ds>1.-drop){ float x0=hi(ul+977u,ut), len=.015+.09*hi(ul+311u,ut); float in_=step(x0,w.x)*step(w.x,x0+len); Y=mix(Y,.92,in_*(.45+.55*h21(vec2(floor(w.x*nat.x),ln)))); iq*=1.-in_; } }
 Y=mix(Y,1.05,white); iq*=1.-white; if(eyes.z>0.){ vec2 ed=w*nat-eyes.xy; ed.x=abs(ed.x)-3.; float eh=1.-smoothstep(1.7,2.3,length(ed)); Y=mix(Y,.03,eh*white); }
 vec3 col=toR(vec3(Y,iq*sat)); col=max(col,0.);
 float fy=fract(w.y*nat.y)-.5; float Lm=clamp(dot(col,vec3(.3,.59,.11)),0.,1.); float bw=mix(.30,.62,Lm); float sl=exp(-fy*fy/(2.*bw*bw)); sl/=mix(.82,.93,Lm); col*=mix(1.,sl,scan);
 float mx=mod(gl_FragCoord.x,3.); vec3 mk=mx<1.?vec3(1.16,.92,.92):mx<2.?vec3(.92,1.16,.92):vec3(.92,.92,1.16); col*=mix(vec3(1.),mk,mask);
 col*=gain; col+=black*vec3(.9,1.,1.05); col*=1.+warm*vec3(.035,.005,-.05);
 float v=1.-vig*smoothstep(.22,.98,length(c*vec2(1.05,1.15))*1.32); col*=v*fade; if(pinch<1.) col=mix(col,vec3(1.2),(1.-pinch)*.85);
 if(glass>0.){ float gl=smoothstep(.0,1.,1.-length((p-vec2(.2,.12))*vec2(1.1,1.9)))*.5; float bar=smoothstep(.0,.35,sin((p.x*1.7+p.y*.75)*3.3+.6)-.55); col+=glass*(gl*.06+bar*.022)*vec3(.75,.85,1.); }
 col*=inside; col+=(1.-inside)*vec3(.006,.007,.009); col+=(h21(gl_FragCoord.xy+time)-.5)/170.; o=vec4(clamp(col,0.,1.),1.); }`;
const NUM = ['curve', 'edge', 'vig', 'scan', 'mask', 'chroma', 'shift', 'noise', 'jit', 'head', 'drop', 'sharp', 'gain', 'black', 'sat', 'glass', 'warm', 'over'];
export class Screen {
  constructor(canvas, F, scale = 5, keep = false) {
    this.F = F; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: keep, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.info.autoReset = true;
    this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad); this.sc.matrixAutoUpdate = false;
    const M = (fs, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false }), U = v => ({ value: v }), V2 = (a = 0, b = 0) => new THREE.Vector2(a, b), nat = V2(F.w, F.h);
    const tex = (a, f) => { const t = new THREE.DataTexture(new Uint8Array(a.buffer), F.w, F.h, THREE.RGBAFormat); t.magFilter = t.minFilter = f; t.flipY = false; t.generateMipmaps = false; return t; };
    this.tC = tex(F.c, THREE.NearestFilter); this.tG = tex(F.g, THREE.LinearFilter);
    this.down = M(DOWN, { t: U(null), px: U(V2()), raw: U(0) }); this.up = M(UP, { t: U(null), b: U(null), px: U(V2()), k: U(1) });
    this.light = M(LIGHT, { tB0: U(null), nat: U(nat), time: U(0), shaft: U(0), shaftLen: U(.8), shaftP: U(V2()), shaftC: U(new THREE.Vector3()), fog: U(0), fogY: U(.5), fogC: U(new THREE.Vector3()), L: U(new Float32Array(56)), LC: U(new Float32Array(56)), nL: U(0), Bm: U(new Float32Array(24)), BmD: U(new Float32Array(24)), BmC: U(new Float32Array(18)), nB: U(0) });
    this.lin = M(LIN, { t: U(this.tC) }); this.rtN = new THREE.WebGLRenderTarget(F.w, F.h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }); this.scene = M(SCENE, { tC: U(this.rtN.texture), tL: U(null), tB0: U(null), tB1: U(null), nat: U(nat), soft: U(0), bloomA: U(0), bloomB: U(0) });
    const tu = {}; for (const k of [...NUM, 'time', 'roll', 'key', 'zoom', 'white', 'pinch', 'tear', 'fade']) tu[k] = U(0); this.tube = M(TUBE, { tS: U(null), nat: U(nat), eyes: U(new THREE.Vector3()), res: U(V2(1, 1)), shk: U(V2()), trk: U(new Float32Array(12)), ...tu });
    this.rt = []; this.resize(scale);
  }
  // the first glow never needs more than 480 across: the game's own picture is 384
  resize(scale) { if (scale === this.scale) return; this.scale = scale; const w = Math.round(this.F.w * scale), h = Math.round(this.F.h * scale); this.w = w; this.h = h; for (const t of this.rt) t.dispose(); this.rt = []; const RT = (a, b) => { const t = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }); this.rt.push(t); return t; }; this.r.setSize(w, h, false); this.half = [w >> 1, h >> 1]; const small = Math.min(1, 480 / (w >> 1)); this.mips = [0, 1, 2, 3, 4, 5].map(i => { const q = i ? 1 : small, a = Math.round((w >> (i + 1)) * q), b = Math.round((h >> (i + 1)) * q); return [RT(a, b), RT(a, b)]; }); this.rtL = RT(576, 324); this.rtS = RT(w, h); this.tube.uniforms.res.value.set(w, h); }
  pass(m, rt) { this.quad.material = m; this.r.setRenderTarget(rt); this.r.render(this.sc, this.cam); }
  show(V, time) {
    const F = this.F, P = V.P, d = this.down.uniforms, u = this.up.uniforms, l = this.light.uniforms, s = this.scene.uniforms, t = this.tube.uniforms; this.tC.needsUpdate = true; this.tG.needsUpdate = true;
    d.t.value = this.tG; d.px.value.set(.75 / F.w, .75 / F.h); d.raw.value = 1; this.pass(this.down, this.mips[0][0]); d.raw.value = 0;
    for (let i = 1; i < 6; i++) { const q = this.mips[i - 1][0]; d.t.value = q.texture; if (i === 1) d.px.value.set(1 / this.half[0], 1 / this.half[1]); else d.px.value.set(1 / q.width, 1 / q.height); this.pass(this.down, this.mips[i][0]); }
    let last = this.mips[5][0], wide = last; for (let i = 4; i >= 0; i--) { u.t.value = last.texture; u.b.value = this.mips[i][0].texture; u.px.value.set(1 / last.width, 1 / last.height); u.k.value = i ? i === 1 ? .95 : .9 : 1; this.pass(this.up, this.mips[i][1]); last = this.mips[i][1]; if (i === 2) wide = last; }
    l.tB0.value = this.mips[0][1].texture; l.time.value = time % 977; l.nL.value = V.nL; l.L.value.set(V.L); l.LC.value.set(V.LC); l.nB.value = V.nB; l.Bm.value.set(V.B); l.BmD.value.set(V.BD); l.BmC.value.set(V.BC); l.shaft.value = V.shaft; l.shaftP.value.set(V.S[0], V.S[1]); l.shaftLen.value = V.S[2]; l.shaftC.value.set(V.SC[0], V.SC[1], V.SC[2]); l.fog.value = V.fog; l.fogY.value = V.fogY; l.fogC.value.set(V.FC[0], V.FC[1], V.FC[2]); this.pass(this.light, this.rtL);
    s.tL.value = this.rtL.texture; s.tB0.value = this.mips[0][1].texture; s.tB1.value = wide.texture; s.soft.value = P.soft; s.bloomA.value = P.bloomA; s.bloomB.value = P.bloomB; this.pass(this.lin, this.rtN); this.pass(this.scene, this.rtS);
    t.tS.value = this.rtS.texture; for (const k of NUM) t[k].value = P[k]; t.time.value = time % 977; t.roll.value = V.roll; t.key.value = V.key; t.zoom.value = V.zoom; t.white.value = V.white; t.pinch.value = V.pinch; t.tear.value = V.tear; t.fade.value = V.fade; t.shk.value.set(V.sx, V.sy); if (V.eyes) t.eyes.value.set(V.eyes[0], V.eyes[1], 1); else t.eyes.value.z = 0; const T = t.trk.value; T.set(V.T); for (let i = V.nT; i < 3; i++) T[i * 4 + 3] = 0;
    this.pass(this.tube, null);
  }
}
