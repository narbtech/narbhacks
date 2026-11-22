import { CircleCheck, CircleHelp, CircleX } from "lucide-react";
import type { HTMLAttributes } from "react";
import type { CompatState } from "../../contracts";
import { cn } from "./cn";

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "accent" | "ok" | "warn" | "bad";
}) {
  const tones = {
    neutral: "border-ink-500 text-fog-300",
    accent: "border-accent/60 text-accent",
    ok: "border-ok/50 text-ok",
    warn: "border-warn/50 text-warn",
    bad: "border-bad/50 text-bad",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.1em]",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

const COMPAT = {
  CONFIRMED: { tone: "ok", label: "Documented fit", Icon: CircleCheck },
  INCOMPATIBLE: { tone: "bad", label: "Does not fit", Icon: CircleX },
  UNVERIFIED: { tone: "warn", label: "Fit not verified", Icon: CircleHelp },
} as const;

/** The three compatibility states, always shown with both an icon and words. */
export function CompatBadge({
  state,
  short,
  className,
}: {
  state: CompatState;
  /** Icon plus one word, for dense lists. */
  short?: boolean;
  className?: string;
}) {
  const { tone, label, Icon } = COMPAT[state];
  const brief =
    state === "CONFIRMED"
      ? "Documented"
      : state === "INCOMPATIBLE"
        ? "No fit"
        : "Unverified";
  return (
    <Badge tone={tone} className={className} title={label}>
      <Icon size={12} aria-hidden="true" />
      {short ? brief : label}
    </Badge>
  );
}
