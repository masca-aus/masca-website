import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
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
    <main id="main" className="bg-white [overflow-wrap:anywhere]">
      <section className="bg-blue-600 pb-10 pt-28 text-white md:pb-14 md:pt-36">
        <div className="container">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm font-semibold text-yellow-500"
          >
            <Link href="/care#choose-a-path" className="hover:underline">
              Cares
            </Link>
            <ChevronRight size={15} aria-hidden />
            <Link href={`/care#path-${match.category.slug}`} className="hover:underline">
              {match.category.title}
            </Link>
          </nav>
          <div className="mt-8 max-w-3xl">
            <span className="eyebrow text-yellow-500">{topicPageEyebrow}</span>
            <h1 className="mt-3 text-4xl text-white sm:text-5xl">{pathway.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-blue-100">{pathway.shortDescription}</p>
          </div>
        </div>
      </section>
      <CareSubsectionTabs title={pathway.title} subsections={pathway.subsections} />
    </main>
  );
}
