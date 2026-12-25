# Otherhalf

A fashion app where the screen is cut at the waist. Pick a body like yours, swipe the top, swipe the bottom, stop when they match, then walk around the outfit in 3D. It opens in any browser, can be added to a phone's home screen, and sits inside a phone on a computer.

**This is a concept project** by [Oderinde Stephen](https://oderindestephen.com). The shops, prices, followers and reviews are made up. Nothing is charged or delivered, and what you do is saved only in your own browser.

**See it live:** [otherhalf-sooty.vercel.app](https://otherhalf-sooty.vercel.app). On a computer, scan the QR code with your phone to open it there.

![Otherhalf on a computer, with the whole window cut at the same waist as the phone](docs/desktop.webp)

## Mix

![The mixing screen, the panel that buys both halves, and one piece on its own](docs/mix.webp)

- **One real-looking person, not two photos.** Every piece is cut and draped in 3D, so a top and a bottom always meet at the same waist, on the same body.
- **Two halves, moved separately.** Drag, use the arrow keys, or shuffle and let both spin to a stop. Eleven tops and twenty-three bottoms make 253 outfits, and the two halves never sit on the same colour.
- **Names that squash.** Each name is one variable font, stretched to fill the same width and squeezed as it slides past.
- **Two sizes, not one.** Pick a size for the top and another for the bottom. The body changes with them, and only pieces that come in yours go round.
- **Get both** and the pair costs a tenth less, even when the halves come from different shops.

## You, and the 3D studio

![Picking a body, and the studio, whole and up close](docs/studio.webp)

- **This is me.** Woman or man, 20s, 40s or 60 and over, XS to 2XL above and below the waist, six skin tones, eight haircuts and six hair colours. The person changes as you choose.
- **The studio.** Drag to turn, pinch or scroll to come closer, or use the arrow keys. One tap brings you in on the top or the bottom.
- **If a phone can't show 3D**, still pictures of the same clothes take its place.

### How the clothes work

- Twelve bodies were measured: two sexes, two ages, three sizes. Everyone else is a blend of those, worked out in the browser.
- Sixteen garment shapes were cut once and draped on all twelve with a cloth simulation, so folds and fit change with the size. Prints, stitching, pockets, ribs and buttons are drawn by the app.
- The camera is level with the waist, so the colours meet exactly where the clothes do, and each half can be drawn on its own while it slides.
- The still pictures are taken by the same engine: `npm run clothes`.

## Buy

![The basket, an order on its way and the same order delivered](docs/order.webp)

- **The basket keeps outfits together.** Swap one half without losing the other. Two singles that suit each other are offered as a pair.
- **Tracking.** The two halves slide towards each other as the parcel gets closer, and line up at the door. The demo takes about a minute.
- **Send one half back** and keep the other. You get back what you paid for that half.
- Codes, two delivery speeds, saved cards and addresses, and cancelling before the shops start packing.

## And the rest

![Loved pairs, a story and a shop](docs/more.webp)

- **Pairs** other people love, one pair a day at a quarter off, and your own to save and share.
- **Search** by word, colour, kind, shop, price or size. **Shops** can be followed, reviewed and messaged.
- **Stories** dress the same piece several ways.
- English, French and Spanish, five currencies, and a light and a dark look.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4 and three.js. The reels, bodies, fabrics, tracking and motion are written from scratch, with no animation library.

## Checks

- 22 unit tests cover prices, pairs, codes, stock, search, contrast, translations, order stages and how bodies are blended.
- 200 browser tests, on desktop and phone sizes, cover the body picker, the 3D studio, phones without 3D, swiping, buying, returns, sign up and every form.
- Automated accessibility checks (axe) find no problems on 37 pages, light and dark, and on the main panels. The decorative clock on the desktop phone is left out and tested separately.
- No page is wider than a 320-pixel phone in any of the three languages.
- Lighthouse, mobile, on a local production build: 99 for performance on Mix and 100 on Pairs, and 100 for accessibility, best practices and search on both. The 3D is fetched only once the page is quiet.
- Everything works with a keyboard, and motion is switched off for people who ask for less.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the app |
| `npm test` | Runs the unit tests |
| `npm run test:e2e` | Runs the browser tests against the build |
| `npm run names` | Fits each name to its width again |
| `npm run clothes` | Takes the still pictures of the clothes again |
| `npm run screenshots` | Retakes the pictures above |

Set `NEXT_PUBLIC_SITE_URL` to your own address so the QR code opens it. On Vercel this happens by itself.

## Credits

The bodies, skin, hair and shoes start from [MakeHuman](http://www.makehumancommunity.org) and its community's assets (CC0). The clothes were cut and draped for this project with [Blender](https://www.blender.org). 3D is drawn with [three.js](https://threejs.org) (MIT). Photographs of the shoes, bags and hat are from [Pexels](https://www.pexels.com/license/) and [Unsplash](https://unsplash.com/license); their ids are in `scripts/extras.json`, and `scripts/cut.py` cuts them out. The typefaces are [Anybody](https://github.com/Etcetera-Type-Co/Anybody) and [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk) (SIL Open Font License) and the icons are from [Lucide](https://lucide.dev) (ISC).
