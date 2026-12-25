import type { Metadata } from "next";
import { Saved } from "@/screens/You";
export const metadata: Metadata = { title: "Saved pieces", robots: { index: false } };
export default function Page() { return <Saved />; }
