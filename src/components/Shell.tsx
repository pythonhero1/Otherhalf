"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { arrived, pop } from "@/lib/move";
import { useMinute } from "@/lib/now";
import { useStore } from "@/lib/store";
import { Toast } from "./ui";
export function Shell({ children, beside }: { children: ReactNode; beside: ReactNode }) {
  const path = usePathname(), now = useMinute(), { look, lang } = useStore(), clock = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { arrived(); }, [path]);
  useEffect(() => { addEventListener("popstate", pop); return () => removeEventListener("popstate", pop); }, []);
  useEffect(() => { const dark = matchMedia("(prefers-color-scheme: dark)"), paint = () => { document.documentElement.dataset.look = look === "auto" ? (dark.matches ? "dark" : "light") : look; }; paint(); dark.addEventListener("change", paint); return () => dark.removeEventListener("change", paint); }, [look]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  // On a computer the phone's clock looks at the colour behind it and picks dark or light to match.
  useEffect(() => {
    const match = () => {
      const e = clock.current, r = e?.getBoundingClientRect(); if (!e || !r?.width || document.hidden) return;
      for (const under of document.elementsFromPoint(r.left + 46, r.top + 25)) { const c = getComputedStyle(under).backgroundColor.match(/[\d.]+/g)?.map(Number); if (!c || c.length < 3 || (c[3] ?? 1) < 0.9) continue; e.style.color = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 105 ? "#17120f" : "#fffdf8"; return; }
    };
    match(); const id = setInterval(match, 200); return () => clearInterval(id);
  }, []);
  return <>{beside}<div className="phone"><div ref={clock} className="clock" aria-hidden><span className="num">{now ? new Date(now).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }) : ""}</span><span className="h-3 w-6 rounded-[4px] border-[1.5px] border-current p-[1.5px]"><span className="block h-full w-3/4 rounded-[1.5px] bg-current" /></span></div><div id="app" className="absolute inset-0">{children}</div><div id="over" className="contents" /><Toast /></div></>;
}
