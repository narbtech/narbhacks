"use client";

import dynamic from "next/dynamic";

const PlatformBench = dynamic(() => import("@/gunsemble/dev/PlatformBench"), {
  ssr: false,
});

export default function BenchClient() {
  return <PlatformBench />;
}
