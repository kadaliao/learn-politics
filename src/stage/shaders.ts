export const COMMON = /* glsl */`
precision highp float; precision highp int;
#define PI 3.14159265
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
`

/** 人的姿势与位移：正片和影子共用，保证影子跟着动作走 */
export const PERSON = /* glsl */`
in vec3 position; in vec3 normal; in vec2 aBP;
in vec4 iFrom; in vec4 iTo; in vec4 iTime; in vec3 iColA; in vec3 iColB; in vec4 iMeta; in float iGroup;
uniform mat4 viewMatrix, projectionMatrix;
uniform float uT, uSink, uRise, uKeep, uClock; uniform vec4 uMouse; uniform vec4 uWave; uniform float uHi[32]; uniform float uScale;
mat2 r2(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
struct Pose { float armL, armR, pitch, hop, crouch, leg, lie, roll; };
Pose poseOf(float code, float seed, float t){
  Pose p = Pose(.06, .06, 0., 0., 0., 0., 0., 0.);
  float ph = seed*6.283;
  int c = int(code+.5);
  if(c==0){ p.armL=.05+.05*sin(t*.9+ph); p.armR=.05+.05*sin(t*.8+ph*2.); p.roll=.015*sin(t*.7+ph); }
  else if(c==1){ p.armR=2.95+.12*sin(t*2.2+ph); }
  else if(c==2){ float s=sin(t*6.+ph*3.); p.armL=2.7+.3*s; p.armR=2.7-.3*s; p.hop=max(0.,s)*.28; }
  else if(c==3){ p.pitch=.95+.05*sin(t+ph); p.armL=.5; p.armR=.5; }
  else if(c==4){ p.crouch=.5; p.pitch=.55+.12*sin(t*.8); p.armL=.7; p.armR=.7; }
  else if(c==5){ float s=sin(t*5.2); p.leg=.62*s; p.armL=-.7*s; p.armR=.7*s; }
  else if(c==6){ p.lie=1.; }
  else if(c==7){ float s=sin(t*3.1+ph*5.); p.armL=.4+.9*max(0.,s); p.armR=.4+.9*max(0.,-s); p.roll=.06*sin(t*2.+ph); }
  else if(c==8){ p.armL=2.95; p.armR=2.95; p.hop=.03*sin(t*1.7+ph); }
  else if(c==9){ float s=sin(t*4.4+ph); p.leg=.5*s; p.armL=-.45*s; p.armR=.45*s; }
  else if(c==10){ p.armR=1.5+.04*sin(t+ph); p.armL=1.5+.04*sin(t*.9+ph); }
  return p;
}
Pose mixP(Pose a, Pose b, float k){ return Pose(mix(a.armL,b.armL,k),mix(a.armR,b.armR,k),mix(a.pitch,b.pitch,k),mix(a.hop,b.hop,k),mix(a.crouch,b.crouch,k),mix(a.leg,b.leg,k),mix(a.lie,b.lie,k),mix(a.roll,b.roll,k)); }
float angMix(float a, float b, float k){ float d = mod(b-a+PI, 2.*PI)-PI; return a + d*k; }
struct Person { vec3 world; vec3 base; vec3 n; float prog; float hi; };
Person person(){
  Person o; float seed = iTime.w;
  float t = clamp((uT-iTime.x)/iTime.y, 0., 1.);
  float e = t*t*(3.-2.*t);
  vec2 d = iTo.xz-iFrom.xz; float dist = length(d); vec2 dir = dist>.02 ? d/dist : vec2(0.,1.);
  vec2 xz = mix(iFrom.xz, iTo.xz, e) + vec2(-dir.y,dir.x)*sin(PI*e)*iTime.z;
  float speed = dist*6.*t*(1.-t)/max(iTime.y,.01);
  float walk = smoothstep(.3, 3.5, speed);
  float turn = smoothstep(0.,.08,t)*(1.-smoothstep(.86,1.,t))*step(.6,dist);
  float rot = angMix(mix(iFrom.w,iTo.w,step(.5,t)), atan(dir.x,dir.y), turn);
  float y = uKeep>.5 ? mix(iFrom.y, iTo.y, e) : iFrom.y*(1.-uSink) + iTo.y*uRise;
  float sc = mix(iMeta.x, iMeta.y, smoothstep(.3,1.,t)) * (.93+.14*fract(seed*7.31)) * uScale;
  Pose p = mixP(poseOf(iMeta.z,seed,uClock), poseOf(iMeta.w,seed,uClock), smoothstep(.72,1.,t));
  float ph = e*dist*2.1/max(sc,.5) + seed*6.283;
  float s = sin(ph)*walk; float still = 1.-walk;
  p.armL*=still; p.armR*=still; p.pitch*=still; p.crouch*=still; p.lie*=still; p.hop*=still;
  p.leg = p.leg*still + s*.75; p.armL -= s*.65; p.armR += s*.65; p.hop += abs(cos(ph))*.05*walk; p.pitch += walk*.1;
  int g = int(iGroup+.5); o.hi = uHi[g];
  p.hop += max(0.,o.hi)*max(0., sin(uClock*7.+seed*9.))*.16;
  // 波纹：点击地面时人群依次跳起
  float wd = distance(xz, uWave.xy); float wv = uWave.z - wd; p.hop += uWave.w * smoothstep(0.,2.,wv)*(1.-smoothstep(2.,9.,wv)) * .9;
  // 鼠标靠近，人让开并抬头
  vec2 md = xz-uMouse.xy; float ml = length(md); float mk = uMouse.z*smoothstep(uMouse.w, 0., ml);
  xz += normalize(md+vec2(.001))*mk*uMouse.w*.22;

  vec3 q = position, n = normal; float bone = aBP.x;
  if(bone>.5 && bone<2.5){ float a = (bone<1.5? p.leg : -p.leg); vec2 v = r2(a)*vec2(q.y-.74,q.z); q.y=v.x+.74; q.z=v.y; n.yz=r2(a)*n.yz; q.y = mix(q.y, .74-(.74-q.y)*(1.-p.crouch), 1.); }
  else if(bone>2.5 && bone<4.5){ float a = bone<3.5? p.armL : p.armR; float sx = bone<3.5? -1.:1.;
    vec2 v = r2(-a)*vec2(q.y-1.2,q.z); q.y=v.x+1.2; q.z=v.y; n.yz=r2(-a)*n.yz; q.x += sx*.02*a; }
  if(bone<.5 || bone>2.5){ vec2 v = r2(p.pitch)*vec2(q.y-.72,q.z); float yy=v.x, zz=v.y; q.y=yy+.72; q.z=zz; n.yz=r2(p.pitch)*n.yz; }
  q.y -= p.crouch*.62*step(.0,q.y); q.y = max(q.y, 0.);
  if(p.lie>.01){ float a = p.lie*1.5; vec2 v = r2(-a)*q.yz; q.y=v.x+.16*p.lie; q.z=v.y; n.yz=r2(-a)*n.yz; }
  { vec2 v = r2(p.roll)*q.xy; q.xy=v; }
  q.y += p.hop; q *= sc;
  float cr=cos(rot), sr=sin(rot);
  q = vec3(q.x*cr+q.z*sr, q.y, -q.x*sr+q.z*cr); n = vec3(n.x*cr+n.z*sr, n.y, -n.x*sr+n.z*cr);
  o.base = vec3(xz.x, y, xz.y); o.world = o.base + q; o.n = n; o.prog = t; return o;
}
`

