"use client";
import { useState } from "react";
import { extras, itemOf } from "@/data/clothes";
import { isTodays } from "@/data/pairs";
import { shopOf } from "@/data/shops";
import { useMove } from "@/lib/move";
import { each, saving } from "@/lib/rules";
import { add, mySize, useCash, useStore, useT } from "@/lib/store";
import { Tile } from "./Cuts";
import { Icon } from "./Icon";
import { Sheet, Sizes, toast } from "./ui";
/** Choose a size for each half, add shoes or a bag if you like, and take the lot. */
export function PairSheet({ top, bottom, onClose, now }: { top: string; bottom: string; onClose: () => void; now: number }) {
  const s = useStore(), t = useT(), money = useCash(), { go } = useMove(), a = itemOf(top)!, b = itemOf(bottom)!, [sa, setA] = useState(mySize(s, a)), [sb, setB] = useState(mySize(s, b)), [more, setMore] = useState<string[]>([]);
  const items = [{ slug: top, size: sa }, { slug: bottom, size: sb }], off = saving({ items }, now), extra = more.map((m) => itemOf(m)!), ready = a.stock[sa] > 0 && b.stock[sb] > 0, whole = each({ items }) + extra.reduce((n, i) => n + i.price, 0);
  const suits = extras.filter((x) => x.stock[mySize(s, x)] > 0);
  return <Sheet title={t("Get both")} onClose={onClose} foot={<button type="button" className="big split" disabled={!ready} onClick={() => { add(items); extra.forEach((x) => add([{ slug: x.slug, size: mySize(s, x) }])); toast(t("In your basket")); onClose(); go("/basket"); }}><span>{t("Add to basket")}</span><span className="num">{money(whole - off)}</span></button>}>
    {[{ i: a, size: sa, set: setA }, { i: b, size: sb, set: setB }].map(({ i, size, set }, n) => <div key={i.slug} className={`flex gap-3.5 ${n ? "border-t-2 border-ink pt-3" : "pb-1"}`}><Tile i={i} other={n ? a : undefined} shape={n ? "82/110" : "82/96"} across={200} className={`w-[82px] flex-none self-start ${n ? "-mt-[14px] rounded-b-[18px]" : "rounded-t-[18px]"}`} /><div className="min-w-0 flex-1"><p className="flex justify-between gap-2 text-[18px] leading-tight font-bold"><span>{i.name}</span><span className="num">{money(i.price)}</span></p><p className="mb-2 text-[15px] text-soft">{shopOf(i.shop)!.name}</p><Sizes i={i} size={size} set={set} label={t("Size for the {name}", { name: i.name })} /></div></div>)}
    <p className="mt-1 mb-4 flex justify-between rounded-2xl bg-sun px-4 py-3 font-bold text-coal"><span>{isTodays(top, bottom, now) ? t("Today’s pair, 25% off") : t("Pair price, 10% off")}</span><span className="num">−{money(off)}</span></p>
    <h3 className="mb-2 !font-sans text-[17px] !font-bold !tracking-normal">{t("Finish it off")}</h3><div className="row -mx-5 gap-2.5 !px-5">{suits.map((x) => { const on = more.includes(x.slug); return <button key={x.slug} type="button" aria-pressed={on} onClick={() => setMore(on ? more.filter((m) => m !== x.slug) : [...more, x.slug])} className="w-[104px] text-left"><span className="relative block"><Tile i={x} shape="1/1" className={`rounded-[18px] ${on ? "shadow-[inset_0_0_0_4px_#17120f]" : ""}`} /><span className={`absolute right-2 bottom-2 grid size-8 place-items-center rounded-full ${on ? "pop bg-coal text-cream" : "bg-cream text-coal"}`}><Icon name={on ? "check" : "plus"} size={17} /></span></span><span className="mt-1.5 block truncate text-[15px] leading-tight font-semibold">{x.name}</span><span className="num text-[15px] text-soft">{money(x.price)}</span></button>; })}</div></Sheet>;
}
