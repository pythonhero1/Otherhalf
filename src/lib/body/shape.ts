/**
 * The people and their clothes, as numbers. Twelve bodies were measured (two sexes, two ages, three sizes) and every
 * garment was draped on each of them. All twelve share the same points, so anyone in between is a blend.
 */
import type { Me } from "@/data/people";
import parts from "@/data/parts.json";

type Kind = "i16" | "u16" | "u8" | "f32";
type At = Record<string, [Kind, number, number]>;
type Info = { waist: number; floor: number; top: number; sh: number; aim: number };
export type Shape = { n: number; at: At; pos: At; kind: "top" | "legs" | "skirt"; over: boolean };
type Extra = { at: At; scale: [number, number, number][]; n: number; hide?: At };
const P = parts as unknown as { body: { n: number; at: At; race: At; people: Record<string, { at: At; info: Info[] }> }; wear: Record<string, Shape>; extra: Record<string, Extra> };
export const shapes = P.wear;
const kinds = { i16: Int16Array, u16: Uint16Array, u8: Uint8Array, f32: Float32Array }, Q = 1500;
export type Pack = Record<string, Int16Array | Uint16Array | Uint8Array | Float32Array>;

const kept = new Map<string, Promise<Pack>>();
/** Reads one packed file, once. */
export function pack(name: string, at: At): Promise<Pack> {
  let p = kept.get(name);
  if (!p) { p = fetch(`/body/${name}.bin`).then(async (r) => { if (!r.ok) throw new Error(name); const b = await r.arrayBuffer(); return Object.fromEntries(Object.entries(at).map(([k, [t, from, n]]) => [k, new kinds[t](b, from, n)])); }); p.catch(() => kept.delete(name)); kept.set(name, p); }
  return p;
}

const steps: Record<string, number> = { XS: 0, S: 0.5, M: 1, L: 1.34, XL: 1.67, "2XL": 2 };
const ages: Record<Me["age"], [string, number][]> = { "20": [["y", 1]], "40": [["y", 0.45], ["o", 0.55]], "60": [["o", 1]] };
type Mix = [group: string, size: "xs" | "m" | "xl", weight: number][];
/** Which measured bodies make up this one, and how much of each. */
export function mixOf(me: Me, size: string): Mix {
  const s = steps[size] ?? 1, [lo, hi, k] = s <= 1 ? (["xs", "m", s] as const) : (["m", "xl", s - 1] as const);
  return ages[me.age].flatMap(([a, w]) => ([[me.who + a, lo, w * (1 - k)], [me.who + a, hi, w * k]] as Mix).filter((x) => x[2] > 0));
}
const add = (to: Float32Array, from: Pack[string], w: number) => { const k = w / Q; for (let i = 0; i < to.length; i++) to[i] += from[i] * k; };
const blend = (n: number, mix: Mix, files: Record<string, Pack>) => { const o = new Float32Array(n * 3); for (const [g, z, w] of mix) add(o, files[g][z], w); return o; };
const infoOf = (mix: Mix, key: keyof Info) => mix.reduce((t, [g, z, w]) => t + P.body.people[g].info[["xs", "m", "xl"].indexOf(z)][key] * w, 0);
const groups = (m: Mix) => [...new Set(m.map((x) => x[0]))];
const all = async (names: string[], get: (n: string) => Promise<Pack>) => Object.fromEntries(await Promise.all(names.map(async (n) => [n, await get(n)] as const)));

