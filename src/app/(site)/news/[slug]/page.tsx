import { PostDetail, postMetadata } from "../../_lib/posts";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/news/[slug]">) {
  return postMetadata((await params).slug);
}

export default async function NewsArticlePage({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  return <PostDetail slug={slug} kinds={["news", "press_release"]} backHref="/news" backLabel="All news" />;
}
