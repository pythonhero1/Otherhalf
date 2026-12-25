import type { Metadata } from "next";
import { News } from "@/screens/You";
export const metadata: Metadata = { title: "Notifications", robots: { index: false } };
export default function Page() { return <News />; }
