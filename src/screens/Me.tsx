"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { clothesSizes, ground, itemOf, shoeSizes } from "@/data/clothes";
import { ages, dyes, hairs, someone, tones, type Me } from "@/data/people";
import { useLive } from "@/lib/body/live";
import { useMove } from "@/lib/move";
import { get, set, useReady, useStore, useT } from "@/lib/store";
import { Cut } from "@/components/Cuts";
import { useTurn } from "@/components/turn";
import { Back, Foot, toast } from "@/components/ui";

const years: Record<Me["age"], string> = { "20": "20s", "40": "40s", "60": "60 and over" };
export function MePage() { const ready = useReady(); return <Body key={String(ready)} live={ready} />; }

/** A row of choices that behaves as one control: arrow keys move through it. */
function Row({ name, children }: { name: string; children: ReactNode }) { return <fieldset className="min-w-0"><legend className="mb-1.5 text-[15px] font-bold">{name}</legend>{children}</fieldset>; }
function Choice({ group, on, pick, children, className = "" }: { group: string; on: boolean; pick: () => void; children: ReactNode; className?: string }) { return <label className={`relative cursor-pointer ${className}`}><input type="radio" name={group} className="sr-only" checked={on} onChange={pick} />{children}</label>; }
const Dot = ({ hex, name }: { hex: string; name: string }) => <><span aria-hidden className="block size-11 rounded-full shadow-[inset_0_0_0_1.5px_#17120f40]" style={{ background: hex }} /><span className="sr-only">{name}</span></>;

/** The size, set as large as the space beside the person allows. */
const big = (z: string) => (z.length > 2 ? "min(50px, 9cqh)" : "min(84px, 15cqh)");

