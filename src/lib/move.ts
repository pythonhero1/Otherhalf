"use client";
import { useRouter } from "next/navigation";
// Moves between screens with the browser's view transitions, so a small tile can grow into the big one.
type How = "push" | "back" | "tab"; let done: (() => void) | null = null, depth = 0, popped = false, wanted: string | null = null;
const scrolls = new Map<string, number>(), named: HTMLElement[] = [];
export const remember = (path: string, y: number) => scrolls.set(path, y);
export const recall = (path: string) => (popped ? (scrolls.get(path) ?? 0) : 0);
export const pop = () => { popped = true; };
const mark = (e: HTMLElement | null | undefined) => { if (e) { e.style.setProperty("view-transition-name", "tile"); named.push(e); } };
/** Called when the new screen is on the page. */
export function arrived() { if (wanted) mark(document.querySelector<HTMLElement>(`[data-tile="${wanted}"]`)); wanted = null; done?.(); done = null; setTimeout(() => { popped = false; }, 50); }
function run(how: How, act: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return act();
  document.documentElement.dataset.move = how; const t = document.startViewTransition(() => new Promise<void>((r) => { done = r; act(); setTimeout(r, 600); }));
  t.ready.catch(() => {}); t.finished.finally(() => { named.splice(0).forEach((e) => e.style.removeProperty("view-transition-name")); delete document.documentElement.dataset.move; });
}
export function useMove() {
  const router = useRouter();
  return {
    go(href: string, how: How = "push", from?: Element | null) { if (href === location.pathname + location.search) return; depth++; popped = false; mark(from?.closest("[data-row]")?.querySelector<HTMLElement>("[data-tile]")); run(how, () => router.push(href)); },
    /** Goes back, or to a sensible screen when this was the first one opened. */
    back(or: string) { const m = location.pathname.match(/^\/item\/([^/]+)$/); wanted = m ? m[1] : null; popped = true; if (depth > 0) { depth--; run("back", () => router.back()); } else run("back", () => router.replace(or)); },
    swap(href: string) { popped = false; run("tab", () => router.replace(href)); },
  };
}
