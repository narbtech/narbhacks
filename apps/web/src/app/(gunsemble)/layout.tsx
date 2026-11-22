import type { Metadata } from "next";
import "@/gunsemble/styles/gunsemble.css";
import { AppChrome } from "@/gunsemble/ui/chrome/AppChrome";
import { NextNav } from "./NextNav";

export const metadata: Metadata = {
  title: { default: "Gunsemble", template: "%s · Gunsemble" },
  description:
    "Build It. See It. Own It. Explore firearms in 3D, preview real accessories on them, and find where to buy what you built.",
};

// Saira (display), Inter (text) and JetBrains Mono (data). Loaded as a
// stylesheet rather than through next/font, whose Turbopack loader cannot
// parse the URL format Google now serves JetBrains Mono with.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Saira:wght@400;500;600;700&display=swap";

export default function GunsembleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="gs-root min-h-dvh">
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <NextNav>
        {children}
        <AppChrome />
      </NextNav>
    </div>
  );
}
