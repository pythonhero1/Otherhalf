import type { Metadata } from "next";
import { stories, storyOf } from "@/data/stories";
import { StoryPage } from "@/screens/Pairs";
type Props = { params: Promise<{ story: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => stories.map((s) => ({ story: s.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const s = storyOf((await params).story)!; return { title: s.title, description: s.intro }; }
export default async function Page({ params }: Props) { return <StoryPage story={storyOf((await params).story)!} />; }
