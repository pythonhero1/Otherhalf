import type { Metadata } from "next";
import { Welcome } from "@/screens/Gate";
export const metadata: Metadata = { title: "Welcome" };
export default function Page() { return <Welcome />; }
