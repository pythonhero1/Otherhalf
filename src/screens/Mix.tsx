"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bottoms, colours, ground, halves, inkOn, itemOf, tops, type Item } from "@/data/clothes";
import { pairKey } from "@/data/pairs";
import { get, inMySize, savePair, set, useCash, useReady, useStore, useT } from "@/lib/store";
import { saving } from "@/lib/rules";
import { useMinute } from "@/lib/now";
import { Mark } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { PairSheet } from "@/components/PairSheet";
import { useLive } from "@/lib/body/live";
import { Reel, type Live, type ReelHandle } from "@/components/Reel";
import { BagButton, Go, Nav, toast } from "@/components/ui";

const startAt = () => { const q = typeof window === "undefined" ? null : new URLSearchParams(location.search), f = get().front, a = itemOf(q?.get("top") ?? ""), b = itemOf(q?.get("bottom") ?? ""); return { top: a?.half === "top" ? a : itemOf(f.top)!, bottom: b?.half === "bottom" ? b : itemOf(f.bottom)! }; };
export function Mix() { const ready = useReady(); return <Stage key={String(ready)} live={ready} />; }

function Stage({ live }: { live: boolean }) {
  const s = useStore(), t = useT(), money = useCash(), now = useMinute(), [first] = useState(() => (live ? startAt() : { top: tops[0], bottom: bottoms[0] })), [on, setOn] = useState(first), [ask, setAsk] = useState(false), up = useRef<ReelHandle>(null), down = useRef<ReelHandle>(null), [turn, setTurn] = useState(0);
  // Only what comes in your sizes, plus whatever you arrived with.
  const [list] = useState(() => { const of = (h: "top" | "bottom") => { const l = halves[h].filter((i) => i === first[h] || !live || inMySize(get(), i)); return { l, at: l.indexOf(first[h]) }; }; return { top: of("top"), bottom: of("bottom") }; });
  const key = pairKey(on.top.slug, on.bottom.slug), saved = s.pairs.includes(key), pair = { items: [{ slug: on.top.slug, size: "" }, { slug: on.bottom.slug, size: "" }] }, whole = on.top.price + on.bottom.price;
  const pick = (h: "top" | "bottom") => (i: Item) => { setOn((o) => ({ ...o, [h]: i })); };
  useEffect(() => { if (!live) return; const id = setTimeout(() => set({ front: { top: on.top.slug, bottom: on.bottom.slug } }), 250); return () => clearTimeout(id); }, [on, live]);
  // The window around the phone, and the phone's clock, take the colours of the two halves.
  useEffect(() => { const r = document.documentElement.style, a = on.top.bg, b = ground(on.bottom, on.top); r.setProperty("--a", a); r.setProperty("--ai", inkOn(a)); r.setProperty("--b", b); r.setProperty("--bi", inkOn(b)); }, [on]);
  useEffect(() => { if (!live || get().hinted) return; const a = setTimeout(() => up.current?.nudge(), 1300), b = setTimeout(() => { down.current?.nudge(); set({ hinted: true }); }, 2200); return () => { clearTimeout(a); clearTimeout(b); }; }, [live]);
  // The still pictures come first. Once the page is quiet, the person you chose takes their place, in 3D.
  const box = useRef<HTMLDivElement>(null), [quiet, setQuiet] = useState(false), where = useRef({ top: list.top.at, bottom: list.bottom.at });
  useEffect(() => { if (!live) return; const go = () => setQuiet(true), id = setTimeout(go, document.readyState === "complete" && performance.now() > 6000 ? 60 : 1500); addEventListener("pointerdown", go, { once: true }); return () => { clearTimeout(id); removeEventListener("pointerdown", go); }; }, [live]);
  const [begin] = useState([first.top.slug, first.bottom.slug]), worn = useRef(begin), { state, again, shot } = useLive(box, quiet, s.me, s.sizes, begin, ({ stage, figure, w, h }) => {
    const phone = box.current!.closest(".phone")!, u = Math.min(phone.clientWidth / 390, phone.clientHeight / 740), seam = box.current!.parentElement!.querySelector<HTMLElement>(".reel")!.offsetHeight, view = { u: 30 * u, seam, mid: w / 2 + 55 * u }; if (seam > h) return;
    const slug = (half: "top" | "bottom", n: number) => { const l = list[half].l; return l[((n % l.length) + l.length) % l.length].slug; };
    // While a half slides, two of its pieces can be seen at once. Each is drawn in its place, with the other half as it was.
    const parts = (["top", "bottom"] as const).map((half) => { const p = where.current[half], n = Math.floor(p + 1e-4), f = Math.max(0, p - n); return (f < 1e-3 ? [[slug(half, n), 0]] : [[slug(half, n), -f * w], [slug(half, n + 1), (1 - f) * w]]) as [string, number][]; });
    const rest = parts.map((p, k) => p.reduce((a, b) => (Math.abs(b[1]) < Math.abs(a[1]) ? b : a))[0] ?? worn.current[k]); rest.forEach((x, k) => { if (figure.has(x)) worn.current[k] = x; });
    stage.plate.visible = false; stage.clear(); const [a, b] = worn.current;
    if (parts.every((p) => p.length === 1) && figure.has(parts[0][0][0]) && figure.has(parts[1][0][0])) { figure.wear(parts[0][0][0], parts[1][0][0]); stage.draw(view); return; }
    for (const [x, dx] of parts[0]) if (figure.has(x) && figure.wear(x, b)) stage.draw(view, "top", dx);
    for (const [x, dx] of parts[1]) if (figure.has(x) && figure.wear(a, x)) stage.draw(view, "bottom", dx);
  });
  const on3d = state === "on", reels = useMemo<Live>(() => ({ at: (half, pos) => { where.current[half] = pos; again(); }, has: (x) => on3d && !!shot.current?.figure.has(x) }), [again, shot, on3d]);
  const redraw = useCallback(() => { up.current?.draw(); down.current?.draw(); }, []);
  // The rest of the rail is fetched one piece at a time, nearest first, so that sliding never shows a gap.
  useEffect(() => {
    if (!on3d) return; redraw(); let gone = false; const f = shot.current!.figure, near = (h: "top" | "bottom") => { const l = list[h].l, at = Math.round(where.current[h]); return l.map((_, k) => l[(((at + (k % 2 ? (k + 1) / 2 : -k / 2)) % l.length) + l.length) % l.length].slug); }, [x, y] = [near("top"), near("bottom")], save = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    (async () => { for (let k = 0; k < Math.max(x.length, y.length) && !gone; k++) { await Promise.all([x[k], y[k]].filter(Boolean).map((n) => f.load(n).catch(() => {}))); if (gone) return; redraw(); if (save && k > 2) return; await new Promise((r) => setTimeout(r, k < 4 ? 30 : 120)); } })();
    return () => { gone = true; };
  }, [on3d, s.me, s.sizes, list, redraw, shot]);
  const shuffle = () => { const some = (n: number, least: number) => { const by = least + Math.floor(Math.random() * Math.max(1, n - 1)); return by % n ? by : by + 1; }; set({ hinted: true }); setTurn(turn + 1); up.current?.by(some(list.top.l.length, 5), 1700); down.current?.by(some(list.bottom.l.length, 7), 2200); };
  return <div className="screen"><main className="vivid relative min-h-0 flex-1 overflow-hidden" style={{ background: colours.pink }}><h1 className="sr-only">Otherhalf. {t("Mix a top and a bottom")}</h1>
    <Reel ref={up} half="top" list={list.top.l} start={list.top.at} onPick={pick("top")} first live={reels} /><Reel ref={down} half="bottom" list={list.bottom.l} start={list.bottom.at} other={on.top} onPick={pick("bottom")} first live={reels} /><div ref={box} className="body3d" />
    <div className="pointer-events-none absolute inset-x-4 flex items-start justify-between [&>*]:pointer-events-auto" style={{ top: "calc(14px + var(--top))" }}><Go href="/stories" className="round white" aria-label={t("Otherhalf stories")}><Mark /></Go><Go href="/sizes" className="chip num mr-auto ml-2 !min-h-[46px] !rounded-full !bg-cream !px-3.5 !text-coal"><Icon name="user" size={20} />{s.sizes.top} / {s.sizes.bottom}<span className="sr-only">, {t("Change my body")}</span></Go><span className="grid gap-2"><BagButton /><Go href={`/studio?top=${on.top.slug}&bottom=${on.bottom.slug}`} className="round white loud !text-[17px]" aria-label={t("See it in 3D")}>3D</Go></span></div>
    <button type="button" onClick={shuffle} aria-label={t("Shuffle both halves")} className="round white absolute left-4 z-10 !size-[62px] -translate-y-1/2 shadow-[0_6px_18px_#17120f33]" style={{ top: "var(--seam)" }}><span className="block transition-transform duration-[1.7s] ease-out" style={{ transform: `rotate(${turn * 360}deg)` }}><Icon name="mix" size={28} /></span></button>
    <div className="absolute inset-x-4 bottom-3 z-10 flex gap-2.5"><button type="button" className="big split shadow-[0_6px_18px_#17120f33]" onClick={() => setAsk(true)}><span>{t("Get both")}</span><span className="num">{money(whole - saving(pair, now))}<s className="ml-2 font-medium opacity-75"><span className="sr-only">{t("instead of")} </span>{money(whole)}</s></span></button>
      <button type="button" aria-pressed={saved} aria-label={t("Save this pair")} onClick={() => { savePair(key); toast(saved ? t("Taken out of your pairs") : t("Saved to your pairs")); }} className="round white !size-[58px] shadow-[0_6px_18px_#17120f33]"><span key={String(saved)} className={saved ? "pop text-red" : ""}><Icon name="heart" size={24} fill={saved} /></span></button></div></main><Nav />
    {ask && <PairSheet top={on.top.slug} bottom={on.bottom.slug} now={now} onClose={() => setAsk(false)} />}</div>;
}
