"use client";

import { useBranding } from "@/components/shared/branding-provider";

const CHRISTMAS_BULBS = [
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#38bdf8",
  "#ec4899",
  "#f59e0b",
  "#22c55e",
  "#ef4444",
  "#38bdf8",
];

/**
 * Festive hat/topper perched on top of avatars and brand logos.
 * Each of the 7 themes has its own tailored, light/dark-compatible SVG emblem.
 */
export function SeasonalAvatarHat({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const { seasonal_theme } = useBranding();
  if (!seasonal_theme || seasonal_theme === "none") return null;

  const sizeClass =
    size === "sm"
      ? "size-5 -top-2.5 -left-1"
      : "size-6 -top-3 -left-1.5";

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 select-none drop-shadow-sm ${sizeClass} ${className}`}
    >
      {seasonal_theme === "christmas" && (
        <svg viewBox="0 0 32 32" fill="none" className="size-full -rotate-12">
          <defs>
            <linearGradient id="santa-red" x1="5" y1="7" x2="24" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
          </defs>
          <path
            d="M5 23C6.5 12.8 13.5 5.8 22.2 6.8C25.8 7.2 27.6 10.4 27.6 13.5C24.5 12.1 21.4 13.4 20.5 16.5L23.5 23H5Z"
            fill="url(#santa-red)"
            stroke="#7f1d1d"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 18C11 13.2 14.8 9.8 19.5 9.4"
            stroke="#fca5a5"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.65"
          />
          <circle cx="27.4" cy="14.4" r="3.3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.9" />
          <rect
            x="3.5"
            y="21.4"
            width="21.5"
            height="5.4"
            rx="2.7"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="0.9"
          />
        </svg>
      )}

      {seasonal_theme === "new_year" && (
        <svg viewBox="0 0 32 32" fill="none" className="size-full -rotate-12">
          <defs>
            <linearGradient id="ny-cone" x1="15" y1="5" x2="15" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          <path
            d="M15.5 5.2L25 25H6L15.5 5.2Z"
            fill="url(#ny-cone)"
            stroke="#f59e0b"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M11 14.8L20 14.8" stroke="#facc15" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M8.6 20.2L22.4 20.2" stroke="#fde047" strokeWidth="2.1" strokeLinecap="round" />
          <path
            d="M15.5 1.2L17 4.2L20.2 5L17.5 6.9L18 10L15.5 8.3L13 10L13.5 6.9L10.8 5L14 4.2L15.5 1.2Z"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="0.65"
          />
        </svg>
      )}

      {seasonal_theme === "lunar_new_year" && (
        <svg viewBox="0 0 32 32" fill="none" className="size-full -rotate-6">
          <defs>
            <radialGradient id="cny-lantern" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="65%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#991b1b" />
            </radialGradient>
          </defs>
          <line x1="16" y1="2" x2="16" y2="6.8" stroke="#f59e0b" strokeWidth="1.8" />
          <rect x="11.2" y="6.2" width="9.6" height="2.8" rx="1" fill="#f59e0b" />
          <ellipse
            cx="16"
            cy="15.5"
            rx="8.8"
            ry="7.2"
            fill="url(#cny-lantern)"
            stroke="#f59e0b"
            strokeWidth="1.2"
          />
          <path d="M12.2 8.8C10.5 13 10.5 18 12.2 22.2" stroke="#fde047" strokeWidth="1" />
          <path d="M19.8 8.8C21.5 13 21.5 18 19.8 22.2" stroke="#fde047" strokeWidth="1" />
          <rect x="11.8" y="22.2" width="8.4" height="2.6" rx="1" fill="#f59e0b" />
          <path d="M16 24.8V30" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}

      {seasonal_theme === "valentines" && (
        <svg viewBox="0 0 32 32" fill="none" className="size-full -rotate-12">
          <defs>
            <linearGradient id="val-heart" x1="5" y1="7" x2="24" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#be123c" />
            </linearGradient>
          </defs>
          <path
            d="M14.5 25C14.5 25 4.8 19 4.8 12.2C4.8 9 7.3 6.8 10.2 6.8C12.1 6.8 13.7 7.8 14.5 9.4C15.3 7.8 16.9 6.8 18.8 6.8C21.7 6.8 24.2 9 24.2 12.2C24.2 19 14.5 25 14.5 25Z"
            fill="url(#val-heart)"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <path
            d="M24.6 14.6C24.6 14.6 20.4 12 20.4 9.1C20.4 7.7 21.5 6.8 22.7 6.8C23.5 6.8 24.2 7.2 24.6 8C25 7.2 25.7 6.8 26.5 6.8C27.7 6.8 28.8 7.7 28.8 9.1C28.8 12 24.6 14.6 24.6 14.6Z"
            fill="#f472b6"
            stroke="#ffffff"
            strokeWidth="0.9"
          />
        </svg>
      )}

      {seasonal_theme === "holy_week_easter" && (
        <svg viewBox="0 0 32 32" fill="none" className="size-full -rotate-6">
          <ellipse
            cx="11.4"
            cy="14.5"
            rx="3.9"
            ry="10.6"
            transform="rotate(-12 11.4 14.5)"
            fill="#ffffff"
            stroke="#8b5cf6"
            strokeWidth="1.2"
          />
          <ellipse
            cx="11.4"
            cy="15.2"
            rx="1.8"
            ry="6.6"
            transform="rotate(-12 11.4 15.2)"
            fill="#ddd6fe"
          />
          <ellipse
            cx="20.6"
            cy="14.5"
            rx="3.9"
            ry="10.6"
            transform="rotate(14 20.6 14.5)"
            fill="#ffffff"
            stroke="#8b5cf6"
            strokeWidth="1.2"
          />
          <ellipse
            cx="20.6"
            cy="15.2"
            rx="1.8"
            ry="6.6"
            transform="rotate(14 20.6 15.2)"
            fill="#fde68a"
          />
        </svg>
      )}

      {seasonal_theme === "independence_day" && (
        <svg viewBox="0 0 32 32" fill="none" className="size-full -rotate-12">
          {/* Golden Flagpole */}
          <line x1="5" y1="5" x2="5" y2="29" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="5" cy="4.2" r="1.8" fill="#facc15" stroke="#b45309" strokeWidth="0.6" />
          {/* Waving Philippine Flag */}
          <g>
            {/* Top Royal Blue Stripe */}
            <path d="M6.2 6.5 Q13 4.8 19.5 6.8 T29 6.5 L29 14.5 Q22.5 14.8 16 13.8 T6.2 14.5 Z" fill="#0038a8" />
            {/* Bottom Crimson Red Stripe */}
            <path d="M6.2 14.5 Q13 13.5 19.5 14.8 T29 14.5 L29 22.2 Q22.5 22.8 16 21.5 T6.2 22.2 Z" fill="#ce1126" />
            {/* White Hoist Triangle */}
            <path d="M6.2 6.5 L16.2 14.35 L6.2 22.2 Z" fill="#ffffff" />
            {/* Flag Outline for Light Mode Crispness */}
            <path
              d="M6.2 6.5 Q13 4.8 19.5 6.8 T29 6.5 L29 22.2 Q22.5 22.8 16 21.5 T6.2 22.2 Z"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="0.6"
              opacity="0.55"
            />
            {/* 8-Ray Golden Sun */}
            <circle cx="10.2" cy="14.35" r="2.1" fill="#fcd116" />
            {/* 3 Golden Stars */}
            <circle cx="7.9" cy="9.4" r="0.85" fill="#fcd116" />
            <circle cx="7.9" cy="19.3" r="0.85" fill="#fcd116" />
            <circle cx="14.1" cy="14.35" r="0.85" fill="#fcd116" />
          </g>
        </svg>
      )}

      {seasonal_theme === "halloween" && (
        <svg viewBox="0 0 32 32" fill="none" className="size-full -rotate-12">
          <defs>
            <linearGradient id="witch-hat" x1="16" y1="5" x2="16" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="24.6" rx="13.6" ry="3.7" fill="#1e1b4b" stroke="#9333ea" strokeWidth="1" />
          <path
            d="M8.4 23.6L14.5 5.2C15 3.8 17.2 4 18 5.8L23.6 23.6H8.4Z"
            fill="url(#witch-hat)"
            stroke="#9333ea"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M9.6 19.4H22.4L23.2 22.8H8.8L9.6 19.4Z" fill="#f97316" />
          <rect
            x="13.8"
            y="19.1"
            width="4.4"
            height="3.8"
            rx="0.7"
            fill="#facc15"
            stroke="#9a3412"
            strokeWidth="0.75"
          />
        </svg>
      )}
    </span>
  );
}

/**
 * Unique, bespoke decorative divider for each seasonal theme (placed below the sidebar search bar).
 * Each holiday uses its own distinct visual artwork rather than repeating the same lights.
 */
export function SeasonalSidebarGarland() {
  const { seasonal_theme } = useBranding();
  if (!seasonal_theme || seasonal_theme === "none") return null;

  // 1. CHRISTMAS — Twinkling colorful string lights on a draped pine wire
  if (seasonal_theme === "christmas") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-px mb-1 h-6 w-full overflow-hidden select-none px-1.5"
      >
        <svg
          viewBox="0 0 240 22"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-0 h-3.5 w-full text-emerald-700/45 dark:text-emerald-300/30"
        >
          <path
            d="M 0 2 Q 30 10 60 3 T 120 3 T 180 3 T 240 2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
        <div className="relative flex h-full w-full items-start justify-between px-1 pt-1">
          {CHRISTMAS_BULBS.map((color, idx) => (
            <span
              key={idx}
              className="seasonal-twinkle flex flex-col items-center"
              style={{ animationDelay: `${(idx % 4) * 0.45}s` }}
            >
              <span className="h-[3px] w-[4px] rounded-t-[1px] bg-emerald-800/70 dark:bg-emerald-200/50" />
              <span
                className="relative h-2.5 w-2 rounded-b-full rounded-t-[3px]"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 1px 7px 1px ${color}bb`,
                }}
              >
                <span className="absolute left-[2px] top-[2px] h-1 w-[2px] rounded-full bg-white/75" />
              </span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  // 2. NEW YEAR'S DAY — Midnight champagne starburst fireworks & confetti ribbon
  if (seasonal_theme === "new_year") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-px mb-1 h-7 w-full overflow-hidden select-none"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/10 via-amber-400/15 to-blue-950/10 dark:from-blue-900/25 dark:via-amber-500/20 dark:to-blue-900/25" />
        <svg viewBox="0 0 240 28" preserveAspectRatio="none" className="relative size-full">
          {/* Champagne shimmer arc */}
          <path
            d="M0 14 Q60 4 120 14 T240 14"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1"
            strokeDasharray="3 4"
            opacity="0.55"
          />
          {/* Left Gold Firework Burst */}
          <g className="seasonal-burst" style={{ animationDelay: "0s" }} stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round">
            <line x1="36" y1="6" x2="36" y2="22" />
            <line x1="28" y1="14" x2="44" y2="14" />
            <line x1="30.5" y1="8.5" x2="41.5" y2="19.5" />
            <line x1="41.5" y1="8.5" x2="30.5" y2="19.5" />
            <circle cx="36" cy="14" r="2" fill="#fde047" stroke="none" />
          </g>
          {/* Center Diamond Starburst */}
          <g className="seasonal-burst" style={{ animationDelay: "0.9s" }}>
            <path
              d="M120 4L122.4 11.6L130 14L122.4 16.4L120 24L117.6 16.4L110 14L117.6 11.6Z"
              fill="#eab308"
              opacity="0.9"
            />
            <circle cx="96" cy="9" r="1.5" fill="#3b82f6" />
            <circle cx="144" cy="19" r="1.5" fill="#f59e0b" />
          </g>
          {/* Right Blue/Gold Firework Burst */}
          <g className="seasonal-burst" style={{ animationDelay: "1.6s" }} stroke="#3b82f6" strokeWidth="1.2" strokeLinecap="round">
            <line x1="202" y1="7" x2="202" y2="21" />
            <line x1="195" y1="14" x2="209" y2="14" />
            <line x1="197" y1="9" x2="207" y2="19" />
            <line x1="207" y1="9" x2="197" y2="19" />
            <circle cx="202" cy="14" r="2" fill="#facc15" stroke="none" />
          </g>
          {/* Floating confetti specks */}
          <rect x="68" y="16" width="4" height="2" rx="1" transform="rotate(-20 68 16)" fill="#f59e0b" opacity="0.8" />
          <rect x="168" y="8" width="4" height="2" rx="1" transform="rotate(24 168 8)" fill="#eab308" opacity="0.85" />
        </svg>
      </div>
    );
  }

  // 3. CHINESE / LUNAR NEW YEAR — Golden cloud wave & 3 swaying red silk palace lanterns
  if (seasonal_theme === "lunar_new_year") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-px mb-1 h-8 w-full overflow-hidden select-none"
      >
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-red-700/60 via-amber-400 to-red-700/60" />
        <svg viewBox="0 0 240 32" preserveAspectRatio="none" className="relative size-full">
          {/* Auspicious golden wave cord */}
          <path
            d="M0 3 C30 9, 50 9, 80 3 C110 9, 130 9, 160 3 C190 9, 210 9, 240 3"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1.3"
            opacity="0.75"
          />
          {/* 3 Detailed Swaying Palace Lanterns */}
          {[42, 120, 198].map((cx, i) => (
            <g
              key={cx}
              className="seasonal-sway"
              style={{ transformOrigin: `${cx}px 4px`, animationDelay: `${i * 0.6}s` }}
            >
              <line x1={cx} y1="4" x2={cx} y2="8" stroke="#f59e0b" strokeWidth="1.2" />
              <rect x={cx - 4} y="7.5" width="8" height="2" rx="0.8" fill="#f59e0b" />
              <ellipse cx={cx} cy="15.5" rx="7.5" ry="6.2" fill="#dc2626" stroke="#f59e0b" strokeWidth="1" />
              <path d={`M${cx - 2.5} 9.6 Q${cx - 4.5} 15.5 ${cx - 2.5} 21.4`} fill="none" stroke="#fde047" strokeWidth="0.75" />
              <path d={`M${cx + 2.5} 9.6 Q${cx + 4.5} 15.5 ${cx + 2.5} 21.4`} fill="none" stroke="#fde047" strokeWidth="0.75" />
              <rect x={cx - 3.5} y="21.4" width="7" height="1.8" rx="0.7" fill="#f59e0b" />
              <line x1={cx} y1="23.2" x2={cx} y2="29" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
          {/* Lucky gold coins / knots between lanterns */}
          <circle cx="81" cy="11" r="2.2" fill="none" stroke="#f59e0b" strokeWidth="1.2" opacity="0.7" />
          <circle cx="159" cy="11" r="2.2" fill="none" stroke="#f59e0b" strokeWidth="1.2" opacity="0.7" />
        </svg>
      </div>
    );
  }

  // 4. VALENTINE'S DAY — Flowing silk rose ribbon with blooming hearts & petals
  if (seasonal_theme === "valentines") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-px mb-1 h-7 w-full overflow-hidden select-none"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-rose-500/5 via-pink-400/15 to-rose-500/5 dark:from-rose-950/30 dark:via-rose-500/15 dark:to-rose-950/30" />
        <svg viewBox="0 0 240 28" preserveAspectRatio="none" className="relative size-full">
          {/* Flowing silk ribbon wave */}
          <path
            d="M0 16 C40 4, 80 24, 120 14 C160 4, 200 24, 240 12"
            fill="none"
            stroke="#fb7185"
            strokeWidth="1.4"
            opacity="0.65"
          />
          <path
            d="M0 19 C45 9, 85 26, 120 17 C155 8, 195 25, 240 15"
            fill="none"
            stroke="#f472b6"
            strokeWidth="0.8"
            opacity="0.5"
          />
          {/* Center Focal Double Heart */}
          <g className="seasonal-burst" style={{ transformOrigin: "120px 14px" }}>
            <path
              d="M120 21C120 21 112 16.2 112 11.2C112 8.8 113.9 7 116.2 7C117.7 7 119.2 7.9 120 9.3C120.8 7.9 122.3 7 123.8 7C126.1 7 128 8.8 128 11.2C128 16.2 120 21 120 21Z"
              fill="#e11d48"
            />
          </g>
          {/* Side Mini Hearts & Petals */}
          <path
            d="M52 16C52 16 47.5 13.2 47.5 10.4C47.5 9.1 48.5 8 49.9 8C50.8 8 51.6 8.5 52 9.3C52.4 8.5 53.2 8 54.1 8C55.5 8 56.5 9.1 56.5 10.4C56.5 13.2 52 16 52 16Z"
            fill="#f472b6"
            className="seasonal-twinkle"
          />
          <path
            d="M188 18C188 18 183.5 15.2 183.5 12.4C183.5 11.1 184.5 10 185.9 10C186.8 10 187.6 10.5 188 11.3C188.4 10.5 189.2 10 190.1 10C191.5 10 192.5 11.1 192.5 12.4C192.5 15.2 188 18 188 18Z"
            fill="#fb7185"
            className="seasonal-twinkle"
            style={{ animationDelay: "0.8s" }}
          />
          <circle cx="86" cy="18" r="1.5" fill="#fda4af" />
          <circle cx="154" cy="9" r="1.5" fill="#f9a8d4" />
        </svg>
      </div>
    );
  }

  // 5. HOLY WEEK / SEMANA SANTA & EASTER — Botanical lily vine & sunrise golden rays
  if (seasonal_theme === "holy_week_easter") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-px mb-1 h-7 w-full overflow-hidden select-none"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-amber-300/15 to-violet-500/5 dark:from-violet-900/20 dark:via-amber-400/15 dark:to-violet-900/20" />
        <svg viewBox="0 0 240 28" preserveAspectRatio="none" className="relative size-full">
          {/* Botanical stem vine */}
          <path
            d="M8 18 Q64 8 120 15 T232 14"
            fill="none"
            stroke="#8b5cf6"
            strokeWidth="1.2"
            opacity="0.55"
          />
          {/* Olive / Spring Leaves */}
          <ellipse cx="44" cy="13" rx="6" ry="2.4" transform="rotate(-18 44 13)" fill="#10b981" opacity="0.65" />
          <ellipse cx="78" cy="17" rx="5.5" ry="2.2" transform="rotate(15 78 17)" fill="#34d399" opacity="0.6" />
          <ellipse cx="162" cy="12" rx="5.5" ry="2.2" transform="rotate(-15 162 12)" fill="#34d399" opacity="0.6" />
          <ellipse cx="196" cy="17" rx="6" ry="2.4" transform="rotate(18 196 17)" fill="#10b981" opacity="0.65" />
          {/* Center Golden Sunrise Lily Emblem */}
          <g className="seasonal-burst" style={{ transformOrigin: "120px 14px" }}>
            <circle cx="120" cy="14" r="5.2" fill="#facc15" opacity="0.28" />
            <path
              d="M120 6L121.8 12.2L128 14L121.8 15.8L120 22L118.2 15.8L112 14L118.2 12.2Z"
              fill="#eab308"
            />
            <circle cx="120" cy="14" r="2" fill="#ffffff" />
          </g>
          {/* Lavender Blossoms */}
          <circle cx="28" cy="16" r="2.6" fill="#a78bfa" opacity="0.85" />
          <circle cx="212" cy="15" r="2.6" fill="#c084fc" opacity="0.85" />
        </svg>
      </div>
    );
  }

  // 6. INDEPENDENCE DAY / ARAW NG KALAYAAN — Festive row of swaying Philippine Flags
  if (seasonal_theme === "independence_day") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-px mb-1 h-8 w-full overflow-hidden select-none px-1"
      >
        <svg viewBox="0 0 240 32" preserveAspectRatio="none" className="relative size-full">
          {/* Draped golden bunting cord */}
          <path
            d="M0 3 Q60 9 120 3 T240 3"
            fill="none"
            stroke="#eab308"
            strokeWidth="1.3"
            opacity="0.75"
          />
          {/* 5 Miniature Philippine Flags hanging along the cord */}
          {[22, 66, 110, 154, 198].map((x, idx) => (
            <g
              key={x}
              className="seasonal-sway"
              style={{ transformOrigin: `${x + 12}px 5px`, animationDelay: `${idx * 0.45}s` }}
            >
              {/* Hanging string */}
              <line x1={x + 12} y1="4.5" x2={x + 12} y2="7.5" stroke="#eab308" strokeWidth="1" />
              {/* Flag container (24 x 15) */}
              <rect x={x} y="7.5" width="24" height="7.5" fill="#0038a8" />
              <rect x={x} y="15" width="24" height="7.5" fill="#ce1126" />
              <polygon points={`${x},7.5 ${x + 10.5},15 ${x},22.5`} fill="#ffffff" />
              {/* Crisp border for light/dark contrast */}
              <rect
                x={x}
                y="7.5"
                width="24"
                height="15"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="0.6"
                opacity="0.65"
              />
              {/* 8-Ray Golden Sun */}
              <circle cx={x + 4} cy="15" r="2" fill="#fcd116" />
              {/* 3 Golden Stars */}
              <circle cx={x + 1.8} cy="10.2" r="0.8" fill="#fcd116" />
              <circle cx={x + 1.8} cy="19.8" r="0.8" fill="#fcd116" />
              <circle cx={x + 8.3} cy="15" r="0.8" fill="#fcd116" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // 7. HALLOWEEN — Corner spiderwebs, dangling spider, crescent moon & spooky bat silhouette
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative -mt-px mb-1 h-8 w-full overflow-hidden select-none"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/10 via-orange-500/10 to-purple-900/10 dark:from-purple-950/40 dark:via-orange-500/15 dark:to-purple-950/40" />
      <svg viewBox="0 0 240 32" preserveAspectRatio="none" className="relative size-full">
        {/* Left Corner Spiderweb */}
        <g stroke="#9333ea" strokeWidth="0.8" opacity="0.55" fill="none">
          <line x1="0" y1="0" x2="36" y2="0" />
          <line x1="0" y1="0" x2="28" y2="16" />
          <line x1="0" y1="0" x2="14" y2="28" />
          <path d="M12 0 Q10 6 5 10" />
          <path d="M22 0 Q18 11 9 18" />
          <path d="M32 0 Q26 15 13 25" />
        </g>
        {/* Right Corner Spiderweb */}
        <g stroke="#9333ea" strokeWidth="0.8" opacity="0.55" fill="none">
          <line x1="240" y1="0" x2="204" y2="0" />
          <line x1="240" y1="0" x2="212" y2="16" />
          <line x1="240" y1="0" x2="226" y2="28" />
          <path d="M228 0 Q230 6 235 10" />
          <path d="M218 0 Q222 11 231 18" />
        </g>
        {/* Dangling Mini Spider */}
        <g className="seasonal-sway" style={{ transformOrigin: "48px 0px" }}>
          <line x1="48" y1="0" x2="48" y2="16" stroke="#a855f7" strokeWidth="0.8" opacity="0.7" />
          <circle cx="48" cy="18" r="2.6" fill="#2e1065" stroke="#f97316" strokeWidth="0.7" />
          <path d="M44 17L46 18M44 20L46 19M52 17L50 18M52 20L50 19" stroke="#581c87" strokeWidth="0.9" />
        </g>
        {/* Glowing Crescent Moon + Tiny Bat Silhouette */}
        <path
          d="M124 7A8 8 0 1 0 124 23A6 6 0 1 1 124 7Z"
          fill="#f97316"
          opacity="0.85"
          className="seasonal-twinkle"
        />
        <path
          d="M168 15C165 11 160 11 158 14C161 14 162 16 164 17C166 16 167 14 170 14C173 14 174 16 176 17C178 16 179 14 182 14C180 11 175 11 172 15L170 13Z"
          fill="#7e22ce"
          opacity="0.85"
        />
        {/* Glowing Pumpkin Eyes */}
        <g className="seasonal-burst" style={{ transformOrigin: "86px 16px" }}>
          <polygon points="81,18 85,18 83,14" fill="#f97316" />
          <polygon points="88,18 92,18 90,14" fill="#f97316" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Google-Doodle-style festive decoration wrapping around the Brand Title & Subtitle.
 * Each of the 7 seasonal themes has its own unique artwork (including a coiling Dragon for Lunar New Year).
 */
export function SeasonalBrandTitleFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const { seasonal_theme } = useBranding();

  if (!seasonal_theme || seasonal_theme === "none") {
    return <div className="flex flex-col min-w-0">{children}</div>;
  }

  return (
    <div className="relative flex flex-col min-w-0 px-1.5 py-1.5">
      {/* 1. CHRISTMAS — Draped twinkling string lights above & below title (Google Doodle style) */}
      {seasonal_theme === "christmas" && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 18"
            className="pointer-events-none absolute -top-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path
              d="M4 12 Q24 4 42 11 Q62 17 82 9 Q104 3 124 11 Q136 14 146 8"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.75"
            />
            {[
              { cx: 18, cy: 8, c: "#38bdf8" },
              { cx: 44, cy: 12, c: "#ef4444" },
              { cx: 70, cy: 13, c: "#22c55e" },
              { cx: 98, cy: 7, c: "#facc15" },
              { cx: 124, cy: 12, c: "#ef4444" },
              { cx: 142, cy: 8, c: "#22c55e" },
            ].map((b, i) => (
              <circle
                key={i}
                cx={b.cx}
                cy={b.cy}
                r="3.2"
                fill={b.c}
                className="seasonal-twinkle"
                style={{
                  animationDelay: `${i * 0.35}s`,
                }}
              />
            ))}
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 18"
            className="pointer-events-none absolute -bottom-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path
              d="M4 7 Q28 15 52 8 Q78 2 104 11 Q126 16 146 7"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.75"
            />
            {[
              { cx: 16, cy: 11, c: "#facc15" },
              { cx: 42, cy: 11, c: "#ef4444" },
              { cx: 72, cy: 7, c: "#38bdf8" },
              { cx: 102, cy: 12, c: "#22c55e" },
              { cx: 132, cy: 11, c: "#facc15" },
            ].map((b, i) => (
              <circle
                key={i}
                cx={b.cx}
                cy={b.cy}
                r="3.2"
                fill={b.c}
                className="seasonal-twinkle"
                style={{
                  animationDelay: `${(i + 2) * 0.35}s`,
                }}
              />
            ))}
          </svg>
        </>
      )}

      {/* 2. CHINESE / LUNAR NEW YEAR — Coiling Crimson & Gold Dragon wrapping around Title & Subtitle */}
      {seasonal_theme === "lunar_new_year" && (
        <>
          {/* Top Dragon Spine + Roaring Dragon Head on the right */}
          <svg
            aria-hidden="true"
            viewBox="0 0 160 22"
            className="pointer-events-none absolute -top-2.5 inset-x-0 h-5 w-full overflow-visible select-none"
          >
            {/* Coiling crimson-gold upper dragon body */}
            <path
              d="M4 15 Q26 5 52 12 Q82 19 112 9 Q124 5 134 10"
              fill="none"
              stroke="#dc2626"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M4 15 Q26 5 52 12 Q82 19 112 9 Q124 5 134 10"
              fill="none"
              stroke="#facc15"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            {/* Miniature Dragon Head at top-right */}
            <g transform="translate(131, 2)">
              {/* Golden Horns */}
              <path d="M4 5 L0 0 M7 4 L7 -1" stroke="#facc15" strokeWidth="1.4" strokeLinecap="round" />
              {/* Crimson Head */}
              <path
                d="M2 6 Q10 2 18 7 L20 11 L15 14 L3 13 Z"
                fill="#dc2626"
                stroke="#facc15"
                strokeWidth="1"
              />
              {/* Glowing Eye */}
              <circle cx="10" cy="7.5" r="1.5" fill="#fef08a" />
              {/* Whisker */}
              <path d="M18 9 Q23 6 26 9" fill="none" stroke="#fde047" strokeWidth="1" strokeLinecap="round" />
            </g>
          </svg>

          {/* Bottom Dragon Tail Loop with Glowing Pearl */}
          <svg
            aria-hidden="true"
            viewBox="0 0 160 18"
            className="pointer-events-none absolute -bottom-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path
              d="M150 6 Q122 15 92 8 Q58 2 24 11"
              fill="none"
              stroke="#dc2626"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M150 6 Q122 15 92 8 Q58 2 24 11"
              fill="none"
              stroke="#facc15"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            {/* Golden Flame Tail Fin + Glowing Pearl at bottom-left */}
            <path d="M24 11 L12 7 L16 12 L11 16 L25 13 Z" fill="#facc15" />
            <circle cx="19" cy="11.5" r="2.2" fill="#fef08a" className="seasonal-twinkle" />
          </svg>
        </>
      )}

      {/* 3. VALENTINE'S DAY — Swirling Rose Vine & Glowing Hearts */}
      {seasonal_theme === "valentines" && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 16"
            className="pointer-events-none absolute -top-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path
              d="M6 12 Q40 2 76 10 Q112 16 144 6"
              fill="none"
              stroke="#fb7185"
              strokeWidth="1.3"
              opacity="0.7"
            />
            <text x="26" y="10" fontSize="9" fill="#e11d48" className="seasonal-twinkle">♥</text>
            <text x="80" y="12" fontSize="8" fill="#f472b6" className="seasonal-twinkle" style={{ animationDelay: "0.5s" }}>♥</text>
            <text x="130" y="9" fontSize="9" fill="#e11d48" className="seasonal-twinkle" style={{ animationDelay: "1s" }}>♥</text>
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 16"
            className="pointer-events-none absolute -bottom-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path
              d="M6 6 Q42 15 80 8 Q116 2 144 11"
              fill="none"
              stroke="#f472b6"
              strokeWidth="1.3"
              opacity="0.7"
            />
            <text x="14" y="12" fontSize="8" fill="#fb7185" className="seasonal-twinkle" style={{ animationDelay: "0.3s" }}>♥</text>
            <text x="108" y="11" fontSize="9" fill="#e11d48" className="seasonal-twinkle" style={{ animationDelay: "0.8s" }}>♥</text>
          </svg>
        </>
      )}

      {/* 4. HALLOWEEN — Corner Cobwebs, Tiny Bat & Spooky Glow */}
      {seasonal_theme === "halloween" && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 16"
            className="pointer-events-none absolute -top-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path
              d="M2 12 Q45 4 95 10 Q125 14 148 5"
              fill="none"
              stroke="#9333ea"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.7"
            />
            {/* Mini Bat */}
            <path
              d="M126 8 C123 4, 118 4, 116 7 C119 7, 120 9, 122 10 C124 9, 125 8, 126 9 C127 8, 128 9, 130 10 C132 9, 133 7, 136 7 C134 4, 129 4, 126 8 Z"
              fill="#7e22ce"
            />
            <circle cx="38" cy="8" r="2.2" fill="#f97316" className="seasonal-twinkle" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 16"
            className="pointer-events-none absolute -bottom-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path
              d="M4 6 Q55 15 105 7 Q130 4 146 11"
              fill="none"
              stroke="#f97316"
              strokeWidth="1.2"
              opacity="0.7"
            />
            <circle cx="88" cy="9" r="2.2" fill="#a855f7" className="seasonal-twinkle" />
          </svg>
        </>
      )}

      {/* 5. INDEPENDENCE DAY — Flowing Philippine Blue/Red Ribbons & 3 Golden Stars */}
      {seasonal_theme === "independence_day" && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 14"
            className="pointer-events-none absolute -top-2 inset-x-0 h-3.5 w-full overflow-visible select-none"
          >
            <path d="M4 10 Q45 3 95 9 T146 7" fill="none" stroke="#0038a8" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
            <circle cx="24" cy="7" r="2.3" fill="#fcd116" className="seasonal-twinkle" />
            <circle cx="76" cy="7.5" r="2.6" fill="#fcd116" className="seasonal-twinkle" style={{ animationDelay: "0.4s" }} />
            <circle cx="128" cy="8" r="2.3" fill="#fcd116" className="seasonal-twinkle" style={{ animationDelay: "0.8s" }} />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 14"
            className="pointer-events-none absolute -bottom-2 inset-x-0 h-3.5 w-full overflow-visible select-none"
          >
            <path d="M4 5 Q45 12 95 6 T146 8" fill="none" stroke="#ce1126" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          </svg>
        </>
      )}

      {/* 6. HOLY WEEK / EASTER — Spring Lily Vine & Pastel Eggs */}
      {seasonal_theme === "holy_week_easter" && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 16"
            className="pointer-events-none absolute -top-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path d="M4 11 Q42 3 82 10 Q118 15 146 6" fill="none" stroke="#8b5cf6" strokeWidth="1.4" opacity="0.7" />
            <ellipse cx="32" cy="8" rx="3" ry="4" fill="#c4b5fd" stroke="#7c3aed" strokeWidth="0.7" />
            <ellipse cx="84" cy="10" rx="3" ry="4" fill="#fde68a" stroke="#d97706" strokeWidth="0.7" />
            <ellipse cx="132" cy="8" rx="3" ry="4" fill="#6ee7b7" stroke="#059669" strokeWidth="0.7" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 14"
            className="pointer-events-none absolute -bottom-2 inset-x-0 h-3.5 w-full overflow-visible select-none"
          >
            <path d="M4 6 Q55 13 105 6 T146 9" fill="none" stroke="#10b981" strokeWidth="1.3" opacity="0.65" />
            <circle cx="56" cy="9" r="2.2" fill="#facc15" className="seasonal-twinkle" />
          </svg>
        </>
      )}

      {/* 7. NEW YEAR'S DAY — Champagne Gold Starbursts & Sparkle Arcs */}
      {seasonal_theme === "new_year" && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 16"
            className="pointer-events-none absolute -top-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path d="M4 11 Q46 3 92 10 T146 6" fill="none" stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.8" />
            <text x="20" y="10" fontSize="9" fill="#facc15" className="seasonal-twinkle">✦</text>
            <text x="76" y="11" fontSize="10" fill="#eab308" className="seasonal-twinkle" style={{ animationDelay: "0.4s" }}>✦</text>
            <text x="128" y="9" fontSize="9" fill="#3b82f6" className="seasonal-twinkle" style={{ animationDelay: "0.8s" }}>✦</text>
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 16"
            className="pointer-events-none absolute -bottom-2 inset-x-0 h-4 w-full overflow-visible select-none"
          >
            <path d="M4 6 Q52 14 100 6 T146 10" fill="none" stroke="#eab308" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.8" />
            <text x="48" y="12" fontSize="8" fill="#f59e0b" className="seasonal-twinkle" style={{ animationDelay: "0.6s" }}>✦</text>
            <text x="114" y="11" fontSize="9" fill="#facc15" className="seasonal-twinkle" style={{ animationDelay: "1.1s" }}>✦</text>
          </svg>
        </>
      )}

      <div className="relative z-10 flex flex-col min-w-0">{children}</div>
    </div>
  );
}
