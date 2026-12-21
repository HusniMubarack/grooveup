/**
 * App themes: the single place colors live.
 *
 * Each theme sets every design token below; components only use the Tailwind names for these
 * tokens (bg-background, text-primary, border, ...), so switching themes never touches components.
 * To add a theme: copy an entry, give it a new id, tweak the colors. TypeScript will complain if a
 * token is missing. To add a token: add it to `Tokens`, give every theme a value, and map it to a
 * Tailwind color in app/globals.css (`@theme inline`).
 */

export type Tokens = {
  background: string;
  foreground: string;
  card: string;
  "card-foreground": string;
  muted: string;
  "muted-foreground": string;
  border: string;
  input: string;
  /** Main accent: buttons, links, prices, highlights. */
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  /** "Free", "Completed" and other good-news text. */
  success: string;
  destructive: string;
  "destructive-foreground": string;
  ring: string;
  /** Fallback behind lesson thumbnails while (or if) the image doesn't load. */
  "thumb-from": string;
  "thumb-to": string;
  radius: string;
};

export type Theme = {
  name: string;
  description: string;
  /** Light or dark: sets the browser's native form controls and scrollbars. */
  scheme: "light" | "dark";
  tokens: Tokens;
};

export const THEMES = {
  "electric-night": {
    name: "Electric Night",
    description: "Deep midnight with an electric yellow spark",
    scheme: "dark",
    tokens: {
      background: "#08090f",
      foreground: "#eef0fa",
      card: "#11131d",
      "card-foreground": "#eef0fa",
      muted: "#1a1d2b",
      "muted-foreground": "#9a9fb8",
      border: "#262a3d",
      input: "#2c3146",
      primary: "#ffd60a",
      "primary-foreground": "#14110a",
      secondary: "#1f2233",
      "secondary-foreground": "#eef0fa",
      success: "#4ade80",
      destructive: "#ef4444",
      "destructive-foreground": "#ffffff",
      ring: "#ffd60a",
      "thumb-from": "#3b3410",
      "thumb-to": "#08090f",
      radius: "0.75rem",
    },
  },
  "soft-funk": {
    name: "Soft Funk",
    description: "Light pastels, lavender and peach",
    scheme: "light",
    tokens: {
      background: "#fdf8f3",
      foreground: "#2a2340",
      card: "#ffffff",
      "card-foreground": "#2a2340",
      muted: "#f3ecf8",
      "muted-foreground": "#6c6484",
      border: "#e7ddef",
      input: "#dcd0e8",
      primary: "#7c4dda",
      "primary-foreground": "#ffffff",
      secondary: "#ffe4ec",
      "secondary-foreground": "#5a2a44",
      success: "#15803d",
      destructive: "#dc2626",
      "destructive-foreground": "#ffffff",
      ring: "#a78bfa",
      "thumb-from": "#e9d8ff",
      "thumb-to": "#ffdcc8",
      radius: "1rem",
    },
  },
  "bold-minimal": {
    name: "Bold Minimal",
    description: "Black on white, sharp corners, one blue accent",
    scheme: "light",
    tokens: {
      background: "#ffffff",
      foreground: "#0a0a0a",
      card: "#ffffff",
      "card-foreground": "#0a0a0a",
      muted: "#f2f2f2",
      "muted-foreground": "#555555",
      border: "#d0d0d0",
      input: "#0a0a0a",
      primary: "#0040ff",
      "primary-foreground": "#ffffff",
      secondary: "#0a0a0a",
      "secondary-foreground": "#ffffff",
      success: "#0a7a32",
      destructive: "#e00000",
      "destructive-foreground": "#ffffff",
      ring: "#0040ff",
      "thumb-from": "#e6e6e6",
      "thumb-to": "#bdbdbd",
      radius: "0.25rem",
    },
  },
  "sunset-studio": {
    name: "Sunset Studio",
    description: "Warm plum dusk with a coral-orange glow",
    scheme: "dark",
    tokens: {
      background: "#1a0e15",
      foreground: "#fdeee6",
      card: "#25141e",
      "card-foreground": "#fdeee6",
      muted: "#321b28",
      "muted-foreground": "#c9a3ab",
      border: "#45283a",
      input: "#553146",
      primary: "#ff7a45",
      "primary-foreground": "#1f0a03",
      secondary: "#3a1f30",
      "secondary-foreground": "#fdeee6",
      success: "#5ee08f",
      destructive: "#f2545b",
      "destructive-foreground": "#ffffff",
      ring: "#ff9a6a",
      "thumb-from": "#6b2a3a",
      "thumb-to": "#1a0e15",
      radius: "0.75rem",
    },
  },
} satisfies Record<string, Theme>;

export type ThemeId = keyof typeof THEMES;
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export const DEFAULT_THEME: ThemeId = "electric-night";
/** localStorage key for the chosen theme. */
export const THEME_STORAGE_KEY = "grooveup-theme";

export const isThemeId = (v: unknown): v is ThemeId => typeof v === "string" && v in THEMES;

/** CSS for every theme, as `[data-theme="id"] { --token: value; }` blocks. The default also applies to :root. */
export function themeCss() {
  return THEME_IDS.map((id) => {
    const t: Theme = THEMES[id];
    const vars = Object.entries(t.tokens).map(([k, v]) => `--${k}:${v};`).join("");
    const sel = id === DEFAULT_THEME ? `:root,[data-theme="${id}"]` : `[data-theme="${id}"]`;
    return `${sel}{${vars}color-scheme:${t.scheme};}`;
  }).join("\n");
}

/**
 * Runs in <head> before the page paints. If the signed-in user has a saved theme, the server already
 * set it on <html>, so just mirror it to localStorage. Otherwise use the one stored on this device.
 */
export function themeBootScript() {
  const colors = Object.fromEntries(THEME_IDS.map((id) => [id, THEMES[id].tokens.background]));
  return `(function(){try{var d=document.documentElement,k=${JSON.stringify(THEME_STORAGE_KEY)},c=${JSON.stringify(colors)};
if(d.dataset.themeSource==="user"){localStorage.setItem(k,d.dataset.theme)}else{var t=localStorage.getItem(k);if(c[t])d.dataset.theme=t}
var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=c[d.dataset.theme]}catch(e){}})()`;
}
