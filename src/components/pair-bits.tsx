import { ground as groundOf, itemOf } from "@/data/clothes";
/** The colour behind the bottom half of a pair. */
export const ground = (p: { top: string; bottom: string }) => groundOf(itemOf(p.bottom)!, itemOf(p.top)!);
export const Name2 = ({ a, b }: { a: string; b: string }) => <><span className="block">{a}</span><span className="block">&amp; {b}</span></>;
