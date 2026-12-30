"use client";

import { useSyncExternalStore } from "react";
import { stateStamps } from "../(frontend)/care/StateCommunities";

const key = "cares-cards";
const change = "cares-postcards-changed";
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
const previousNotes = [
  "Coming on your own? Try asking in the group chat, “Is anyone going to the next event?”",
  "New to Brisbane? Say hello in the group chat and ask who else is settling in this week.",
  "Looking for familiar faces in Sydney? Ask if anyone from your campus is going to the next meetup.",
  "Settling into Perth? Ask the group for a favourite spot to grab lunch near campus.",
  "New to Adelaide? Check Instagram for the next gathering. You’re welcome to come along on your own.",
  "Just arrived in Canberra? Introduce yourself and see who else is new to your campus.",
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

function snapshot() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Retain the original preview's array format and fall back per state.
function read(raw: string | null): Postcard[] {
  let saved;
  try {
    saved = JSON.parse(raw ?? "[]");
  } catch {
    saved = [];
  }
  return stateStamps.map((s, i) => {
    const card = Array.isArray(saved) && saved[i];
    if (
      typeof card?.note === "string" &&
      typeof card.instagramUrl === "string" &&
      typeof card.whatsappUrl === "string" &&
      !postcardError(card)
    )
      return card.note === previousNotes[i]
        ? { ...card, note: notes[i] }
        : card;
    return {
      note: notes[i],
      instagramUrl: s.instagramUrl,
      whatsappUrl: s.whatsappUrl || "",
    };
  });
}

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener(change, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("pageshow", refresh);
    window.removeEventListener(change, refresh);
  };
}

export function usePostcards() {
  return read(useSyncExternalStore(subscribe, snapshot, () => null));
}

export function savePostcard(index: number, card: Postcard) {
  const cards = read(localStorage.getItem(key));
  cards[index] = card;
  localStorage.setItem(key, JSON.stringify(cards));
  window.dispatchEvent(new Event(change));
}

export function resetPostcards() {
  localStorage.removeItem(key);
  window.dispatchEvent(new Event(change));
}
