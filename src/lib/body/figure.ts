import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { looks } from "@/data/looks";
import { dyes, tones, type Me } from "@/data/people";
import { cloth } from "./fabric";
import { bodyOf, extra, garment, hides, normals, shapes, showing, skinParts, spread, type Body, type Pack, type Sizes } from "./shape";

const loader = new T.TextureLoader(), pictures = new Map<string, Promise<T.Texture>>();
const picture = (n: string) => { let p = pictures.get(n); if (!p) { p = loader.loadAsync(`/body/${n}.webp`).then((t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); p.catch(() => pictures.delete(n)); pictures.set(n, p); } return p; };
function solid(pos: Float32Array, src: Pack[string], uv: ArrayLike<number>, by: number, index: Uint16Array) {
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(spread(pos, src), 3)); g.setAttribute("normal", new T.BufferAttribute(normals(pos, src, index), 3)); g.setAttribute("uv", new T.BufferAttribute(Float32Array.from(uv, (v) => v * by), 2)); g.setIndex(new T.BufferAttribute(index, 1)); return g;
}
const shoeFor = (who: Me["who"], shape: string) => (who === "m" ? (shape === "chino" || shape === "slim" ? "shoe-boots" : "shoe-trainers") : shape === "mini" || shape === "slim" ? "shoe-boots" : shape === "shorts" || shape === "jogger" ? "shoe-trainers" : "shoe-flats");
type Piece = { mesh: T.Mesh; hide: Pack[string]; hem: number; shape: string };

