"use client";

import dynamic from "next/dynamic";

const Gallery = dynamic(() => import("@/gunsemble/dev/Gallery"), {
  ssr: false,
});

export default function GalleryClient() {
  return <Gallery />;
}
