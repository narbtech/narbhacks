"use client";

import { CircleAlert, Info, Send } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Input } from "../kit/input";
import { SectionHead, Wrap } from "./parts";

interface Fields {
  name: string;
  store: string;
  email: string;
  message: string;
}
type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = { name: "", store: "", email: "", message: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_MESSAGE = 1000;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Enter your name.";
  if (!f.store.trim()) e.store = "Enter your store or company name.";
  if (!f.email.trim()) e.email = "Enter an email address so we can reply.";
  else if (!EMAIL.test(f.email.trim()))
    e.email =
      "That email address does not look complete, for example name@store.com.";
  if (f.message.length > MAX_MESSAGE)
    e.message = `Keep the message under ${MAX_MESSAGE} characters.`;
  return e;
}

const ORDER: (keyof Fields)[] = ["name", "store", "email", "message"];

export function DemoRequest() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState<Fields | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  const set = (k: keyof Fields) => (v: string) => {
    setFields((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e = validate(fields);
    setErrors(e);
    const first = ORDER.find((k) => e[k]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitted({
      name: fields.name.trim(),
      store: fields.store.trim(),
      email: fields.email.trim(),
      message: fields.message.trim(),
    });
    window.setTimeout(() => done.current?.focus(), 0);
  };

  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      className="scroll-mt-20 border-t border-ink-700 bg-ink-950 py-20 sm:py-28"
    >
      <Wrap className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <SectionHead
            id="demo-title"
            eyebrow="Request a demo"
            title="See it with your own catalog in mind"
            lede="Tell us about your store and we will walk you through the configurator and the retailer dashboard."
          />
          <p className="mt-6 flex gap-2 text-sm leading-relaxed text-fog-400">
            <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            This is a preview build. The form checks what you type, but does not
            send it anywhere.
          </p>
        </div>

        <div className="min-w-0 rounded-panel border border-ink-600 bg-ink-900 p-5 sm:p-8">
          {submitted ? (
            <div ref={done} tabIndex={-1} className="focus:outline-none">
              <p className="gs-eyebrow text-accent">
                Request not sent: preview only
              </p>
              <h3 className="mt-3 font-display text-2xl font-semibold text-fog-50">
                Here is the request you entered
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-fog-300">
                Nothing was sent. This preview does not send anything anywhere:
                your request is only shown back to you, here in this browser
                tab, and is gone when you leave. In the production build this
                form posts to the retailer CRM endpoint.
              </p>
              <dl className="mt-6 grid gap-px overflow-hidden rounded-md border border-ink-600 bg-ink-600 text-sm">
                {(
                  [
                    ["Name", submitted.name],
                    ["Store", submitted.store],
                    ["Email", submitted.email],
                    ["Message", submitted.message || "(none)"],
                  ] as const
                ).map(([k, v]) => (
                  <div
                    key={k}
                    className="grid gap-1 bg-ink-850 px-4 py-3 sm:grid-cols-[110px_minmax(0,1fr)]"
                  >
                    <dt className="gs-eyebrow">{k}</dt>
                    <dd className="whitespace-pre-wrap break-words text-fog-100">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setSubmitted(null)}
                >
                  Edit request
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => {
                    setFields(EMPTY);
                    setSubmitted(null);
                  }}
                >
                  Start over
                </Button>
              </div>
            </div>
          ) : (
            <form
              ref={form}
              noValidate
              onSubmit={onSubmit}
              className="grid gap-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Your name"
                  name="name"
                  autoComplete="name"
                  value={fields.name}
                  onChange={set("name")}
                  error={errors.name}
                />
                <Field
                  label="Store or company"
                  name="store"
                  autoComplete="organization"
                  value={fields.store}
                  onChange={set("store")}
                  error={errors.store}
                />
              </div>
              <Field
                label="Work email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={fields.email}
                onChange={set("email")}
                error={errors.email}
              />
              <Field
                label="Message"
                name="message"
                optional
                multiline
                value={fields.message}
                onChange={set("message")}
                error={errors.message}
                placeholder="How many locations, what you sell, what you would like to see."
              />
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <p className="text-xs text-fog-500">
                  Name, store and email are required.
                </p>
                <Button type="submit" variant="primary" size="lg">
                  <Send size={16} aria-hidden="true" />
                  Request a demo
                </Button>
              </div>
            </form>
          )}
        </div>
      </Wrap>
    </section>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  optional,
  multiline,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
}: {
  label: string;
  name: keyof Fields;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  optional?: boolean;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: "email" | "text";
  placeholder?: string;
}) {
  const id = useId();
  const errId = `${id}-err`;
  const common = {
    id,
    name,
    value,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errId : undefined,
    "aria-required": optional ? undefined : true,
  };
  return (
    <div className="grid min-w-0 gap-1.5">
      <label
        htmlFor={id}
        className="flex items-baseline justify-between gap-2 text-sm font-medium text-fog-100"
      >
        {label}
        {optional ? (
          <span className="text-xs font-normal text-fog-500">Optional</span>
        ) : null}
      </label>
      {multiline ? (
        <textarea
          {...common}
          rows={4}
          maxLength={MAX_MESSAGE + 200}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full resize-y rounded-md border border-ink-500 bg-ink-900 px-3 py-2.5 text-sm leading-relaxed text-fog-100 placeholder:text-fog-500 hover:border-fog-500 focus:border-accent focus:outline-none",
            error && "border-bad"
          )}
        />
      ) : (
        <Input
          {...common}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          onChange={(e) => onChange(e.target.value)}
          className={cn("h-11", error && "border-bad hover:border-bad")}
        />
      )}
      {error ? (
        <p id={errId} className="flex items-start gap-1.5 text-[13px] text-bad">
          <CircleAlert
            size={14}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          {error}
        </p>
      ) : null}
    </div>
  );
}
