import { PostDetail, postMetadata } from "../../_lib/posts";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">) {
  return postMetadata((await params).slug);
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const { slug } = await params;
  return <PostDetail slug={slug} kinds={["story"]} backHref="/stories" backLabel="All stories" />;
}
