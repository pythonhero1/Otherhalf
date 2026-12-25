import * as T from "three";
import type { Look, Print } from "@/data/looks";

const canvas = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); return c; };
const texture = (c: HTMLCanvasElement, colour: boolean) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (colour) t.colorSpace = T.SRGBColorSpace; return t; };
const dice = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
/** Repeats a drawing over the edges of its tile, so that the print has no joins. */
const around = (x: CanvasRenderingContext2D, size: number, px: number, py: number, draw: () => void) => { for (const a of [-size, 0, size]) for (const b of [-size, 0, size]) { x.save(); x.translate(px + a, py + b); draw(); x.restore(); } };
const grain = (x: CanvasRenderingContext2D, size: number, b: string, n: number, line: (r: () => number) => [number, number]) => { const r = dice(7); x.strokeStyle = b; for (let i = 0; i < n; i++) { const [dx, dy] = line(r); x.globalAlpha = 0.12 + r() * 0.35; x.lineWidth = 1 + r() * 1.5; around(x, size, r() * size, r() * size, () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(dx, dy); x.stroke(); }); } x.globalAlpha = 1; };

/** Each print: how wide one repeat is in decimetres, and how it is drawn. */
const prints: Record<Print, [number, number, (x: CanvasRenderingContext2D, l: Look, s: number) => void]> = {
  plain: [1, 4, () => {}], rib: [1, 4, () => {}], canvas: [1, 4, () => {}],
  stripe: [0.84, 256, (x, l, s) => { x.fillStyle = l.b!; x.fillRect(0, 0, s, s * 0.42); }],
  dot: [0.62, 256, (x, l, s) => { x.fillStyle = l.b!; for (const [a, b] of [[0.25, 0.25], [0.75, 0.75]]) { x.beginPath(); x.arc(a * s, b * s, s * 0.085, 0, 7); x.fill(); } }],
  fleck: [0.5, 256, (x, l, s) => { const r = dice(5); x.strokeStyle = l.b!; x.lineCap = "round"; x.lineWidth = s * 0.03; for (let i = 0; i < 13; i++) { const a = r() * 6.3; around(x, s, ((i * 0.382) % 1) * s, (i / 13) * s, () => { x.rotate(a); x.beginPath(); x.moveTo(-s * 0.035, 0); x.lineTo(s * 0.035, 0); x.stroke(); }); } }],
  daisy: [1.15, 512, (x, l, s) => { const r = dice(11); [[0.2, 0.18], [0.7, 0.3], [0.42, 0.55], [0.9, 0.68], [0.16, 0.8], [0.62, 0.88]].forEach(([px, py], i) => { const z = s * (i % 2 ? 0.05 : 0.066), turn = r() * 6; around(x, s, px * s, py * s, () => { x.rotate(turn); x.fillStyle = l.b!; for (let k = 0; k < 9; k++) { x.rotate(Math.PI / 4.5); x.beginPath(); x.ellipse(0, -z * 0.95, z * 0.3, z * 0.72, 0, 0, 7); x.fill(); } x.fillStyle = l.c!; x.beginPath(); x.arc(0, 0, z * 0.42, 0, 7); x.fill(); }); }); }],
  palm: [2.7, 1024, (x, l, s) => { [[0.25, 0.28, 0.4, 0.34], [0.76, 0.2, -0.7, 0.28], [0.55, 0.66, 2.5, 0.36], [0.06, 0.78, 1.2, 0.27], [0.92, 0.86, -2.2, 0.25]].forEach(([px, py, turn, z], i) => around(x, s, px * s, py * s, () => { x.rotate(turn); x.lineCap = "round"; x.strokeStyle = i % 2 ? l.c! : l.b!; const n = 15, R = z * s; for (let k = 0; k <= n; k++) { const f = k / n, y = R * (0.55 - f), w = R * 0.52 * Math.sin(Math.PI * (0.16 + f * 0.8)); x.lineWidth = R * 0.042; for (const g of [-1, 1]) { x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(g * w * 0.55, y - R * 0.05, g * w, y - R * 0.2); x.stroke(); } } x.lineWidth = R * 0.03; x.beginPath(); x.moveTo(0, R * 0.72); x.lineTo(0, -R * 0.55); x.stroke(); })); }],
  ink: [2.2, 1024, (x, l, s) => { const r = dice(23); [[0.24, 0.22, 0.15], [0.74, 0.36, 0.12], [0.44, 0.7, 0.17], [0.92, 0.82, 0.11], [0.08, 0.6, 0.09]].forEach(([px, py, z]) => { const turn = r() * 6, R = z * s; around(x, s, px * s, py * s, () => { x.rotate(turn); x.strokeStyle = l.b!; x.lineWidth = s * 0.006; x.fillStyle = l.c!; for (let k = 0; k < 6; k++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-R * 0.75, -R * 0.35, -R * 0.45, -R * 1.05, 0, -R); x.bezierCurveTo(R * 0.45, -R * 1.05, R * 0.75, -R * 0.35, 0, 0); x.fill(); x.stroke(); for (const g of [-0.12, 0, 0.12]) { x.beginPath(); x.moveTo(0, -R * 0.2); x.lineTo(g * R, -R * 0.72); x.stroke(); } } x.fillStyle = l.b!; x.beginPath(); x.arc(0, 0, R * 0.15, 0, 7); x.fill(); }); }); }],
  rose: [2.3, 1024, (x, l, s) => { const r = dice(31); [[0.26, 0.24, 0.13], [0.76, 0.18, 0.09], [0.6, 0.56, 0.15], [0.14, 0.7, 0.1], [0.86, 0.86, 0.12]].forEach(([px, py, z]) => { const turn = r() * 6, R = z * s; around(x, s, px * s, py * s, () => { x.rotate(turn); x.fillStyle = l.c!; for (const a of [0.6, 2.4, 4.4]) { x.save(); x.rotate(a); x.beginPath(); x.ellipse(0, -R * 1.2, R * 0.26, R * 0.55, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = l.b!; for (let k = 0; k < 7; k++) { x.save(); x.rotate((k / 7) * 6.283); x.beginPath(); x.ellipse(0, -R * 0.48, R * 0.46, R * 0.5, 0, 0, 7); x.fill(); x.restore(); } x.strokeStyle = l.a; x.lineWidth = R * 0.07; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(0, 0, R * (0.16 + k * 0.19), k * 1.9, k * 1.9 + 4.1); x.stroke(); } }); }); }],
  pearl: [1.5, 512, (x, l, s) => { for (const [a, b] of [[0.2, 0.2], [0.68, 0.38], [0.36, 0.72], [0.9, 0.84]]) { const g = x.createRadialGradient(a * s - 3, b * s - 4, 1, a * s, b * s, 20); g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, l.b!); g.addColorStop(1, "#b9ab98"); x.fillStyle = "#0a0d2088"; x.beginPath(); x.arc(a * s + 2, b * s + 4, 20, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(a * s, b * s, 19, 0, 7); x.fill(); } }],
  denim: [0.8, 512, (x, _l, s) => { grain(x, s, "#ffffff", 900, (r) => [0, 8 + r() * 34]); grain(x, s, "#0b1526", 700, (r) => [0, 6 + r() * 26]); }],
  linen: [0.9, 512, (x, l, s) => { grain(x, s, l.b!, 700, (r) => (r() > 0.5 ? [20 + r() * 90, 0] : [0, 20 + r() * 90])); grain(x, s, "#ffffff", 260, (r) => (r() > 0.5 ? [20 + r() * 60, 0] : [0, 20 + r() * 60])); }],
  marl: [0.7, 512, (x, l, s) => { grain(x, s, l.b!, 1500, (r) => [(r() - 0.5) * 8, 4 + r() * 12]); grain(x, s, "#ffffff", 500, (r) => [(r() - 0.5) * 8, 4 + r() * 10]); }],
};
let woven: T.Texture | null = null, knitted: T.Texture | null = null;
const weave = () => (woven ??= texture(canvas(128, 128, (x) => { const d = x.createImageData(128, 128), r = dice(3); for (let i = 0; i < 16384; i++) { const v = 128 + 46 * Math.sin(((i % 128) * Math.PI) / 4) * Math.cos(((i >> 7) * Math.PI) / 4) + r() * 46; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); }), false));
const knit = () => (knitted ??= texture(canvas(128, 128, (x) => { const d = x.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const u = (i % 128) / 128, w = (i >> 7) / 128, v = 225 * Math.pow(Math.abs(Math.sin(u * Math.PI * 2)), 0.7) + 28 * Math.sin(w * Math.PI * 16 + Math.abs(Math.sin(u * Math.PI * 2)) * 2); d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); }), false));

