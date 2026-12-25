import type { Metadata } from "next";
import { AddressForm } from "@/screens/Checkout";
export const metadata: Metadata = { title: "Address", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <AddressForm id={(await params).id} />; }
