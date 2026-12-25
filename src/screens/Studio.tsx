"use client";
import { useEffect, useRef, useState } from "react";
import { ground, itemOf, type Item } from "@/data/clothes";
import { pairKey } from "@/data/pairs";
import { useLive } from "@/lib/body/live";
import { useMinute } from "@/lib/now";
import { saving } from "@/lib/rules";
import { get, savePair, useCash, useReady, useStore, useT } from "@/lib/store";
import { Cut } from "@/components/Cuts";
import { Icon } from "@/components/Icon";
import { PairSheet } from "@/components/PairSheet";
import { useTurn } from "@/components/turn";
import { Back, Foot, Go, Heart, toast } from "@/components/ui";

const asked = (live: boolean): [Item, Item] => {
  if (!live) return [itemOf("stripe-tee")!, itemOf("dot-skirt")!];
  const q = typeof window === "undefined" ? null : new URLSearchParams(location.search), f = get().front, a = itemOf(q?.get("top") ?? ""), b = itemOf(q?.get("bottom") ?? ""); return [a?.half === "top" ? a : itemOf(f.top)!, b?.half === "bottom" ? b : itemOf(f.bottom)!]; };
export function StudioPage() { const ready = useReady(); return <Room key={String(ready)} live={ready} />; }
type Close = "Whole outfit" | "Top" | "Bottom";
/** How many decimetres fit from top to bottom, and which height is in the middle, measured from the waist. */
const frames: Record<Close, [number, number]> = { "Whole outfit": [20.4, -2.1], Top: [8.6, 2.9], Bottom: [13.4, -5.4] };

/** The outfit on you, on a stand. Drag to turn, pinch to come closer. */
function Room({ live }: { live: boolean }) {
  const s = useStore(), t = useT(), money = useCash(), now = useMinute(), [[a, b]] = useState(() => asked(live)), [close, setClose] = useState<Close>("Whole outfit"), [ask, setAsk] = useState(false), box = useRef<HTMLDivElement>(null), wall = useRef<HTMLSpanElement>(null), eye = useRef<[number, number] | null>(null);
  const turn = useTurn(-0.5), key = pairKey(a.slug, b.slug), saved = s.pairs.includes(key), whole = a.price + b.price, off = saving({ items: [{ slug: a.slug, size: "" }, { slug: b.slug, size: "" }] }, now);
  const { state, again } = useLive(box, live, s.me, s.sizes, [a.slug, b.slug], ({ stage, figure, w, h }) => {
    let more = turn.step(); const [span, mid] = frames[close], want = [Math.min(h / span, w / (close === "Whole outfit" ? 8.6 : 7)) * turn.zoom, mid] as const, e = (eye.current ??= [want[0], want[1]]);
    for (const k of [0, 1] as const) { const d = want[k] - e[k]; if (Math.abs(d) > (k ? 0.004 : 0.05)) { e[k] += d * 0.17; more = true; } else e[k] = want[k]; }
    stage.plate.visible = true; if (!figure.wear(a.slug, b.slug)) return; const view = { u: e[0], seam: h * 0.5 + e[1] * e[0], mid: w / 2, turn: turn.at, tilt: 0.13 }; stage.clear(); stage.draw(view);
    // The coloured floor starts where the shadows end.
    if (wall.current) wall.current.style.transform = `translateY(${stage.horizon(view)}px)`; return more;
  });
  useEffect(() => turn.tell(again), [turn, again]); useEffect(() => { again(); }, [close, again]);
  useEffect(() => { if (state === "on") turn.spin(); }, [state, turn]);
  useEffect(() => { const e = box.current; if (!e) return; const wheel = (x: WheelEvent) => { x.preventDefault(); turn.near(turn.zoom * Math.exp(-x.deltaY * 0.0014)); }; e.addEventListener("wheel", wheel, { passive: false }); return () => e.removeEventListener("wheel", wheel); }, [turn]);
  const shut = state !== "on";
  return <div className="screen"><main className="flex min-h-0 flex-1 flex-col"><h1 className="sr-only">{t("3D studio")}: {a.name} + {b.name}</h1>
    <div ref={box} tabIndex={0} role="group" aria-roledescription={t("3D view")} aria-label={t("{top} and {bottom}, on you. Arrow keys turn, plus and minus move closer.", { top: a.name, bottom: b.name })} className="vivid relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden focus-visible:-outline-offset-4 active:cursor-grabbing [container-type:size]" style={{ background: a.bg }} {...turn.bind}
      onKeyDown={(e) => { if (e.target !== e.currentTarget) return; const k = e.key, d = k === "ArrowLeft" ? -0.4 : k === "ArrowRight" ? 0.4 : 0; if (d) turn.by(d); else if (k === "+" || k === "=") turn.near(turn.zoom * 1.2); else if (k === "-") turn.near(turn.zoom / 1.2); else return; e.preventDefault(); }}>
      <span ref={wall} aria-hidden className="absolute inset-x-0 top-0 h-[200%]" style={{ background: ground(b, a), transform: shut ? "translateY(42cqh)" : undefined }} />
      {shut && <span className="absolute inset-0"><span className="still3d absolute inset-x-0 top-0 h-[42%]"><Cut i={a} unit="100cqh / 600" first /></span><span className="still3d absolute inset-x-0 top-[42%] bottom-0 overflow-hidden"><Cut i={b} unit="100cqh / 600" first /></span></span>}
      <p role="status" className="pointer-events-none absolute inset-x-0 bottom-4 text-center font-bold">{state === "wait" ? <span className="fade rounded-full bg-cream px-4 py-2">{t("Getting dressed…")}</span> : state === "off" ? <span className="rounded-full bg-cream px-4 py-2">{t("This phone can’t show 3D, so here’s a photo.")}</span> : null}</p></div>
    <div className="pointer-events-none absolute inset-x-4 flex items-start justify-between [&>*]:pointer-events-auto" style={{ top: "calc(14px + var(--top))" }}><Back to="/" /><span className="grid gap-2"><Heart on={saved} act={() => { savePair(key); toast(saved ? t("Taken out of your pairs") : t("Saved to your pairs")); }} name={t("Save this pair")} /><Go href="/sizes" className="round white" aria-label={t("Change my body")}><Icon name="user" size={22} /></Go></span></div>
    <div className="relative flex-none rounded-t-[28px] bg-paper pt-3.5">{!shut && <div className="absolute inset-x-4 -top-[60px] flex justify-between"><button type="button" className="round" aria-label={t("Turn left")} onClick={() => turn.by(-0.785)}><span className="-scale-x-100"><Icon name="again" /></span></button><button type="button" className="round" aria-label={t("Turn right")} onClick={() => turn.by(0.785)}><Icon name="again" /></button></div>}
      <div role="group" aria-label={t("Closer look")} className="flex gap-1.5 px-4">{(Object.keys(frames) as Close[]).map((x) => <button key={x} type="button" disabled={shut} aria-pressed={close === x} className="chip flex-1 !px-2 disabled:opacity-50" onClick={() => { turn.near(1); setClose(x); }}>{t(x)}</button>)}</div>
      <p className="mt-3 truncate px-5 text-center text-[16px] font-bold">{a.name} + {b.name}</p>
      <Foot><button type="button" className="big split" onClick={() => setAsk(true)}><span>{t("Get both")}</span><span className="num">{money(whole - off)}<s className="ml-2 font-medium opacity-75"><span className="sr-only">{t("instead of")} </span>{money(whole)}</s></span></button></Foot></div></main>
    {ask && <PairSheet top={a.slug} bottom={b.slug} now={now} onClose={() => setAsk(false)} />}</div>;
}
