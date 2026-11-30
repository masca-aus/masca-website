import { ArrowUpRight } from "lucide-react";

import type { PublicCarePage, PublicStateCommunity } from "@/features/care/publicCarePage";
import { STATES } from "@/utils/states";

type Platform = "instagram" | "whatsapp";

const platforms: { key: Platform; label: string; markStyle: string }[] = [
  { key: "instagram", label: "Instagram", markStyle: "bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400" },
  { key: "whatsapp", label: "WhatsApp", markStyle: "bg-green-600" },
];

// The Cares page can list a state the homepage chapters do not cover yet.
const otherStates: Record<string, { name: string; capital: string }> = {
  NT: { name: "Northern Territory", capital: "Darwin" },
};

function describe(code: string) {
  const chapter = STATES.find((state) => state.code === code);
  if (chapter) return { name: chapter.name, capital: chapter.capital, colour: chapter.bg };
  return { name: otherStates[code]?.name ?? code, capital: otherStates[code]?.capital ?? "", colour: "var(--color-blue-600)" };
}

function PlatformMark({ platform, size }: { platform: (typeof platforms)[number]; size: "sm" | "lg" }) {
  const frame = size === "lg" ? "h-11 w-11" : "h-6 w-6";
  const glyph = size === "lg" ? "h-6 w-6" : "h-3.5 w-3.5";

  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full text-white ${frame} ${platform.markStyle}`} aria-hidden="true">
      {platform.key === "instagram" ? (
        <svg viewBox="0 0 24 24" className={glyph} fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className={glyph} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />
          {/* A solid handset stays readable at the small size, where an outline would not. */}
          <path
            transform="translate(7.6 7.2) scale(0.4)"
            fill="currentColor"
            stroke="none"
            d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"
          />
        </svg>
      )}
    </span>
  );
}

const linksFor = (state: PublicStateCommunity) =>
  platforms.map((platform) => ({
    platform,
    href: platform.key === "instagram" ? state.instagramUrl : state.whatsappUrl,
  }));

function StateCard({ state }: { state: PublicStateCommunity }) {
  const { name, capital, colour } = describe(state.code);
  const links = linksFor(state);

  return (
    <li className="@container flex w-full min-[22.5rem]:w-[calc(50%-0.4rem)] md:w-[calc(33.333%-0.7rem)] lg:w-[calc(25%-0.95rem)]">
      <div className="flex w-full flex-col rounded-xl border border-blue-100 bg-white p-4 shadow-sm @[13rem]:p-5">
        <h3 className="font-primary text-blue-600">
          <span className="flex items-center gap-2.5 text-2xl font-extrabold leading-none">
            <span className="h-6 w-1.5 rounded-full" style={{ background: colour }} aria-hidden="true" />
            {state.code}
          </span>
          {name !== state.code ? <span className="mt-2.5 block text-sm font-semibold leading-snug">{name}</span> : null}
        </h3>
        {capital ? <p className="text-xs text-gray-700">{capital}</p> : null}

        <div className="mt-auto flex flex-col gap-2 pt-5">
          {links.map(({ platform, href }) =>
            href ? (
              <a
                key={platform.key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-2 rounded-lg border border-blue-600 px-2.5 py-2 text-sm font-bold text-blue-600 transition hover:bg-blue-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <PlatformMark platform={platform} size="sm" />
                <span>
                  <span className="sr-only">{name}: </span>
                  {platform.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
                <ArrowUpRight size={16} className="ml-auto hidden shrink-0 @[11rem]:block" aria-hidden="true" />
              </a>
            ) : null,
          )}
          {/* Not every state has both yet. Say so rather than sending people
              somewhere that is not really their state's community. */}
          {links.map(({ platform, href }) =>
            href ? null : (
              <p key={platform.key} className="text-xs leading-snug text-gray-700">
                {platform.label} coming soon
              </p>
            ),
          )}
        </div>
      </div>
    </li>
  );
}

export default function StateCommunities({
  intro,
  states,
  descriptions,
}: {
  intro: PublicCarePage["statesIntro"];
  states: PublicStateCommunity[];
  descriptions: Record<Platform, string>;
}) {
  // A state with nothing to link to yet is named in one quiet line instead of
  // taking a whole card, so the cards are only ever places people can go.
  const connected = states.filter((state) => state.instagramUrl || state.whatsappUrl);
  const upcoming = states.filter((state) => !state.instagramUrl && !state.whatsappUrl);

  return (
    <section aria-labelledby="state-communities-heading" className="bg-blue-50">
      <div className="container section-pad">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow text-red-600">{intro.eyebrow}</span>
          <h2 id="state-communities-heading" className="mt-4 text-blue-600">{intro.heading}</h2>
          <p className="mt-5 text-gray-700">{intro.intro}</p>
        </div>

        {/* What each kind of link is for, said once rather than on every state. */}
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2 md:gap-0 md:divide-x md:divide-blue-600/15">
          {platforms.map((platform) => (
            <div key={platform.key} className="flex gap-4 md:px-8 md:first:pl-0 md:last:pr-0">
              <PlatformMark platform={platform} size="lg" />
              <div>
                <h3 className="font-secondary text-xl font-bold text-blue-600">{platform.label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-700">{descriptions[platform.key]}</p>
              </div>
            </div>
          ))}
        </div>

        {connected.length ? (
          // A wrapping row, not a grid, so a short last row sits centred under the heading.
          <ul role="list" className="mt-10 flex flex-wrap justify-center gap-3 md:gap-4 lg:gap-5">
            {connected.map((state) => (
              <StateCard key={state.code} state={state} />
            ))}
          </ul>
        ) : null}

        {upcoming.length ? (
          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            <p id="state-communities-upcoming" className="eyebrow text-gray-700">
              {connected.length ? "More states coming soon" : "Coming soon"}
            </p>
            <ul role="list" aria-labelledby="state-communities-upcoming" className="flex flex-wrap justify-center gap-2">
              {upcoming.map((state) => {
                const { name } = describe(state.code);
                return (
                  <li key={state.code} className="rounded-full border border-dashed border-blue-600/30 px-3.5 py-1.5 text-sm text-gray-700">
                    <span className="font-bold text-blue-600">{state.code}</span>
                    {name !== state.code ? <span className="max-sm:sr-only"> {name}</span> : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
