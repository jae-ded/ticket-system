"use client";

import { useEffect, useRef, useState } from "react";
import { X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeasonalCanvasVfx } from "@/components/shared/seasonal-canvas-vfx";
import type { SeasonalThemeId } from "@/lib/seasonal-themes";

export const SEASONAL_LOGIN_SHOWCASE_KEY = "seasonal_login_showcase_trigger";

const SHOWCASE_DURATION_MS = 5800;
const SHOWCASE_FADE_MS = 5200;

const SHOWCASE_META: Record<
  Exclude<SeasonalThemeId, "none">,
  {
    headline: string;
    subline: string;
    gradientText: string;
    glowBg: string;
    badgeBg: string;
  }
> = {
  christmas: {
    headline: "Merry Christmas!",
    subline: "Season’s Greetings & Happy Holidays",
    gradientText: "from-emerald-300 via-amber-200 to-rose-300",
    glowBg:
      "radial-gradient(circle, rgba(22,163,74,0.22) 0%, rgba(220,38,38,0.1) 48%, transparent 72%)",
    badgeBg: "border-emerald-400/40 bg-emerald-950/85 text-emerald-100",
  },
  halloween: {
    headline: "Happy Halloween!",
    subline: "Spooky Night & Magical Thrills",
    gradientText: "from-orange-300 via-amber-200 to-purple-300",
    glowBg:
      "radial-gradient(circle, rgba(126,34,206,0.24) 0%, rgba(234,88,12,0.12) 48%, transparent 72%)",
    badgeBg: "border-orange-400/45 bg-purple-950/90 text-orange-100",
  },
  independence_day: {
    headline: "Maligayang Araw ng Kalayaan!",
    subline: "Mabuhay ang Pilipinas",
    gradientText: "from-blue-300 via-yellow-200 to-red-300",
    glowBg:
      "radial-gradient(circle, rgba(29,78,216,0.22) 0%, rgba(234,179,8,0.14) 48%, transparent 72%)",
    badgeBg: "border-yellow-400/45 bg-blue-950/85 text-yellow-100",
  },
  lunar_new_year: {
    headline: "Kung Hei Fat Choi!",
    subline: "Wishing You Prosperity & Good Fortune",
    gradientText: "from-amber-200 via-yellow-300 to-red-300",
    glowBg:
      "radial-gradient(circle, rgba(220,38,38,0.24) 0%, rgba(245,158,11,0.14) 48%, transparent 72%)",
    badgeBg: "border-amber-400/50 bg-red-950/85 text-amber-100",
  },
  holy_week_easter: {
    headline: "Happy Easter!",
    subline: "Peace, Renewal & Spring Blessings",
    gradientText: "from-violet-200 via-amber-200 to-emerald-200",
    glowBg:
      "radial-gradient(circle, rgba(124,58,237,0.22) 0%, rgba(250,204,21,0.12) 48%, transparent 72%)",
    badgeBg: "border-violet-300/45 bg-violet-950/85 text-violet-100",
  },
  new_year: {
    headline: "HAPPY NEW YEAR!",
    subline: "Cheers to a Bright & Successful Year Ahead",
    gradientText: "from-amber-200 via-yellow-300 to-sky-200",
    glowBg:
      "radial-gradient(circle, rgba(245,158,11,0.22) 0%, rgba(37,99,235,0.12) 48%, transparent 72%)",
    badgeBg: "border-amber-300/50 bg-slate-950/85 text-amber-100",
  },
  valentines: {
    headline: "Happy Valentine’s Day!",
    subline: "Spreading Love & Appreciation",
    gradientText: "from-rose-200 via-pink-200 to-red-300",
    glowBg:
      "radial-gradient(circle, rgba(225,29,72,0.24) 0%, rgba(244,114,182,0.12) 48%, transparent 72%)",
    badgeBg: "border-rose-300/45 bg-rose-950/85 text-rose-100",
  },
};

