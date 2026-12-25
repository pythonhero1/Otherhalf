import type { Metadata } from "next";
import { SignIn } from "@/screens/Gate";
export const metadata: Metadata = { title: "Sign in" };
export default function Page() { return <SignIn />; }
