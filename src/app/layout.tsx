import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import QRCode from "qrcode";
import { Shell } from "@/components/Shell";
import { siteUrl } from "@/lib/site";
import "./globals.css";
const hanken = localFont({ src: "../fonts/hanken-grotesk.woff2", variable: "--font-hanken", weight: "100 900", display: "swap" });
const anybody = localFont({ src: "../fonts/anybody-wdth.woff2", variable: "--font-anybody", weight: "900", display: "swap", declarations: [{ prop: "font-stretch", value: "50% 150%" }] });
const description = "A fashion app where you swipe a top and a bottom separately until they match, then buy both. A concept project.";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), title: { default: "Otherhalf, find what goes with it (concept)", template: "%s | Otherhalf concept" }, description, appleWebApp: { capable: true, title: "Otherhalf", statusBarStyle: "black-translucent" }, formatDetection: { telephone: false },
  openGraph: { title: "Otherhalf, find what goes with it", description, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Otherhalf app with a striped tee matched to a dotted skirt" }], type: "website" }, twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#ffc928", viewportFit: "cover", width: "device-width", initialScale: 1 };
// Picks light or dark before the first paint, so the screen never flashes.
const paint = `try{var l=JSON.parse(localStorage.getItem("otherhalf-2")||"{}").look;document.documentElement.dataset.look=l==="dark"||(l!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"}catch(e){}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const qr = QRCode.create(siteUrl, { errorCorrectionLevel: "M" }).modules, dots = Array.from({ length: qr.size * qr.size }, (_, i) => (qr.data[i] ? `M${i % qr.size} ${Math.floor(i / qr.size)}h1v1h-1z` : "")).join("");
  // On a computer the whole window is cut at the same waist as the phone, in the same two colours.
  const word = "loud absolute left-[max(5vw,40px)] text-[clamp(90px,min(13vw,20.5vh),230px)] leading-[.74]";
  const beside = <aside aria-label="About Otherhalf" lang="en" className="beside overflow-hidden">
    <div className="absolute inset-x-0 top-0 overflow-hidden transition-colors duration-300" style={{ height: "var(--seam)", background: "var(--a)", color: "var(--ai)" }}><p className={`words ${word} bottom-[.02em]`} role="img" aria-label="Otherhalf"><span aria-hidden>Other</span></p></div>
    <div className="absolute inset-x-0 bottom-0 overflow-hidden transition-colors duration-300" style={{ top: "var(--seam)", background: "var(--b)", color: "var(--bi)" }}><p className={`words ${word} top-[.13em]`} aria-hidden>half</p>
      <div className="words absolute bottom-[max(5vh,28px)] left-[max(5vw,40px)] w-[min(44vw,560px)]"><p className="tagline max-w-[440px] text-[clamp(18px,1.7vw,24px)] leading-snug font-semibold text-balance">Swipe the top. Swipe the bottom. Stop when they match.</p>
        <div className="mt-[clamp(12px,2.4vh,26px)] flex items-center gap-5"><svg viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`} className="size-[clamp(96px,14vh,128px)] flex-none rounded-2xl bg-cream" role="img" aria-label="QR code that opens Otherhalf on your phone"><path d={dots} fill="#17120f" /></svg><div className="max-w-[260px]"><p className="text-[19px] leading-tight font-bold">Scan to open it on your phone</p><p className="mt-1 text-[15px] leading-snug">Point your phone’s camera at the code, then tap the link that appears.</p></div></div>
        <p className="mt-[clamp(10px,2vh,22px)] text-[14px]">A concept project by <a href="https://oderindestephen.com" className="font-semibold underline">Oderinde Stephen</a></p></div></div></aside>;
  return <html lang="en" className={`${hanken.variable} ${anybody.variable}`} data-look="light" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: paint }} /></head><body className="font-sans antialiased"><Shell beside={beside}>{children}</Shell></body></html>;
}
