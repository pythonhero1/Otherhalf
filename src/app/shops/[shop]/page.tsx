import type { Metadata } from "next";
import { shopOf, shops } from "@/data/shops";
import { ShopPage } from "@/screens/Search";
type Props = { params: Promise<{ shop: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => shops.map((s) => ({ shop: s.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const s = shopOf((await params).shop)!; return { title: s.name, description: `${s.line}. A made-up shop in the Otherhalf concept app.` }; }
export default async function Page({ params }: Props) { return <ShopPage shop={shopOf((await params).shop)!} />; }
