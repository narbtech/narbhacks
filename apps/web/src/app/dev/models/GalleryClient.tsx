"use client";

import dynamic from "next/dynamic";

const Gallery = dynamic(() => import("@/configurator/dev/Gallery"), {
  ssr: false,
});

export default function GalleryClient() {
  return <Gallery />;
}
