export const masa = {
  name: "Malaysian Australian Student Assembly",
  date: "Sunday 31 January 2027",
  venue: "Sasana Kijang",
  address: "2 Jalan Dato’ Onn, 50480 Kuala Lumpur, Malaysia",
  email: "masa@masca.org.au",
  calendar: "/masa/save-the-date.ics",
  venueGuide: "https://www.bnm.gov.my/contact-us/bnm-offices/",
  directions: "https://www.google.com/maps/search/?api=1&query=Sasana+Kijang%2C+2+Jalan+Dato%27+Onn%2C+Kuala+Lumpur",
} as const;

export function showMasaInvitation(now = Date.now()) {
  return now < Date.parse("2027-02-01T00:00:00+08:00");
}

export const tracks = [
  { name: "Corporate Malaysia", question: "Beyond the overseas degree, what helps you stand out in your first job in Malaysia?" },
  { name: "Public policy", question: "How can a graduate help turn a good policy idea into a change people feel?" },
  { name: "Entrepreneurship", question: "When an idea works in Australia, how do you find out whether it belongs back home?" },
  { name: "Tech and AI", question: "Which skills are worth building now for a career in Malaysia’s tech industry?" },
  { name: "Liveable cities", question: "What would it take to get to your first job in Kuala Lumpur without owning a car?" },
] as const;

export function questionEmail(track?: string) {
  const subject = track ? `MASA 2027 question — ${track}` : "A question for MASA 2027";
  return `mailto:${masa.email}?subject=${encodeURIComponent(subject)}`;
}
