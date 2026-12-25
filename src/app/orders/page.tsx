import type { Metadata } from "next";
import { Orders } from "@/screens/Orders";
export const metadata: Metadata = { title: "Orders", robots: { index: false } };
export default function Page() { return <Orders />; }
