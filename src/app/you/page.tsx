import type { Metadata } from "next";
import { You } from "@/screens/You";
export const metadata: Metadata = { title: "You", robots: { index: false } };
export default function Page() { return <You />; }
