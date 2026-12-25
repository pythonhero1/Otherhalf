// The bare 3D stage, for scripts/clothes.mjs to photograph.
import { Figure, Stage, type View } from "@/lib/body/figure"; import type { Me } from "@/data/people"; import type { Sizes } from "@/lib/body/shape";
const canvas = document.querySelector("canvas")!, stage = new Stage(canvas);
Object.assign(window, {
  async be(me: Me, sizes: Sizes) { const f = await Figure.make(me, sizes); stage.figure?.dispose(); stage.put(f); },
  async shoot(top: string, bottom: string, w: number, h: number, v: View, half: "whole" | "top" | "bottom" = "whole", floor = true) { stage.size(w, h, 1); await Promise.all([stage.figure!.load(top), stage.figure!.load(bottom)]); stage.figure!.wear(top, bottom); stage.floor.visible = floor; stage.clear(); stage.draw(v, half); return canvas.toDataURL("image/png"); },
}); document.title = "ok";
