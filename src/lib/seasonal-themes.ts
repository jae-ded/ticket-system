export type SeasonalThemeId =
  | "none"
  | "new_year"
  | "lunar_new_year"
  | "valentines"
  | "holy_week_easter"
  | "independence_day"
  | "halloween"
  | "christmas";

export interface SeasonalThemePalette {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  input: string;
  ring: string;
  sidebar: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarAccentForeground: string;
  sidebarBorder: string;
  sidebarRing: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
}

export interface SeasonalThemeConfig {
  id: Exclude<SeasonalThemeId, "none">;
  name: string;
  subtitle: string;
  description: string;
  swatches: [string, string, string];
  topBarGradient: string;
  light: SeasonalThemePalette;
  dark: SeasonalThemePalette;
}

export const VALID_SEASONAL_THEMES: readonly SeasonalThemeId[] = [
  "none",
  "new_year",
  "lunar_new_year",
  "valentines",
  "holy_week_easter",
  "independence_day",
  "halloween",
  "christmas",
] as const;

export function isValidSeasonalTheme(value: unknown): value is SeasonalThemeId {
  return typeof value === "string" && (VALID_SEASONAL_THEMES as readonly string[]).includes(value);
}

export const SEASONAL_THEMES: SeasonalThemeConfig[] = [
  {
    id: "new_year",
    name: "New Year’s Day",
    subtitle: "Midnight Gold & Champagne",
    description: "Celebratory gold and midnight indigo accents with subtle sparkling fireworks.",
    swatches: ["#ca8a04", "#1e3a8a", "#fde047"],
    topBarGradient: "linear-gradient(90deg, #1e3a8a 0%, #eab308 50%, #f59e0b 100%)",
    light: {
      background: "#fcfbf7",
      foreground: "#171c2b",
      card: "#ffffff",
      cardForeground: "#171c2b",
      popover: "#ffffff",
      popoverForeground: "#171c2b",
      primary: "#b45309",
      primaryForeground: "#ffffff",
      secondary: "#fef3c7",
      secondaryForeground: "#78350f",
      muted: "#f5f1e6",
      mutedForeground: "#5c5749",
      accent: "#fef3c7",
      accentForeground: "#78350f",
      border: "#e8dfc8",
      input: "#e8dfc8",
      ring: "#d97706",
      sidebar: "#faf6eb",
      sidebarForeground: "#1e2436",
      sidebarPrimary: "#b45309",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#fde68a",
      sidebarAccentForeground: "#78350f",
      sidebarBorder: "#e8dfc8",
      sidebarRing: "#d97706",
      chart1: "#d97706",
      chart2: "#1d4ed8",
      chart3: "#eab308",
      chart4: "#4f46e5",
      chart5: "#92400e",
    },
    dark: {
      background: "#0d1222",
      foreground: "#f8f6f0",
      card: "#141b31",
      cardForeground: "#f8f6f0",
      popover: "#141b31",
      popoverForeground: "#f8f6f0",
      primary: "#f59e0b",
      primaryForeground: "#0d1222",
      secondary: "#1e2948",
      secondaryForeground: "#fde68a",
      muted: "#1a233d",
      mutedForeground: "#a8b3cf",
      accent: "#282634",
      accentForeground: "#fde68a",
      border: "#263253",
      input: "#263253",
      ring: "#f59e0b",
      sidebar: "#0a0f1d",
      sidebarForeground: "#f3efe2",
      sidebarPrimary: "#f59e0b",
      sidebarPrimaryForeground: "#0d1222",
      sidebarAccent: "#1f2944",
      sidebarAccentForeground: "#fde68a",
      sidebarBorder: "#232e4d",
      sidebarRing: "#f59e0b",
      chart1: "#f59e0b",
      chart2: "#60a5fa",
      chart3: "#fde047",
      chart4: "#818cf8",
      chart5: "#d97706",
    },
  },
  {
    id: "lunar_new_year",
    name: "Chinese / Lunar New Year",
    subtitle: "Imperial Red & Lucky Gold",
    description: "Auspicious crimson and warm lantern gold palette for prosperity and good fortune.",
    swatches: ["#dc2626", "#f59e0b", "#991b1b"],
    topBarGradient: "linear-gradient(90deg, #991b1b 0%, #dc2626 45%, #f59e0b 100%)",
    light: {
      background: "#fffaf7",
      foreground: "#2a1210",
      card: "#ffffff",
      cardForeground: "#2a1210",
      popover: "#ffffff",
      popoverForeground: "#2a1210",
      primary: "#c81e1e",
      primaryForeground: "#ffffff",
      secondary: "#fee2e2",
      secondaryForeground: "#991b1b",
      muted: "#f9ece6",
      mutedForeground: "#734b44",
      accent: "#fef3c7",
      accentForeground: "#991b1b",
      border: "#f0d6cb",
      input: "#f0d6cb",
      ring: "#dc2626",
      sidebar: "#fdf2ee",
      sidebarForeground: "#3b1714",
      sidebarPrimary: "#c81e1e",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#fde8e0",
      sidebarAccentForeground: "#991b1b",
      sidebarBorder: "#f0d6cb",
      sidebarRing: "#dc2626",
      chart1: "#dc2626",
      chart2: "#d97706",
      chart3: "#f59e0b",
      chart4: "#991b1b",
      chart5: "#ea580c",
    },
    dark: {
      background: "#1c0b0b",
      foreground: "#fdf2ee",
      card: "#271010",
      cardForeground: "#fdf2ee",
      popover: "#271010",
      popoverForeground: "#fdf2ee",
      primary: "#ef4444",
      primaryForeground: "#ffffff",
      secondary: "#3b1715",
      secondaryForeground: "#fde68a",
      muted: "#331414",
      mutedForeground: "#cba59d",
      accent: "#451a14",
      accentForeground: "#fde68a",
      border: "#4a1f1c",
      input: "#4a1f1c",
      ring: "#f59e0b",
      sidebar: "#160808",
      sidebarForeground: "#fbe8e2",
      sidebarPrimary: "#ef4444",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#3b1614",
      sidebarAccentForeground: "#fde68a",
      sidebarBorder: "#451c19",
      sidebarRing: "#f59e0b",
      chart1: "#ef4444",
      chart2: "#f59e0b",
      chart3: "#fbbf24",
      chart4: "#f87171",
      chart5: "#ea580c",
    },
  },
  {
    id: "valentines",
    name: "Valentine’s Day",
    subtitle: "Romantic Rose & Blush",
    description: "Warm rose crimson and soft blush pink hues with gentle floating hearts.",
    swatches: ["#e11d48", "#f472b6", "#ffe4e6"],
    topBarGradient: "linear-gradient(90deg, #be123c 0%, #e11d48 50%, #f472b6 100%)",
    light: {
      background: "#fff9fb",
      foreground: "#2d121d",
      card: "#ffffff",
      cardForeground: "#2d121d",
      popover: "#ffffff",
      popoverForeground: "#2d121d",
      primary: "#e11d48",
      primaryForeground: "#ffffff",
      secondary: "#ffe4e6",
      secondaryForeground: "#9f1239",
      muted: "#fcecf1",
      mutedForeground: "#78495a",
      accent: "#ffe4e6",
      accentForeground: "#9f1239",
      border: "#f5d0dc",
      input: "#f5d0dc",
      ring: "#e11d48",
      sidebar: "#fff1f5",
      sidebarForeground: "#3b1625",
      sidebarPrimary: "#e11d48",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#ffe4e6",
      sidebarAccentForeground: "#9f1239",
      sidebarBorder: "#f5d0dc",
      sidebarRing: "#e11d48",
      chart1: "#e11d48",
      chart2: "#ec4899",
      chart3: "#f43f5e",
      chart4: "#be123c",
      chart5: "#db2777",
    },
    dark: {
      background: "#1c0d14",
      foreground: "#fdf2f6",
      card: "#28131d",
      cardForeground: "#fdf2f6",
      popover: "#28131d",
      popoverForeground: "#fdf2f6",
      primary: "#fb7185",
      primaryForeground: "#1c0d14",
      secondary: "#3d1b2b",
      secondaryForeground: "#fecdd3",
      muted: "#341725",
      mutedForeground: "#cfa3b5",
      accent: "#471d30",
      accentForeground: "#fecdd3",
      border: "#4d2336",
      input: "#4d2336",
      ring: "#fb7185",
      sidebar: "#160a10",
      sidebarForeground: "#fce7ef",
      sidebarPrimary: "#fb7185",
      sidebarPrimaryForeground: "#1c0d14",
      sidebarAccent: "#3b1929",
      sidebarAccentForeground: "#fecdd3",
      sidebarBorder: "#451e30",
      sidebarRing: "#fb7185",
      chart1: "#fb7185",
      chart2: "#f472b6",
      chart3: "#fda4af",
      chart4: "#e11d48",
      chart5: "#c084fc",
    },
  },
  {
    id: "holy_week_easter",
    name: "Holy Week / Semana Santa & Easter",
    subtitle: "Lenten Purple & Easter Gold",
    description: "Serene liturgical violet paired with soft Easter lily ivory and warm sunrise gold.",
    swatches: ["#7c3aed", "#eab308", "#ede9fe"],
    topBarGradient: "linear-gradient(90deg, #5b21b6 0%, #7c3aed 55%, #eab308 100%)",
    light: {
      background: "#faf8ff",
      foreground: "#1e162e",
      card: "#ffffff",
      cardForeground: "#1e162e",
      popover: "#ffffff",
      popoverForeground: "#1e162e",
      primary: "#6d28d9",
      primaryForeground: "#ffffff",
      secondary: "#ede9fe",
      secondaryForeground: "#4c1d95",
      muted: "#f2eefc",
      mutedForeground: "#5e5375",
      accent: "#fef9c3",
      accentForeground: "#5b21b6",
      border: "#e2daf5",
      input: "#e2daf5",
      ring: "#7c3aed",
      sidebar: "#f5f1ff",
      sidebarForeground: "#271c3d",
      sidebarPrimary: "#6d28d9",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#ede9fe",
      sidebarAccentForeground: "#4c1d95",
      sidebarBorder: "#e2daf5",
      sidebarRing: "#7c3aed",
      chart1: "#7c3aed",
      chart2: "#ca8a04",
      chart3: "#a78bfa",
      chart4: "#059669",
      chart5: "#6d28d9",
    },
    dark: {
      background: "#141022",
      foreground: "#f5f2fc",
      card: "#1d1730",
      cardForeground: "#f5f2fc",
      popover: "#1d1730",
      popoverForeground: "#f5f2fc",
      primary: "#a78bfa",
      primaryForeground: "#141022",
      secondary: "#2c2247",
      secondaryForeground: "#ede9fe",
      muted: "#251d3d",
      mutedForeground: "#b3a8cf",
      accent: "#33294d",
      accentForeground: "#fef08a",
      border: "#382c57",
      input: "#382c57",
      ring: "#a78bfa",
      sidebar: "#100c1c",
      sidebarForeground: "#efeafd",
      sidebarPrimary: "#a78bfa",
      sidebarPrimaryForeground: "#141022",
      sidebarAccent: "#291f42",
      sidebarAccentForeground: "#ede9fe",
      sidebarBorder: "#32274f",
      sidebarRing: "#a78bfa",
      chart1: "#a78bfa",
      chart2: "#facc15",
      chart3: "#c4b5fd",
      chart4: "#34d399",
      chart5: "#8b5cf6",
    },
  },
  {
    id: "independence_day",
    name: "Independence Day / Araw ng Kalayaan",
    subtitle: "Philippine Royal Blue, Red & Sun Gold",
    description: "Patriotic Philippine flag colors—royal blue, crimson red, and golden sun accents.",
    swatches: ["#1d4ed8", "#dc2626", "#eab308"],
    topBarGradient: "linear-gradient(90deg, #1d4ed8 0%, #eab308 50%, #dc2626 100%)",
    light: {
      background: "#f8fafd",
      foreground: "#111b33",
      card: "#ffffff",
      cardForeground: "#111b33",
      popover: "#ffffff",
      popoverForeground: "#111b33",
      primary: "#1d4ed8",
      primaryForeground: "#ffffff",
      secondary: "#dbeafe",
      secondaryForeground: "#1e3a8a",
      muted: "#edf2fa",
      mutedForeground: "#4a5975",
      accent: "#fef9c3",
      accentForeground: "#1e3a8a",
      border: "#d5e0f2",
      input: "#d5e0f2",
      ring: "#1d4ed8",
      sidebar: "#f1f6fd",
      sidebarForeground: "#162340",
      sidebarPrimary: "#1d4ed8",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#dbeafe",
      sidebarAccentForeground: "#1e3a8a",
      sidebarBorder: "#d5e0f2",
      sidebarRing: "#1d4ed8",
      chart1: "#1d4ed8",
      chart2: "#dc2626",
      chart3: "#eab308",
      chart4: "#2563eb",
      chart5: "#b91c1c",
    },
    dark: {
      background: "#0b1326",
      foreground: "#f2f6fc",
      card: "#121d38",
      cardForeground: "#f2f6fc",
      popover: "#121d38",
      popoverForeground: "#f2f6fc",
      primary: "#3b82f6",
      primaryForeground: "#ffffff",
      secondary: "#1d2e57",
      secondaryForeground: "#dbeafe",
      muted: "#182547",
      mutedForeground: "#9fb1d1",
      accent: "#24355e",
      accentForeground: "#fde047",
      border: "#253863",
      input: "#253863",
      ring: "#3b82f6",
      sidebar: "#080e1d",
      sidebarForeground: "#eaf1fc",
      sidebarPrimary: "#3b82f6",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#1b2b52",
      sidebarAccentForeground: "#dbeafe",
      sidebarBorder: "#203159",
      sidebarRing: "#3b82f6",
      chart1: "#60a5fa",
      chart2: "#f87171",
      chart3: "#facc15",
      chart4: "#3b82f6",
      chart5: "#ef4444",
    },
  },
  {
    id: "halloween",
    name: "Halloween",
    subtitle: "Pumpkin Orange & Haunted Violet",
    description: "Spooky pumpkin orange paired with eerie midnight purple and autumn tones.",
    swatches: ["#ea580c", "#7e22ce", "#1f1629"],
    topBarGradient: "linear-gradient(90deg, #581c87 0%, #ea580c 55%, #f97316 100%)",
    light: {
      background: "#fdfaf6",
      foreground: "#231712",
      card: "#ffffff",
      cardForeground: "#231712",
      popover: "#ffffff",
      popoverForeground: "#231712",
      primary: "#ea580c",
      primaryForeground: "#ffffff",
      secondary: "#ffedd5",
      secondaryForeground: "#9a3412",
      muted: "#f5ede4",
      mutedForeground: "#6b5447",
      accent: "#f3e8ff",
      accentForeground: "#6b21a8",
      border: "#ebd9c8",
      input: "#ebd9c8",
      ring: "#ea580c",
      sidebar: "#faf2ea",
      sidebarForeground: "#2b1c15",
      sidebarPrimary: "#ea580c",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#ffedd5",
      sidebarAccentForeground: "#9a3412",
      sidebarBorder: "#ebd9c8",
      sidebarRing: "#ea580c",
      chart1: "#ea580c",
      chart2: "#9333ea",
      chart3: "#f59e0b",
      chart4: "#c2410c",
      chart5: "#6b21a8",
    },
    dark: {
      background: "#130e1a",
      foreground: "#faf5f0",
      card: "#1d1526",
      cardForeground: "#faf5f0",
      popover: "#1d1526",
      popoverForeground: "#faf5f0",
      primary: "#f97316",
      primaryForeground: "#130e1a",
      secondary: "#2d1f3b",
      secondaryForeground: "#fed7aa",
      muted: "#261b33",
      mutedForeground: "#b8a8c7",
      accent: "#38244a",
      accentForeground: "#fdba74",
      border: "#3b284d",
      input: "#3b284d",
      ring: "#f97316",
      sidebar: "#0f0a14",
      sidebarForeground: "#f5ede6",
      sidebarPrimary: "#f97316",
      sidebarPrimaryForeground: "#130e1a",
      sidebarAccent: "#2b1d38",
      sidebarAccentForeground: "#fdba74",
      sidebarBorder: "#342345",
      sidebarRing: "#f97316",
      chart1: "#fb923c",
      chart2: "#c084fc",
      chart3: "#fbbf24",
      chart4: "#ea580c",
      chart5: "#a855f7",
    },
  },
  {
    id: "christmas",
    name: "Christmas",
    subtitle: "Pine Evergreen & Holly Red",
    description: "Cozy evergreen pine and festive berry red with gentle falling snowflakes.",
    swatches: ["#15803d", "#dc2626", "#f59e0b"],
    topBarGradient: "linear-gradient(90deg, #15803d 0%, #dc2626 50%, #eab308 100%)",
    light: {
      background: "#f8fcf9",
      foreground: "#112418",
      card: "#ffffff",
      cardForeground: "#112418",
      popover: "#ffffff",
      popoverForeground: "#112418",
      primary: "#15803d",
      primaryForeground: "#ffffff",
      secondary: "#dcfce7",
      secondaryForeground: "#14532d",
      muted: "#ecf5ef",
      mutedForeground: "#496352",
      accent: "#fee2e2",
      accentForeground: "#991b1b",
      border: "#d1e6d8",
      input: "#d1e6d8",
      ring: "#15803d",
      sidebar: "#f0f9f3",
      sidebarForeground: "#162e1f",
      sidebarPrimary: "#15803d",
      sidebarPrimaryForeground: "#ffffff",
      sidebarAccent: "#dcfce7",
      sidebarAccentForeground: "#14532d",
      sidebarBorder: "#d1e6d8",
      sidebarRing: "#15803d",
      chart1: "#15803d",
      chart2: "#dc2626",
      chart3: "#d97706",
      chart4: "#16a34a",
      chart5: "#b91c1c",
    },
    dark: {
      background: "#0a1710",
      foreground: "#f0faf3",
      card: "#112419",
      cardForeground: "#f0faf3",
      popover: "#112419",
      popoverForeground: "#f0faf3",
      primary: "#22c55e",
      primaryForeground: "#07140c",
      secondary: "#193625",
      secondaryForeground: "#bbf7d0",
      muted: "#152e20",
      mutedForeground: "#9abaa6",
      accent: "#3b1a1c",
      accentForeground: "#fecaca",
      border: "#224531",
      input: "#224531",
      ring: "#22c55e",
      sidebar: "#07120c",
      sidebarForeground: "#e8f7ed",
      sidebarPrimary: "#22c55e",
      sidebarPrimaryForeground: "#07140c",
      sidebarAccent: "#183323",
      sidebarAccentForeground: "#bbf7d0",
      sidebarBorder: "#1e3d2b",
      sidebarRing: "#22c55e",
      chart1: "#4ade80",
      chart2: "#f87171",
      chart3: "#fbbf24",
      chart4: "#22c55e",
      chart5: "#ef4444",
    },
  },
];

