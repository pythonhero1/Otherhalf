// Photographs every piece, worn, with the app's own 3D engine: once on a woman and once on a man.   npm run clothes [-- slug slug]
import { readFileSync } from "node:fs"; import sharp from "sharp"; import { studio } from "./open-studio.mjs";
const looks = readFileSync("src/data/looks.ts", "utf8"), only = process.argv.slice(2), list = [...looks.matchAll(/^ {2}"([a-z-]+)": \{ shape: "([a-z]+)"/gm)].filter((m) => !only.length || only.includes(m[1])), above = ["tee", "crop", "big", "tank", "blouse", "roll", "sweat", "long"];
const people = { f: [{ who: "f", age: "20", face: "asian", tone: "t2", hair: "long", dye: "brown" }, { top: "S", bottom: "S" }], m: [{ who: "m", age: "20", face: "african", tone: "t5", hair: "short", dye: "black" }, { top: "M", bottom: "M" }] };
// One picture is 210 units wide, 30 units to the decimetre, and stops exactly at the waist.
const U = 4, { p, close } = await studio(); let bytes = 0;
for (const [who, [me, sizes]] of Object.entries(people)) {
  await p.evaluate(([a, b]) => be(a, b), [me, sizes]);
  for (const [, slug, shape] of list) {
    const top = above.includes(shape), h = top ? 206 : 340, url = await p.evaluate(([a, b, w, h, v, half]) => shoot(a, b, w, h, v, half, false), [top ? slug : "big-tee-white", top ? "wide-legs" : slug, 210 * U, h * U, { u: 30 * U, seam: top ? h * U : 0, mid: 105 * U, turn: 0.2 }, top ? "top" : "bottom"]);
    const png = Buffer.from(url.split(",")[1], "base64"); for (const [end, w] of [["", 640], ["-s", 300]]) bytes += (await sharp(png).resize(w).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`public/clothes/${slug}-${who}${end}.webp`)).size;
  }
}
console.log(list.length * 4, "pictures,", Math.round(bytes / 1024), "KB"); await close();
