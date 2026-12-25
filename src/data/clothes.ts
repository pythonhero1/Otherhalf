import cuts from "./cuts.json";

export type Half = "top" | "bottom";
export type Kind = "Tees" | "Tanks" | "Knits" | "Blouses" | "Trousers" | "Jeans" | "Skirts" | "Shorts" | "Shoes" | "Bags" | "Hats";
export type Tint = "White" | "Black" | "Grey" | "Red" | "Orange" | "Yellow" | "Green" | "Blue" | "Pink" | "Purple" | "Brown" | "Metal";
export type Size = string;
export type Item = {
  slug: string; name: string; half: Half | "extra"; kind: Kind; tint: Tint; price: number; was?: number; shop: string;
  /** The colour behind it, a second one for when its other half has the same, and whether light text goes on top. */
  bg: string; alt: string;
  about: string; fabric: string; care: string; sizes: Size[]; stock: Record<Size, number>;
  /** Pieces that are the same thing in another colour share a style. */
  style: string; colour: string; rating: number; loved: number; fresh?: boolean;
};

export const colours = { blue: "#2f55e8", sun: "#ffc928", pink: "#ff9cc6", lilac: "#b7a4ff", mint: "#8fdcb4", red: "#ff5a36", sky: "#6fb6ff" };
type Paint = keyof typeof colours;
/** The text colour that can be read on each background. */
export const inkOn = (bg: string) => (bg === colours.blue ? "#fffdf8" : "#17120f");
export const clothesSizes = ["XS", "S", "M", "L", "XL", "2XL"];
export const shoeSizes = ["36", "37", "38", "39", "40", "41"];

const seed = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
type Row = [slug: string, name: string, kind: Kind, tint: Tint, price: number, shop: string, bg: Paint, alt: Paint, about: string, fabric: string, more?: Partial<Item>];
const build = (half: Item["half"]) => ([slug, name, kind, tint, price, shop, bg, alt, about, fabric, more]: Row): Item => {
  const n = seed(slug), sizes = kind === "Shoes" ? shoeSizes : half === "extra" ? ["One size"] : clothesSizes;
  // One size in each piece is sold out and one is nearly gone, the way it is in a real shop.
  const stock = Object.fromEntries(sizes.map((s, i) => [s, sizes.length > 1 && i === [0, 4, 4, 0, 5][n % 5] ? 0 : i === n % sizes.length ? 2 : 6 + ((n >>> i) % 9)]));
  return { slug, name, half, kind, tint, price: price * 100, shop, bg: colours[bg], alt: colours[alt], about, fabric, sizes, stock, style: slug, colour: tint, rating: 4 + (n % 10) / 10, loved: 80 + (n % 900), care: kind === "Shoes" || kind === "Bags" ? "Wipe clean with a damp cloth." : "Wash at 30 degrees, inside out. Hang to dry.", ...more, ...(more?.was ? { was: more.was * 100 } : {}) };
};

export const tops: Item[] = ([
  ["stripe-tee", "Stripe tee", "Tees", "Pink", 22, "mill-lane", "sun", "sky", "A neat little tee with stripes that go all the way round. It stops at the waist, so nothing needs tucking in.", "95% cotton, 5% elastane"],
  ["knit-vest", "Knit vest", "Knits", "Green", 28, "upstairs", "pink", "sun", "Ribbed, soft and a bit stretchy, with a round neck and no sleeves to roll up.", "80% cotton, 20% recycled polyamide"],
  ["crop-tee", "Crop tee", "Tees", "Orange", 18, "plainly", "lilac", "mint", "The loudest plain T-shirt we could find. Cut short, with a proper thick neckband.", "100% organic cotton"],
  ["daisy-blouse", "Daisy blouse", "Blouses", "Red", 34, "big-noise", "mint", "sky", "Tiny daisies, wide sleeves to the elbow and enough cloth to move in.", "100% viscose", { fresh: true }],
  ["big-tee-white", "Big tee", "Tees", "White", 20, "plainly", "red", "blue", "Two sizes too big, on purpose. Heavy cotton that keeps its shape after a hundred washes.", "100% organic cotton, 240 gsm", { style: "big-tee" }],
  ["rib-tank", "Rib tank", "Tanks", "Pink", 24, "big-noise", "blue", "mint", "Fine ribs, bare arms and a pink you can see from across the road.", "92% cotton, 8% elastane"],
  ["roll-neck", "Roll neck", "Knits", "Blue", 38, "upstairs", "red", "pink", "Ribbed from the chin to the wrists, and close enough to go under anything.", "70% merino wool, 30% cotton", { was: 48 }],
  ["boxy-tee", "Boxy tee", "Tees", "Yellow", 21, "mill-lane", "sky", "lilac", "Square shoulders, straight sides and mustard yellow. Better every time you wash it.", "100% cotton"],
  ["sweatshirt", "Sweatshirt", "Knits", "White", 36, "upstairs", "blue", "red", "Oatmeal, roomy and brushed on the inside. It stops at the waist, so your trousers get seen.", "80% organic cotton, 20% recycled polyester", { fresh: true }],
  ["big-tee-black", "Big tee", "Tees", "Black", 20, "plainly", "pink", "sun", "Two sizes too big, on purpose. Heavy cotton that keeps its shape after a hundred washes.", "100% organic cotton, 240 gsm", { style: "big-tee" }],
  ["pearl-knit", "Pearl knit", "Knits", "Blue", 32, "big-noise", "lilac", "red", "Fine navy knit with a handful of small pearls sewn on, as if somebody dropped them.", "60% cotton, 40% modal"],
] as Row[]).map(build("top"));

