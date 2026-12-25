import type { Metadata } from "next";
import { Checkout } from "@/screens/Checkout";
export const metadata: Metadata = { title: "Check out", robots: { index: false } };
export default function Page() { return <Checkout />; }
