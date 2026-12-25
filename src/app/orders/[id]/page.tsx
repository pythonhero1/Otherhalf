import type { Metadata } from "next";
import { OrderPage } from "@/screens/Orders";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <OrderPage id={Number((await params).id)} />; }
