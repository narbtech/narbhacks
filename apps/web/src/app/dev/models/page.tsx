import { notFound } from "next/navigation";
import GalleryClient from "./GalleryClient";

// Contact sheet for checking accessory models while building them.
export default function ModelGalleryPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <GalleryClient />;
}
