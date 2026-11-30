import type { CarePathwayIcon } from "./carePathwayIcons.ts";

export type CareTabSeed = { title: string; shortDescription?: string; detail: string };

export type CarePathwaySeed = {
  title: string;
  shortDescription: string;
  /** Categories only: the small label above the title and the tile picture. */
  header?: string;
  icon?: CarePathwayIcon;
  /** Topics only: the tabs on the topic's own page. */
  subsections?: CareTabSeed[];
  children?: CarePathwaySeed[];
};

export const defaultCarePathways: CarePathwaySeed[] = [
  {
    title: "Wellbeing",
    header: "Start here",
    icon: "heart",
    shortDescription: "Make space for your wellbeing and find a supportive next step.",
    children: [
      {
        title: "Healthcare",
        shortDescription: "Find a GP, doctor, hospital or other health service.",
        // The tabs from the original hand-built Healthcare page.
        subsections: [
          {
            title: "GPs and doctors",
            detail:
              "A general practitioner (GP) is often a useful first contact for non-emergency health concerns. GPs can assess your needs and help you understand what care to seek next.",
          },
          {
            title: "Hospitals",
            detail:
              "Hospitals provide emergency and specialist care. For a life-threatening emergency in Australia, call Triple Zero (000). For non-emergency concerns, contact a GP or health advice service first.",
          },
          {
            title: "Finding the right care",
            detail:
              "Your university health service, a local GP clinic, or a community health centre can help you find care that suits your situation.",
          },
        ],
      },
      { title: "Mental Health", shortDescription: "Explore counselling, wellbeing support and professional care." },
      { title: "Personal Safety", shortDescription: "Find support for safety concerns and unsafe situations." },
    ],
  },
  {
    title: "Finance",
    header: "Plan ahead",
    icon: "wallet",
    shortDescription: "Get a clearer view of costs, options, and practical support.",
    children: [
      { title: "Budgeting", shortDescription: "Make your money go further." },
      { title: "Work and income", shortDescription: "Explore practical options." },
      { title: "Financial support", shortDescription: "Find a place to begin." },
    ],
  },
  {
    title: "Settling in",
    header: "Find your footing",
    icon: "home",
    shortDescription: "Just landed in Australia? Get the essentials you need to settle in, find your feet, and survive those first few weeks away from home.",
    children: [
      { title: "Accommodation", shortDescription: "Find a safer next step." },
      { title: "Local support", shortDescription: "Connect with your state." },
      { title: "Community", shortDescription: "Meet people who understand." },
    ],
  },
  {
    title: "Academic",
    header: "Keep moving",
    icon: "graduation",
    shortDescription: "Find support that helps you stay connected to your study goals.",
    children: [
      { title: "Study support", shortDescription: "Get back into your rhythm." },
      { title: "Your options", shortDescription: "Understand the next step." },
      { title: "Campus connection", shortDescription: "Find help close to you." },
    ],
  },
];
