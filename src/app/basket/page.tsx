import type { Metadata } from "next";
import { Basket } from "@/screens/Basket";
export const metadata: Metadata = { title: "Basket", robots: { index: false } };
export default function Page() { return <Basket />; }
