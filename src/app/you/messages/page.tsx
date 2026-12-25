import type { Metadata } from "next";
import { Messages } from "@/screens/You";
export const metadata: Metadata = { title: "Messages", robots: { index: false } };
export default function Page() { return <Messages />; }
