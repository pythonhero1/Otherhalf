import type { Metadata } from "next";
import { Cards } from "@/screens/You";
export const metadata: Metadata = { title: "Ways to pay", robots: { index: false } };
export default function Page() { return <Cards />; }
