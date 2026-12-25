import type { Metadata } from "next";
import { Recover } from "@/screens/Gate";
export const metadata: Metadata = { title: "Forgot your password", robots: { index: false } };
export default function Page() { return <Recover />; }
