import { bottoms, itemOf, tops, type Half, type Item } from "./clothes";
export type Pair = { top: string; bottom: string; loved: number; tag: string[] };
/** Pairs other people have loved the most. */
export const pairs: Pair[] = [
  { top: "stripe-tee", bottom: "dot-skirt", loved: 2140, tag: ["Weekend"] }, { top: "crop-tee", bottom: "slim-chinos", loved: 1985, tag: ["Weekend", "Going out"] }, { top: "big-tee-white", bottom: "easy-shorts-navy", loved: 1760, tag: ["Weekend"] }, { top: "knit-cami", bottom: "wide-florals", loved: 1644, tag: ["Going out"] },
  { top: "daisy-blouse", bottom: "wide-legs", loved: 1520, tag: ["Work", "Going out"] }, { top: "big-tee-black", bottom: "cargos-lilac", loved: 1433, tag: ["Weekend"] }, { top: "rib-tank", bottom: "skinny-jeans", loved: 1390, tag: ["Going out"] }, { top: "boxy-tee", bottom: "linen-pants-brown", loved: 1204, tag: ["Work", "Weekend"] },
  { top: "pearl-tank", bottom: "red-palms", loved: 1118, tag: ["Going out"] }, { top: "frill-cami", bottom: "denim-shorts", loved: 987, tag: ["Weekend"] }, { top: "rib-bralet", bottom: "palazzos", loved: 903, tag: ["Going out"] }, { top: "big-tee-white", bottom: "cropped-linen-mint", loved: 856, tag: ["Work"] },
];
export const pairKey = (top: string, bottom: string) => `${top}/${bottom}`;
export const splitKey = (key: string): [Item, Item] | null => { const [a, b] = key.split("/").map(itemOf); return a?.half === "top" && b?.half === "bottom" ? [a, b] : null; };
/** What goes with a piece: the loved pairs first, then whatever sits on a different colour. */
export function othersFor(item: Item, n = 6): Item[] {
  const other: Half = item.half === "top" ? "bottom" : "top", list = other === "top" ? tops : bottoms;
  const known = pairs.filter((p) => p[item.half as Half] === item.slug).map((p) => itemOf(p[other])!);
  return [...known, ...list.filter((x) => !known.includes(x) && x.bg !== item.bg && x.tint !== item.tint)].slice(0, n);
}
const DAY = 864e5, local = (t: number) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / DAY);
/** One pair a day costs a quarter less, until midnight where you are. */
export const todays = (now: number) => pairs[((local(now) * 5) % pairs.length + pairs.length) % pairs.length];
export const untilMidnight = (now: number) => { const d = new Date(now); d.setHours(24, 0, 0, 0); return d.getTime() - now; };
export const isTodays = (top: string, bottom: string, now: number) => { const p = todays(now); return p.top === top && p.bottom === bottom; };
