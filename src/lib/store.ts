"use client";
import { useCallback, useSyncExternalStore } from "react";
import { itemOf, sizeFor, type Item } from "@/data/clothes";
import { someone, type Me } from "@/data/people";
import { shopOf } from "@/data/shops";
import { answer, cash, lineId, quote, type Lang, type Line, type Money, type Piece, type Quote, type Way } from "./rules";
import { say } from "./words";

export type Address = { id: string; label: string; name: string; street: string; city: string; code: string };
export type Card = { id: string; name: string; last: string; until: string; brand: string };
export type Order = { id: number; lines: Line[]; quote: Quote; way: Way; to: Address; pay: string; placedAt: number; cancelled?: boolean; returned?: string[] };
export type Said = { me: boolean; text: string };
export type Review = { name: string; stars: number; text: string };
export type State = {
  user: { name: string; email: string; phone: string } | null; me: Me; sizes: { top: string; bottom: string; shoe: string }; front: { top: string; bottom: string };
  lines: Line[]; code: string | null; way: Way; items: string[]; pairs: string[]; follows: string[]; addresses: Address[]; address: string; cards: Card[]; pay: string; orders: Order[];
  chats: Record<string, Said[]>; reviews: Record<string, Review[]>; recent: string[]; lang: Lang; money: Money; look: "auto" | "light" | "dark"; read: number; hinted: boolean; news: boolean;
};
const day = 864e5, home: Address = { id: "home", label: "Home", name: "Ama Reed", street: "14 Quay Street", city: "Harbour Town", code: "HT1 4QS" }, work: Address = { id: "work", label: "Work", name: "Ama Reed", street: "200 Mill Road, floor 3", city: "Harbour Town", code: "HT2 7MR" };
const pair = (a: string, b: string): Line => { const items = [{ slug: a, size: "S" }, { slug: b, size: "L" }]; return { id: lineId(items), items, count: 1 }; };
const past = (id: number, ago: number, now: number, lines: Line[], more: Partial<Order> = {}): Order => ({ id, lines, quote: quote(lines, null, "standard", 0), way: "standard", to: home, pay: "Visa 4242", placedAt: now - ago * day, ...more });
const fresh = (now: number): State => ({
  user: { name: "Ama Reed", email: "ama@example.com", phone: "+1 555 0142" }, me: someone.f, sizes: { top: "S", bottom: "L", shoe: "38" }, front: { top: "stripe-tee", bottom: "dot-skirt" }, lines: [], code: null, way: "standard", items: ["knit-vest", "red-heels"], pairs: ["crop-tee/slim-chinos", "daisy-blouse/wide-legs"], follows: ["upstairs"],
  addresses: [home, work], address: "home", cards: [{ id: "c1", name: "Ama Reed", last: "4242", until: "09/29", brand: "Visa" }], pay: "c1", orders: [past(2046, 6, now, [pair("boxy-tee", "linen-pants-brown")]), past(2019, 24, now, [pair("rib-tank", "skinny-jeans")], { returned: ["0:1"] })],
  chats: {}, reviews: {}, recent: ["wide trousers", "stripes"], lang: "en", money: "USD", look: "auto", read: 0, hinted: false, news: true,
});
export const KEY = "otherhalf-2"; const server = fresh(Date.UTC(2026, 0, 1)); let state = server, loaded = false; const heard = new Set<() => void>();
function load() { loaded = true; const first = fresh(Date.now()); try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); state = s ? { ...first, ...s } : first; } catch { state = first; } }
export const get = () => { if (!loaded && typeof window !== "undefined") load(); return state; };
export function set(change: Partial<State> | ((s: State) => Partial<State>)) { const s = get(); state = { ...s, ...(typeof change === "function" ? change(s) : change) }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} heard.forEach((f) => f()); }
const listen = (f: () => void) => { heard.add(f); const other = (e: StorageEvent) => { if (e.key === KEY) { load(); f(); } }; addEventListener("storage", other); return () => { heard.delete(f); removeEventListener("storage", other); }; };
export const useStore = () => useSyncExternalStore(listen, get, () => server);
/** False while the page still shows what the server sent. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);
export const newId = (kind: string) => kind + Date.now().toString(36);
/** The words and prices in the language and currency that were chosen. */
export function useT() { const { lang } = useStore(); return useCallback((text: string, put?: Record<string, string | number>) => say(lang, text, put), [lang]); }
export function useCash() { const { money, lang } = useStore(); return useCallback((cents: number) => cash(cents, money, lang), [money, lang]); }

