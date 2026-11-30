// The wording on the public Cares page. Shared by the CMS global (shown as
// placeholders, Node with no path aliases) and the public page (used for any
// field an editor leaves blank), so this file only holds plain data.
export const defaultCarePageCopy = {
  metaDescription: "Resources, support and community for Malaysian students settling into life in Australia.",
  hero: {
    eyebrow: "MASCA CARES · WELFARE · SUPPORT · COMMUNITY",
    heading: "Life in Australia, made a little",
    headingHighlight: "easier.",
    intro:
      "From wellbeing and finances to academics and settling into life in Australia, find the resources, support and contacts you need — with your Malaysian student community behind you.",
    primaryButtonLabel: "Find your next step",
    secondaryButtonLabel: "Talk to MASCA",
    secondaryButtonUrl: "/contact",
  },
  helplinesIntro: {
    eyebrow: "save these contacts",
    heading: "Help is one call away.",
    intro: "Keep these trusted contacts close.",
  },
  offlineCard: {
    heading: "Keep help close, even offline.",
    text: "Download the emergency numbers card so these contacts are there when you need them, even without internet.",
    buttonLabel: "Download PDF",
    url: "/care-emergency-numbers.pdf",
  },
  pathwaysIntro: {
    eyebrow: "choose a path",
    heading: "What brings you here today?",
    intro: "Choose the starting point that feels closest to what you need right now.",
  },
  topicPageEyebrow: "MASCA cares · support and resources",
  statesIntro: {
    eyebrow: "get connected with your state counterparts",
    heading: "Find your state. Find your people.",
    intro:
      "Looking for support closer to home? Connect with your state counterparts for local events, updates, resources and a community of Malaysians who know the area.",
  },
  communities: {
    instagram:
      "Stay in the loop! Get the latest updates on events, gatherings, and everything happening in our community.",
    whatsapp:
      "Meet, connect & support! Join the group to make new friends, ask questions, share tips, and find your people in the community.",
  },
  closing: {
    eyebrow: "still unsure?",
    heading: "Begin with one conversation.",
    text: "Tell us where you are and what you need. We’ll help you find the right place to start.",
    buttonLabel: "Talk to MASCA",
    buttonUrl: "/contact",
  },
};

export type CarePageCopy = typeof defaultCarePageCopy;

// The contacts and state links the page showed before they were editable.
export const defaultCareHelplines = [
  { id: "lifeline", name: "Lifeline Australia", category: "Crisis support", description: "Confidential crisis support, available 24/7.", phone: "13 11 14", urgent: false },
  { id: "emergency", name: "Emergency", category: "Immediate danger", description: "Call for police, fire or ambulance in a life-threatening emergency.", phone: "000", urgent: true },
  { id: "ema", name: "Education Malaysia Australia", category: "Student support", description: "Contact EMA for support and enquiries for Malaysian students in Australia.", phone: "+61 2 9327 7565", urgent: false },
];

export const defaultCareStates: { code: "VIC" | "NSW" | "QLD" | "WA" | "SA" | "ACT" | "TAS"; instagramUrl: string | null; whatsappUrl: string | null }[] = [
  { code: "VIC", instagramUrl: "https://www.instagram.com/mascavic/", whatsappUrl: null },
  { code: "NSW", instagramUrl: "https://www.instagram.com/masca_nsw/", whatsappUrl: null },
  { code: "QLD", instagramUrl: null, whatsappUrl: null },
  { code: "WA", instagramUrl: null, whatsappUrl: null },
  { code: "SA", instagramUrl: null, whatsappUrl: null },
  { code: "ACT", instagramUrl: null, whatsappUrl: null },
  { code: "TAS", instagramUrl: null, whatsappUrl: null },
];
