import type { Metadata, Viewport } from "next";

import { SITE_NAME_FULL, SITE_DESCRIPTION } from "@/utils/seo";
import { showMasaInvitation } from "@/features/masa/event";
import HeroSection from "./sections/hero";
import MasaFeature from "./sections/masaFeature";
import EventShowcaseSection from "./sections/eventShowcase";
import MascaCareSection from "./sections/mascaCare";
import CareerSpotlightSection from "./sections/careerSpotlight";
import MascaVoiceSection from "./sections/mascaVoice";
import YearbookSection from "./sections/yearbook";
import AboutSection from "./sections/about";
import SponsorsSection from "./sections/sponsors";
import FollowUsSection from "./sections/followUs";
import PostOnOurPageSection from "./sections/postOnOurPage";
import { getSponsors } from "@/utils/sponsors";
import AnniversaryIntro from "@/components/AnniversaryIntro";

// Refresh time-based event expiry between editor-triggered revalidations.
export const revalidate = 60;

// Let Safari render the page beneath its floating browser controls.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: { absolute: SITE_NAME_FULL },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME_FULL,
    title: SITE_NAME_FULL,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_AU",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME_FULL,
    description: SITE_DESCRIPTION,
  },
};

export default async function Home() {
  const sponsors = await getSponsors();
  const featureMasa = showMasaInvitation();

  return (
   <main id="main" className="bg-white">
      <AnniversaryIntro />
      <div className="flex min-h-svh flex-col bg-blue-600">
        <HeroSection featureMasa={featureMasa} />
      </div>
      {featureMasa && <MasaFeature />}
      <AboutSection />
      <YearbookSection />
      <EventShowcaseSection />
      <CareerSpotlightSection />
      <MascaCareSection />
      <SponsorsSection sponsors={sponsors} />
      <MascaVoiceSection />
      <FollowUsSection />
      <PostOnOurPageSection />
    </main>
  );
}
