import type { Metadata } from "next";
import { PostsListing } from "../_lib/posts";

export const revalidate = 300;
export const metadata: Metadata = { title: "Stories", description: "Reflections and field notes from MP LEAD fellows." };

export default function StoriesPage() {
  return <PostsListing kinds={["story"]} eyebrow="Stories" hindi="कहानियाँ" title={<>Dispatches from <em className="text-gold-bright">the cohort.</em></>} lead="Reflections, field notes and what the corridors teach that the syllabus cannot." />;
}
