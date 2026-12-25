import type { Metadata } from "next";
import { AddCard } from "@/screens/You";
export const metadata: Metadata = { title: "Add a card", robots: { index: false } };
export default function Page() { return <AddCard />; }
