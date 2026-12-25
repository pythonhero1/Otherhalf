# Otherhalf

A fashion app where the screen is cut at the waist. Swipe the top, swipe the bottom, and stop when they match. It opens in any browser, can be added to a phone's home screen, and sits inside a phone on a computer.

**This is a concept project** by [Oderinde Stephen](https://oderindestephen.com). The shops, prices, followers and reviews are made up. Nothing is charged or delivered, and what you do is saved only in your own browser.

**See it live:** [otherhalf-sooty.vercel.app](https://otherhalf-sooty.vercel.app). On a computer, scan the QR code with your phone to open it there.

![Otherhalf on a computer, with the whole window cut at the same waist as the phone](docs/desktop.webp)

## Mix

![The mixing screen, the panel that buys both halves, and one piece on its own](docs/mix.webp)

- **Two halves, moved separately.** Drag, use the arrow keys, or shuffle and let both spin to a stop. Eleven tops and twenty-three bottoms make 253 outfits, and the two halves never sit on the same colour.
- **Names that squash.** Each name is one variable font, stretched to fill the same width and squeezed as it slides past.
- **Two sizes, not one.** Pick a size for the top and another for the bottom. Only pieces that come in yours go round.
- **Get both** and the pair costs a tenth less, even when the halves come from different shops.

## Buy

![The basket, an order on its way and the same order delivered](docs/order.webp)

- **The basket keeps outfits together.** Swap one half without losing the other. Two singles that suit each other are offered as a pair.
- **Tracking.** The two halves slide towards each other as the parcel gets closer, and line up at the door. The demo takes about a minute.
- **Send one half back** and keep the other. You get back what you paid for that half.
- Codes, two delivery speeds, saved cards and addresses, and cancelling before the shops start packing.

## And the rest

![Loved pairs, a story and the size picker](docs/more.webp)

- **Pairs** other people love, one pair a day at a quarter off, and your own to save and share.
- **Search** by word, colour, kind, shop, price or size. **Shops** can be followed, reviewed and messaged.
- **Stories** dress the same piece several ways.
- English, French and Spanish, five currencies, and a light and a dark look.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4. The reels, colours, tracking and motion are written from scratch, with no animation library.

## Checks

- 18 unit tests cover prices, pairs, codes, stock, search, contrast, translations and order stages.
- 186 browser tests, on desktop and phone sizes, cover swiping, buying, returns, sign up and every form.
- Automated accessibility checks (axe) find no problems on 36 pages, light and dark, and on the main panels. The decorative clock on the desktop phone is left out and tested separately.
- No page is wider than a 320-pixel phone in any of the three languages.
- Lighthouse, mobile, on a local production build: performance 97 to 99 on six pages, and 100 for accessibility and best practices on each. Search is 100 too, except on the basket, which is kept out of search engines on purpose.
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
| `npm run screenshots` | Retakes the pictures above |

Set `NEXT_PUBLIC_SITE_URL` to your own address so the QR code opens it. On Vercel this happens by itself.

## Credits

Photographs are from [Pexels](https://www.pexels.com/license/) and [Unsplash](https://unsplash.com/license); their ids are in `scripts/clothes.json`, and `scripts/cut.py` cuts them out. The people in them have no link to this project. The typefaces are [Anybody](https://github.com/Etcetera-Type-Co/Anybody) and [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk) (SIL Open Font License) and the icons are from [Lucide](https://lucide.dev) (ISC).
