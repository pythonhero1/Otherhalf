import type { Metadata } from "next";
import { Password } from "@/screens/You";
export const metadata: Metadata = { title: "Password", robots: { index: false } };
export default function Page() { return <Password />; }