export const bottoms: Item[] = ([
  ["dot-skirt", "Dot skirt", "Skirts", "Red", 42, "upstairs", "pink", "mint", "A long skirt with soft pleats and dots all the way round. There’s room to run for the bus.", "100% viscose"],
  ["cargos-lilac", "Cargos", "Trousers", "Purple", 48, "mill-lane", "red", "sun", "A big pocket on each leg, ribbed ankles and a waist that gives.", "98% cotton, 2% elastane", { style: "cargos", fresh: true }],
  ["slim-chinos", "Slim chinos", "Trousers", "Yellow", 39, "plainly", "blue", "lilac", "Bright yellow and tapered, with a proper waistband and pockets you can use.", "97% cotton, 3% elastane"],
  ["skinny-jeans", "Skinny jeans", "Jeans", "Blue", 52, "mill-lane", "sun", "pink", "High waist, close fit and orange stitching. Already broken in, so they’re soft from day one.", "92% cotton, 6% polyester, 2% elastane"],
  ["palazzos", "Palazzos", "Trousers", "Green", 46, "upstairs", "red", "sun", "Wide, light and covered in flowers drawn in ink. They move when you do.", "100% viscose"],
  ["easy-shorts-navy", "Easy shorts", "Shorts", "Blue", 26, "plainly", "mint", "sun", "Sweatshirt cotton on the outside, brushed on the inside. Pockets, of course.", "100% organic cotton", { style: "easy-shorts" }],
  ["wide-legs", "Wide legs", "Trousers", "Black", 49, "big-noise", "lilac", "red", "A small black pattern you only notice up close. Dressed up or down, they do both.", "70% viscose, 30% polyester"],
  ["cropped-linen-mint", "Cropped linen", "Trousers", "Green", 44, "mill-lane", "sun", "pink", "Linen that stops above the ankle, for days when anything longer is too much.", "55% linen, 45% cotton", { style: "cropped-linen", was: 58 }],
  ["button-skirt", "Button skirt", "Skirts", "White", 36, "upstairs", "blue", "red", "White denim with five metal buttons down the front.", "98% cotton, 2% elastane"],
  ["wide-florals", "Wide florals", "Trousers", "Red", 47, "upstairs", "sky", "lilac", "Big, blowy trousers with faded roses. Wear them with something plain, or don’t.", "100% viscose"],
  ["cut-offs", "Cut offs", "Shorts", "Red", 29, "big-noise", "sun", "mint", "Red denim cut short above the knee, for the first warm day and every one after.", "100% cotton"],
  ["linen-pants-brown", "Linen pants", "Trousers", "Brown", 45, "mill-lane", "pink", "sky", "A soft waist, a cord to tie and legs that taper. The trousers you’ll pack first.", "55% linen, 45% cotton", { style: "linen-pants" }],
  ["easy-shorts-pink", "Easy shorts", "Shorts", "Pink", 26, "plainly", "blue", "sun", "Sweatshirt cotton on the outside, brushed on the inside. Pockets, of course.", "100% organic cotton", { style: "easy-shorts" }],
  ["utility-pants", "Utility pants", "Trousers", "White", 54, "big-noise", "red", "blue", "White canvas with a patch pocket on each leg, ready for tools or snacks.", "100% cotton canvas", { fresh: true }],
  ["red-palms", "Red palms", "Trousers", "Red", 47, "upstairs", "mint", "lilac", "Red palm leaves on trousers as wide as the leaves are.", "100% viscose"],
  ["denim-shorts", "Denim shorts", "Shorts", "Blue", 32, "mill-lane", "pink", "sun", "Dark denim with a high waist and copper stitching.", "99% cotton, 1% elastane"],
  ["linen-pants-ochre", "Linen pants", "Trousers", "Yellow", 45, "mill-lane", "sky", "lilac", "A soft waist, a cord to tie and legs that taper. The trousers you’ll pack first.", "55% linen, 45% cotton", { style: "linen-pants" }],
  ["joggers", "Joggers", "Trousers", "Grey", 38, "plainly", "sun", "pink", "Grey marl joggers that look like you meant it.", "80% cotton, 20% recycled polyester"],
  ["easy-shorts-green", "Easy shorts", "Shorts", "Green", 26, "plainly", "lilac", "red", "Sweatshirt cotton on the outside, brushed on the inside. Pockets, of course.", "100% organic cotton", { style: "easy-shorts" }],
  ["cropped-linen-mauve", "Cropped linen", "Trousers", "Purple", 44, "mill-lane", "red", "mint", "Linen that stops above the ankle, for days when anything longer is too much.", "55% linen, 45% cotton", { style: "cropped-linen", was: 58 }],
  ["gold-palms", "Gold palms", "Trousers", "Yellow", 47, "upstairs", "blue", "pink", "Gold palm leaves on trousers as wide as the leaves are.", "100% viscose"],
  ["cargos-rose", "Cargos", "Trousers", "Pink", 48, "mill-lane", "mint", "sky", "A big pocket on each leg, ribbed ankles and a waist that gives.", "98% cotton, 2% elastane", { style: "cargos", fresh: true }],
  ["easy-shorts-red", "Easy shorts", "Shorts", "Red", 26, "plainly", "sky", "pink", "Sweatshirt cotton on the outside, brushed on the inside. Pockets, of course.", "100% organic cotton", { style: "easy-shorts" }],
] as Row[]).map(build("bottom"));