/** One person: a body in the chosen size, and every piece tried on so far. */
export class Figure {
  group = new T.Group(); body!: Body; private worn = new Map<string, Promise<Piece>>(); private ready = new Map<string, Piece>(); private skin!: T.Mesh; private base!: Pack; private faces = new Map<string, T.BufferAttribute>(); private shoes = new Map<string, { mesh: T.Mesh; low: number; hide: Pack[string] | null }>();
  private constructor(public me: Me, public sizes: Sizes) {}
  static async make(me: Me, sizes: Sizes) {
    const f = new Figure(me, sizes); f.body = await bodyOf(me, sizes); f.base = await skinParts();
    const age = me.age, [skin, eye, lash, brow, hair, eyes, lashes, brows, hairs] = await Promise.all([picture(`skin-${me.who}${age}-${me.face}`), picture("eye"), picture("lash"), picture("brow"), picture(`hair-${me.hair}`), extra("eye", f.body), extra("lash", f.body), extra("brow", f.body), extra(`hair-${me.hair}`, f.body)]);
    const dye = new T.Color(dyes[me.dye].hex), put = (x: Awaited<ReturnType<typeof extra>>, m: T.Material, name: string, shade = true) => { const s = new T.Mesh(solid(x.pos, x.shared.src, x.shared.uv, 1, x.shared.i as Uint16Array), m); s.castShadow = s.receiveShadow = shade; s.name = name; f.group.add(s); return s; };
    f.skin = new T.Mesh(solid(f.body.pos, f.base.src, f.base.uv, 1 / 65535, f.base.i as Uint16Array), new T.MeshPhysicalMaterial({ map: skin, color: tones[me.tone].tint, roughness: 0.58, specularIntensity: 0.45, sheen: 0.22, sheenColor: new T.Color("#ff8060"), sheenRoughness: 0.5 })); f.skin.castShadow = f.skin.receiveShadow = true; f.skin.name = "skin"; f.group.add(f.skin);
    put(eyes, new T.MeshStandardMaterial({ map: eye, roughness: 0.08, alphaTest: 0.6, color: "#cfdcc2" }), "eye"); if (me.who === "f") put(lashes, new T.MeshBasicMaterial({ map: lash, transparent: true, depthWrite: false, side: T.DoubleSide }), "lash", false);
    put(brows, new T.MeshStandardMaterial({ map: brow, color: dye.clone().multiplyScalar(0.7), transparent: true, depthWrite: false, roughness: 1 }), "brow", false);
    put(hairs, new T.MeshStandardMaterial({ map: hair, color: dye.clone().multiplyScalar(2.6), alphaTest: 0.42, side: T.DoubleSide, roughness: 0.72, envMapIntensity: 0.6 }), "hair");
    f.group.position.y = -f.body.waist; return f;
  }
  has(slug: string) { return this.ready.has(slug); }
  /** Tries a piece on, without showing it yet. */
  load(slug: string) {
    let p = this.worn.get(slug);
    if (!p) {
      p = (async () => {
        const look = looks[slug], s = shapes[look.shape], { shared, pos } = await garment(look.shape, this.body), g = solid(pos, shared.src, shared.uv, 1 / 3000, shared.i as Uint16Array), n = shared.src.length, e = new Uint8Array(n * 4), r = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { const v = shared.src[i]; for (let k = 0; k < 4; k++) e[i * 4 + k] = shared.edge[v * 4 + k]; for (let k = 0; k < 3; k++) r[i * 3 + k] = shared.rest[v * 3 + k] / 1500; }
        g.setAttribute("edge", new T.BufferAttribute(e, 4, true)); g.setAttribute("rest", new T.BufferAttribute(r, 3)); const mesh = new T.Mesh(g, cloth(look, s.kind, s.over)); mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false; mesh.name = slug; this.group.add(mesh);
        if (s.kind !== "top") { const k = shoeFor(this.me.who, look.shape); if (!this.shoes.has(k)) { const [x, map, hide] = await Promise.all([extra(k, this.body), picture(k), hides(k)]); if (!this.shoes.has(k)) { const m = new T.Mesh(solid(x.pos, x.shared.src, x.shared.uv, 1, x.shared.i as Uint16Array), new T.MeshStandardMaterial({ map, color: k === "shoe-boots" ? "#5a3d2e" : "#ffffff", roughness: 0.6, side: T.DoubleSide, polygonOffset: k === "shoe-trainers", polygonOffsetFactor: 0, polygonOffsetUnits: -1500 })); let low = 0; for (let i = 1; i < x.pos.length; i += 3) low = Math.min(low, x.pos[i]); m.castShadow = m.receiveShadow = true; m.visible = false; m.name = k; this.group.add(m); this.shoes.set(k, { mesh: m, low, hide }); } } }
        let hem = Infinity; for (let i = 1; i < pos.length; i += 3) hem = Math.min(hem, pos[i]);
        const piece = { mesh, hide: shared.hide, hem, shape: look.shape }; this.ready.set(slug, piece); return piece;
      })(); p.catch(() => this.worn.delete(slug)); this.worn.set(slug, p);
    }
    return p;
  }
  /** Shows one top and one bottom. Both have to be loaded. */
  wear(top: string, bottom: string) {
    const a = this.ready.get(top), b = this.ready.get(bottom); if (!a || !b) return false; for (const [k, p] of this.ready) p.mesh.visible = k === top || k === bottom;
    const shoe = shoeFor(this.me.who, b.shape); for (const [k, s] of this.shoes) s.mesh.visible = k === shoe; const key = `${a.shape}/${b.shape}`; let f = this.faces.get(key); if (!f) { f = new T.BufferAttribute(showing(this.base, [a.hide, this.shoes.get(shoe)?.hide ?? null], { hide: b.hide, hem: b.hem, pos: this.body.pos }), 1); this.faces.set(key, f); } this.skin.geometry.setIndex(f); return true;
  }
  /** Where the soles are, below the waist. */
  get soles() { const s = [...this.shoes.values()].find((x) => x.mesh.visible); return (s?.low ?? this.body.floor) - this.body.waist; }
  dispose() { this.group.traverse((o) => { const m = o as T.Mesh; if (m.isMesh) { m.geometry.dispose(); const x = m.material as T.MeshStandardMaterial; if (x.customProgramCacheKey() === "cloth") x.map?.dispose(); x.dispose(); } }); this.group.removeFromParent(); }
}

