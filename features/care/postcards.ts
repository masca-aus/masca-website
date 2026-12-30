import { stateStamps } from "./stamps";
export const noteLimit = 110;
export type Postcard = {
  note: string;
  instagramUrl: string;
  whatsappUrl: string;
};

const notes = [
  "At Monash Clayton or in the city? Ask who’s heading to the next Malaysian student dinner from your campus.",
  "New to St Lucia? Ask the Brisbane group where to find halal lunch between classes at UQ.",
  "Moving to Sydney from Malaysia? Ask how long the trip from your suburb to UNSW or Sydney Uni really takes.",
  "Shopping for pandan or belacan? Ask which Asian grocer is easiest to reach from Curtin or UWA.",
  "First Raya in Adelaide? Message MASCA SA on Instagram to ask about open houses or a student potluck.",
  "Facing your first Canberra winter? Ask students at ANU or UC where to buy a warm jacket second-hand.",
];
function safeLink(value: string, host: string) {
  if (!value) return true;
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      [host, "www." + host].includes(u.hostname) &&
      u.pathname.length > 1 &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}

export function postcardError(card: Postcard) {
  if (!card.note.trim()) return "Write a welcome note.";
  if (card.note.length > noteLimit)
    return "Shorten the welcome note to 110 characters.";
  if (!card.instagramUrl && !card.whatsappUrl)
    return "Add an Instagram profile or a WhatsApp group.";
  if (!safeLink(card.instagramUrl, "instagram.com"))
    return "Use an Instagram link starting with https://www.instagram.com/.";
  if (!safeLink(card.whatsappUrl, "chat.whatsapp.com"))
    return "Use a group invite starting with https://chat.whatsapp.com/.";
  return "";
}

export const initialCards: Postcard[] = stateStamps.map((s, i) => ({
  note: notes[i],
  instagramUrl: s.instagramUrl,
  whatsappUrl: s.whatsappUrl || "",
}));
