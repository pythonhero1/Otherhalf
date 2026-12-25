export type Me = { who: "f" | "m"; age: "20" | "40" | "60"; face: "african" | "asian" | "caucasian"; tone: string; hair: string; dye: string };
/** Skin: which face and photograph it starts from, and what that is multiplied by. */
export const tones: Record<string, { name: string; face: Me["face"]; tint: string; dot: string }> = {
  t1: { name: "Fair", face: "caucasian", tint: "#ffffff", dot: "#f1cdb4" }, t2: { name: "Light", face: "asian", tint: "#fff6ee", dot: "#e6b48f" }, t3: { name: "Tan", face: "caucasian", tint: "#d8b59b", dot: "#c78f66" },
  t4: { name: "Brown", face: "asian", tint: "#b0917f", dot: "#9a6440" }, t5: { name: "Dark", face: "african", tint: "#ffffff", dot: "#6f4430" }, t6: { name: "Deep", face: "african", tint: "#ad9288", dot: "#442a20" },
};
export const hairs: Record<string, string> = { short: "Short", slick: "Slick", afro: "Afro", bob: "Bob", curl: "Fringe", long: "Long", tail: "Ponytail", plait: "Plait" };
export const dyes: Record<string, { name: string; hex: string }> = { black: { name: "Black", hex: "#2b2523" }, brown: { name: "Brown", hex: "#6b4128" }, ginger: { name: "Ginger", hex: "#b4552a" }, blond: { name: "Blond", hex: "#d6b075" }, silver: { name: "Silver", hex: "#cfcac3" }, pink: { name: "Pink", hex: "#e8679c" } };
export const ages: Me["age"][] = ["20", "40", "60"];
export const someone: Record<Me["who"], Me> = { f: { who: "f", age: "20", face: "asian", tone: "t2", hair: "long", dye: "brown" }, m: { who: "m", age: "20", face: "african", tone: "t5", hair: "short", dye: "black" } };
