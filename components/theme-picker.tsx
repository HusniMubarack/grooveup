"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Palette } from "lucide-react";
import { saveThemeAction } from "@/app/actions";
import { DEFAULT_THEME, THEME_IDS, THEME_STORAGE_KEY, THEMES, isThemeId, type ThemeId } from "@/lib/themes";
import { cn } from "@/lib/utils";

/** Switch the page right away, remember it on this device, and save it to the account if signed in. */
function setTheme(id: ThemeId, signedIn: boolean) {
  document.documentElement.dataset.theme = id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEMES[id].tokens.background);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, id);
  } catch {}
  if (signedIn) void saveThemeAction(id);
}

/**
 * Keeps <html data-theme> right after client-side navigations that change the signed-in user
 * (login, logout), which the <head> boot script doesn't see: an account theme wins and is
 * remembered on this device; with none, this device's choice is put back.
 */
export function ThemeSync({ saved }: { saved: ThemeId | null }) {
  useEffect(() => {
    try {
      const local = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) localStorage.setItem(THEME_STORAGE_KEY, saved);
      else if (isThemeId(local) && document.documentElement.dataset.theme !== local) setTheme(local, false);
    } catch {}
  }, [saved]);
  return null;
}

/** The active theme, read from <html data-theme> so every picker on the page stays in sync. */
function useActiveTheme(): ThemeId {
  return useSyncExternalStore(
    (onChange) => {
      const obs = new MutationObserver(onChange);
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => obs.disconnect();
    },
    () => {
      const t = document.documentElement.dataset.theme;
      return isThemeId(t) ? t : DEFAULT_THEME;
    },
    () => DEFAULT_THEME,
  );
}

/** Mini preview of a theme, drawn with its own colors (not the active theme's). */
function Swatch({ id }: { id: ThemeId }) {
  const t = THEMES[id].tokens;
  return (
    <span className="flex h-6 w-10 shrink-0 items-center gap-0.5 overflow-hidden rounded border p-0.5" style={{ background: t.background, borderColor: t.border }}>
      <span className="h-full flex-1 rounded-sm" style={{ background: t.card }} />
      <span className="h-full flex-1 rounded-sm" style={{ background: t.primary }} />
      <span className="h-full flex-1 rounded-sm" style={{ background: t.secondary }} />
    </span>
  );
}

/** Full picker for the profile page. */
export function ThemePicker({ signedIn }: { signedIn: boolean }) {
  const active = useActiveTheme();
  return (
    <div role="radiogroup" aria-label="App theme" className="grid gap-2 sm:grid-cols-2">
      {THEME_IDS.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={active === id}
          onClick={() => setTheme(id, signedIn)}
          className={cn(
            "flex items-center gap-3 rounded-md border p-3 text-left transition-colors hover:bg-muted",
            active === id && "border-primary ring-1 ring-primary",
          )}
        >
          <Swatch id={id} />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">{THEMES[id].name}</span>
            <span className="block truncate text-xs text-muted-foreground">{THEMES[id].description}</span>
          </span>
          {active === id && <Check className="size-4 shrink-0 text-primary" />}
        </button>
      ))}
    </div>
  );
}

/** Palette button + dropdown for the header. */
export function ThemeMenu({ signedIn }: { signedIn: boolean }) {
  const active = useActiveTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Change theme"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Palette className="size-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-40 w-56 rounded-md border bg-card p-1 text-card-foreground shadow-lg">
          {THEME_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={active === id}
              onClick={() => {
                setTheme(id, signedIn);
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted"
            >
              <Swatch id={id} />
              <span className="flex-1">{THEMES[id].name}</span>
              {active === id && <Check className="size-4 text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
