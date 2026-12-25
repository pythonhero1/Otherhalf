import { fileURLToPath } from "node:url"; import { chromium } from "@playwright/test"; import { createServer } from "vite";
/** Opens the bare 3D stage in a browser and gives back a page with `be` and `shoot` on it. */
export async function studio() {
  const root = fileURLToPath(new URL("..", import.meta.url)), s = await createServer({ root, configFile: false, publicDir: "public", logLevel: "error", resolve: { alias: { "@": root + "src" } }, server: { port: 0 }, css: { postcss: {} }, optimizeDeps: { entries: ["scripts/studio.html"] } }); await s.listen();
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1000, height: 1000 } }); p.on("pageerror", (e) => console.log(e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text()));
  await p.goto(`http://localhost:${s.httpServer.address().port}/scripts/studio.html`); await p.waitForFunction(() => document.title === "ok", null, { timeout: 60000 }); return { p, close: async () => { await b.close(); await s.close(); } };
}
