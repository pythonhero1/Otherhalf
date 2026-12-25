"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ground, type Item, type Size } from "@/data/clothes";
import { shopOf } from "@/data/shops";
import { recall, remember, useMove } from "@/lib/move";
import { pieces } from "@/lib/rules";
import { saveItem, useCash, useStore, useT } from "@/lib/store";
import { Tile } from "./Cuts";
import { Icon, type IconName } from "./Icon";

/** A link that moves like an app: the new screen slides in, and a tile inside the same row grows into place. */
export function Go({ href, how, onClick, ...rest }: ComponentProps<typeof Link> & { href: string; how?: "push" | "tab" }) {
  const { go } = useMove(); return <Link href={href} {...rest} onClick={(e) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(href, how, e.currentTarget); }} />;
}
export function Screen({ children, bottom, nav, ground: bg, className = "" }: { children: ReactNode; bottom?: ReactNode; nav?: boolean; ground?: string; className?: string }) {
  const path = usePathname(), at = useRef<HTMLDivElement>(null); useLayoutEffect(() => { if (at.current) at.current.scrollTop = recall(path); }, [path]);
  return <div className="screen" style={bg ? { ["--ground" as string]: bg } : undefined}><main className="flex min-h-0 flex-1 flex-col"><div ref={at} className={`scroll ${className}`} onScroll={(e) => remember(path, e.currentTarget.scrollTop)}>{children}</div>{bottom}</main>{nav && <Nav />}</div>;
}
/** The strip that keeps a screen's main button within reach. */
export const Foot = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`relative z-10 px-4 pt-2.5 ${className}`} style={{ paddingBottom: "calc(16px + var(--foot))" }}>{children}</div>;
const tabs: { href: string; name: string; icon: IconName }[] = [{ href: "/", name: "Mix", icon: "mix" }, { href: "/pairs", name: "Pairs", icon: "pairs" }, { href: "/search", name: "Search", icon: "search" }, { href: "/you", name: "You", icon: "user" }];
export function Nav() {
  const path = usePathname(), t = useT();
  return <nav aria-label={t("Main")} className="relative z-20 flex justify-around bg-paper px-3 pt-1.5" style={{ paddingBottom: "calc(8px + var(--foot))" }}>{tabs.map((x) => { const on = path === x.href; return <Go key={x.href} href={x.href} how="tab" aria-current={on ? "page" : undefined} className={`grid w-20 justify-items-center gap-0.5 rounded-2xl py-1.5 text-[13px] ${on ? "font-bold" : "font-semibold text-soft"}`}><Icon name={x.icon} size={24} />{t(x.name)}</Go>; })}</nav>;
}
export function BagButton({ className = "" }: { className?: string }) { const s = useStore(), t = useT(), n = pieces(s.lines); return <Go href="/basket" aria-label={n ? t("Basket, {n} pieces", { n }) : t("Basket, empty")} className={`round relative ${className}`}><Icon name="bag" />{n > 0 && <span key={n} aria-hidden className="pop num absolute -top-1 -right-1 grid h-[22px] min-w-[22px] place-items-center rounded-full bg-cream px-1 text-[13px] font-bold text-coal shadow-[0_0_0_2px_#17120f]">{n}</span>}</Go>; }
export function Back({ to, className = "" }: { to: string; className?: string }) { const { back } = useMove(), t = useT(); return <button type="button" onClick={() => back(to)} aria-label={t("Back")} className={`round ${className}`}><Icon name="left" /></button>; }
export function Bar({ title, back, right, className = "" }: { title?: string; back: string; right?: ReactNode; className?: string }) {
  return <header className={`sticky top-0 z-20 flex items-center gap-3.5 px-4 pb-3 ${className}`} style={{ paddingTop: "calc(14px + max(0px, var(--top) - 0px))" }}><Back to={back} className={title ? "pale" : ""} />{title ? <h1 className="min-w-0 flex-1 text-[29px]">{title}</h1> : <span className="flex-1" />}{right}</header>;
}
export function Stars({ n, size = 16 }: { n: number; size?: number }) { const t = useT(); return <span role="img" aria-label={t("{n} out of 5 stars", { n })} className="flex gap-0.5">{[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={size} fill={i <= Math.round(n)} />)}</span>; }
export function Stepper({ n, set, name }: { n: number; set: (n: number) => void; name: string }) {
  const t = useT(); return <div role="group" aria-label={t("How many: {name}", { name })} className="flex items-center rounded-full bg-mist font-bold"><button type="button" className="grid size-11 place-items-center rounded-full" onClick={() => set(n - 1)} aria-label={n === 1 ? t("Remove {name}", { name }) : t("One fewer: {name}", { name })}><Icon name={n === 1 ? "trash" : "minus"} size={18} /></button><span key={n} aria-live="polite" className="pop num min-w-4 text-center">{n}</span><button type="button" className="grid size-11 place-items-center rounded-full disabled:opacity-40" onClick={() => set(n + 1)} disabled={n >= 9} aria-label={t("One more: {name}", { name })}><Icon name="plus" size={18} /></button></div>;
}
export function Field({ label, error, hint, ...rest }: ComponentProps<"input"> & { label: string; error?: string | false; hint?: string }) {
  const id = useId(); return <div><label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label><input id={id} className="field" aria-invalid={error ? true : undefined} aria-describedby={error || hint ? id + "m" : undefined} {...rest} />{(error || hint) && <p id={id + "m"} className={`mt-1.5 text-[14px] ${error ? "font-semibold text-hot" : "text-soft"}`}>{error || hint}</p>}</div>;
}
export function Sizes({ i, size, set, label }: { i: Item; size: Size; set: (s: Size) => void; label: string }) {
  const id = useId(), t = useT(), left = i.stock[size];
  return <fieldset><legend className="sr-only">{label}</legend><div className="flex gap-1.5">{i.sizes.map((s) => <label key={s} className={`size ${s === "One size" ? "one" : ""}`}><input type="radio" name={id} className="sr-only" checked={s === size} disabled={!i.stock[s]} onChange={() => set(s)} />{s === "One size" ? t(s) : s}{!i.stock[s] && <span className="sr-only">, {t("sold out")}</span>}</label>)}</div><p className="mt-2 min-h-5 text-[15px] text-soft" role="status">{!left ? t("Sold out in {size}. Pick another size.", { size }) : left < 3 ? t("Only {n} left in {size}", { n: left, size }) : ""}</p></fieldset>;
}
export function Heart({ on, act, name, className = "" }: { on: boolean; act: () => void; name: string; className?: string }) { return <button type="button" aria-pressed={on} aria-label={name} onClick={act} className={`round ${className}`}><span key={String(on)} className={on ? "pop text-red" : ""}><Icon name="heart" fill={on} /></span></button>; }
/** A piece in a list. */
export function ItemCard({ i, first, tall = "174/208" }: { i: Item; first?: boolean; tall?: string }) {
  const s = useStore(), t = useT(), money = useCash(), on = s.items.includes(i.slug);
  return <article data-row className="relative"><Tile i={i} name first={first} shape={tall} className="rounded-[22px]" /><div className="mt-2 flex items-start justify-between gap-2 px-1 leading-tight"><h2 className="!font-sans !text-[17px] !leading-tight !font-bold !tracking-normal"><Go href={`/item/${i.slug}`} className="rounded after:absolute after:inset-0 after:rounded-[22px]">{i.name}</Go></h2><b className="num">{money(i.price)}</b></div><p className="flex justify-between gap-2 px-1 text-[15px] text-soft"><span className="truncate">{shopOf(i.shop)!.name}</span>{i.was && <s className="num"><span className="sr-only">{t("Was")} </span>{money(i.was)}</s>}</p>
    <button type="button" aria-pressed={on} aria-label={t("Save {name}", { name: `${i.name}, ${t(i.tint)}` })} onClick={() => saveItem(i.slug)} className="absolute top-1 right-1 z-10 grid size-11 place-items-center rounded-full text-coal"><span key={String(on)} className={`grid size-9 place-items-center rounded-full bg-cream ${on ? "pop text-hot" : ""}`}><Icon name="heart" size={19} fill={on} className={on ? "text-[#c8310f]" : ""} /></span></button></article>;
}
export function Empty({ i, title, text, children }: { i: Item[]; title: string; text: string; children?: ReactNode }) { return <div className="grid justify-items-center px-8 py-8 text-center"><div className="mb-7 flex w-44 flex-col overflow-hidden rounded-[26px]">{i.map((x, n) => <Tile key={x.slug} i={x} first other={i[1 - n]} shape={n ? "10/9" : "10/7"} className={n ? "translate-x-7" : "-translate-x-7"} style={{ background: ground(x, n ? i[0] : undefined) }} />)}</div><h2 className="text-[29px]">{title}</h2><p className="mt-2.5 mb-6 max-w-[280px] text-[17px] text-soft">{text}</p>{children}</div>; }

