import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { cn } from "./cn";

const field =
  "h-10 w-full rounded-md border border-ink-500 bg-ink-900 px-3 text-sm text-fog-100 placeholder:text-fog-500 hover:border-fog-500 focus:border-accent focus:outline-none";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(field, className)} {...props} />;
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(field, "appearance-none pr-8", className)}
      {...props}
    />
  );
}
