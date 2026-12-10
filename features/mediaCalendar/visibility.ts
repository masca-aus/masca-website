export function showMediaCalendarInAdmin(): boolean {
  return process.env.NEXT_PUBLIC_SHOW_MEDIA_CALENDAR === "true";
}
