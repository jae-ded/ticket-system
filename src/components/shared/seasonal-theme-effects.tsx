"use client";

import { getSeasonalThemeConfig, type SeasonalThemeId } from "@/lib/seasonal-themes";

interface ParticleSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  variant: number;
}

// Deterministic particle layout (SSR-safe, no hydration mismatch)
const PARTICLES: ParticleSpec[] = [
  { left: "7%", size: 12, duration: "14s", delay: "0s", opacity: 0.2, variant: 0 },
  { left: "19%", size: 15, duration: "17s", delay: "-5s", opacity: 0.16, variant: 1 },
  { left: "32%", size: 11, duration: "15s", delay: "-9s", opacity: 0.19, variant: 2 },
  { left: "46%", size: 14, duration: "19s", delay: "-2s", opacity: 0.15, variant: 0 },
  { left: "59%", size: 12, duration: "16s", delay: "-11s", opacity: 0.18, variant: 1 },
  { left: "73%", size: 15, duration: "18s", delay: "-6s", opacity: 0.16, variant: 2 },
  { left: "86%", size: 11, duration: "13s", delay: "-3s", opacity: 0.2, variant: 0 },
  { left: "94%", size: 13, duration: "16s", delay: "-8s", opacity: 0.17, variant: 1 },
];

const THEME_ATMOSPHERE: Record<
  Exclude<SeasonalThemeId, "none">,
  {
    symbols: [string, string, string];
    colorClass: string;
    direction: "fall" | "rise";
    ambientGlowLight: string;
    ambientGlowDark: string;
  }
> = {
  new_year: {
    symbols: ["✦", "✧", "⋆"],
    colorClass: "text-amber-500 dark:text-amber-300",
    direction: "rise",
    ambientGlowLight:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(234,179,8,0.12), transparent 70%)",
    ambientGlowDark:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(245,158,11,0.14), transparent 70%)",
  },
  lunar_new_year: {
    symbols: ["❀", "✦", "❖"],
    colorClass: "text-red-500 dark:text-amber-400",
    direction: "rise",
    ambientGlowLight:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(220,38,38,0.1), transparent 70%)",
    ambientGlowDark:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(239,68,68,0.14), transparent 70%)",
  },
  valentines: {
    symbols: ["♥", "♡", "✿"],
    colorClass: "text-rose-500 dark:text-rose-400",
    direction: "rise",
    ambientGlowLight:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(225,29,72,0.1), transparent 70%)",
    ambientGlowDark:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(251,113,133,0.13), transparent 70%)",
  },
  holy_week_easter: {
    symbols: ["✿", "✦", "❀"],
    colorClass: "text-violet-500 dark:text-amber-300",
    direction: "fall",
    ambientGlowLight:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(124,58,237,0.1), transparent 70%)",
    ambientGlowDark:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(167,139,250,0.13), transparent 70%)",
  },
  independence_day: {
    symbols: ["★", "✦", "✧"],
    colorClass: "text-amber-500 dark:text-yellow-400",
    direction: "rise",
    ambientGlowLight:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(29,78,216,0.1), transparent 70%)",
    ambientGlowDark:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(59,130,246,0.14), transparent 70%)",
  },
  halloween: {
    symbols: ["✦", "☾", "🍂"],
    colorClass: "text-orange-500 dark:text-orange-400",
    direction: "fall",
    ambientGlowLight:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(234,88,12,0.1), transparent 70%)",
    ambientGlowDark:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(147,51,234,0.18), transparent 70%)",
  },
  christmas: {
    symbols: ["❄", "❅", "✻"],
    colorClass: "text-sky-500 dark:text-sky-200",
    direction: "fall",
    ambientGlowLight:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(21,128,61,0.1), transparent 70%)",
    ambientGlowDark:
      "radial-gradient(ellipse 65% 28% at 50% 0%, rgba(34,197,94,0.12), transparent 70%)",
  },
};

