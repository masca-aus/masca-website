import { loadTracker } from "@/features/careerTracker/store";
import { TrackerBoard } from "./TrackerBoard";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Career Tracker | MASCA",
  description: "Explore internships and graduate programs in Malaysia and Australia.",
};
export default async function TrackerPage() {
  return <TrackerBoard groups={await loadTracker()} />;
}
