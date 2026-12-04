import Link from "next/link"
import { showMasaInvitation } from "@/features/masa/event"
import Button from "@/components/Button"
import { CMS_EVENT_CHAPTERS, getApprovedUpcomingEvents } from "@/features/events/publicEvents"

import EventShowcaseGrid from "./eventShowcaseGrid"

export default async function EventShowcaseSection() {
  // An unreachable calendar reads as "nothing right now" here; the /events
  // page is where the distinction is worth spelling out.
  const events = (await getApprovedUpcomingEvents().catch(() => [])).slice(0, 3)

  return (
    // The map now lives in the hero, so this white band separates Events
    // from the Yearbook's original light grey background.
    <section className="bg-white">
      <div className="flex flex-col gap-8 container section-pad">
        <header className="flex flex-col gap-4">
          <span className="eyebrow text-red-600">What&apos;s on kawan-kawan</span>
          <h2 className="title text-blue-600">Upcoming Events</h2>
        </header>

        <p className="text-gray-700">
          From Malaysia Night galas to study sessions and durian-eating competitions.
          <br /> Pick something, bring a friend, jom!
        </p>

        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
          <Button href="/submit/event" variant="accent">
            Post an event <span aria-hidden>&rarr;</span>
          </Button>
          <p className="text-body-sm text-gray-500">Hosting something? Share it with Malaysian students across Australia.</p>
        </div>

        {events.length === 0 ? (
          <p className="text-gray-500">
            {showMasaInvitation() ? (
              <Link className="font-semibold text-blue-600 underline" href="/masa">Explore the Malaysian Australian Student Assembly</Link>
            ) : "No upcoming events right now — check back soon!"}
          </p>
        ) : (
          <>
            <EventShowcaseGrid events={events} chapters={CMS_EVENT_CHAPTERS} />
            <div className="flex justify-end">
              <Button href="/events" variant="outline">
                More Events <span aria-hidden>&rarr;</span>
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
