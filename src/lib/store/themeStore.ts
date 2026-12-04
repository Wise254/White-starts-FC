import { create } from "zustand";

export type ThemeMode = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

const STORAGE_KEY = "blue-eagles-theme";

/** Read the stored mode, defaulting to "system". Safe in SSR. */
const readStoredMode = (): ThemeMode => {
  if (typeof window === "undefined") return "system";
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw === "dark" || raw === "light" || raw === "system" ? raw : "system";
};

/** Resolve a mode against the current OS preference. */
const resolveTheme = (mode: ThemeMode): ResolvedTheme => {
  if (mode !== "system") return mode;
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

type ThemeState = {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  /** Cycles dark → light → system → dark. Used by the toggle button. */
  cycle: () => void;
  /** Called once from a top-level effect to wire up OS change listening. */
  init: () => () => void;
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: readStoredMode(),
  resolved: resolveTheme(readStoredMode()),

  setMode: (mode) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, mode);
    }
    set({ mode, resolved: resolveTheme(mode) });
  },

  cycle: () => {
    const order: ThemeMode[] = ["dark", "light", "system"];
    const next = order[(order.indexOf(get().mode) + 1) % order.length];
    get().setMode(next);
  },

  init: () => {
    if (typeof window === "undefined") return () => {};

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      set({ resolved: resolveTheme(get().mode) });
    };

    // Keep OS changes live only while in "system" mode.
    const onChange = () => {
      if (get().mode === "system") apply();
    };

    mql.addEventListener("change", onChange);

    // Sync once on mount in case localStorage was modified in another tab.
    apply();

    return () => mql.removeEventListener("change", onChange);
  },
}));