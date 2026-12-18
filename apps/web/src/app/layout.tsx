import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

// `variable` also exposes the self-hosted family as --font-inter, which the
// Gunsemble styles read, so Inter is fetched once, from this origin.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Gunsemble",
  description:
    "Build It. See It. Own It. Explore firearms in 3D and preview real accessories before you buy.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#06080b",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={inter.className} style={{ margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
