import type { NextConfig } from "next";

// Components were renamed to plain names (glass-button -> button). Old docs links and old
// `shadcn add …/r/<name>.json` commands keep working.
const renamed: Record<string, string> = {
  "glass-surface": "surface", "glass-backdrop": "backdrop", "glass-bar": "navbar", "liquid-slider": "slider",
  "glass-tabs": "tabs", "bead-switch": "switch", "merge-toasts": "toast", "lens-picker": "picker",
  "liquid-progress": "progress", "glass-card": "card", "pour-dialog": "dialog", "glass-button": "button",
  "glass-input": "input", "bubble-checkbox": "checkbox", "glass-tooltip": "tooltip", "glass-popover": "popover",
  "magnifier-lens": "magnifier", "glass-dock": "dock", "thaw-skeleton": "skeleton", "liquid-chart": "chart",
  "glass-search": "search", "glass-select": "select", "glass-island": "island", "glass-stepper": "stepper",
  "glass-menu": "menu",
};

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  redirects() {
    return [
      // The library's first name.
      { source: "/r/meniscus.json", destination: "/r/glassui.json", permanent: true },
      ...Object.entries(renamed).flatMap(([from, to]) => [
      { source: `/docs/${from}`, destination: `/docs/${to}`, permanent: true },
      { source: `/r/${from}.json`, destination: `/r/${to}.json`, permanent: true },
      ]),
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
