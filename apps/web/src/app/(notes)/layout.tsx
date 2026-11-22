// The template's global reset. It is unlayered, so it would override Tailwind's
// spacing utilities if it loaded on the Gunsemble pages; keep it to the notes pages.
import "../globals.css";
import ConvexClientProvider from "../ConvexClientProvider";
import { TamaguiProvider } from "../TamaguiProvider";

// The notes pages are the only ones that need Convex, Clerk and Tamagui, so
// their providers live here instead of in the root layout. That keeps the
// public configurator free of backend configuration.

// Render these pages per request rather than at build time, so the site still
// builds (and the configurator still deploys) before Convex and Clerk are set up.
export const dynamic = "force-dynamic";

export default function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <link rel="stylesheet" href="/tamagui.css" precedence="default" />
      <TamaguiProvider>
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </TamaguiProvider>
    </>
  );
}
