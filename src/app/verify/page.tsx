import type { Metadata } from "next";
import { Verify } from "@/screens/Gate";
export const metadata: Metadata = { title: "Check your phone", robots: { index: false } };
export default function Page() { return <Verify />; }