// Deterministic New Year firework bursts around the viewport sky
const NEW_YEAR_FIREWORKS: {
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  primary: string;
  secondary: string;
}[] = [
  { left: "12%", top: "10%", size: 58, duration: "4.6s", delay: "0s", primary: "#f59e0b", secondary: "#fde047" },
  { left: "84%", top: "12%", size: 64, duration: "5.2s", delay: "-1.4s", primary: "#3b82f6", secondary: "#facc15" },
  { left: "48%", top: "7%", size: 52, duration: "4.8s", delay: "-2.7s", primary: "#eab308", secondary: "#fb7185" },
  { left: "26%", top: "24%", size: 46, duration: "5.6s", delay: "-3.5s", primary: "#a855f7", secondary: "#fde047" },
  { left: "72%", top: "28%", size: 54, duration: "4.4s", delay: "-0.8s", primary: "#f97316", secondary: "#facc15" },
  { left: "90%", top: "48%", size: 48, duration: "5.4s", delay: "-2.1s", primary: "#38bdf8", secondary: "#fde047" },
];

// 12 radial rays for each firework SVG burst
const FIREWORK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export function SeasonalThemeEffects({ theme }: { theme?: SeasonalThemeId }) {
  if (!theme || theme === "none") return null;

  const config = getSeasonalThemeConfig(theme);
  if (!config) return null;

  const atmosphere = THEME_ATMOSPHERE[config.id];

  return (
    <>
      {/* Subtle festive top accent strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]"
        style={{ background: config.topBarGradient }}
      />

      {/* Soft ambient top radial wash (Light & Dark calibrated) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 dark:hidden"
        style={{ background: atmosphere.ambientGlowLight }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden dark:block"
        style={{ background: atmosphere.ambientGlowDark }}
      />

      {/* Celebratory animated fireworks for New Year's Day */}
      {config.id === "new_year" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
        >
          {NEW_YEAR_FIREWORKS.map((fw, idx) => (
            <svg
              key={idx}
              viewBox="0 0 64 64"
              className="seasonal-firework select-none"
              style={{
                left: fw.left,
                top: fw.top,
                width: `${fw.size}px`,
                height: `${fw.size}px`,
                animationDuration: fw.duration,
                animationDelay: fw.delay,
              }}
            >
              {FIREWORK_ANGLES.map((angle, rayIdx) => (
                <g key={angle} transform={`rotate(${angle} 32 32)`}>
                  <line
                    x1="32"
                    y1="22"
                    x2="32"
                    y2={rayIdx % 2 === 0 ? "8" : "13"}
                    stroke={rayIdx % 2 === 0 ? fw.primary : fw.secondary}
                    strokeWidth={rayIdx % 2 === 0 ? "2" : "1.5"}
                    strokeLinecap="round"
                  />
                  <circle
                    cx="32"
                    cy={rayIdx % 2 === 0 ? "5.5" : "10.5"}
                    r={rayIdx % 2 === 0 ? "1.8" : "1.2"}
                    fill={rayIdx % 2 === 0 ? fw.secondary : fw.primary}
                  />
                </g>
              ))}
              <circle cx="32" cy="32" r="3" fill={fw.secondary} opacity="0.85" />
            </svg>
          ))}
        </div>
      )}

      {/* Non-intrusive varied seasonal particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
      >
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`seasonal-particle select-none ${
              atmosphere.direction === "fall" ? "seasonal-fall" : "seasonal-rise"
            } ${atmosphere.colorClass}`}
            style={{
              left: p.left,
              fontSize: `${p.size}px`,
              opacity: config.id === "independence_day" ? Math.min(p.opacity + 0.12, 0.36) : p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          >
            {config.id === "independence_day" ? (
              <svg
                viewBox="0 0 24 15"
                style={{ width: `${Math.round(p.size * 1.45)}px`, height: `${Math.round(p.size * 0.9)}px` }}
                className="drop-shadow-2xs"
              >
                <rect x="0" y="0" width="24" height="7.5" fill="#0038a8" />
                <rect x="0" y="7.5" width="24" height="7.5" fill="#ce1126" />
                <polygon points="0,0 10.5,7.5 0,15" fill="#ffffff" />
                <circle cx="4" cy="7.5" r="2" fill="#fcd116" />
                <circle cx="1.8" cy="2.7" r="0.8" fill="#fcd116" />
                <circle cx="1.8" cy="12.3" r="0.8" fill="#fcd116" />
                <circle cx="8.3" cy="7.5" r="0.8" fill="#fcd116" />
              </svg>
            ) : (
              atmosphere.symbols[p.variant]
            )}
          </span>
        ))}
      </div>
    </>
  );
}
