import { notFound } from "next/navigation";
import PanelsClient from "./PanelsClient";

// Scratch page for the find, assistant, saved-builds and share panels.
export default function PanelsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <PanelsClient />;
}