/* ==================== 1. CHRISTMAS 3D SCENE ==================== */
function ChristmasScene() {
  return (
    <div className="relative flex h-[340px] w-full max-w-[620px] items-center justify-center sm:h-[380px]">
      {/* 3D Glowing Christmas Tree Centerpiece */}
      <img
        src="/seasonal-showcase/christmas-tree-3d.png"
        alt="3D Christmas Tree"
        className="animate-showcase-3d-float pointer-events-none relative z-20 h-[300px] w-[300px] object-contain select-none drop-shadow-[0_12px_32px_rgba(34,197,94,0.45)] sm:h-[350px] sm:w-[350px]"
      />

      {/* 3D Santa Claus & Reindeer Sleigh orbiting around the tree */}
      <div className="animate-santa-orbit pointer-events-none absolute flex items-center justify-center">
        <img
          src="/seasonal-showcase/christmas-sleigh-3d.png"
          alt="3D Santa Sleigh"
          className="h-[115px] w-[230px] object-contain select-none drop-shadow-[0_0_24px_rgba(250,204,21,0.7)] sm:h-[140px] sm:w-[280px]"
        />
      </div>
    </div>
  );
}

/* ==================== 2. HALLOWEEN 3D SCENE ==================== */
function HalloweenScene() {
  return (
    <div className="relative flex h-[340px] w-full max-w-[640px] items-center justify-center sm:h-[380px]">
      {/* 3D Spooky Haunted Gothic Castle & Full Moon */}
      <img
        src="/seasonal-showcase/halloween-castle-3d.png"
        alt="3D Haunted Castle"
        className="animate-showcase-3d-float pointer-events-none relative z-10 h-[310px] w-[350px] object-contain select-none drop-shadow-[0_12px_36px_rgba(147,51,234,0.55)] sm:h-[360px] sm:w-[410px]"
      />

      {/* 3D Witch on Broomstick swooping across the spooky castle */}
      <div className="animate-witch-swoop pointer-events-none absolute z-30">
        <img
          src="/seasonal-showcase/halloween-witch-3d.png"
          alt="3D Witch on Broomstick"
          className="h-[145px] w-[210px] object-contain select-none drop-shadow-[0_0_26px_rgba(249,115,22,0.75)] sm:h-[175px] sm:w-[255px]"
        />
      </div>
    </div>
  );
}

/* ==================== 3. INDEPENDENCE DAY 3D SCENE ==================== */
function IndependenceDayScene() {
  return (
    <div className="relative flex h-[340px] w-full max-w-[640px] items-end justify-center pb-2 sm:h-[380px]">
      {/* Live 60fps cloth-wave Philippine Flag ripples on the Canvas right behind the monument */}
      <img
        src="/seasonal-showcase/independence-monument-3d.png"
        alt="3D Rizal Monument and Philippine Flag"
        className="animate-showcase-3d-float pointer-events-none relative z-30 h-[245px] w-[320px] object-contain select-none drop-shadow-[0_12px_36px_rgba(250,204,21,0.5)] sm:h-[290px] sm:w-[380px]"
      />
    </div>
  );
}

