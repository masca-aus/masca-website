import { loadTracker } from "@/features/careerTracker/store";
import { TrackerBoard } from "./TrackerBoard";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Career tracker | MASCA",
  robots: { index: false, follow: false },
};
export default async function TrackerPage() {
  return <TrackerBoard groups={await loadTracker()} />;
}
