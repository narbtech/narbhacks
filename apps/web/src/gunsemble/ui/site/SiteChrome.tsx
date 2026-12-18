"use client";

import { ArrowRight } from "lucide-react";
import { Wordmark } from "../kit/brand";
import { Button } from "../kit/button";
import { AppLink } from "../nav";
import { ProfileButton } from "../profile/ProfileButton";
import { Wrap } from "./parts";
import { useIsPhone } from "./Sheet";

const ANCHORS = [
  { href: "#how", label: "How it works" },
  { href: "#retailers", label: "For retailers" },
];

export function SiteHeader() {
  const phone = useIsPhone();
  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/80 bg-ink-950">
      <Wrap className="flex h-16 items-center justify-between gap-4">
        <AppLink
          to="home"
          aria-label="Home"
          className="inline-flex min-h-11 shrink-0 items-center rounded"
        >
          <Wordmark />
        </AppLink>
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {ANCHORS.map((a) => (
              <li key={a.href}>
                <a
                  href={a.href}
                  className="rounded-md px-3 py-2 text-sm text-fog-300 transition-colors hover:text-fog-50"
                >
                  {a.label}
                </a>
              </li>
            ))}
            <li>
              <AppLink
                to="dashboard"
                className="rounded-md px-3 py-2 text-sm text-fog-300 transition-colors hover:text-fog-50"
              >
                Retailer dashboard
              </AppLink>
            </li>
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <a href="#demo">Request a demo</a>
          </Button>
          <Button asChild variant="primary" className="h-11">
            <AppLink to="configurator">
              <span className="sm:hidden">Launch</span>
              <span className="hidden sm:inline">Launch Configurator</span>
              <ArrowRight size={16} aria-hidden="true" />
            </AppLink>
          </Button>
          <ProfileButton compact={phone} />
        </div>
      </Wrap>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-ink-700 bg-ink-950 py-14">
      <Wrap className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <Wordmark />
          <p className="mt-3 font-display text-sm tracking-wide text-fog-400">
            Build It. See It. Own It.
          </p>
          <nav aria-label="Screens" className="mt-6">
            <ul className="flex flex-col gap-1 text-sm">
              <li>
                <AppLink
                  to="home"
                  className="inline-flex min-h-11 items-center text-fog-300 hover:text-fog-50"
                >
                  Home
                </AppLink>
              </li>
              <li>
                <AppLink
                  to="configurator"
                  className="inline-flex min-h-11 items-center text-fog-300 hover:text-fog-50"
                >
                  Configurator
                </AppLink>
              </li>
              <li>
                <AppLink
                  to="dashboard"
                  className="inline-flex min-h-11 items-center text-fog-300 hover:text-fog-50"
                >
                  Retailer dashboard
                </AppLink>
              </li>
            </ul>
          </nav>
        </div>
        <div className="text-sm leading-relaxed text-fog-400 md:border-l md:border-ink-700 md:pl-10">
          <p className="gs-eyebrow mb-3">About this tool</p>
          <p>
            Gunsemble is a visualization and product-finding tool. It does not
            sell firearms. Firearms bought online are transferred through
            licensed dealers (FFLs). 3D models are illustrative, and fit must be
            confirmed by the retailer or manufacturer.
          </p>
        </div>
      </Wrap>
    </footer>
  );
}
