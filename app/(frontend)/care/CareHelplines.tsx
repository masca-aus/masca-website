import { Download, Phone, UserPlus } from "lucide-react";

import Button from "@/components/Button";
import { dialable, type PublicCarePage, type PublicHelpline } from "@/features/care/publicCarePage";

// Tailwind only ships classes it can see spelled out, so the layouts are listed.
function gridClass(count: number) {
  if (count === 1) return "mx-auto max-w-md";
  if (count === 2 || count === 4) return "md:grid-cols-2";
  return "md:grid-cols-2 lg:grid-cols-3";
}

export default function CareHelplines({
  intro,
  helplines,
  offlineCard,
}: {
  intro: PublicCarePage["helplinesIntro"];
  helplines: PublicHelpline[];
  offlineCard: PublicCarePage["offlineCard"];
}) {
  return (
    <section aria-labelledby="helplines-heading" className="bg-blue-50">
      <div className="container section-pad">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow text-red-600">{intro.eyebrow}</span>
          <h2 id="helplines-heading" className="mt-4 text-blue-600">{intro.heading}</h2>
          <p className="mt-5 text-gray-700">{intro.intro}</p>
        </div>

        <ul role="list" className={`mt-10 grid gap-5 ${gridClass(helplines.length)}`}>
          {helplines.map((helpline) => (
            <li
              key={helpline.id}
              className={`flex flex-col rounded-xl border bg-white p-6 shadow-sm md:p-7 ${helpline.urgent ? "border-red-100" : "border-blue-100"}`}
            >
              <div className="pb-6">
                {helpline.category ? (
                  <span className={`eyebrow ${helpline.urgent ? "text-red-600" : "text-blue-600"}`}>{helpline.category}</span>
                ) : null}
                <h3 className="mt-3 font-secondary text-2xl font-bold text-blue-600">{helpline.name}</h3>
                {helpline.description ? <p className="mt-3 leading-relaxed text-gray-700">{helpline.description}</p> : null}
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-5">
                <a
                  href={`tel:${dialable(helpline.phone)}`}
                  className={`inline-flex items-center gap-2 text-2xl font-bold underline decoration-yellow-500 decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${helpline.urgent ? "text-red-600" : "text-blue-600"}`}
                >
                  <Phone size={20} strokeWidth={2.25} aria-hidden="true" />
                  {helpline.phone}
                  <span className="sr-only">: call {helpline.name}</span>
                </a>
                <a
                  href={`/care/contacts/${encodeURIComponent(helpline.id)}`}
                  download
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-blue-600 px-3.5 py-2 text-sm font-bold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <UserPlus size={16} aria-hidden="true" />
                  Save contact<span className="sr-only">: {helpline.name}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-center gap-5 rounded-xl bg-blue-600 px-6 py-8 text-center text-white md:flex-row md:justify-between md:px-9 md:text-left">
          <div>
            <h3 className="font-secondary text-2xl font-bold text-white">{offlineCard.heading}</h3>
            <p className="mt-2 max-w-2xl text-blue-100">{offlineCard.text}</p>
          </div>
          <Button href={offlineCard.url} variant="accent" className="shrink-0" target="_blank" rel="noopener">
            <Download size={16} aria-hidden="true" /> {offlineCard.buttonLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}
