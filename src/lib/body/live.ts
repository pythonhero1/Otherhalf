"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Me } from "@/data/people";
import type { Figure, Stage, View } from "./figure";
import type { Sizes } from "./shape";

// There is one 3D picture in the whole app. Screens borrow it, so the person is already dressed when you come back.
let stage: Stage | null = null, canvas: HTMLCanvasElement | null = null, latest = "", making: Promise<Figure> | null = null, broken = false, owner: symbol | null = null, last = 0, lag = 0, strikes = 0, rest: ReturnType<typeof setTimeout> | undefined;
const keyOf = (me: Me, z: Sizes) => [me.who, me.age, me.tone, me.face, me.hair, me.dye, z.top, z.bottom].join();
const engine = () => import("./figure");
function borrow(host: HTMLElement, make: typeof Stage) {
  if (!stage) { canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true"); stage = new make(canvas, innerWidth < 600 ? 1024 : 2048); canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); broken = true; }); }
  if (canvas!.parentElement !== host) host.appendChild(canvas!); return stage;
}
async function person(me: Me, sizes: Sizes) { const k = keyOf(me, sizes); if (k !== latest || !making) { latest = k; const { Figure } = await engine(); if (latest === k) { making = Figure.make(me, sizes); making.catch(() => { making = null; latest = ""; }); } } return making!; }
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Shot = { stage: Stage; figure: Figure; w: number; h: number };
/**
 * Puts the 3D person into a box. `needs` are the pieces that have to be on before anything shows, and `paint` draws a frame.
 * Gives back "wait", "on" or "off" (no 3D here, so show the pictures), and a function that asks for another frame.
 */
export function useLive(host: RefObject<HTMLElement | null>, on: boolean, me: Me, sizes: Sizes, needs: string[], paint: (s: Shot) => boolean | void) {
  const [state, setState] = useState<"wait" | "on" | "off">("wait"), draw = useRef(paint), frame = useRef(0), shot = useRef<Shot | null>(null), key = keyOf(me, sizes), want = needs.join();
  useEffect(() => { draw.current = paint; });
  const again = useCallback(() => {
    if (frame.current) return;
    const step = (now: number) => {
      frame.current = 0; const s = shot.current, e = host.current; if (!s || broken || !e?.clientWidth) return; const gap = now - last; last = now; const moving = gap < 400;
      // On a slow phone, movement is drawn with fewer dots, and sharpened as soon as it stops.
      if (moving) { strikes = gap > 48 ? strikes + 1 : Math.max(0, strikes - 1); if (strikes > 3) { strikes = 0; lag = Math.min(2, lag + 1); } } clearTimeout(rest); if (lag && moving) rest = setTimeout(() => { last = 0; if (!frame.current) frame.current = requestAnimationFrame(step); }, 420);
      const full = Math.min(2, devicePixelRatio); s.w = e.clientWidth; s.h = e.clientHeight; s.stage.size(s.w, s.h, moving ? Math.min(full, [2, 1.2, 0.8][lag]) : full); const growing = s.stage.grow(); if (draw.current(s) || growing) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [host]);
  useEffect(() => {
    if (!on) return; let gone = false; const me_ = Symbol(); owner = me_;
    (async () => {
      try { if (broken) throw new Error("lost"); const [{ Stage }, f] = await Promise.all([engine(), person(me, sizes)]); await Promise.all(want.split(",").filter(Boolean).map((n) => f.load(n))); if (gone || owner !== me_ || !host.current) return; const st = borrow(host.current, Stage); if (st.figure !== f) st.put(f, !still()); shot.current = { stage: st, figure: f, w: 1, h: 1 }; setState("on"); again(); }
      catch { if (!gone) setState("off"); }
    })();
    return () => { gone = true; };
    // `key` and `want` stand for the person and the pieces.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, key, want, again, host]);
  // The page changes once more when the person appears, so draw again after that.
  useEffect(() => { if (state === "on") again(); }, [state, again]);
  useEffect(() => { const e = host.current; if (!e) return; const o = new ResizeObserver(again); o.observe(e); return () => { o.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0; }; }, [again, host]);
  return { state, again, shot };
}
export type { Figure, View };
