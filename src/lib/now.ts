"use client";
import { useSyncExternalStore } from "react";
// One shared clock. It only ticks while something on the screen is watching it.
let now = 0, timer: ReturnType<typeof setInterval> | undefined; const heard = new Set<() => void>();
const listen = (f: () => void) => { heard.add(f); if (heard.size === 1) { now = Date.now(); timer = setInterval(() => { now = Date.now(); heard.forEach((g) => g()); }, 500); } return () => { heard.delete(f); if (!heard.size) clearInterval(timer); }; };
/** The time, refreshed twice a second; 0 on the server. */
export const useNow = () => useSyncExternalStore(listen, () => now || (now = Date.now()), () => 0);
/** The time to the nearest minute, for things that only change slowly. */
export const useMinute = () => useSyncExternalStore(listen, () => Math.floor((now || (now = Date.now())) / 6e4) * 6e4, () => 0);
