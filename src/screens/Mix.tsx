"use client";
import { useEffect, useRef, useState } from "react";
import { bottoms, colours, ground, halves, inkOn, itemOf, tops, type Item } from "@/data/clothes";
import { pairKey } from "@/data/pairs";
import { get, inMySize, savePair, set, useCash, useReady, useStore, useT } from "@/lib/store";
import { saving } from "@/lib/rules";
import { useMinute } from "@/lib/now";
import { Mark } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { PairSheet } from "@/components/PairSheet";
import { Reel, type ReelHandle } from "@/components/Reel";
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
  // Once the page is quiet, fetch the rest so that shuffling never shows a gap.
  useEffect(() => { if (!live || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return; const id = setTimeout(() => [...list.top.l, ...list.bottom.l].forEach((i) => { new Image().src = `/clothes/${i.slug}.webp`; }), 3500); return () => clearTimeout(id); }, [live, list]);
  const shuffle = () => { const some = (n: number, least: number) => { const by = least + Math.floor(Math.random() * Math.max(1, n - 1)); return by % n ? by : by + 1; }; set({ hinted: true }); setTurn(turn + 1); up.current?.by(some(list.top.l.length, 5), 1700); down.current?.by(some(list.bottom.l.length, 7), 2200); };
  return <div className="screen"><main className="vivid relative min-h-0 flex-1 overflow-hidden" style={{ background: colours.pink }}><h1 className="sr-only">Otherhalf. {t("Mix a top and a bottom")}</h1>
    <Reel ref={up} half="top" list={list.top.l} start={list.top.at} onPick={pick("top")} first /><Reel ref={down} half="bottom" list={list.bottom.l} start={list.bottom.at} other={on.top} onPick={pick("bottom")} first />
    <div className="pointer-events-none absolute inset-x-4 flex justify-between [&>*]:pointer-events-auto" style={{ top: "calc(14px + var(--top))" }}><Go href="/stories" className="round white" aria-label={t("Otherhalf stories")}><Mark /></Go><BagButton /></div>
    <button type="button" onClick={shuffle} aria-label={t("Shuffle both halves")} className="round white absolute left-4 z-10 !size-[62px] -translate-y-1/2 shadow-[0_6px_18px_#17120f33]" style={{ top: "var(--seam)" }}><span className="block transition-transform duration-[1.7s] ease-out" style={{ transform: `rotate(${turn * 360}deg)` }}><Icon name="mix" size={28} /></span></button>
    <div className="absolute inset-x-4 bottom-3 z-10 flex gap-2.5"><button type="button" className="big split shadow-[0_6px_18px_#17120f33]" onClick={() => setAsk(true)}><span>{t("Get both")}</span><span className="num">{money(whole - saving(pair, now))}<s className="ml-2 font-medium opacity-75"><span className="sr-only">{t("instead of")} </span>{money(whole)}</s></span></button>
      <button type="button" aria-pressed={saved} aria-label={t("Save this pair")} onClick={() => { savePair(key); toast(saved ? t("Taken out of your pairs") : t("Saved to your pairs")); }} className="round white !size-[58px] shadow-[0_6px_18px_#17120f33]"><span key={String(saved)} className={saved ? "pop text-red" : ""}><Icon name="heart" size={24} fill={saved} /></span></button></div></main><Nav />
    {ask && <PairSheet top={on.top.slug} bottom={on.bottom.slug} now={now} onClose={() => setAsk(false)} />}</div>;
}
