import { notFound } from "next/navigation";
import Board from "./Board";
export default function Page() {
  if (process.env.VERCEL_ENV !== "preview") notFound();
  return <Board />;
}