export const homeOf = (s: State) => s.addresses.find((a) => a.id === s.address) ?? s.addresses[0];
export const ways: Record<string, string> = { wallet: "Pocket Pay", bank: "Bank transfer", door: "Cash at the door" };
export const payName = (s: State) => { const c = s.cards.find((x) => x.id === s.pay); return c ? `${c.brand} ${c.last}` : (ways[s.pay] ?? ways.door); };
export const mySize = (s: State, i: Item) => sizeFor(i, s.sizes);
export const inMySize = (s: State, i: Item) => i.stock[mySize(s, i)] > 0;

export function add(items: Piece[], count = 1) { set((s) => { const id = lineId(items), same = s.lines.find((l) => l.id === id); return { lines: same ? s.lines.map((l) => (l === same ? { ...l, count: Math.min(9, l.count + count) } : l)) : [...s.lines, { id, items, count }] }; }); }
export const setCount = (id: string, n: number) => set((s) => ({ lines: n > 0 ? s.lines.map((l) => (l.id === id ? { ...l, count: n } : l)) : s.lines.filter((l) => l.id !== id), code: n > 0 || s.lines.length > 1 ? s.code : null }));
/** Changes one half of a line; if that makes it the same as another line, the two are added together. */
export function swap(id: string, at: number, piece: Piece): string {
  const old = get().lines.find((l) => l.id === id); if (!old) return id;
  const items = old.items.map((p, i) => (i === at ? piece : p)), next = lineId(items); if (next === id) return id;
  set((s) => { const twin = s.lines.find((l) => l.id === next); return { lines: s.lines.filter((l) => l !== twin).map((l) => (l.id === id ? { id: next, items, count: Math.min(9, l.count + (twin?.count ?? 0)) } : l)) }; });
  return next;
}
export function join(a: Line, b: Line) { const n = Math.min(a.count, b.count); add([a.items[0], b.items[0]], n); setCount(a.id, a.count - n); setCount(b.id, b.count - n); }
const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((i) => i !== x) : [x, ...list]);
export const saveItem = (slug: string) => set((s) => ({ items: flip(s.items, slug) }));
export const savePair = (key: string) => set((s) => ({ pairs: flip(s.pairs, key) }));
export const follow = (slug: string) => set((s) => ({ follows: flip(s.follows, slug) }));
export const remember = (q: string) => { if (q.trim().length > 1) set((s) => ({ recent: [q.trim(), ...s.recent.filter((r) => r.toLowerCase() !== q.trim().toLowerCase())].slice(0, 6) })); };
export function place(): number { const s = get(), id = Math.max(2000, ...s.orders.map((o) => o.id)) + 1, now = Date.now(); set({ orders: [{ id, lines: s.lines, quote: quote(s.lines, s.code, s.way, now), way: s.way, to: homeOf(s), pay: payName(s), placedAt: now }, ...s.orders], lines: [], code: null }); return id; }
export const editOrder = (id: number, o: Partial<Order>) => set((s) => ({ orders: s.orders.map((x) => (x.id === id ? { ...x, ...o } : x)) }));
export function write(shop: string, text: string) {
  const put = (m: Said) => set((s) => ({ chats: { ...s.chats, [shop]: [...(s.chats[shop] ?? []), m] } }));
  put({ me: true, text }); setTimeout(() => put({ me: false, text: answer(text, shopOf(shop)!.name) }), 1100);
}
export const giveReview = (slug: string, r: Review) => set((s) => ({ reviews: { ...s.reviews, [slug]: [r, ...(s.reviews[slug] ?? [])] } }));

export type News = { id: string; at: number; title: string; text: string; href: string; slugs: string[] };
/** Notifications are worked out from what is saved, so there is nothing to keep in step. */
export function newsOf(s: State, now: number): News[] {
  const own = s.orders.filter((o) => !o.cancelled).map((o) => ({ id: `o${o.id}`, at: o.placedAt, title: `Order ${o.id}`, text: "Follow it, or send a half back.", href: `/orders/${o.id}`, slugs: o.lines[0].items.map((p) => p.slug) }));
  const cheap = (s.news ? s.items : []).map((i) => itemOf(i)!).filter((i) => i?.was).map((i) => ({ id: `s${i.slug}`, at: now - day, title: `${i.name} costs less now`, text: "You saved this one.", href: `/item/${i.slug}`, slugs: [i.slug] }));
  const shops = s.follows.map((f) => shopOf(f)!).map((f, n) => ({ id: `f${f.slug}`, at: now - (2 + n) * day, title: `${f.name} has something new`, text: f.line, href: `/shops/${f.slug}`, slugs: [f.face] }));
  return [...own, ...cheap, ...shops].sort((a, b) => b.at - a.at);
}
