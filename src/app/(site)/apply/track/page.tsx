import type { Metadata } from "next";
import { PageHero, Container } from "@/components/public/primitives";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = {
  title: "Track your application",
  description: "Check the status of your MP LEAD application with your reference code and email.",
};

export default async function TrackPage({ searchParams }: PageProps<"/apply/track">) {
  const sp = await searchParams;
  const ref = typeof sp.ref === "string" ? sp.ref : "";
  return (
    <>
      <PageHero
        size="sm"
        eyebrow="Application status"
        hindi="आवेदन की स्थिति"
        title={
          <>
            Where is my <em className="text-gold-bright">application?</em>
          </>
        }
        lead="Enter the reference code from your confirmation screen and the email you applied with."
      />
      <Container className="py-14 md:py-20">
        <TrackForm defaultRef={ref} />
      </Container>
    </>
  );
}
