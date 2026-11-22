"use client";

import { Check, Trash2 } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { US_STATES } from "../../discovery/shipping";
import {
  PROFILE_COLORS,
  type Profile,
  selectActive,
  useProfile,
} from "../../state/profile";
import { readBuilds } from "../../state/storage";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Dialog } from "../kit/dialog";
import { Input, Select } from "../kit/input";
import { Switch } from "../kit/switch";
import { Avatar } from "./Avatar";
import { useProfileUi } from "./profileUi";

const label = "gs-eyebrow mb-1.5 block";
const hint = "mt-1.5 text-xs leading-relaxed text-fog-500";

function ColorPicker({
  value,
  onChange,
  name,
}: {
  value: string;
  onChange(v: string): void;
  name: string;
}) {
  const current = PROFILE_COLORS.find((c) => c.value === value);
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className={label}>
        Colour
        {current ? (
          <span className="ml-2 text-fog-300 normal-case tracking-normal">
            {current.name}
          </span>
        ) : null}
      </legend>
      <div className="flex flex-wrap gap-2">
        {PROFILE_COLORS.map((c) => (
          <label
            key={c.value}
            title={c.name}
            className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-full has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
          >
            <input
              type="radio"
              name={name}
              value={c.value}
              checked={value === c.value}
              onChange={() => onChange(c.value)}
              aria-label={c.name}
              className="peer sr-only"
            />
            <span
              style={{ background: c.value }}
              className="grid h-7 w-7 place-items-center rounded-full ring-offset-2 ring-offset-ink-850 peer-checked:ring-2 peer-checked:ring-fog-100"
            >
              {value === c.value ? (
                <Check size={14} className="text-ink-950" strokeWidth={3} />
              ) : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function StatePicker({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange(v: string): void;
  id: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        Home state{" "}
        <span className="normal-case tracking-normal text-fog-500">
          (optional)
        </span>
      </label>
      <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Not set</option>
        {US_STATES.map((s) => (
          <option key={s.code} value={s.code}>
            {s.name}
          </option>
        ))}
      </Select>
      <p className={hint}>
        Pre-fills the ship-to check. It does not change what is shown as legal
        anywhere.
      </p>
    </div>
  );
}

const LOCAL_NOTE =
  "Saved on this device only. This is not an account: there is no password, nothing is sent anywhere, and your builds do not follow you to another device. Export a file to move them.";

function CreateForm() {
  const close = useProfileUi((s) => s.close);
  const say = useProfileUi((s) => s.say);
  const guestMemory = useProfile((s) => s.guest);
  const rev = useProfile((s) => s.rev);
  const guestBuilds = useMemo(() => {
    void rev;
    return readBuilds(null).length;
  }, [rev]);
  const hasGuestData =
    guestBuilds > 0 ||
    guestMemory.favouriteFirearms.length + guestMemory.favouriteMakers.length >
      0;
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(PROFILE_COLORS[0].value);
  const [state, setState] = useState("");
  const [adopt, setAdopt] = useState(true);
  const ids = useId();
  const full = useProfile((s) => s.profiles.length) >= 12;

  const submit = () => {
    const p = useProfile.getState().create({
      name,
      color,
      homeState: state || null,
      adoptGuest: hasGuestData && adopt,
    });
    if (!p) return;
    close();
    say(`Profile ${p.name} is ready on this device.`);
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex items-center gap-3">
        <Avatar profile={{ name: name || "?", color }} size={48} />
        <div className="min-w-0 flex-1">
          <label htmlFor={`${ids}-name`} className={label}>
            Name
          </label>
          <Input
            id={`${ids}-name`}
            value={name}
            maxLength={40}
            autoFocus
            autoComplete="off"
            placeholder="What should we call you?"
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      </div>
      <ColorPicker value={color} onChange={setColor} name={`${ids}-color`} />
      <StatePicker id={`${ids}-state`} value={state} onChange={setState} />
      {hasGuestData ? (
        <label className="flex min-h-10 cursor-pointer items-start gap-3 rounded-md border border-ink-600 bg-ink-900/60 p-3 text-sm">
          <input
            type="checkbox"
            checked={adopt}
            onChange={(e) => setAdopt(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
          />
          <span>
            Keep what I have so far in this profile
            <span className="block text-xs text-fog-500">
              {guestBuilds} saved {guestBuilds === 1 ? "build" : "builds"} and
              your starred firearms move over from the guest set.
            </span>
          </span>
        </label>
      ) : null}
      <p className="text-xs leading-relaxed text-fog-400">{LOCAL_NOTE}</p>
      {full ? (
        <p className="text-sm text-warn">
          This device already has 12 profiles. Delete one to make room.
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!name.trim() || full}>
          Create profile
        </Button>
      </div>
    </form>
  );
}

function EditForm({ profile }: { profile: Profile }) {
  const close = useProfileUi((s) => s.close);
  const say = useProfileUi((s) => s.say);
  const [name, setName] = useState(profile.name);
  const [color, setColor] = useState(profile.color);
  const [state, setState] = useState(profile.homeState ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const [view, setView] = useState(profile.prefs.view);
  const [units, setUnits] = useState(profile.prefs.units);
  const [replay, setReplay] = useState(profile.prefs.replayTutorial);
  const [confirming, setConfirming] = useState(false);
  const ids = useId();
  const builds = useMemo(() => readBuilds(profile.id).length, [profile.id]);

  const submit = () => {
    if (!name.trim()) return;
    useProfile.getState().update(profile.id, {
      name,
      color,
      homeState: state || null,
      email,
      prefs: { view, units, replayTutorial: replay },
    });
    close();
    say("Profile updated.");
  };

  if (confirming)
    return (
      <div
        className="flex flex-col gap-4"
        role="alertdialog"
        aria-labelledby={`${ids}-del`}
      >
        <p id={`${ids}-del`} className="font-display text-lg font-semibold">
          Delete {profile.name}?
        </p>
        <p className="text-sm leading-relaxed text-fog-300">
          This removes the profile and its {builds} saved{" "}
          {builds === 1 ? "build" : "builds"} from this device. Nothing else is
          touched, and there is no copy anywhere else. Export the profile first
          if you may want it back.
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            Keep this profile
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              useProfile.getState().remove(profile.id);
              close();
              say(`Deleted ${profile.name}. You are browsing as a guest.`);
            }}
          >
            <Trash2 size={16} /> Delete profile
          </Button>
        </div>
      </div>
    );

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex items-center gap-3">
        <Avatar profile={{ name: name || "?", color }} size={48} />
        <div className="min-w-0 flex-1">
          <label htmlFor={`${ids}-name`} className={label}>
            Name
          </label>
          <Input
            id={`${ids}-name`}
            value={name}
            maxLength={40}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      </div>
      <ColorPicker value={color} onChange={setColor} name={`${ids}-color`} />
      <StatePicker id={`${ids}-state`} value={state} onChange={setState} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-view`} className={label}>
            Preferred view
          </label>
          <Select
            id={`${ids}-view`}
            value={view}
            onChange={(e) =>
              setView(e.target.value === "detailed" ? "detailed" : "simple")
            }
          >
            <option value="simple">Simple</option>
            <option value="detailed">Detailed</option>
          </Select>
        </div>
        <div>
          <label htmlFor={`${ids}-units`} className={label}>
            Units
          </label>
          <Select
            id={`${ids}-units`}
            value={units}
            onChange={(e) =>
              setUnits(e.target.value === "metric" ? "metric" : "imperial")
            }
          >
            <option value="imperial">Inches and ounces</option>
            <option value="metric">Millimetres and grams</option>
          </Select>
        </div>
      </div>
      <div className="flex min-h-10 items-center justify-between gap-4">
        <label htmlFor={`${ids}-replay`} className="text-sm">
          Show the tutorial again next time
        </label>
        <Switch
          id={`${ids}-replay`}
          checked={replay}
          onCheckedChange={setReplay}
        />
      </div>
      <div>
        <label htmlFor={`${ids}-email`} className={label}>
          Email{" "}
          <span className="normal-case tracking-normal text-fog-500">
            (optional)
          </span>
        </label>
        <Input
          id={`${ids}-email`}
          type="email"
          value={email}
          maxLength={120}
          autoComplete="off"
          onChange={(e) => setEmail(e.target.value)}
        />
        <p className={hint}>
          Stored only on this device and used for nothing. Leave it empty if you
          like.
        </p>
      </div>
      <p className="text-xs leading-relaxed text-fog-400">{LOCAL_NOTE}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="danger" onClick={() => setConfirming(true)}>
          <Trash2 size={16} /> Delete profile
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!name.trim()}>
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}

export function ProfileFormDialogs() {
  const dialog = useProfileUi((s) => s.dialog);
  const close = useProfileUi((s) => s.close);
  const active = useProfile(selectActive);
  return (
    <>
      <Dialog
        open={dialog === "create"}
        onOpenChange={(o) => !o && close()}
        title="Create a profile"
        description="A name for your builds and favourites on this device."
        className={cn("z-[800] sm:w-[min(92vw,480px)]")}
      >
        {dialog === "create" ? <CreateForm /> : null}
      </Dialog>
      <Dialog
        open={dialog === "edit" && active !== null}
        onOpenChange={(o) => !o && close()}
        title="Edit profile"
        description="Saved on this device."
        className="z-[800] sm:w-[min(92vw,520px)]"
      >
        {dialog === "edit" && active ? (
          <EditForm key={active.id} profile={active} />
        ) : null}
      </Dialog>
    </>
  );
}