export type Sizes = { top: string; bottom: string };
export type Body = { pos: Float32Array; waist: number; floor: number; height: number; up: Mix; low: Mix; swing: number; shoulder: number };
/** The upper body takes the size of the top and the lower body the size of the bottom, easing from one to the other at the waist. */
function join(up: Float32Array, low: Float32Array, half: Pack[string], arm: Pack[string], swing: number, shoulder: number) {
  for (let i = 0, j = 0; i < half.length; i++, j += 3) {
    const k = half[i] / 255; for (let c = 0; c < 3; c++) low[j + c] += (up[j + c] - low[j + c]) * k;
    // Wider hips push the hands out.
    if (arm[i] && swing) low[j] += Math.sign(low[j]) * swing * Math.max(0, shoulder - low[j + 1]) * (arm[i] / 255);
  }
  return low;
}
export async function bodyOf(me: Me, sizes: Sizes): Promise<Body> {
  const up = mixOf(me, sizes.top), low = mixOf(me, sizes.bottom), g = groups(up);
  const [base, people, ...heads] = await Promise.all([pack("base", P.body.at), all(g, (n) => pack(`p-${n}`, P.body.people[n].at)), ...ages[me.age].map(async ([a, w]) => [await pack(`h-${me.who}${a}-${me.face}`, P.body.race), w] as const)]);
  const swing = Math.max(0, infoOf(low, "aim") - infoOf(up, "aim")), shoulder = infoOf(up, "sh"), n = P.body.n, pos = join(blend(n, up, people), blend(n, low, people), base.half, base.arm, swing, shoulder);
  for (const [h, w] of heads) base.head.forEach((v, i) => { for (let c = 0; c < 3; c++) pos[v * 3 + c] += (h.d[i * 3 + c] / Q) * w; });
  return { pos, waist: (infoOf(up, "waist") + infoOf(low, "waist")) / 2, floor: infoOf(low, "floor"), height: infoOf(up, "top") - infoOf(low, "floor"), up, low, swing, shoulder };
}
export async function garment(name: string, b: Body) {
  const s = P.wear[name], g = groups(b.up), [shared, files] = await Promise.all([pack(`s-${name}`, s.at), all(g, (n) => pack(`w-${name}-${n}`, s.pos))]);
  return { shared, pos: join(blend(s.n, b.up, files), blend(s.n, b.low, files), shared.half, shared.arm, b.swing, b.shoulder) };
}
/** Hair, eyes and shoes: every point is held by three points of the skin. */
export async function extra(name: string, b: Body) {
  const x = P.extra[name], f = await pack(`x-${name}`, x.at), pos = new Float32Array(x.n * 3), p = b.pos, s = x.scale.map(([a, c, d], i) => Math.abs(p[a * 3 + i] - p[c * 3 + i]) / d);
  for (let i = 0; i < x.n * 3; i++) { const v = Math.floor(i / 3) * 3, c = i % 3; pos[i] = (f.w[v] * p[f.ref[v] * 3 + c] + f.w[v + 1] * p[f.ref[v + 1] * 3 + c] + f.w[v + 2] * p[f.ref[v + 2] * 3 + c]) + (f.d[i] / Q) * s[c]; }
  return { shared: f, pos };
}
export const hides = async (name: string) => { const x = P.extra[name]; return x?.hide ? (await pack(`m-${name}`, x.hide)).m : null; };
export const skinParts = () => pack("base", P.body.at);
/** Faces of the skin that show. Anything under cloth is left out, so it can never poke through. Nothing below the hem counts as covered. */
export function showing(base: Pack, masks: (Pack[string] | null)[], legs?: { hide: Pack[string]; hem: number; pos: Float32Array }) {
  const hid = (v: number) => masks.some((m) => m && v < 13380 && (m[v >> 3] >> (7 - (v & 7))) & 1) || (!!legs && v < 13380 && legs.pos[v * 3 + 1] > legs.hem + 0.2 && !!((legs.hide[v >> 3] >> (7 - (v & 7))) & 1)), dead = new Uint8Array(base.src.length); base.src.forEach((v, i) => { dead[i] = hid(v) ? 1 : 0; });
  const out: number[] = []; for (let i = 0; i < base.i.length; i += 3) { const [a, b, c] = [base.i[i], base.i[i + 1], base.i[i + 2]]; if (!(dead[a] && dead[b] && dead[c])) out.push(a, b, c); } return new Uint16Array(out);
}
/** Smooth normals, worked out on the real points and then handed to the copies along each seam. */
export function normals(pos: Float32Array, src: Pack[string], index: ArrayLike<number>) {
  const n = new Float32Array(pos.length), out = new Float32Array(src.length * 3);
  for (let i = 0; i < index.length; i += 3) {
    const a = src[index[i]] * 3, b = src[index[i + 1]] * 3, c = src[index[i + 2]] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const p of [a, b, c]) { n[p] += x; n[p + 1] += y; n[p + 2] += z; }
  }
  for (let i = 0; i < src.length; i++) { const v = src[i] * 3, l = Math.hypot(n[v], n[v + 1], n[v + 2]) || 1; out[i * 3] = n[v] / l; out[i * 3 + 1] = n[v + 1] / l; out[i * 3 + 2] = n[v + 2] / l; }
  return out;
}
export const spread = (pos: Float32Array, src: Pack[string]) => { const o = new Float32Array(src.length * 3); for (let i = 0; i < src.length; i++) { const v = src[i] * 3; o[i * 3] = pos[v]; o[i * 3 + 1] = pos[v + 1]; o[i * 3 + 2] = pos[v + 2]; } return o; };
