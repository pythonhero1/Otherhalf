"use client";
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { ground, inkOn, type Item } from "@/data/clothes";
import { shopOf } from "@/data/shops";
import { useCash, useT } from "@/lib/store";
import { Cut, Name } from "./Cuts";
import { Icon } from "./Icon";
import { Go } from "./ui";

export type ReelHandle = { /** Moves by a number of pieces. */ by: (n: number, ms?: number) => void; /** Leans to one side and back, to show that it slides. */ nudge: () => void; /** Draws again where it is. */ draw: () => void };
const wrap = (n: number, len: number) => ((n % len) + len) % len;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);

/**
 * One half of the outfit. It goes round for ever: pages are numbered by any whole number, and the piece on a page
 * is that number wrapped to the length of the list. Movement is written straight to the pages, not through React.
 */
/** What the 3D person needs to know from a reel, and what it can already show. */
export type Live = { at: (half: "top" | "bottom", pos: number) => void; has: (slug: string) => boolean };
export function Reel({ list, start, half, other, onPick, ref, first, live }: { live?: Live; list: Item[]; start: number; half: "top" | "bottom"; other?: Item; onPick: (i: Item) => void; ref: Ref<ReelHandle>; first?: boolean }) {
  const t = useT(), money = useCash(), [mid, setMid] = useState(start), [near, setNear] = useState(0), pos = useRef(start), shown = useRef(start), box = useRef<HTMLDivElement>(null), frame = useRef(0), drag = useRef<{ x: number; at: number; v: number; last: number; time: number; moved: boolean } | null>(null);
  const slid = useRef(false), pick = useRef(onPick); useEffect(() => { pick.current = onPick; });
  const draw = useCallback(() => {
    for (const e of box.current?.querySelectorAll<HTMLElement>(".page") ?? []) { const n = Number(e.dataset.n), d = n - pos.current; e.toggleAttribute("data-live", !!live?.has(list[wrap(n, list.length)].slug)); e.style.transform = `translate3d(${d * 100}%,0,0)`; e.style.setProperty("--q", String(1 - 0.62 * Math.min(1, Math.abs(d)))); }
    live?.at(half, pos.current); const n = Math.round(pos.current); if (n !== shown.current) { shown.current = n; setMid(n); pick.current(list[wrap(n, list.length)]); }
  }, [list, live, half]);
  useLayoutEffect(draw);
  // The neighbours are fetched once the first piece is on screen, so it isn't slowed down.
  useEffect(() => { const id = setTimeout(() => setNear(2), 60); return () => { clearTimeout(id); cancelAnimationFrame(frame.current); }; }, []);
  const glide = useCallback((to: number, ms: number) => {
    cancelAnimationFrame(frame.current); const from = pos.current; if (still()) { pos.current = to; draw(); return; }
    let begun = 0; const step = (now: number) => { begun ||= now; const x = Math.min(1, (now - begun) / ms); pos.current = from + (to - from) * easeOut(x); draw(); if (x < 1) frame.current = requestAnimationFrame(step); }; frame.current = requestAnimationFrame(step);
  }, [draw]);
  useImperativeHandle(ref, () => ({
    draw,
    by: (n, ms = 520) => glide(Math.round(pos.current) + n, ms),
    nudge: () => { if (still() || drag.current) return; const at = Math.round(pos.current); glide(at + 0.17, 420); setTimeout(() => { if (!drag.current && Math.round(pos.current) === at) glide(at, 520); }, 400); },
  }), [glide, draw]);
  const item = list[wrap(mid, list.length)], word = half === "top" ? t("top") : t("bottom");
  return <div ref={box} className="reel" role="group" aria-label={half === "top" ? t("Tops") : t("Bottoms")} tabIndex={0} style={half === "top" ? { top: 0, height: "var(--seam)" } : { top: "var(--seam)", bottom: 0 }}
    onKeyDown={(e) => { if (e.target !== e.currentTarget) return; const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (d) { e.preventDefault(); glide(Math.round(pos.current) + d, 520); } }}
    onPointerDown={(e) => { if (e.button || (e.target as HTMLElement).closest("button")) return; cancelAnimationFrame(frame.current); drag.current = { x: e.clientX, at: pos.current, v: 0, last: e.clientX, time: e.timeStamp, moved: false }; slid.current = false; }}
    onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (!d.moved && Math.abs(dx) > 6) { d.moved = true; slid.current = true; e.currentTarget.setPointerCapture(e.pointerId); } if (!d.moved) return; const dt = Math.max(1, e.timeStamp - d.time); d.v = d.v * 0.6 + ((e.clientX - d.last) / dt) * 0.4; d.last = e.clientX; d.time = e.timeStamp; pos.current = d.at - dx / e.currentTarget.clientWidth; draw(); }}
    onPointerUp={(e) => { const d = drag.current; drag.current = null; if (!d) return; if (!d.moved) { if (pos.current % 1) glide(Math.round(pos.current), 300); return; } const base = Math.round(d.at), gone = pos.current - base, flick = Math.round(pos.current - (d.v * 190) / e.currentTarget.clientWidth);
      // A fifth of the way is enough, unless the finger was already on its way back.
      const to = flick === base && Math.abs(gone) > 0.2 && gone * d.v < 0.02 ? base + Math.sign(gone) : flick; glide(Math.max(base - 1, Math.min(base + 1, to)), 460); }}
    onPointerCancel={() => { drag.current = null; glide(Math.round(pos.current), 300); }}
    onClickCapture={(e) => { if (slid.current && e.detail) { e.preventDefault(); e.stopPropagation(); } }} onDragStart={(e) => e.preventDefault()}>
    {Array.from({ length: near * 2 + 1 }, (_, k) => mid - near + k).map((n) => { const i = list[wrap(n, list.length)], on = n === mid, bg = ground(i, other); return <div key={n} data-n={n} data-row className="page" inert={!on} style={{ background: bg, color: inkOn(bg) }}>
      <div data-tile={on ? i.slug : undefined} className="absolute inset-0 overflow-hidden" style={{ background: bg, transition: "background-color .3s" }}><Cut i={i} unit="var(--u)" middle="50% + 55 * var(--u)" first={first && n === start} /></div>
      <Go href={`/item/${i.slug}`} draggable={false} className="absolute inset-0 block focus-visible:-outline-offset-8">
        <span className="absolute left-[calc(16*var(--u))] block" style={{ top: half === "top" ? "max(var(--seam) - 218 * var(--u), var(--top) + 66px)" : "calc(56 * var(--u))" }}><Name text={i.name} /><span className="mt-[calc(7*var(--u))] block text-[17px] leading-tight font-bold"><span className="num">{money(i.price)}</span><span className="mt-0.5 block text-[15px] font-semibold">{shopOf(i.shop)!.name}</span></span></span></Go></div>; })}
    <div className="arrows absolute right-2.5 z-10 grid gap-2" style={half === "top" ? { bottom: 24 } : { top: 40 }}>{([-1, 1] as const).map((d) => <button key={d} type="button" onClick={() => glide(Math.round(pos.current) + d, 520)} aria-label={d < 0 ? t("Previous {half}", { half: word }) : t("Next {half}", { half: word })} className="round white !size-11"><Icon name={d < 0 ? "left" : "right"} size={20} /></button>)}</div>
    <span className="sr-only" aria-live="polite">{item.name}, {t(item.tint)}</span></div>;
}