const vec = (hex?: string) => new T.Color(hex ?? "#000000");
export function cloth(look: Look, kind: "top" | "legs" | "skirt", over = false) {
  const [wide, size, draw] = prints[look.print], map = texture(canvas(size, size, (x) => { x.fillStyle = look.a; x.fillRect(0, 0, size, size); draw(x, look, size); }), true); map.repeat.set(1 / wide, 1 / wide);
  const isKnit = look.print === "rib", bump = (isKnit ? knit() : weave()).clone(); bump.needsUpdate = true; bump.repeat.setScalar(isKnit ? 3.6 : look.print === "canvas" || look.print === "denim" ? 3.4 : 5);
  const m = new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: isKnit ? 0.9 : 0.5, roughness: 0.94, side: T.DoubleSide, envMapIntensity: 0.7,
    // Where two layers touch, the outer one is drawn: the waistband over a tucked top, a loose hem over the waistband.
    polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: over ? -12000 : kind === "top" ? -3000 : -8000 });
  const dark = vec(look.a).multiplyScalar(0.55), rib = look.rib ? 1 : 0;
  const on = { uBand: { value: kind === "top" ? new T.Vector4(rib ? 0.24 : isKnit ? 0.16 : 0.12, rib ? 0.62 : 0, 0, rib ? 0.3 : 0) : new T.Vector4(0, 0, kind === "skirt" && !look.buttons ? 0.22 : 0.36, rib && kind === "legs" ? 0.42 : 0) }, uRib: { value: rib }, uDark: { value: dark }, uStitch: { value: vec(look.stitch ?? look.a).multiplyScalar(look.stitch ? 1 : 0.72) }, uHem: { value: kind === "skirt" ? 0.22 : 0.2 }, uFly: { value: look.fly ? 1 : 0 }, uPock: { value: look.pockets ? 1 : 0 }, uCargo: { value: look.cargo ? 1 : 0 }, uBut: { value: vec(look.buttons) }, uCord: { value: vec(look.cord) }, uHas: { value: new T.Vector3(look.buttons ? 1 : 0, look.cord ? 1 : 0, kind === "legs" ? 1 : kind === "top" ? 2 : 0) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, on);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 edge;attribute vec3 rest;varying vec4 vE;varying vec3 vR;varying vec2 vC;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvE=edge;vR=rest;vC=uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 vE;varying vec3 vR;varying vec2 vC;uniform vec4 uBand;uniform vec3 uDark,uStitch,uBut,uCord,uHas;uniform float uRib,uHem,uFly,uPock,uCargo;
float ln(float d,float w){float a=max(fwidth(d),.0001);return 1.-smoothstep(w-a*.5,w+a,abs(d));}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float dash(float t){return smoothstep(.18,.32,abs(fract(t*9.)-.5));}`).replace("#include <map_fragment>", `#include <map_fragment>
{ vec3 c=diffuseColor.rgb;float sm=0.,st=0.;
  vec4 e=vE;float band=0.;
  if(uBand.x>0.){band=max(band,step(e.x,uBand.x));sm=max(sm,ln(e.x-uBand.x,.012));}
  if(uBand.y>0.){band=max(band,step(e.y,uBand.y));sm=max(sm,ln(e.y-uBand.y,.012));}else if(uHas.z>1.5){st=max(st,ln(e.y-.17,.008)*dash(vC.x));sm=max(sm,ln(e.y-.19,.006)*.4);}
  if(uBand.z>0.){float k=step(e.z,uBand.z);band=max(band,k*uRib);sm=max(sm,ln(e.z-uBand.z,.013));st=max(st,(ln(e.z-.06,.008)+ln(e.z-uBand.z+.05,.008))*dash(vC.x)*(1.-uRib));}
  if(uBand.w>0.){band=max(band,step(e.w,uBand.w));sm=max(sm,ln(e.w-uBand.w,.012));}else if(uHas.z<1.5){st=max(st,ln(e.w-uHem,.009)*dash(vC.x));sm=max(sm,ln(e.w-uHem-.02,.006)*.35);}
  if(uRib>.5&&band>.5)c*=.86+.16*smoothstep(-.4,.4,sin(vC.x*62.));else if(uRib<.5&&uBand.x>0.&&e.x<uBand.x)c*=.95;
  float front=step(0.,vR.z);
  if(uHas.z>.5&&uHas.z<1.5){ sm=max(sm,ln(vC.x,.009)*.7*step(.38,e.z)); sm=max(sm,ln(vR.x,.012)*step(vR.y,-.36)*step(-2.6,vR.y)); }
  if(uHas.z>1.5){ float t=abs(vC.x); if(abs(vR.x)<2.)sm=max(sm,ln(t-2.12,.008)*.5*step(vR.y,3.6)); }
  if(uFly>.5&&front>.5){ float y=vR.y+1.45;float d=y>0.?abs(vR.x-.3):abs(length(vec2(vR.x,y/1.35))-.3);st=max(st,ln(d,.009)*step(vR.y,-.36)*step(-.01,vR.x)*dash(vR.y));float b=length(vec2(vR.x-.02,vR.y+.18));c=mix(c,mix(uStitch,vec3(.75,.66,.5),.6),1.-smoothstep(.06,.07,b)); }
  if(uPock>.5&&front>.5){ float d=seg(vec2(abs(vR.x),vR.y),vec2(1.02,-.38),vec2(1.62,-1.62));sm=max(sm,ln(d,.014));st=max(st,ln(d-.05,.008)*dash(vR.y)*step(abs(vR.x)-1.02,(-.38-vR.y)*.484)); }
  if(uCargo>.5){ vec2 q=abs(vec2(vC.x,vR.y+4.7))-vec2(.62,.78);float d=max(q.x,q.y);sm=max(sm,ln(d,.014));st=max(st,ln(d+.06,.008)*dash(vC.x+vR.y));float f=vR.y+4.22;sm=max(sm,ln(f,.014)*step(d,0.));c*=1.-.09*smoothstep(-.02,-.3,f)*0.+.0;c*=1.-.14*step(d,0.)*(1.-smoothstep(0.,.12,-f))*step(f,0.);c*=1.-.16*(1.-smoothstep(0.,.1,d))*step(0.,d); }
  if(uHas.x>.5&&front>.5){ sm=max(sm,ln(vR.x-.2,.011));st=max(st,ln(vR.x-.15,.008)*dash(vR.y));for(int i=0;i<5;i++){float d=length(vec2(vR.x,vR.y+.2+float(i)*.92));c=mix(c,c*.6,1.-smoothstep(.1,.15,d));c=mix(c,uBut*(.75+.5*smoothstep(-.1,.1,vR.y+.2+float(i)*.92-vR.x)),1.-smoothstep(.085,.1,d));} }
  c=mix(c,uDark,clamp(sm,0.,1.)*.62);c=mix(c,uStitch,clamp(st,0.,1.)*.8);
  if(uHas.y>.5&&front>.5){ float x=abs(vR.x)-.16-.05*sin(vR.y*2.6);float d=seg(vec2(abs(vR.x),vR.y),vec2(.05,-.2),vec2(.17,-.3));float k=max((1.-smoothstep(.03,.045,abs(x)))*step(vR.y,-.28)*step(-1.75,vR.y),1.-smoothstep(.045,.06,d));c=mix(c,uCord*(.82+.18*sin(vR.y*60.)),k); }
  diffuseColor.rgb=c; }`);
  };
  m.customProgramCacheKey = () => "cloth"; return m;
}
