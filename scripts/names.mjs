// Works out how wide to set each word of each name, so every word fills the same width.   npm run names
import { chromium } from "@playwright/test"; import { readFileSync, writeFileSync } from "node:fs";
const src = readFileSync("src/data/clothes.ts", "utf8") + readFileSync("src/data/shops.ts", "utf8").replace(/slug: ("[^"]+"), name: ("[^"]+")/g, "[$1, $2,");
const words = [...new Set([...src.matchAll(/\["[a-z-]+", "([^"]+)",/g)].flatMap((m) => m[1].split(" ")))].sort();
const font = readFileSync("src/fonts/anybody-wdth.woff2").toString("base64"), b = await chromium.launch(), p = await b.newPage();
await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-stretch:50% 150%}span{font:560px/1 A;letter-spacing:-.01em;white-space:nowrap;position:absolute}</style><span>x</span>`);
const out = await p.evaluate(async (words) => {
  await document.fonts.load("560px A"); const s = document.querySelector("span"), W = 1180, out = {};
  for (const w of words) { s.textContent = w; let lo = 50, hi = 150; const at = (v) => { s.style.fontVariationSettings = `"wdth" ${v}`; return s.getBoundingClientRect().width; }; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (at(m) > W) hi = m; else lo = m; } out[w] = [Math.round(lo), Math.round(Math.min(1.45, W / at(lo)) * 1000) / 1000]; }
  return out;
}, words);
writeFileSync("src/data/names.json", "{\n" + Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n"); console.log(words.length, "words"); await b.close();