/* ==================== 4. CHINESE / LUNAR NEW YEAR 3D SCENE ==================== */
function LunarNewYearScene() {
  return (
    <div className="relative flex h-[340px] w-full max-w-[680px] items-center justify-center sm:h-[390px]">
      {/* The 28-segment articulated slithering 3D Chinese Dragon + live roaring fire breath
          renders at 60fps directly on SeasonalCanvasVfx in center stage! */}
      {[6, 86].map((leftPct, i) => (
        <svg
          key={leftPct}
          viewBox="0 0 48 76"
          className="seasonal-sway pointer-events-none absolute top-2 z-10 h-20 w-12 opacity-90 drop-shadow-[0_0_16px_rgba(239,68,68,0.75)]"
          style={{ left: `${leftPct}%`, animationDelay: `${i * 0.7}s` }}
        >
          <line x1="24" y1="0" x2="24" y2="12" stroke="#facc15" strokeWidth="2.2" />
          <rect x="15" y="10" width="18" height="4.5" rx="1.2" fill="#facc15" />
          <ellipse cx="24" cy="30" rx="16" ry="15" fill="#dc2626" stroke="#facc15" strokeWidth="1.8" />
          <path d="M18 16 Q13 30 18 44" fill="none" stroke="#fde047" strokeWidth="1.2" />
          <path d="M30 16 Q35 30 30 44" fill="none" stroke="#fde047" strokeWidth="1.2" />
          <rect x="16" y="44" width="16" height="4.5" rx="1.2" fill="#facc15" />
          <line x1="24" y1="48" x2="24" y2="68" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
}

/* ==================== 5. EASTER 3D SCENE ==================== */
function EasterScene() {
  return (
    <div className="relative flex h-[340px] w-full max-w-[620px] items-center justify-center sm:h-[380px]">
      {/* Two Giant 3D Ornate Faberge Easter Eggs */}
      <img
        src="/seasonal-showcase/easter-eggs-3d.png"
        alt="Two Giant 3D Easter Eggs"
        className="animate-showcase-3d-float pointer-events-none relative z-10 h-[290px] w-[340px] object-contain select-none drop-shadow-[0_12px_32px_rgba(167,139,250,0.5)] sm:h-[340px] sm:w-[400px]"
      />

      {/* 3D Fluffy White Easter Bunny jumping around the eggs */}
      <div className="animate-bunny-hop pointer-events-none absolute z-30">
        <img
          src="/seasonal-showcase/easter-bunny-3d.png"
          alt="3D Jumping Easter Bunny"
          className="h-[130px] w-[130px] object-contain select-none drop-shadow-[0_6px_22px_rgba(250,204,21,0.55)] sm:h-[160px] sm:w-[160px]"
        />
      </div>
    </div>
  );
}

/* ==================== 6. NEW YEAR 3D SCENE ==================== */
function NewYearScene() {
  return (
    <div className="relative flex h-[340px] w-full max-w-[660px] items-center justify-center sm:h-[390px]">
      {/* 3D Metallic Gold HAPPY NEW YEAR & Explosive Fireworks */}
      <img
        src="/seasonal-showcase/new-year-3d.png"
        alt="3D Happy New Year Fireworks"
        className="animate-showcase-3d-float pointer-events-none relative z-20 h-[320px] w-[450px] object-contain select-none drop-shadow-[0_0_40px_rgba(250,204,21,0.7)] sm:h-[380px] sm:w-[530px]"
      />
    </div>
  );
}

/* ==================== 7. VALENTINE'S DAY 3D SCENE ==================== */
function ValentinesScene() {
  return (
    <div className="relative flex h-[340px] w-full max-w-[660px] items-center justify-center sm:h-[390px]">
      {/* 3D Golden Cupid on the left firing heart arrow */}
      <div className="animate-cupid pointer-events-none absolute left-0 z-20 sm:left-4">
        <img
          src="/seasonal-showcase/valentines-cupid-3d.png"
          alt="3D Cupid"
          className="h-[180px] w-[180px] object-contain select-none drop-shadow-[0_0_24px_rgba(251,113,133,0.7)] sm:h-[225px] sm:w-[225px]"
        />
      </div>

      {/* Glowing Golden Love Arrow flying into the center */}
      <div className="animate-cupid-arrow pointer-events-none absolute z-30">
        <svg
          viewBox="0 0 130 40"
          className="h-11 w-36 drop-shadow-[0_0_18px_rgba(250,204,21,0.95)]"
        >
          <defs>
            <linearGradient id="gold-arrow-3d" x1="0" y1="20" x2="120" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.2" />
              <stop offset="40%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>
          <line
            x1="8"
            y1="20"
            x2="100"
            y2="20"
            stroke="url(#gold-arrow-3d)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M18 20 L4 10 L24 15 Z M18 20 L4 30 L24 25 Z" fill="#fda4af" />
          <path
            d="M124 20 C115 11, 102 8, 99 16 C98 18.5, 99 20, 99 20 C99 20, 98 21.5, 99 24 C102 32, 115 29, 124 20 Z"
            fill="#e11d48"
            stroke="#fde047"
            strokeWidth="1.6"
          />
        </svg>
      </div>

      {/* Initial Glowing Target Heart in the Center (pre-hit) */}
      <div className="animate-target-heart pointer-events-none absolute z-10">
        <img
          src="/seasonal-showcase/valentines-heart-3d.png"
          alt="3D Target Heart"
          className="h-[115px] w-[115px] object-contain select-none opacity-85 drop-shadow-[0_0_24px_rgba(244,114,182,0.8)]"
        />
      </div>

      {/* Radiant Impact Shockwave Ring */}
      <div className="animate-impact-ring pointer-events-none absolute z-20 size-44 rounded-full border-4 border-rose-300/90 shadow-[0_0_48px_rgba(244,63,94,0.95)]" />

      {/* Giant 3D Ruby-Crystal Big Heart (blooms dramatically on impact!) */}
      <div className="animate-big-heart pointer-events-none relative z-30 flex items-center justify-center">
        <img
          src="/seasonal-showcase/valentines-heart-3d.png"
          alt="3D Giant Ruby Crystal Heart"
          className="h-[300px] w-[300px] object-contain select-none drop-shadow-[0_0_45px_rgba(225,29,72,0.9)] sm:h-[360px] sm:w-[360px]"
        />
      </div>
    </div>
  );
}

/**
 * TikTok-style Full-Screen / Center 3D Showcase Animation that plays ONCE upon login
 * whenever a seasonal theme is active (zero database changes).
 */
export function SeasonalLoginShowcase({ theme }: { theme?: SeasonalThemeId }) {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const hasPlayedRef = useRef(false);

  // Trigger showcase once per login (StrictMode-safe: only remove key when timer fires)
  useEffect(() => {
    if (!theme || theme === "none") return;
    if (hasPlayedRef.current) return;

    let shouldPlay = false;
    try {
      shouldPlay = sessionStorage.getItem(SEASONAL_LOGIN_SHOWCASE_KEY) === "1";
    } catch {
      // sessionStorage unavailable
    }

    if (!shouldPlay) return;

    const startTimer = window.setTimeout(() => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      try {
        sessionStorage.removeItem(SEASONAL_LOGIN_SHOWCASE_KEY);
      } catch {
        // ignore
      }
      setVisible(true);
    }, 50);

    return () => {
      window.clearTimeout(startTimer);
    };
  }, [theme]);

  // Auto-fade and dismiss once visible
  useEffect(() => {
    if (!visible) return;

    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, SHOWCASE_FADE_MS);

    const endTimer = window.setTimeout(() => {
      setVisible(false);
      setFading(false);
    }, SHOWCASE_DURATION_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
    };
  }, [visible]);

  if (!visible || !theme || theme === "none") return null;

  const meta = SHOWCASE_META[theme];

  const handleDismiss = () => {
    setFading(true);
    window.setTimeout(() => {
      setVisible(false);
      setFading(false);
    }, 250);
  };

  return (
    <div
      role="dialog"
      aria-label={meta.headline}
      onClick={handleDismiss}
      className={`animate-showcase-backdrop fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-slate-950/92 backdrop-blur-md transition-opacity duration-500 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* 60fps HTML5 Canvas Particle Physics Layer (fireworks, snow, embers, hearts, confetti) */}
      <SeasonalCanvasVfx theme={theme} />

      {/* Subtle Center Stage Volumetric Glow */}
      <div
        aria-hidden="true"
        className="animate-showcase-glow pointer-events-none absolute z-10 size-[380px] rounded-full blur-3xl sm:size-[480px]"
        style={{ background: meta.glowBg }}
      />

      {/* Skip / Dismiss Button */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          handleDismiss();
        }}
        className="absolute right-4 top-4 z-50 rounded-full border border-white/15 bg-black/50 text-white/90 hover:bg-black/75 hover:text-white"
      >
        <X className="size-4 mr-1" />
        Skip
      </Button>

      {/* Center 3D Showcase Stage */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 flex w-full max-w-3xl flex-col items-center justify-center px-4"
      >
        {theme === "christmas" && <ChristmasScene />}
        {theme === "halloween" && <HalloweenScene />}
        {theme === "independence_day" && <IndependenceDayScene />}
        {theme === "lunar_new_year" && <LunarNewYearScene />}
        {theme === "holy_week_easter" && <EasterScene />}
        {theme === "new_year" && <NewYearScene />}
        {theme === "valentines" && <ValentinesScene />}

        {/* TikTok-Style Glowing Center Title Banner */}
        {theme !== "new_year" && (
          <div className="animate-showcase-title -mt-2 flex flex-col items-center text-center">
            <div
              className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold shadow-lg backdrop-blur-md ${meta.badgeBg}`}
            >
              <Sparkles className="size-3.5" />
              <span>{meta.subline}</span>
            </div>
            <h2
              className={`bg-gradient-to-r ${meta.gradientText} bg-clip-text font-heading text-3xl font-black tracking-tight text-transparent drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-5xl`}
            >
              {meta.headline}
            </h2>
          </div>
        )}
      </div>
    </div>
  );
}
