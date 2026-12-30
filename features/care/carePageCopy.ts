export const defaultCarePageCopy = {
  metaDescription:
    "Resources, support and community for Malaysian students settling into life in Australia.",
  hero: {
    eyebrow: "MASCA Cares",
    heading: "Life in Australia, made a little easier.",
    headingHighlight: "easier.",
    intro:
      "Packing sambal for your flight? Paying rent in dollars on a ringgit budget? Find practical guides and connect with Malaysian students near you.",
    primaryButtonLabel: "Explore resources",
    secondaryButtonLabel: "View helplines",
    secondaryButtonUrl: "#helplines",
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
    heading: "What do you need help with?",
    intro: "",
  },
  topicPageEyebrow: "MASCA cares · support and resources",
  statesIntro: {
    eyebrow: "get connected with your state counterparts",
    heading: "Find your people",
    intro:
      "Choose your state or territory to connect with Malaysian students nearby.",
  },
  closing: {
    eyebrow: "still unsure?",
    heading: "Need more help?",
    text: "Email us your city, campus and question. Please leave out passport numbers and medical records.",
  },
};

export type CarePageCopy = typeof defaultCarePageCopy;

// The contacts and state links the page showed before they were editable.
export const defaultCareHelplines = [
  {
    id: "lifeline",
    name: "Lifeline Australia",
    category: "Crisis support",
    description: "Confidential crisis support, available 24/7.",
    phone: "13 11 14",
    urgent: false,
  },
  {
    id: "emergency",
    name: "Emergency",
    category: "Immediate danger",
    description:
      "Call for police, fire or ambulance in a life-threatening emergency.",
    phone: "000",
    urgent: true,
  },
  {
    id: "ema",
    name: "Education Malaysia Australia",
    category: "Student support",
    description:
      "Contact EMA for support and enquiries for Malaysian students in Australia.",
    phone: "+61 2 9327 7565",
    urgent: false,
  },
];