export const personVert = COMMON + PERSON + /* glsl */`
out vec3 vN; out vec3 vCol; out float vPart; out float vSeed; out float vHi; out vec3 vW; out float vYou;
uniform int uYouIdx;
void main(){
  Person p = person(); vN=p.n; vSeed=iTime.w; vHi=p.hi; vW=p.world; vPart=aBP.y;
  vCol = mix(iColA, iColB, smoothstep(.15,.9,p.prog));
  vYou = gl_InstanceID==uYouIdx ? 1. : 0.;
  gl_Position = projectionMatrix*viewMatrix*vec4(p.world,1.);
}`

export const personFrag = COMMON + /* glsl */`
in vec3 vN; in vec3 vCol; in float vPart; in float vSeed; in float vHi; in vec3 vW; in float vYou; out vec4 o;
uniform vec3 uGroundNow; uniform vec3 uYouCol; uniform float uMono;
void main(){
  vec3 N = normalize(vN); float s = vSeed;
  vec3 cloth = vCol * (.9+.2*fract(s*13.7));
  if(vYou>.5) cloth = uYouCol;
  float lum = dot(vCol, vec3(.3,.59,.11));
  vec3 pants = lum>.45 ? mix(cloth*.55, vec3(.10,.10,.13), .55) : cloth*.62;
  float k = fract(s*29.3);
  vec3 skin = k<.38 ? vec3(.95,.80,.64) : k<.62 ? vec3(.86,.64,.45) : k<.82 ? vec3(.63,.41,.27) : vec3(.40,.26,.18);
  float h = fract(s*47.1);
  vec3 hair = h<.72 ? vec3(.10,.09,.10) : h<.84 ? vec3(.30,.17,.10) : h<.93 ? vec3(.55,.54,.53) : vec3(.72,.48,.20);
  vec3 c = vPart<.5 ? cloth : vPart<1.5 ? pants : vPart<2.5 ? skin : hair;
  c = mix(c, vPart<1.5 ? c : (lum>.45 ? vec3(.11,.11,.13) : vec3(.94,.90,.82)), uMono);
  float l = dot(N, normalize(vec3(-.62,.66,.42)));
  float tone = .60 + .22*smoothstep(-.05,.10,l) + .20*smoothstep(.45,.62,l);
  c *= tone; c = mix(c, c*uGroundNow*1.7, .22*(1.-smoothstep(-.4,.5,N.y)));
  float dim = clamp(-vHi,0.,1.);
  c = mix(c, uGroundNow*(.72+.2*tone), dim*.8);
  c += max(0.,vHi)*.06;
  o = vec4(c,1.);
}`

