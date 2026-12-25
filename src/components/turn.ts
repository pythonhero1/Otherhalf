"use client";
import { useState, type PointerEvent } from "react";
import { still } from "@/lib/body/live";
/** Turning somebody with a finger: they follow it, keep going a little when it lets go, and two fingers bring them closer. */
export class Turn {
  zoom = 1; private v = 0; private goal: number | null = null; private hold = new Map<number, { x: number; y: number }>(); private idle = false; private left = 0; private ask = () => {};
  constructor(public at: number) {}
  /** Who to tell when there is something new to draw. */
  tell(ask: () => void) { this.ask = ask; }
  near(k: number) { this.zoom = Math.max(0.85, Math.min(2.6, k)); this.ask(); }
  /** Turns by an angle, for buttons and arrow keys. */
  by(d: number) { this.idle = false; this.v = 0; if (still()) this.at += d; else this.goal = (this.goal ?? this.at) + d; this.ask(); }
  /** Goes round once, slowly, or until somebody takes hold. */
  spin() { if (!still()) { this.idle = true; this.left = 2 * Math.PI + 0.75; this.ask(); } }
  /** One frame of movement. True while there is more to come. */
  step() {
    if (this.idle) { this.at += 0.012; this.left -= 0.012; this.idle = this.left > 0; return true; }
    if (this.goal !== null) { const d = this.goal - this.at; this.at += d * 0.16; if (Math.abs(d) < 0.003) { this.at = this.goal; this.goal = null; } return true; }
    if (this.hold.size || Math.abs(this.v) < 0.0004) return false; this.at += this.v; this.v *= 0.94; return true;
  }
  private gap() { const [a, b] = [...this.hold.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; }
  private off = (e: PointerEvent) => { this.hold.delete(e.pointerId); if (still()) this.v = 0; this.ask(); };
  bind = {
    onPointerDown: (e: PointerEvent) => { if (e.button || (e.target as HTMLElement).closest("button,a")) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); this.hold.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.idle = false; this.goal = null; this.v = 0; },
    onPointerMove: (e: PointerEvent) => {
      const p = this.hold.get(e.pointerId); if (!p) return; const two = this.hold.size === 2, was = two ? this.gap() : 0, dx = e.clientX - p.x; p.x = e.clientX; p.y = e.clientY;
      if (two) this.near(this.zoom * (this.gap() / was)); else { this.at += dx * 0.011; this.v = this.v * 0.5 + dx * 0.0055; this.ask(); }
    },
    onPointerUp: this.off, onPointerCancel: this.off,
  };
}
export const useTurn = (from = 0.25) => useState(() => new Turn(from))[0];