/** A panel that rises from the bottom of the app. Everything behind it is switched off until it closes. */
export function Sheet({ title, onClose, children, foot }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode }) {
  const id = useId(), t = useT(), box = useRef<HTMLDivElement>(null), head = useRef<HTMLHeadingElement>(null), close = useRef(onClose), pull = useRef<number | null>(null); const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const app = document.getElementById("app"), before = document.activeElement as HTMLElement | null; app?.setAttribute("inert", ""); head.current?.focus({ preventScroll: true }); const key = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); }; addEventListener("keydown", key);
    return () => { app?.removeAttribute("inert"); removeEventListener("keydown", key); if (before?.isConnected) before.focus({ preventScroll: true }); };
  }, []);
  if (!ready) return null;
  return createPortal(<div className="absolute inset-0 z-50 flex flex-col justify-end"><button type="button" tabIndex={-1} aria-hidden className="fade absolute inset-0 bg-coal/60" onClick={onClose} />
    <div ref={box} role="dialog" aria-modal="true" aria-labelledby={id} className="up relative flex max-h-[90%] flex-col rounded-t-[32px] bg-paper">
      <div className="flex cursor-grab touch-none items-center justify-between gap-3 px-5 pt-5 pb-3" onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; pull.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (pull.current !== null && box.current) box.current.style.translate = `0 ${Math.max(0, e.clientY - pull.current)}px`; }} onPointerUp={(e) => { if (pull.current === null) return; const d = e.clientY - pull.current; pull.current = null; if (d > 90) onClose(); else if (box.current) box.current.style.translate = ""; }} onPointerCancel={() => { pull.current = null; if (box.current) box.current.style.translate = ""; }}><h2 id={id} ref={head} tabIndex={-1} className="text-[27px] outline-none" style={{ boxShadow: "none" }}>{title}</h2><button type="button" onClick={onClose} aria-label={t("Close")} className="round pale"><Icon name="close" /></button></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>{foot ? <Foot>{foot}</Foot> : <div style={{ height: "var(--foot)" }} />}
    </div></div>, document.getElementById("over")!);
}
let note: { id: number; text: string } | null = null; const heard = new Set<() => void>(); let hide: ReturnType<typeof setTimeout>;
const tell = (n: typeof note) => { note = n; heard.forEach((f) => f()); };
export function toast(text: string) { tell({ id: Date.now(), text }); clearTimeout(hide); hide = setTimeout(() => tell(null), 2600); }
export function Toast() { const n = useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f); }, () => note, () => null); return <div role="status" className="pointer-events-none absolute inset-x-0 z-[60] flex justify-center px-6" style={{ top: "calc(14px + var(--top))" }}>{n && <span key={n.id} className="pop rounded-full bg-coal px-5 py-3 text-center font-semibold text-cream shadow-lg">{n.text}</span>}</div>; }