export const extras: Item[] = ([
  ["red-heels", "Red heels", "Shoes", "Red", 58, "heel-street", "pink", "mint", "Crossed straps and a block heel low enough to walk home in.", "Faux suede"],
  ["maze-heels", "Maze heels", "Shoes", "Black", 62, "heel-street", "sun", "red", "Plain from the front. Turn round, and there’s the heel.", "Faux leather, woven heel"],
  ["colour-heels", "Colour heels", "Shoes", "Black", 64, "heel-street", "sky", "lilac", "Black straps filled in with orange, yellow and pink.", "Faux suede", { fresh: true }],
  ["silver-heels", "Silver heels", "Shoes", "Metal", 66, "heel-street", "blue", "red", "Three silver straps and nothing else.", "Mirror finish faux leather"],
  ["beetle-boots", "Beetle boots", "Shoes", "Orange", 118, "heel-street", "mint", "lilac", "Tall suede boots with stitched leaves and beetles climbing up the side.", "Suede and leather"],
  ["slingbacks", "Slingbacks", "Shoes", "Black", 54, "heel-street", "red", "sun", "A sharp toe, an elastic back and a heel shaped like a pebble.", "Patent faux leather"],
  ["gold-heels", "Gold heels", "Shoes", "Metal", 66, "heel-street", "lilac", "sky", "The silver ones, in gold.", "Mirror finish faux leather", { was: 79 }],
  ["block-mules", "Block mules", "Shoes", "Black", 49, "heel-street", "sun", "pink", "Slip them on and go. A square toe and a steady heel.", "Faux suede, elastic"],
  ["woven-bag", "Woven bag", "Bags", "Brown", 74, "big-noise", "sky", "sun", "Wide strips of leather woven by hand, with a gold chain to carry it by.", "Leather"],
  ["plain-cap", "Plain cap", "Hats", "White", 16, "plainly", "red", "blue", "A white cap with a mesh back. No logo.", "Cotton front, polyester mesh"],
] as Row[]).map(build("extra"));

export const items: Item[] = [...tops, ...bottoms, ...extras];
const bySlug = new Map(items.map((i) => [i.slug, i]));
export const itemOf = (slug: string) => bySlug.get(slug);
export const halves = { top: tops, bottom: bottoms };
/** How big a picture is, and where its middle is. Worn pieces all share one frame, so any top meets any bottom at the waist. */
export const cutOf = (slug: string) => { const h = bySlug.get(slug)?.half; return h === "top" ? [210, 206, 105] : h === "bottom" ? [210, 340, 105] : (cuts as unknown as Record<string, number[]>)[slug]; };
export const colourways = (i: Item) => items.filter((x) => x.style === i.style);
export const kinds: Record<Item["half"], Kind[]> = { top: ["Tees", "Tanks", "Knits", "Blouses"], bottom: ["Trousers", "Jeans", "Skirts", "Shorts"], extra: ["Shoes", "Bags", "Hats"] };
/** The size chosen for this kind of thing, if the piece comes in it. */
export const sizeFor = (i: Item, sizes: { top: Size; bottom: Size; shoe: Size }) => (i.sizes.length === 1 ? i.sizes[0] : i.kind === "Shoes" ? sizes.shoe : i.half === "top" ? sizes.top : sizes.bottom);
/** Two halves never sit on the same colour. */
export const ground = (i: Item, other?: Item) => (other && other.bg === i.bg ? i.alt : i.bg);
