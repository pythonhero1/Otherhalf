"use client";
import { useEffect, useRef, useState } from "react";
import { shopOf } from "@/data/shops";
import { useStore, useT } from "@/lib/store";
import { Icon } from "./Icon";
export function Chat({ shop, send }: { shop: string; send: (text: string) => void }) {
  const s = useStore(), t = useT(), [text, setText] = useState(""), end = useRef<HTMLDivElement>(null), said = s.chats[shop] ?? [], name = shopOf(shop)!.name, say = (x: string) => { if (x.trim()) { send(x.trim()); setText(""); } };
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [said.length]);
  return <><div role="log" aria-label={t("Messages")} tabIndex={0} className="mb-4 h-[240px] overflow-y-auto rounded-xl"><ul lang="en" className="flex flex-col gap-2">{[{ me: false, text: `Hello from ${name}. What would you like to know?` }, ...said].map((m, i) => <li key={i} className={`fade max-w-[82%] rounded-[20px] px-4 py-2.5 text-[17px] ${m.me ? "self-end rounded-br-md bg-ink text-paper" : "self-start rounded-bl-md bg-mist"}`}><span className="sr-only">{m.me ? "You" : name}: </span>{m.text}</li>)}</ul><div ref={end} /></div>
    <div className="row -mx-5 mb-3 gap-2 !px-5">{["Which size should I take?", "When will it arrive?", "Can I return one half?"].map((x) => <button key={x} type="button" className="chip" onClick={() => say(t(x))}>{t(x)}</button>)}</div>
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); say(text); }}><label className="flex-1"><span className="sr-only">{t("Your message")}</span><input className="field !rounded-full" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Write a message")} maxLength={160} /></label><button className="round !size-[54px]" aria-label={t("Send")}><Icon name="send" /></button></form></>;
}
