
"use client";

import { useEffect, useState } from "react";

export const themes = {
  fire: {
    name: "Fire",
    accent: "#F97316",
    strong: "#EF4444",
    soft: "rgba(249,115,22,0.10)",
    border: "rgba(249,115,22,0.30)",
    gradientStart: "#FDE047",
    gradientEnd: "#EF4444",
    glow: "rgba(249,115,22,0.25)",
  },
  ocean: {
    name: "Ocean",
    accent: "#06B6D4",
    strong: "#3B82F6",
    soft: "rgba(6,182,212,0.10)",
    border: "rgba(6,182,212,0.30)",
    gradientStart: "#67E8F9",
    gradientEnd: "#6366F1",
    glow: "rgba(6,182,212,0.25)",
  },
  emerald: {
    name: "Emerald",
    accent: "#10B981",
    strong: "#22C55E",
    soft: "rgba(16,185,129,0.10)",
    border: "rgba(16,185,129,0.30)",
    gradientStart: "#6EE7B7",
    gradientEnd: "#84CC16",
    glow: "rgba(16,185,129,0.25)",
  },
  violet: {
    name: "Violet",
    accent: "#A855F7",
    strong: "#8B5CF6",
    soft: "rgba(168,85,247,0.10)",
    border: "rgba(168,85,247,0.30)",
    gradientStart: "#C4B5FD",
    gradientEnd: "#EC4899",
    glow: "rgba(168,85,247,0.25)",
  },
  rose: {
    name: "Rose",
    accent: "#F43F5E",
    strong: "#EC4899",
    soft: "rgba(244,63,94,0.10)",
    border: "rgba(244,63,94,0.30)",
    gradientStart: "#FDA4AF",
    gradientEnd: "#FB7185",
    glow: "rgba(244,63,94,0.25)",
  },
};

export type ThemeName = keyof typeof themes;

export function applyTheme(themeName: ThemeName) {
  const theme = themes[themeName];
  const root = document.documentElement;

  if (root) {
    root.style.setProperty("--theme-accent", theme.accent);
    root.style.setProperty("--theme-strong", theme.strong);
    root.style.setProperty("--theme-soft", theme.soft);
    root.style.setProperty("--theme-border", theme.border);
    root.style.setProperty("--theme-gradient-start", theme.gradientStart);
    root.style.setProperty("--theme-gradient-end", theme.gradientEnd);
    root.style.setProperty("--theme-glow", theme.glow);
  }

  localStorage.setItem("autospec-theme", themeName);
}

export default function ThemeSelector() {
  const [selectedTheme, setSelectedTheme] = useState<ThemeName>("fire");

  useEffect(() => {
    const savedTheme = localStorage.getItem("autospec-theme");

    if (
      savedTheme &&
      Object.prototype.hasOwnProperty.call(themes, savedTheme)
    ) {
      const themeName = savedTheme as ThemeName;
      setSelectedTheme(themeName);
      applyTheme(themeName);
    } else {
      applyTheme("fire");
    }
  }, []);

  const handleThemeChange = (themeName: ThemeName) => {
    setSelectedTheme(themeName);
    applyTheme(themeName);
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-white/60">
        Theme
      </span>

      <select
        value={selectedTheme}
        onChange={(e) =>
          handleThemeChange(e.target.value as ThemeName)
        }
        aria-label="Choose dashboard theme"
        className="rounded-xl border px-4 py-2 text-sm font-semibold text-white outline-none transition-all"
        style={{
          backgroundColor: "rgba(15,23,42,0.85)",
          borderColor: "var(--theme-border)",
          accentColor: "var(--theme-accent)",
        }}
      >
        {Object.entries(themes).map(([key, theme]) => (
          <option key={key} value={key} className="bg-slate-900 text-white">
            {theme.name}
          </option>
        ))}
      </select>
    </div>
  );
}
