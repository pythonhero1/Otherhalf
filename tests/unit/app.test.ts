import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clothesSizes, cutOf, ground, inkOn, items, itemOf } from "@/data/clothes";
import { looks } from "@/data/looks";
import { ages, dyes, hairs, someone, tones } from "@/data/people";
import { mixOf, shapes, showing } from "@/lib/body/shape";
import names from "@/data/names.json";
import { isTodays, othersFor, pairs, splitKey, todays, untilMidnight } from "@/data/pairs";
import { shopOf, shops } from "@/data/shops";
import { stories } from "@/data/stories";
import { answer, cash, codes, couldPair, find, lineId, monies, progress, quote, saving, shopOpen, type Line } from "@/lib/rules";
import { say, words } from "@/lib/words";

const line = (slugs: string[], count = 1): Line => { const l = slugs.map((slug) => ({ slug, size: "M" })); return { id: lineId(l), items: l, count }; };
/** A day on which the given pair is not the day's pair. */
const plain = [0, 1, 2].map((d) => Date.UTC(2026, 0, 5 + d, 12)).find((t) => !isTodays("rib-tank", "skinny-jeans", t))!;
describe("the clothes", () => {
  it("each have pictures, a shop, a cut and a name that has been fitted", () => { expect(items).toHaveLength(44); for (const i of items) { for (const who of i.half === "extra" ? [""] : ["-f", "-m"]) expect(existsSync(`public/clothes/${i.slug}${who}.webp`) && existsSync(`public/clothes/${i.slug}${who}-s.webp`), i.slug).toBe(true); expect(shopOf(i.shop), i.slug).toBeTruthy(); expect(cutOf(i.slug), i.slug).toBeTruthy(); if (i.half !== "extra") for (const w of i.name.split(" ")) expect(names, w).toHaveProperty(w); expect(Object.values(i.stock).filter((n) => n > 0).length, i.slug).toBeGreaterThan(i.sizes.length === 1 ? 0 : 3); expect(Object.values(i.stock).every((n) => n >= 0)).toBe(true); } });
  it("only point at things that exist", () => { for (const p of [...pairs, ...stories.flatMap((s) => s.parts)]) expect(splitKey(`${p.top}/${p.bottom}`), p.top).toBeTruthy(); for (const s of shops) expect(itemOf(s.face)).toBeTruthy(); expect(splitKey("dot-skirt/stripe-tee")).toBeNull(); });
  it("never put two halves on the same colour", () => { for (const a of items) for (const b of items) if (a.half === "top" && b.half === "bottom") expect(ground(b, a), a.slug + b.slug).not.toBe(a.bg); });
  it("keep names readable on every colour", () => { const L = (h: string) => { const [r, g, b] = [1, 3, 5].map((k) => { const v = parseInt(h.slice(k, k + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; for (const bg of new Set(items.flatMap((i) => [i.bg, i.alt]))) { const [x, y] = [L(bg), L(inkOn(bg))].sort((p, q) => q - p); expect((x + 0.05) / (y + 0.05), bg).toBeGreaterThan(4.5); } });
  it("suggest halves from the other half only", () => { const o = othersFor(itemOf("crop-tee")!); expect(o[0].slug).toBe("slim-chinos"); expect(o.every((i) => i.half === "bottom")).toBe(true); });
});
describe("the people", () => {
  const me = someone.f, spread = (m: ReturnType<typeof mixOf>) => m.reduce((n, x) => n + x[2], 0);
  it("have something to wear in every piece", () => { for (const i of items) if (i.half !== "extra") { const l = looks[i.slug]; expect(l, i.slug).toBeTruthy(); expect(shapes[l.shape].kind === "top", i.slug).toBe(i.half === "top"); for (const g of ["fy", "fo", "my", "mo"]) expect(existsSync(`public/body/w-${l.shape}-${g}.bin`), l.shape + g).toBe(true); } });
  it("are a fair blend at any age and size", () => { for (const who of ["f", "m"] as const) for (const age of ages) for (const z of clothesSizes) expect(spread(mixOf({ ...me, who, age }, z)), who + age + z).toBeCloseTo(1); expect(mixOf(me, "M")).toEqual([["fy", "m", 1]]); });
  it("each have a face and a head of hair", () => { for (const who of ["f", "m"]) for (const a of ages) for (const t of Object.values(tones)) expect(existsSync(`public/body/skin-${who}${a}-${t.face}.webp`)).toBe(true); for (const h of Object.keys(hairs)) expect(existsSync(`public/body/hair-${h}.webp`) && existsSync(`public/body/x-hair-${h}.bin`), h).toBe(true); });
  it("are only drawn where the cloth doesn’t cover them", () => { const base = { src: new Uint16Array([0, 1, 2, 3, 4, 5]), i: new Uint16Array([0, 1, 2, 3, 4, 5]) }; expect([...showing(base, [new Uint8Array([0b11100000])])]).toEqual([3, 4, 5]); expect([...showing(base, [null])]).toHaveLength(6); });
});
describe("the prices", () => {
  it("take a tenth off a pair, and nothing off a single", () => { expect(saving(line(["rib-tank", "skinny-jeans"]), plain)).toBe(760); expect(saving(line(["rib-tank"]), plain)).toBe(0); });
  it("take a quarter off today’s pair", () => { const p = todays(plain); expect(saving(line([p.top, p.bottom]), plain)).toBe(Math.round((itemOf(p.top)!.price + itemOf(p.bottom)!.price) / 4)); });
  it("add up", () => { const q = quote([line(["rib-tank", "skinny-jeans"], 2), line(["red-heels"])], "SEAM15", "express", plain); expect(q).toEqual({ pieces: 21000, pairs: 1520, code: Math.round(19480 * 0.15), delivery: 900, total: 21000 - 1520 - Math.round(19480 * 0.15) + 900 }); });
  it("charge for small deliveries only", () => { expect(quote([line(["crop-tee"])], null, "standard", plain).delivery).toBe(500); expect(quote([line(["red-heels"])], null, "standard", plain).delivery).toBe(0); expect(quote([], null, "standard", plain).total).toBe(0); });
  it("ignore a code until enough is spent", () => { expect(quote([line(["crop-tee"])], "HALF5", "standard", plain).code).toBe(0); expect(Object.keys(codes)).toHaveLength(2); });
  it("notice two singles that could be a pair", () => { const a = line(["crop-tee"]), b = line(["dot-skirt"]); expect(couldPair([b, a])).toEqual([a, b]); expect(couldPair([a, line(["red-heels"])])).toBeNull(); });
  it("read well in every currency", () => { expect(cash(2200, "USD")).toBe("$22"); expect(cash(5760, "USD")).toBe("$57.60"); expect(cash(1000, "NGN")).toBe("₦15,000"); expect(cash(1000, "EUR", "fr")).toMatch(/^9\s€$/); });
});
describe("finding things", () => {
  const f = { half: "bottom" as const, kinds: [], tints: [], shops: [], under: 0, mine: false, sale: false }, any = () => "L";
  it("matches words, plurals and filters", () => { expect(find(items, "wide trousers", f, "loved", any).length).toBeGreaterThan(2); expect(find(items, "stripes", { ...f, half: "top" }, "loved", any).map((i) => i.slug)).toContain("stripe-tee"); expect(find(items, "", { ...f, kinds: ["Skirts"] }, "low", any).map((i) => i.slug)).toEqual(["button-skirt", "dot-skirt"]); expect(find(items, "", { ...f, sale: true }, "loved", any).every((i) => i.was)).toBe(true); });
  it("hides what is sold out in your size", () => { expect(find(items, "", { ...f, mine: true }, "loved", any).every((i) => i.stock.L > 0)).toBe(true); });
});
describe("the rest", () => {
  it("walks an order from the shops to the door", () => { const o = { placedAt: 0, way: "standard" as const }; expect([0, 10_000, 25_000, 40_000, 60_000].map((t) => progress(o, t).stage)).toEqual(["placed", "collecting", "together", "moving", "done"]); expect(progress({ ...o, cancelled: true }, 1).stage).toBe("cancelled"); });
  it("counts down to midnight", () => { expect(untilMidnight(new Date(2026, 4, 1, 23, 0, 0).getTime())).toBe(3600_000); });
  it("answers messages and knows when shops open", () => { expect(answer("Which size?", "Plainly")).toMatch(/size/); expect(answer("hm", "Plainly")).toMatch(/Plainly/); expect(shopOpen([8, 18], new Date(2026, 0, 5, 9)).open).toBe(true); expect(shopOpen([8, 18], new Date(2026, 0, 4, 9)).open).toBe(false); });
  it("has every phrase in French and Spanish, with the same blanks to fill", () => {
    const files = ["src/screens", "src/components"].flatMap((d) => readdirSync(d).map((n) => `${d}/${n}`)), used = new Set<string>();
    for (const n of files) for (const m of readFileSync(n, "utf8").matchAll(/\bt\((?:[^()"]*\? )?"((?:[^"\\]|\\.)*)"(?:\s*:\s*"((?:[^"\\]|\\.)*)")?/g)) { used.add(m[1]); if (m[2]) used.add(m[2]); }
    for (const x of [...items.flatMap((i) => [i.kind, i.tint]), ...Object.values(codes).map((c) => c.text), ...Object.values(monies).map((m) => m.name), ...Object.values(hairs), ...[...Object.values(tones), ...Object.values(dyes)].map((x) => x.name), "Body", "Skin", "Hair", "Shoes", "20s", "40s", "60 and over", "Whole outfit", "Top", "Bottom", "On top", "Below"]) used.add(x);
    expect([...used].filter((k) => !words[k])).toEqual([]); const blanks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(); for (const [k, v] of Object.entries(words)) for (const x of v) expect(blanks(x), k).toBe(blanks(k)); expect(say("fr", "Order {id}", { id: 7 })).toBe("Commande 7");
  });
});