export function getSeasonalThemeConfig(id: SeasonalThemeId): SeasonalThemeConfig | null {
  if (id === "none") return null;
  return SEASONAL_THEMES.find((t) => t.id === id) ?? null;
}

function paletteToCssVars(p: SeasonalThemePalette): string {
  return `
  --background: ${p.background};
  --foreground: ${p.foreground};
  --card: ${p.card};
  --card-foreground: ${p.cardForeground};
  --popover: ${p.popover};
  --popover-foreground: ${p.popoverForeground};
  --primary: ${p.primary};
  --primary-foreground: ${p.primaryForeground};
  --secondary: ${p.secondary};
  --secondary-foreground: ${p.secondaryForeground};
  --muted: ${p.muted};
  --muted-foreground: ${p.mutedForeground};
  --accent: ${p.accent};
  --accent-foreground: ${p.accentForeground};
  --border: ${p.border};
  --input: ${p.input};
  --ring: ${p.ring};
  --sidebar: ${p.sidebar};
  --sidebar-foreground: ${p.sidebarForeground};
  --sidebar-primary: ${p.sidebarPrimary};
  --sidebar-primary-foreground: ${p.sidebarPrimaryForeground};
  --sidebar-accent: ${p.sidebarAccent};
  --sidebar-accent-foreground: ${p.sidebarAccentForeground};
  --sidebar-border: ${p.sidebarBorder};
  --sidebar-ring: ${p.sidebarRing};
  --chart-1: ${p.chart1};
  --chart-2: ${p.chart2};
  --chart-3: ${p.chart3};
  --chart-4: ${p.chart4};
  --chart-5: ${p.chart5};`;
}

export function buildSeasonalThemeCss(themeId: SeasonalThemeId): string {
  const theme = getSeasonalThemeConfig(themeId);
  if (!theme) return "";
  return `
html:root {${paletteToCssVars(theme.light)}
}
html.dark {${paletteToCssVars(theme.dark)}
}`;
}
