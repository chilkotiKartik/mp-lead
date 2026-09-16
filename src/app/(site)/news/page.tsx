import type { Metadata } from "next";
import { PostsListing } from "../_lib/posts";

export const revalidate = 300;
export const metadata: Metadata = { title: "News & press", description: "Announcements and press releases from MP LEAD." };

export default function NewsPage() {
  return <PostsListing kinds={["news", "press_release"]} eyebrow="News & press" hindi="समाचार" title={<>News from <em className="text-gold-bright">the programme.</em></>} lead="Announcements, press releases and programme updates." />;
}
