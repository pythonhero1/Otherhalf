import type { Metadata } from "next";
import { itemOf, items } from "@/data/clothes";
import { shopOf } from "@/data/shops";
import { ItemPage } from "@/screens/ItemPage";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => items.map((i) => ({ slug: i.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const i = itemOf((await params).slug)!; return { title: `${i.name}, ${i.tint.toLowerCase()}`, description: `${i.about} By ${shopOf(i.shop)!.name}, a made-up shop in the Otherhalf concept app.` }; }
export default async function Page({ params }: Props) { return <ItemPage slug={(await params).slug} />; }