/** Who wears the clothes: the body, the two sizes, the skin and the hair. The person changes as you choose. */
function Body({ live }: { live: boolean }) {
  const t = useT(), { back } = useMove(), s = useStore(), [me, setMe] = useState(() => (live ? get().me : someone.f)), [sizes, setSizes] = useState(() => (live ? get().sizes : { top: "S", bottom: "L", shoe: "38" })), [tab, setTab] = useState("Body"), box = useRef<HTMLDivElement>(null);
  const a = itemOf(s.front.top)!, b = itemOf(s.front.bottom)!, turn = useTurn();
  const { state, again } = useLive(box, live, me, sizes, [a.slug, b.slug], ({ stage, figure, w, h }) => { const more = turn.step(); stage.plate.visible = false; if (!figure.wear(a.slug, b.slug)) return; stage.clear(); const u = Math.min(h / 18.8, (h * 0.572) / -figure.soles); stage.draw({ u, seam: h * 0.4, mid: w / 2, turn: turn.at }); return more; });
  useEffect(() => turn.tell(again), [turn, again]);
  const put = (x: Partial<Me>) => setMe({ ...me, ...x }), be = (who: Me["who"]) => who !== me.who && setMe({ ...me, who, hair: someone[who].hair });
  return <div className="screen"><main className="flex min-h-0 flex-1 flex-col"><h1 className="sr-only">{t("This is me")}</h1>
    <div ref={box} className="vivid relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden [container-type:size]" {...turn.bind} role="img" aria-label={t("A person in your sizes: {top} on top, {bottom} below", { top: sizes.top, bottom: sizes.bottom })}>
      <span className="absolute inset-x-0 top-0 h-[40%] overflow-hidden" style={{ background: a.bg }}>{state !== "on" && <span className="still3d"><Cut i={a} unit="100cqh / 540" first /></span>}</span><span className="absolute inset-x-0 top-[40%] bottom-0 overflow-hidden" style={{ background: ground(b, a) }}>{state !== "on" && <span className="still3d"><Cut i={b} unit="100cqh / 540" first /></span>}</span>
      <p aria-hidden className="loud num pointer-events-none absolute right-[calc(50%+92*100cqh/540)] top-[40%] flex -translate-y-full items-end pb-1 !leading-[.8]" style={{ fontSize: big(sizes.top) }}>{sizes.top}</p><p aria-hidden className="loud num pointer-events-none absolute right-[calc(50%+92*100cqh/540)] top-[40%] pt-2.5 !leading-[.8]" style={{ fontSize: big(sizes.bottom) }}>{sizes.bottom}</p></div>
    <div className="pointer-events-none absolute left-4 [&>*]:pointer-events-auto" style={{ top: "calc(14px + var(--top))" }}><Back to="/you" /></div>
    <div className="relative flex-none rounded-t-[28px] bg-paper pt-4">
      <div role="group" aria-label={t("Show")} className="row gap-1.5 !px-4">{["Body", "Skin", "Hair", "Shoes"].map((x) => <button key={x} type="button" className="chip !min-h-[42px] flex-1 !px-2" aria-pressed={tab === x} onClick={() => setTab(x)}>{t(x)}</button>)}</div>
      <div className="grid h-[224px] content-start gap-3 overflow-y-auto px-4 pt-3.5 pb-1">
        {tab === "Body" && <><div className="grid grid-cols-2 gap-1.5"><fieldset className="contents"><legend className="sr-only">{t("Body")}</legend>{(["f", "m"] as const).map((w) => <Choice key={w} group="who" on={me.who === w} pick={() => be(w)} className="chip">{t(w === "f" ? "Woman" : "Man")}</Choice>)}</fieldset></div>
          <fieldset className="flex gap-1.5"><legend className="sr-only">{t("Age")}</legend>{ages.map((x) => <Choice key={x} group="age" on={me.age === x} pick={() => put({ age: x })} className="chip flex-1 !px-2">{t(years[x])}</Choice>)}</fieldset>
          {([["top", "On top"], ["bottom", "Below"]] as const).map(([h, n]) => <fieldset key={h} className="flex items-center gap-1.5"><legend className="sr-only">{t(n)}</legend><span aria-hidden className="w-[62px] flex-none text-[15px] leading-tight font-bold">{t(n)}</span>{clothesSizes.map((z) => <Choice key={z} group={h} on={sizes[h] === z} pick={() => setSizes({ ...sizes, [h]: z })} className="size !h-[44px] min-w-0 !flex-1 !text-[15px]">{z}</Choice>)}</fieldset>)}</>}
        {tab === "Skin" && <Row name={t("Skin")}><div className="flex justify-between gap-1">{Object.entries(tones).map(([k, x]) => <Choice key={k} group="skin" on={me.tone === k} pick={() => put({ tone: k, face: x.face })} className="dot"><Dot hex={x.dot} name={t(x.name)} /></Choice>)}</div><p className="mt-4 text-[15px] text-soft">{t("Turn the person with your finger to see every side.")}</p></Row>}
        {tab === "Hair" && <><Row name={t("Hair")}><div className="grid grid-cols-4 gap-1.5">{Object.entries(hairs).map(([k, x]) => <Choice key={k} group="hair" on={me.hair === k} pick={() => put({ hair: k })} className="chip !min-h-[40px] !px-1 !text-[14px]">{t(x)}</Choice>)}</div></Row><Row name={t("Hair colour")}><div className="flex justify-between gap-1">{Object.entries(dyes).map(([k, x]) => <Choice key={k} group="dye" on={me.dye === k} pick={() => put({ dye: k })} className="dot"><Dot hex={x.hex} name={t(x.name)} /></Choice>)}</div></Row></>}
        {tab === "Shoes" && <Row name={t("Shoe size")}><div className="flex gap-1.5">{shoeSizes.map((x) => <Choice key={x} group="shoe" on={sizes.shoe === x} pick={() => setSizes({ ...sizes, shoe: x })} className="size">{x}</Choice>)}</div><p className="mt-4 text-[15px] text-soft">{t("You’ll only see what we have in your sizes.")}</p></Row>}</div>
      <Foot><button type="button" className="big" onClick={() => { set({ me, sizes }); toast(t("Nice to meet you")); back("/"); }}>{t("This is me")}</button></Foot></div></main></div>;
}
