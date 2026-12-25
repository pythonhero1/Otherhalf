import type { Metadata } from "next";
import { Details } from "@/screens/You";
export const metadata: Metadata = { title: "Your details", robots: { index: false } };
export default function Page() { return <Details />; }