export const shadowVert = COMMON + PERSON + /* glsl */`
uniform vec2 uSun; out float vA;
void main(){
  Person p = person(); vec3 w = p.world; float h = max(w.y-p.base.y,0.);
  w.xz += uSun*h; w.y = p.base.y + .03; vA = 1.;
  gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); gl_Position.z -= .00012*gl_Position.w;
}`
export const shadowFrag = COMMON + /* glsl */`in float vA; out vec4 o; uniform vec3 uShade; void main(){ o = vec4(uShade,1.); }`

export const groundVert = COMMON + /* glsl */`
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; out vec3 vW;
void main(){ vW = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }`
export const groundFrag = COMMON + /* glsl */`
in vec3 vW; out vec4 o;
uniform vec3 uGA, uGB; uniform vec4 uDye; uniform sampler2D uDecA, uDecB; uniform vec2 uDecOn; uniform float uDecSize; uniform vec3 uCam, uGroundNow; uniform vec3 uFocus; uniform float uDist;
vec4 decal(sampler2D t, vec2 p){ vec2 uv = p/uDecSize+.5; if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) return vec4(0.); return texture(t, vec2(uv.x,1.-uv.y)); }
float speck(vec2 p){ vec2 i=floor(p), f=fract(p); float a=hash(i); vec2 c=.3+.4*vec2(hash(i+7.7),hash(i+3.1)); vec2 q=f-c; q.x*=.7+.9*hash(i+1.9);
  float r=.12+.24*hash(i+5.3); return step(.80,a)*(1.-smoothstep(r-.12,r+.04,length(q)+.10*vnoise(p*6.)))*smoothstep(.30,.62,vnoise(p*.13+3.)); }
void main(){
  vec2 p = vW.xz; float n = vnoise(p*.16)*7.+vnoise(p*.7)*2.2;
  float d = distance(p,uDye.xy); float k = smoothstep(uDye.z, uDye.z-uDye.w, d+n);
  vec3 c = mix(uGA,uGB,k);
  float edge = (1.-abs(k*2.-1.)); c = mix(c, uGB*.72, edge*.55);
  vec4 A = decal(uDecA,p)*uDecOn.x, B = decal(uDecB,p)*uDecOn.y;
  c = c*(1.-A.a)+A.rgb; c = c*(1.-B.a)+B.rgb;
  // 印刷网点：颗粒大小随镜头远近切换，避免闪烁
  float lv = log2(max(uDist,8.)/46.); float f0 = exp2(floor(lv)), kk = fract(lv);
  float g = mix(speck(p*7./f0), speck(p*3.5/f0), smoothstep(.3,.7,kk)) + .6*mix(speck(p*13./f0+40.), speck(p*6.5/f0+40.), smoothstep(.3,.7,kk));
  c = mix(c, vec3(.96,.93,.86), min(g,1.)*.30);
  c *= .975+.05*vnoise(p*.05);
  float r = distance(p, uFocus.xz)/(uDist*.62); c *= 1.03-.10*smoothstep(.35,1.5,r);
  c = mix(c, uGroundNow*vec3(.93,.93,.95), smoothstep(1.4,5.5,distance(vW,uCam)/uDist));
  o = vec4(c,1.);
}`

