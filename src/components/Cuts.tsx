"use client";
import { useStore } from "@/lib/store";
import { cutOf, ground, inkOn, itemOf, type Item } from "@/data/clothes";
import names from "@/data/names.json";
/* eslint-disable @next/next/no-img-element */

/** Clothes are shown on a woman or a man, whichever you picked for yourself. */
const useFile = () => { const { me } = useStore(); return (i: Item, small?: boolean) => `/clothes/${i.slug}${i.half === "extra" ? "" : `-${me.who}`}${small ? "-s" : ""}.webp`; };
/** Where a cut-out sits. Tops stand on the bottom edge and bottoms hang from the top edge, so the waists meet. */
export function place(i: Item, unit: string, middle: string) {
  const [w, , cx] = cutOf(i.slug);
  return { width: `calc(${w} * ${unit})`, left: `calc(${middle} - ${cx} * ${unit})`, [i.half === "top" ? "bottom" : "top"]: 0 };
}
export const Cut = ({ i, unit, middle = "50%", small, first }: { i: Item; unit: string; middle?: string; small?: boolean; first?: boolean }) => { const file = useFile(), [w, h] = cutOf(i.slug); return <img src={file(i, small)} alt="" width={Math.round(w)} height={Math.round(h)} draggable={false} fetchPriority={first ? "high" : undefined} style={{ height: "auto", ...place(i, unit, middle) }} />; };

/** A piece on its colour. `across` is how much of it fits in the box: less is closer. */
export function Tile({ i, across, shape, other, big, first, className = "", name, style }: { i: Item; across?: number; shape?: string; other?: Item; big?: boolean; first?: boolean; className?: string; name?: boolean; style?: React.CSSProperties }) {
  const file = useFile(), [w, h] = cutOf(i.slug), wide = w > h;
  return <span className={`tile block ${className}`} data-tile={name ? i.slug : undefined} style={{ background: ground(i, other), aspectRatio: shape, ...style }}>
    {i.half === "extra" ? <img src={file(i, !big)} alt="" width={w} height={h} loading={first ? undefined : "lazy"} draggable={false} className="inset-0 m-auto object-contain" style={{ width: wide ? "80%" : "66%", height: "82%" }} />
      : <Loose i={i} across={across ?? (i.half === "top" ? 214 : 276)} big={big} first={first} />}</span>;
}
const Loose = ({ i, across, big, first }: { i: Item; across: number; big?: boolean; first?: boolean }) => { const file = useFile(), [w, h] = cutOf(i.slug); return <img src={file(i, !big)} alt="" width={Math.round(w)} height={Math.round(h)} loading={first ? undefined : "lazy"} draggable={false} style={{ height: "auto", ...place(i, `100cqw / ${across}`, "50%") }} />; };

/** A top and a bottom, meeting at the waist. `apart` slides them away from each other (0 is together). */
export function PairArt({ top, bottom, shape = "215/403", seam = 34, across = 308, className = "", big, first, apart = 0, enter, name }: { top: string; bottom: string; shape?: string; seam?: number; across?: number; className?: string; big?: boolean; first?: boolean; apart?: number; enter?: boolean; name?: string }) {
  const a = itemOf(top)!, b = itemOf(bottom)!;
  const half = (i: Item, other: Item | undefined, style: React.CSSProperties, way: number) => <span className="tile absolute inset-x-0 block" style={{ background: ground(i, other), ...style }}><span className={`absolute inset-0 ${enter ? (way < 0 ? "from-left" : "from-right") : ""}`} style={apart || !enter ? { transform: `translateX(${way * apart * 62}%)` } : undefined}><Loose i={i} across={across} big={big} first={first} /></span></span>;
  return <span className={`relative block overflow-hidden ${className}`} data-tile={name} style={{ aspectRatio: shape }}>{half(a, undefined, { top: 0, height: `${seam}%` }, -1)}{half(b, a, { top: `${seam}%`, bottom: 0 }, 1)}</span>;
}
/** A name set so that every word is as wide as the next. It squashes while --q is under 1. */
export function Name({ text }: { text: string }) { return <>{text.split(" ").map((w) => { const [wide, s] = (names as unknown as Record<string, number[]>)[w] ?? [80, 1]; return <span key={w} className="word" style={{ ["--w" as string]: wide, ["--s" as string]: s }}>{w} </span>; })}</>; }
export { inkOn };
