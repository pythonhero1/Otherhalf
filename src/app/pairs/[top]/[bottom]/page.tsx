import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pairKey, pairs, splitKey } from "@/data/pairs";
import { PairPage } from "@/screens/Pairs";
type Props = { params: Promise<{ top: string; bottom: string }> };
export const generateStaticParams = () => pairs.map(({ top, bottom }) => ({ top, bottom }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { top, bottom } = await params, p = splitKey(pairKey(top, bottom)); return p ? { title: `${p[0].name} and ${p[1].name}`, description: `${p[0].name} with ${p[1].name.toLowerCase()}, matched on Otherhalf, a concept app.` } : {}; }
export default async function Page({ params }: Props) { const { top, bottom } = await params, id = pairKey(top, bottom); if (!splitKey(id)) notFound(); return <PairPage id={id} />; }