export const structVert = COMMON + /* glsl */`
in vec3 position; in vec3 normal; in vec3 color; uniform mat4 viewMatrix, projectionMatrix; uniform float uUp; out vec3 vN, vC, vW;
void main(){ vec3 p = position; p.y *= uUp; vN=normal; vC=color; vW=p; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`
export const structFrag = COMMON + /* glsl */`
in vec3 vN, vC, vW; out vec4 o; uniform float uUp; uniform vec3 uGroundNow;
void main(){ if(uUp<.004) discard; vec3 N = normalize(vN); float l = dot(N, normalize(vec3(-.62,.66,.42)));
  float tone = N.y>.7 ? 1.06 : .62 + .25*smoothstep(-.1,.7,l); vec3 c = vC*tone;
  vec2 q = abs(N.y)>.7 ? vW.xz : (abs(N.x)>.7 ? vW.zy : vW.xy); float g = step(.965, hash(floor(q*5.)));
  c = mix(c, vec3(.96,.93,.86), g*.10); if(N.y<.7) c = mix(c, uGroundNow*.55, .22*(1.-smoothstep(0.,3.5,vW.y)));
  o = vec4(c,1.); }`
export const structShadowVert = COMMON + /* glsl */`
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform float uUp; uniform vec2 uSun;
void main(){ vec3 p = position; p.y *= uUp; p.xz += uSun*p.y*.55; p.y = .02; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`

export const linkVert = COMMON + /* glsl */`
in vec3 position; in vec2 uv; uniform mat4 viewMatrix, projectionMatrix; out vec2 vUv; uniform vec2 uSun; uniform float uFlat;
void main(){ vUv=uv; vec3 p=position; if(uFlat>.5){ p.xz += uSun*p.y*.55; p.y=.035; } gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`
export const linkFrag = COMMON + /* glsl */`
in vec2 vUv; out vec4 o; uniform float uClock, uShow, uLen, uAlpha, uDash; uniform vec3 uCol; uniform float uFlat; uniform vec3 uShade;
void main(){
  if(vUv.x>uShow) discard;
  float x = vUv.x*uLen; float side = abs(vUv.y-.5)*2.;
  float headL = min(4.2, uLen*.3); float fromEnd = uShow*uLen-x; bool head = fromEnd<headL;
  if(head){ if(side>fromEnd/headL) discard; } else { if(side>.42) discard;
    float w = fract((x-uClock*5.)/3.4 + side*.22); if(uDash>.5 && w>.5) discard; if(uFlat<.5 && uDash<.5 && w>.82) { if(uAlpha<.02) discard; o=vec4(mix(uCol,vec3(.96,.93,.86),.45),uAlpha); return; } }
  if(uAlpha<.02) discard;
  o = uFlat>.5 ? vec4(uShade,1.) : vec4(uCol,uAlpha);
}`