/** `u` is how many pixels one decimetre takes; the waist sits `seam` pixels from the top and the middle `mid` pixels from the left. */
export type View = { u: number; seam: number; mid: number; turn?: number; tilt?: number };
const FAR = 62;
/** How far behind the stand the studio's floor meets the wall. */
const WALL = 12;
export class Stage {
  scene = new T.Scene(); camera = new T.PerspectiveCamera(); renderer: T.WebGLRenderer; floor: T.Mesh; private sun: T.DirectionalLight; plate: T.Mesh; w = 1; h = 1; figure: Figure | null = null; private dots = 1;
  constructor(canvas: HTMLCanvasElement, soft = 2048) {
    const r = (this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" })); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping; r.autoClear = false; r.setClearColor(0, 0);
    const p = new T.PMREMGenerator(r); this.scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); this.scene.environmentIntensity = 0.55; this.camera.matrixAutoUpdate = false;
    const k = (this.sun = new T.DirectionalLight("#fff4e6", 1.6)); k.castShadow = true; k.shadow.mapSize.set(soft, soft); Object.assign(k.shadow.camera, { left: -11, right: 11, top: 12, bottom: -14, near: 1, far: 90 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.045; k.shadow.radius = 5; this.scene.add(k, k.target); const b = new T.DirectionalLight("#dfe8ff", 1.15); b.position.set(16, 10, -18); this.scene.add(b);
    this.floor = new T.Mesh(new T.PlaneGeometry(120, 120), new T.ShadowMaterial({ opacity: 0.2 })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; this.scene.add(this.floor); this.plate = new T.Mesh(new T.CylinderGeometry(4.4, 4.5, 0.42, 96), new T.MeshStandardMaterial({ color: "#fffdf8", roughness: 0.8 })); this.plate.receiveShadow = true; this.plate.visible = false; this.scene.add(this.plate);
  }
  size(w: number, h: number, dpr: number) { if (w === this.w && h === this.h && dpr === this.dots) return; this.w = w; this.h = h; this.dots = dpr; this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); }
  private change: { from: Float32Array; to: Float32Array; at: T.BufferAttribute }[] = []; private begun = 0; private rise = [0, 0];
  /** Brings somebody on. If only their size changed, they grow into it. */
  put(f: Figure, move = false) {
    const old = this.figure; this.finish(); this.figure = f; if (old && old !== f) {
      if (move && old.me.who === f.me.who) { for (const o of f.group.children as T.Mesh[]) { const was = old.group.children.find((x) => x.name === o.name) as T.Mesh | undefined, a = was?.geometry.getAttribute("position") as T.BufferAttribute | undefined, b = o.geometry.getAttribute("position") as T.BufferAttribute; if (a && a.count === b.count) this.change.push({ from: (a.array as Float32Array).slice(), to: (b.array as Float32Array).slice(), at: b }); } this.rise = [old.group.position.y, f.group.position.y]; this.begun = performance.now(); }
      old.dispose();
    }
    this.scene.add(f.group);
  }
  private finish() { for (const c of this.change) { c.at.array.set(c.to); c.at.needsUpdate = true; } if (this.change.length && this.figure) this.figure.group.position.y = this.rise[1]; this.change = []; }
  /** One step of growing. True while there is more to come. */
  grow() {
    if (!this.change.length) return false; const x = Math.min(1, (performance.now() - this.begun) / 420), k = 1 - Math.pow(1 - x, 3); if (x === 1) { this.finish(); return true; }
    for (const { from, to, at } of this.change) { const a = at.array as Float32Array; for (let i = 0; i < a.length; i++) a[i] = from[i] + (to[i] - from[i]) * k; at.needsUpdate = true; } this.figure!.group.position.y = this.rise[0] + (this.rise[1] - this.rise[0]) * k; return true;
  }
  clear() { this.renderer.setScissorTest(false); this.renderer.clear(); }
  /** Draws the person, whole or only above or below the waist, moved sideways by a number of pixels. */
  draw(v: View, half: "whole" | "top" | "bottom" = "whole", x = 0) {
    const f = this.figure; if (!f) return; const near = 20, s = near / FAR / v.u, c = this.camera, tilt = v.tilt ?? 0; f.group.rotation.y = v.turn ?? 0; f.group.position.x = 0;
    // The eye is level with the waist, so the waist is a straight line across the picture wherever you look.
    c.projectionMatrix.makePerspective(-(v.mid + x) * s, (this.w - v.mid - x) * s, v.seam * s, -(this.h - v.seam) * s, near, 160); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.position.set(0, Math.sin(tilt) * FAR, Math.cos(tilt) * FAR); c.up.set(0, 1, 0); c.updateMatrix(); c.lookAt(0, 0, 0); c.updateMatrix(); c.updateMatrixWorld(true);
    const y = f.soles; this.floor.position.y = this.plate.visible ? y - 0.42 : y; this.floor.position.z = this.plate.visible ? 60 - WALL : 0; this.plate.position.y = y - 0.21; this.sun.position.set(-13, 25, 21); this.renderer.setScissorTest(half !== "whole");
    if (half === "top") this.renderer.setScissor(0, this.h - v.seam, this.w, v.seam); else if (half === "bottom") this.renderer.setScissor(0, 0, this.w, this.h - v.seam); this.renderer.render(this.scene, c);
  }
  /** Where the back of the studio floor is on the screen, in pixels from the top. */
  horizon(v: View) { const y = (this.figure?.soles ?? -10) - 0.42, a = v.tilt ?? 0, up = y * Math.cos(a) + WALL * Math.sin(a), far = FAR - y * Math.sin(a) + WALL * Math.cos(a); return v.seam - ((up * FAR) / far) * v.u; }
  dispose() { this.figure?.dispose(); this.scene.environment?.dispose(); this.renderer.dispose(); }
}
