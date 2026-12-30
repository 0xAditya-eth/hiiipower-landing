"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cinemaEase } from "@/components/experience/motion";
import {
  APPS,
  HOUR_OPTIONS,
  REGIONS,
  WRAPPED_YEAR,
  YEAR_OPTIONS,
  cleanHandle,
  computeWrapped,
  sharePath,
  type AppId,
  type RegionCode,
  type WrappedInput,
  type WrappedResult,
} from "@/lib/data-wrapped";
import { WrappedStory } from "@/components/data-wrapped/wrapped-story";

/** Best guess from the browser's time zone; the visitor can change it. */
function guessRegion(): RegionCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    if (tz.startsWith("Europe/")) return "e";
    if (
      /^America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Boise|Indiana|Kentucky|North_Dakota|Adak|Juneau|Sitka|Metlakatla|Nome|Yakutat|Menominee)/.test(
        tz
      ) ||
      tz === "Pacific/Honolulu"
    )
      return "u";
    if (
      /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson|Iqaluit|Yellowknife|Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)/.test(
        tz
      )
    )
      return "c";
  } catch {
    /* fall through */
  }
  return "w";
}

function Chip({
  active,
  onClick,
  children,
  label,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
        active
          ? "border-accent bg-accent/15 text-accent"
          : "border-white/15 text-white/70 hover:border-white/35 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export function DataWrapped() {
  const [handle, setHandle] = React.useState("");
  const [region, setRegion] = React.useState<RegionCode>("w");
  const [years, setYears] = React.useState(10);
  const [apps, setApps] = React.useState<Partial<Record<AppId, number>>>({});
  const [touched, setTouched] = React.useState(false);
  const [result, setResult] = React.useState<{
    handle: string;
    input: WrappedInput;
    data: WrappedResult;
  } | null>(null);
  const [storyOpen, setStoryOpen] = React.useState(false);
  const handleRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => setRegion(guessRegion()), []);

  const cleaned = cleanHandle(handle);
  const tickedCount = Object.keys(apps).length;
  const ready = cleaned !== null && tickedCount > 0;

  const toggleApp = (id: AppId) =>
    setApps((prev) => {
      const next = { ...prev };
      if (next[id] !== undefined) delete next[id];
      else next[id] = 1;
      return next;
    });

  const setHours = (id: AppId, hours: number) =>
    setApps((prev) => ({ ...prev, [id]: hours }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!cleaned) {
      // The field is at the top of a long form, so bring it into view.
      handleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      handleRef.current?.focus({ preventScroll: true });
      return;
    }
    if (!ready) return;
    const input: WrappedInput = { region, years, apps };
    const data = computeWrapped(input);
    if (!data) return;
    setResult({ handle: cleaned, input, data });
    setStoryOpen(true);
  };

  // Closing goes back to the form, filled in as it was, with no result below.
  const closeStory = () => {
    setStoryOpen(false);
    setResult(null);
  };

  return (
    <div className="space-y-10">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 32, filter: "blur(10px)", scale: 0.97 }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
        transition={{ duration: 0.75, delay: 0.2, ease: cinemaEase }}
        className="space-y-8 border border-white/10 bg-white/[0.03] p-6 sm:p-8 lg:p-10"
      >
        <div>
          <label
            htmlFor="wrapped-handle"
            className="mb-3 block text-sm font-semibold text-white"
          >
            Your @
          </label>
          <div
            className={`flex items-center rounded-full border bg-[#050505] px-4 transition-colors focus-within:border-accent ${
              touched && !cleaned ? "border-accent/70" : "border-white/15"
            }`}
          >
            <span className="text-white/40">@</span>
            <input
              id="wrapped-handle"
              ref={handleRef}
              aria-invalid={touched && !cleaned}
              aria-describedby="wrapped-handle-note"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="yourhandle"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={31}
              className="w-full bg-transparent py-3 pl-1 text-white placeholder:text-white/25 focus:outline-none"
            />
          </div>
          <p
            id="wrapped-handle-note"
            className={`mt-2 text-xs ${touched && !cleaned ? "text-accent" : "text-white/40"}`}
            role={touched && !cleaned ? "alert" : undefined}
          >
            {touched && !cleaned
              ? handle.trim().replace(/^@+/, "") === ""
                ? "Add your @ to make your card."
                : "Use letters, numbers, dots and underscores, up to 30."
              : "It goes on your card and your link. We can't see your account and don't save it."}
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-white">Where you live</p>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <Chip
                key={r.code}
                active={region === r.code}
                onClick={() => setRegion(r.code)}
              >
                {r.label}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-white">
            Years on social media
          </p>
          <div className="flex flex-wrap gap-2">
            {YEAR_OPTIONS.map((o) => (
              <Chip
                key={o.years}
                active={years === o.years}
                onClick={() => setYears(o.years)}
                label={`${o.label} years`}
              >
                {o.label}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 text-sm font-semibold text-white">
            Apps you use, and hours a day
          </p>
          <p className="mb-4 text-xs text-white/40">
            Tap an app, then pick roughly how long. A guess is fine.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {APPS.map((a) => {
              const hours = apps[a.id];
              const on = hours !== undefined;
              return (
                <div
                  key={a.id}
                  className={`border transition-colors ${
                    on ? "border-accent/60 bg-accent/[0.05]" : "border-white/10"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleApp(a.id)}
                    aria-pressed={on}
                    className="flex w-full items-center justify-between px-4 py-3 text-left"
                  >
                    <span className={on ? "font-semibold text-white" : "text-white/75"}>
                      {a.name}
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                        on
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-white/25 text-transparent"
                      }`}
                      aria-hidden
                    >
                      ✓
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: cinemaEase }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
                          {HOUR_OPTIONS.map((o) => (
                            <Chip
                              key={o.char}
                              active={hours === o.hours}
                              onClick={() => setHours(a.id, o.hours)}
                              label={`${a.name}, ${o.label} a day`}
                            >
                              {o.label}
                            </Chip>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
          {touched && tickedCount === 0 && (
            <p className="mt-2 text-xs text-accent">Tick at least one app.</p>
          )}
        </div>

        <div className="pt-1">
          <Button type="submit" size="lg" className="w-full">
            See my {WRAPPED_YEAR} Wrapped
          </Button>
          {touched && !ready && (
            <p className="mt-3 text-center text-sm text-accent" role="alert">
              {!cleaned && tickedCount === 0
                ? "Add your @ and tick at least one app."
                : !cleaned
                  ? "Add your @ at the top to see your Wrapped."
                  : "Tick at least one app to see your Wrapped."}
            </p>
          )}
          <p className="mt-4 text-center text-xs text-white/40">
            Worked out in your browser. Nothing you enter is saved.
          </p>
        </div>
      </motion.form>

      <AnimatePresence>
        {storyOpen && result && (
          <WrappedStory
            handle={result.handle}
            result={result.data}
            path={sharePath(result.handle, result.input)}
            onClose={closeStory}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
