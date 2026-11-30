import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import CareSubsectionTabs from "@/app/(frontend)/care/CareSubsectionTabs";
import { getPublicCarePage } from "@/features/care/publicCarePage";
import { getPublicCareTopic } from "@/features/care/publicCarePathways";
import { pageMetadata } from "@/utils/seo";

type CareTopicPageProps = { params: Promise<{ category: string; topic: string }> };

export async function generateMetadata({ params }: CareTopicPageProps): Promise<Metadata> {
  const { category, topic } = await params;
  const match = await getPublicCareTopic(category, topic);
  return pageMetadata({
    title: match?.topic.title ?? "Cares",
    description: match?.topic.shortDescription ?? "Support and resources for Malaysian students in Australia.",
    path: `/care/${category}/${topic}`,
  });
}

export default async function CareTopicPage({ params }: CareTopicPageProps) {
  const { category, topic } = await params;
  const [match, { topicPageEyebrow }] = await Promise.all([
    getPublicCareTopic(category, topic),
    getPublicCarePage(),
  ]);
  if (!match) notFound();
  const pathway = match.topic;

  return (
    <main id="main" className="overflow-hidden bg-white">
      <section className="bg-blue-600 pb-16 pt-36 text-white md:pb-20 md:pt-44">
        <div className="container">
          <Link href="/care#choose-a-path" className="inline-flex items-center gap-2 text-sm font-bold text-yellow-500 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Cares
          </Link>
          <div className="mt-8 max-w-3xl">
            <span className="eyebrow text-yellow-500">{topicPageEyebrow}</span>
            <h1 className="mt-4 text-5xl text-white sm:text-6xl">{pathway.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-blue-100">{pathway.shortDescription}</p>
          </div>
        </div>
      </section>
      <CareSubsectionTabs title={pathway.title} subsections={pathway.subsections} />
    </main>
  );
}
