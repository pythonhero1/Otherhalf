import { itemOf, type Item } from "@/data/clothes";
import { isTodays } from "@/data/pairs";

export type Piece = { slug: string; size: string };
/** One line in the basket: a pair (a top and a bottom) or a single piece. */
export type Line = { id: string; items: Piece[]; count: number };
export type Way = "standard" | "express";
export type Quote = { pieces: number; pairs: number; code: number; delivery: number; total: number };
export type Money = "USD" | "EUR" | "GBP" | "CAD" | "NGN";
export type Lang = "en" | "fr" | "es";

export const lineId = (items: Piece[]) => items.map((i) => `${i.slug}:${i.size}`).join("+");
export const isPair = (l: { items: Piece[] }) => l.items.length === 2;
export const thing = (p: Piece): Item => itemOf(p.slug)!;
export const each = (l: { items: Piece[] }) => l.items.reduce((n, p) => n + thing(p).price, 0);
/** What a pair saves: a tenth, or a quarter when it is today's pair. */
export const saving = (l: { items: Piece[] }, now: number) => (isPair(l) ? Math.round(each(l) * (isTodays(l.items[0].slug, l.items[1].slug, now) ? 0.25 : 0.1)) : 0);
export const pieces = (lines: Line[]) => lines.reduce((n, l) => n + l.items.length * l.count, 0);
export const shopsIn = (lines: { items: Piece[] }[]) => [...new Set(lines.flatMap((l) => l.items.map((p) => thing(p).shop)))];

export const codes: Record<string, { text: string; least: number; off: (sum: number) => number }> = {
  HALF5: { text: "$5 off when you spend $30", least: 3000, off: () => 500 },
  SEAM15: { text: "15% off when you spend $100", least: 10000, off: (n) => Math.round(n * 0.15) },
};
export const deliveryFor = (sum: number, way: Way) => (way === "express" ? 900 : sum >= 5000 ? 0 : 500);
export function quote(lines: Line[], code: string | null, way: Way, now: number): Quote {
  const all = lines.reduce((n, l) => n + each(l) * l.count, 0), off = lines.reduce((n, l) => n + saving(l, now) * l.count, 0), sum = all - off;
  const c = code ? codes[code] : undefined, less = c && sum >= c.least ? c.off(sum) : 0, delivery = lines.length ? deliveryFor(sum - less, way) : 0;
  return { pieces: all, pairs: off, code: less, delivery, total: sum - less + delivery };
}
/** A top and a bottom that were added separately and would cost less as a pair. */
export function couldPair(lines: Line[]): [Line, Line] | null {
  const single = (h: string) => lines.find((l) => l.items.length === 1 && thing(l.items[0]).half === h), a = single("top"), b = single("bottom");
  return a && b ? [a, b] : null;
}

// Fixed rates, for show.
export const monies: Record<Money, { rate: number; name: string }> = { USD: { rate: 1, name: "US dollar" }, EUR: { rate: 0.9, name: "Euro" }, GBP: { rate: 0.78, name: "British pound" }, CAD: { rate: 1.4, name: "Canadian dollar" }, NGN: { rate: 1500, name: "Nigerian naira" } };
export function cash(cents: number, money: Money, lang: Lang = "en") {
  const v = (cents / 100) * monies[money].rate, whole = money === "NGN" || Math.abs(v - Math.round(v)) < 0.005;
  return new Intl.NumberFormat({ en: "en-US", fr: "fr-FR", es: "es-ES" }[lang], { style: "currency", currency: money, currencyDisplay: "narrowSymbol", minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(v);
}

// An order takes about a minute here, so the whole journey can be watched.
export type Stage = "placed" | "collecting" | "together" | "moving" | "done" | "cancelled";
export const stages: Stage[] = ["placed", "collecting", "together", "moving", "done"];
const ends = [0.16, 0.45, 0.66, 1];
export function progress(o: { placedAt: number; way: Way; cancelled?: boolean }, now: number) {
  const p = Math.min(1, Math.max(0, (now - o.placedAt) / (o.way === "express" ? 30_000 : 50_000)));
  if (o.cancelled) return { stage: "cancelled" as Stage, p: 0, at: -1 };
  const at = ends.findIndex((e) => p < e); return { stage: stages[at < 0 ? 4 : at], p, at: at < 0 ? 4 : at };
}

/** Loose matching: every word has to be found somewhere in the piece. */
export function matches(i: Item, q: string) {
  const t = `${i.name} ${i.kind} ${i.tint} ${i.shop.replace("-", " ")} ${i.fabric} ${i.half} ${i.about} ${i.kind === "Trousers" ? "pants trouser" : ""} ${i.kind === "Tees" ? "tshirt t-shirt" : ""}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => t.includes(w) || (w.length > 3 && w.endsWith("s") && t.includes(w.slice(0, -1))));
}
export type Filter = { half: Item["half"]; kinds: string[]; tints: string[]; shops: string[]; under: number; mine: boolean; sale: boolean };
export type Sort = "loved" | "new" | "low" | "high" | "rated";
export function find(list: Item[], q: string, f: Filter, sort: Sort, sizeOf: (i: Item) => string) {
  const by: Record<Sort, (a: Item, b: Item) => number> = { loved: (a, b) => b.loved - a.loved, new: (a, b) => Number(!!b.fresh) - Number(!!a.fresh) || b.loved - a.loved, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rated: (a, b) => b.rating - a.rating };
  return list.filter((i) => i.half === f.half && matches(i, q) && (!f.kinds.length || f.kinds.includes(i.kind)) && (!f.tints.length || f.tints.includes(i.tint)) && (!f.shops.length || f.shops.includes(i.shop)) && (!f.under || i.price <= f.under) && (!f.sale || !!i.was) && (!f.mine || i.stock[sizeOf(i)] > 0)).sort(by[sort]);
}

/** A shop's answer to a message. */
export function answer(text: string, shop: string) {
  const t = text.toLowerCase();
  if (/size|fit|small|large|big/.test(t)) return "Go with your usual size. If you’re between two, take the bigger one.";
  if (/return|refund|send back|exchange|swap/.test(t)) return "You can send back one half and keep the other. Start it from your order.";
  if (/when|deliver|arrive|long|post|ship/.test(t)) return "We pack the same day. Your parcel leaves as soon as its other half gets here.";
  if (/stock|back in|restock|sold out/.test(t)) return "The next batch is due in about two weeks. Save it and we’ll tell you.";
  if (/thank|cheers|great/.test(t)) return "Any time!";
  return `Thanks for writing to ${shop}. Someone will look at this right away.`;
}
export const shopOpen = (hours: [number, number], d: Date) => { const h = d.getHours(), open = d.getDay() !== 0 && h >= hours[0] && h < hours[1]; return { open, text: open ? `Open until ${hours[1]}:00` : `Opens at ${hours[0]}:00` }; };
