"use client";

import { User } from "lucide-react";
import type { Profile } from "../../state/profile";
import { cn } from "../kit/cn";

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters =
    words.length === 1
      ? Array.from(words[0] ?? "").slice(0, 2)
      : [Array.from(words[0] ?? "")[0], Array.from(words[1] ?? "")[0]];
  return letters.join("").toUpperCase();
}

/** Initials on a tint of the chosen colour; a person icon for a guest. */
export function Avatar({
  profile,
  size = 32,
  className,
}: {
  profile: Pick<Profile, "name" | "color"> | null;
  size?: number;
  className?: string;
}) {
  const box = { width: size, height: size };
  if (!profile)
    return (
      <span
        aria-hidden="true"
        style={box}
        className={cn(
          "grid shrink-0 place-items-center rounded-full border border-ink-500 bg-ink-800 text-fog-400",
          className
        )}
      >
        <User size={Math.round(size * 0.55)} />
      </span>
    );
  return (
    <span
      aria-hidden="true"
      style={{
        ...box,
        color: profile.color,
        borderColor: `color-mix(in srgb, ${profile.color} 60%, transparent)`,
        background: `color-mix(in srgb, ${profile.color} 18%, #0b0e13)`,
        fontSize: Math.round(size * 0.38),
      }}
      className={cn(
        "grid shrink-0 place-items-center rounded-full border font-display font-semibold leading-none tracking-wide",
        className
      )}
    >
      {initialsOf(profile.name)}
    </span>
  );
}
