"use client";

import { useEffect, useRef } from "react";
import type { SeasonalThemeId } from "@/lib/seasonal-themes";

type ActiveTheme = Exclude<SeasonalThemeId, "none">;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  rotation: number;
  vRot: number;
  shape:
    | "circle"
    | "spark"
    | "confetti"
    | "heart"
    | "fire"
    | "petal"
    | "snowflake"
    | "star"
    | "flower"
    | "coin"
    | "leaf";
  gravity: number;
  swayPhase?: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color1: string;
  color2: string;
}

interface Bat {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

interface SpinePoint {
  x: number;
  y: number;
  angle: number;
}

interface RiggedDragonAssets {
  head: HTMLImageElement;
  scale: HTMLImageElement;
  tail: HTMLImageElement;
  claw: HTMLImageElement;
  ready: boolean;
}

const THEME_PALETTES: Record<ActiveTheme, string[]> = {
  christmas: ["#ffffff", "#fde047", "#facc15", "#38bdf8", "#f87171"],
  halloween: ["#f97316", "#a855f7", "#facc15", "#c084fc", "#fb923c"],
  independence_day: ["#0038a8", "#ce1126", "#fcd116", "#ffffff", "#60a5fa"],
  lunar_new_year: ["#fef08a", "#facc15", "#f97316", "#ef4444", "#fde047"],
  holy_week_easter: ["#c4b5fd", "#fde047", "#34d399", "#f9a8d4", "#ffffff"],
  new_year: ["#facc15", "#38bdf8", "#fb7185", "#a855f7", "#34d399", "#ffffff"],
  valentines: ["#fb7185", "#e11d48", "#f472b6", "#fde047", "#fda4af"],
};

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  const s = size * 0.6;
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.45, -s * 0.55, -s * 1.15, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 0.55, -s * 1.15, s, -s * 0.45, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawSnowflake(ctx: CanvasRenderingContext2D, size: number) {
  const r = size * 1.25;
  ctx.strokeStyle = ctx.fillStyle as string;
  ctx.lineWidth = Math.max(1.1, size * 0.18);
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);
    // Tiny crystal branches
    const bx = cos * r * 0.62;
    const by = sin * r * 0.62;
    const br = r * 0.32;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a + 0.6) * br, by + Math.sin(a + 0.6) * br);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a - 0.6) * br, by + Math.sin(a - 0.6) * br);
    ctx.stroke();
  }
}

function drawStar(ctx: CanvasRenderingContext2D, size: number) {
  const outer = size * 1.2;
  const inner = size * 0.48;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function drawFlower(ctx: CanvasRenderingContext2D, size: number) {
  const r = size * 0.62;
  for (let i = 0; i < 5; i++) {
    const a = ((Math.PI * 2) / 5) * i;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, r * 0.72, r * 0.46, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

function drawCoin(ctx: CanvasRenderingContext2D, size: number) {
  const r = size * 0.95;
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = Math.max(1.6, size * 0.28);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  // Square center hole (traditional lucky Chinese coin)
  const sq = r * 0.45;
  ctx.strokeRect(-sq / 2, -sq / 2, sq, sq);
}

function drawLeaf(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 1.15;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(s * 0.95, 0, 0, s);
  ctx.quadraticCurveTo(-s * 0.95, 0, 0, -s);
  ctx.closePath();
  ctx.fill();
}

function drawBat(ctx: CanvasRenderingContext2D, bat: Bat, t: number) {
  const flap = Math.sin(t * 14 + bat.phase) * 0.55;
  ctx.save();
  ctx.translate(bat.x, bat.y);
  ctx.globalAlpha = bat.alpha;
  ctx.fillStyle = "#0b0518";
  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 1;
  const s = bat.size;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-s * 0.6, -s * (0.9 + flap), -s * 1.4, -s * (0.1 - flap));
  ctx.quadraticCurveTo(-s * 0.8, s * 0.35, -s * 0.25, s * 0.25);
  ctx.lineTo(0, s * 0.45);
  ctx.lineTo(s * 0.25, s * 0.25);
  ctx.quadraticCurveTo(s * 0.8, s * 0.35, s * 1.4, -s * (0.1 - flap));
  ctx.quadraticCurveTo(s * 0.6, -s * (0.9 + flap), 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  endY: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#e9d5ff";
  ctx.shadowColor = "#a855f7";
  ctx.shadowBlur = 22;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  let x = startX;
  let y = startY;
  ctx.moveTo(x, y);
  const steps = 9;
  const dy = (endY - startY) / steps;
  for (let i = 0; i < steps; i++) {
    x += (Math.sin(i * 4.3 + startX) * 28);
    y += dy;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a real-time cloth-wave rippling Philippine Flag with dynamic 3D shading folds.
 */
function drawWavingPhilippineFlag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  flagW: number,
  flagH: number,
  t: number
) {
  const cols = 36;
  const sliceW = flagW / cols;
  const startX = cx - flagW / 2;

  ctx.save();
  // Subtle golden glow behind flag
  ctx.shadowColor = "rgba(250, 204, 21, 0.35)";
  ctx.shadowBlur = 24;

  for (let i = 0; i < cols; i++) {
    const progress = i / cols;
    const wave = Math.sin(progress * 6.5 - t * 5.2) * (4 + progress * 10);
    const waveNext = Math.sin(((i + 1) / cols) * 6.5 - t * 5.2) * (4 + ((i + 1) / cols) * 10);
    const shade = Math.cos(progress * 6.5 - t * 5.2) * 0.16;

    const x0 = startX + i * sliceW;
    const x1 = x0 + sliceW + 0.8;
    const yTop0 = topY + wave;
    const yTop1 = topY + waveNext;
    const yMid0 = yTop0 + flagH / 2;
    const yMid1 = yTop1 + flagH / 2;
    const yBot0 = yTop0 + flagH;
    const yBot1 = yTop1 + flagH;

    // Top Royal Blue stripe
    ctx.fillStyle = "#0038a8";
    ctx.beginPath();
    ctx.moveTo(x0, yTop0);
    ctx.lineTo(x1, yTop1);
    ctx.lineTo(x1, yMid1);
    ctx.lineTo(x0, yMid0);
    ctx.closePath();
    ctx.fill();

    // Bottom Crimson Red stripe
    ctx.fillStyle = "#ce1126";
    ctx.beginPath();
    ctx.moveTo(x0, yMid0);
    ctx.lineTo(x1, yMid1);
    ctx.lineTo(x1, yBot1);
    ctx.lineTo(x0, yBot0);
    ctx.closePath();
    ctx.fill();

    // White hoist triangle (first 42% of width)
    const triRatio = 0.42;
    if (progress < triRatio) {
      const local0 = progress / triRatio;
      const local1 = Math.min(1, (i + 1) / cols / triRatio);
      const triTop0 = yTop0 + local0 * (flagH / 2);
      const triBot0 = yBot0 - local0 * (flagH / 2);
      const triTop1 = yTop1 + local1 * (flagH / 2);
      const triBot1 = yBot1 - local1 * (flagH / 2);

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(x0, triTop0);
      ctx.lineTo(x1, triTop1);
      ctx.lineTo(x1, triBot1);
      ctx.lineTo(x0, triBot0);
      ctx.closePath();
      ctx.fill();
    }

    // Dynamic 3D cloth fold highlight/shadow
    if (shade > 0) {
      ctx.fillStyle = `rgba(255,255,255,${shade.toFixed(3)})`;
    } else {
      ctx.fillStyle = `rgba(0,0,0,${Math.abs(shade).toFixed(3)})`;
    }
    ctx.beginPath();
    ctx.moveTo(x0, yTop0);
    ctx.lineTo(x1, yTop1);
    ctx.lineTo(x1, yBot1);
    ctx.lineTo(x0, yBot0);
    ctx.closePath();
    ctx.fill();
  }

  // Golden 8-ray Sun & 3 Stars moving with the hoist cloth wave
  const sunWave = Math.sin(0.16 * 6.5 - t * 5.2) * 5.5;
  const sunX = startX + flagW * 0.155;
  const sunY = topY + flagH * 0.5 + sunWave;
  ctx.shadowColor = "#fcd116";
  ctx.shadowBlur = 10;
  ctx.strokeStyle = "#fcd116";
  ctx.fillStyle = "#fcd116";
  ctx.lineWidth = 2.6;
  for (let r = 0; r < 8; r++) {
    const a = (Math.PI * 2 * r) / 8;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 8, sunY + Math.sin(a) * 8);
    ctx.lineTo(sunX + Math.cos(a) * 20, sunY + Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(sunX, sunY, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // 3 Golden Stars
  const stars = [
    { x: startX + flagW * 0.055, y: topY + flagH * 0.17 + sunWave * 0.6 },
    { x: startX + flagW * 0.055, y: topY + flagH * 0.83 + sunWave * 0.6 },
    { x: startX + flagW * 0.33, y: topY + flagH * 0.5 + sunWave * 1.2 },
  ];
  stars.forEach((st) => {
    ctx.beginPath();
    ctx.arc(st.x, st.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * Draws a true 36-segment articulated slithering 3D Chinese Dragon using the real
 * 3D-rendered head, crimson-gold scales, golden claws, and pearl tail fin!
 */
function drawRigged3DDragon(
  ctx: CanvasRenderingContext2D,
  spine: SpinePoint[],
  assets: RiggedDragonAssets,
  t: number
) {
  if (!assets.ready || spine.length < 4) return;

  ctx.save();

  // 1. Real 3D Golden Tail Fin with Glowing Pearl at the tail tip
  const tail = spine[spine.length - 1];
  ctx.save();
  ctx.translate(tail.x, tail.y);
  ctx.rotate(tail.angle + Math.PI);
  const tailFlip = Math.cos(tail.angle) < 0 ? -1 : 1;
  ctx.scale(1, tailFlip);
  ctx.drawImage(assets.tail, -12, -32, 86, 58);
  ctx.restore();

  // 2. 36 overlapping 3D-textured scale body segments from tail -> neck
  for (let i = spine.length - 1; i >= 1; i--) {
    const pt = spine[i];
    const ratio = 1 - i / spine.length; // 0 = tail, 1 = neck
    const radius = 10 + Math.sin(ratio * Math.PI * 0.85) * 28;
    const facingLeft = Math.cos(pt.angle) < 0;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    if (facingLeft) ctx.scale(1, -1);

    // Golden dorsal flame spines rippling along the back
    if (i % 2 === 0 && i < spine.length - 2) {
      const finWave = Math.sin(t * 11 - i * 0.55) * 4;
      ctx.fillStyle = "#facc15";
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.35, -radius * 0.72);
      ctx.quadraticCurveTo(0, -radius * 1.55 + finWave, radius * 0.5, -radius * 0.8);
      ctx.closePath();
      ctx.fill();
    }

    // Stamp the REAL 3D crimson-and-gold scale texture patch!
    ctx.shadowColor = "rgba(249, 115, 22, 0.35)";
    ctx.shadowBlur = 10;
    ctx.drawImage(assets.scale, -radius, -radius, radius * 2, radius * 2);

    // Real 3D Golden Dragon Claws swinging at shoulder & hip segments
    if (i === 9 || i === 22) {
      const clawSwing = Math.sin(t * 7.5 + i) * 0.3;
      ctx.save();
      ctx.translate(0, radius * 0.35);
      ctx.rotate(clawSwing);
      ctx.drawImage(assets.claw, -22, 0, 56, 52);
      ctx.restore();
    }

    ctx.restore();
  }

  // 3. Real 3D Roaring Imperial Dragon Head leading the spine!
  const head = spine[0];
  const headFacingLeft = Math.cos(head.angle) < 0;
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(head.angle);
  if (headFacingLeft) {
    ctx.scale(1, -1);
  }
  ctx.shadowColor = "rgba(250, 204, 21, 0.65)";
  ctx.shadowBlur = 22;
  ctx.drawImage(assets.head, -56, -72, 134, 150);
  ctx.restore();

  ctx.restore();
}

export function SeasonalCanvasVfx({ theme }: { theme: ActiveTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const colors = THEME_PALETTES[theme];
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];
    const bats: Bat[] = [];

    // Preload rigged 3D Chinese Dragon parts (head, scales, claws, tail) + 36-segment spine
    const dragonSegments = 36;
    const spine: SpinePoint[] = Array.from({ length: dragonSegments }, () => ({
      x: width * 0.2,
      y: height * 0.45,
      angle: 0,
    }));
    let dragonAssets: RiggedDragonAssets | null = null;
    if (theme === "lunar_new_year") {
      let loadedCount = 0;
      const head = new Image();
      const scale = new Image();
      const tail = new Image();
      const claw = new Image();
      dragonAssets = { head, scale, tail, claw, ready: false };
      const onPartLoad = () => {
        loadedCount += 1;
        if (loadedCount === 4 && dragonAssets) {
          dragonAssets.ready = true;
        }
      };
      head.onload = onPartLoad;
      scale.onload = onPartLoad;
      tail.onload = onPartLoad;
      claw.onload = onPartLoad;
      head.src = "/seasonal-showcase/dragon-head-3d.png";
      scale.src = "/seasonal-showcase/dragon-scale-3d.png";
      tail.src = "/seasonal-showcase/dragon-tail-3d.png";
      claw.src = "/seasonal-showcase/dragon-claw-3d.png";
    }

    const spawnBurst = (
      cx: number,
      cy: number,
      count: number,
      shape: Particle["shape"],
      speedScale = 1,
      overrideColors?: string[]
    ) => {
      const pal = overrideColors || colors;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const speed = (2.0 + Math.random() * 5.8) * speedScale;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 5.5,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          color: pal[Math.floor(Math.random() * pal.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          shape,
          gravity: shape === "heart" ? 0.035 : shape === "fire" ? -0.02 : 0.065,
        });
      }
    };

    const launchRocket = () => {
      const c1 = colors[Math.floor(Math.random() * colors.length)];
      const c2 = colors[Math.floor(Math.random() * colors.length)];
      rockets.push({
        x: width * (0.15 + Math.random() * 0.7),
        y: height + 10,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -(11 + Math.random() * 5.5),
        targetY: height * (0.14 + Math.random() * 0.36),
        color1: c1,
        color2: c2,
      });
    };

    const getAmbientShape = (): Particle["shape"] => {
      switch (theme) {
        case "christmas":
          return "snowflake";
        case "halloween":
          return Math.random() > 0.45 ? "leaf" : "spark";
        case "independence_day":
          return Math.random() > 0.45 ? "star" : "confetti";
        case "lunar_new_year":
          return Math.random() > 0.5 ? "coin" : "flower";
        case "holy_week_easter":
          return Math.random() > 0.35 ? "flower" : "spark";
        case "new_year":
          return Math.random() > 0.45 ? "star" : "confetti";
        case "valentines":
          return Math.random() > 0.4 ? "heart" : "leaf";
      }
    };

    const spawnAmbientParticle = (randomY: boolean) => {
      const isRising =
        theme === "lunar_new_year" || theme === "valentines" || theme === "new_year";
      const shape = getAmbientShape();
      particles.push({
        x: Math.random() * width,
        y: randomY ? Math.random() * height : isRising ? height + 20 : -20,
        vx: (Math.random() - 0.5) * 1.1,
        vy: isRising ? -(0.9 + Math.random() * 2.0) : 1.0 + Math.random() * 2.2,
        size:
          shape === "snowflake"
            ? 5.5 + Math.random() * 7.5
            : shape === "flower" || shape === "coin"
              ? 5 + Math.random() * 5.5
              : 4 + Math.random() * 5.5,
        alpha: 0.45 + Math.random() * 0.48,
        decay: 0.0014,
        color:
          shape === "snowflake"
            ? Math.random() > 0.25
              ? "#ffffff"
              : "#bae6fd"
            : colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        shape,
        gravity: 0,
        swayPhase: Math.random() * Math.PI * 2,
      });
    };

    // Initial lightweight ambient field (optimized for smooth 60fps)
    for (let i = 0; i < 36; i++) {
      spawnAmbientParticle(true);
    }

    if (theme === "halloween") {
      for (let i = 0; i < 9; i++) {
        bats.push({
          x: width * (0.35 + Math.random() * 0.3),
          y: height * (0.32 + Math.random() * 0.25),
          vx: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 2.8),
          vy: -(0.7 + Math.random() * 1.6),
          size: 9 + Math.random() * 8,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.9,
        });
      }
    }

    if (theme === "new_year") {
      launchRocket();
      launchRocket();
      launchRocket();
    } else if (theme !== "valentines") {
      spawnBurst(width * 0.5, height * 0.45, 36, "spark", 1.1);
    }

    const startTime = performance.now();
    let frame = 0;
    let valentinesImpacted = false;

    const render = (now: number) => {
      const t = (now - startTime) / 1000; // elapsed seconds
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      // ===== 1. LUNAR NEW YEAR: Real 3D Rigged Dragon Slithering in Figure-8 & Breathing Fire =====
      if (theme === "lunar_new_year" && dragonAssets && dragonAssets.ready) {
        const cx = width * 0.5;
        const cy = height * 0.44;
        const rx = Math.min(width * 0.3, 250);
        const ry = Math.min(height * 0.16, 120);

        let targetX: number;
        let targetY: number;
        let breathingFire = false;

        if (t < 2.2) {
          // Sweeping lively figure-8 coiling flight around center!
          const prog = t * 2.4;
          targetX = cx + Math.sin(prog) * rx;
          targetY = cy + Math.sin(prog * 2) * ry * 0.72 - 8;
        } else if (t < 4.5) {
          // Coil powerfully at center-left facing right while shooting roaring fire!
          const hover = (t - 2.2) * 3.6;
          targetX = cx - Math.min(width * 0.1, 80) + Math.cos(hover) * 24;
          targetY = cy - 10 + Math.sin(hover * 1.4) * 20;
          breathingFire = true;
        } else {
          // Swoop upward and away
          const exit = t - 4.5;
          targetX = cx - 40 + exit * 380;
          targetY = cy - 10 - exit * 190;
        }

        const dxHead = targetX - spine[0].x;
        const dyHead = targetY - spine[0].y;
        spine[0].x += dxHead * 0.16;
        spine[0].y += dyHead * 0.16;
        if (breathingFire) {
          spine[0].angle = Math.sin(t * 6) * 0.1;
        } else if (Math.hypot(dxHead, dyHead) > 0.5) {
          spine[0].angle = Math.atan2(dyHead, dxHead);
        }

        const segDist = 14;
        for (let i = 1; i < spine.length; i++) {
          const prev = spine[i - 1];
          const curr = spine[i];
          const dx = prev.x - curr.x;
          const dy = prev.y - curr.y;
          const angle = Math.atan2(dy, dx);
          curr.angle = angle;
          curr.x = prev.x - Math.cos(angle) * segDist;
          curr.y = prev.y - Math.sin(angle) * segDist;
        }

        drawRigged3DDragon(ctx, spine, dragonAssets, t);

        // Emit roaring volumetric fire jet straight out of the 3D dragon's roaring mouth!
        if (breathingFire) {
          const mouthX = spine[0].x + Math.cos(spine[0].angle) * 62;
          const mouthY = spine[0].y + Math.sin(spine[0].angle) * 62 + 16;
          for (let f = 0; f < 10; f++) {
            const spread = (Math.random() - 0.5) * 0.42;
            const fireAngle = spine[0].angle + 0.15 + spread;
            const spd = 7.5 + Math.random() * 9.5;
            const fireColors = ["#ffffff", "#fef08a", "#facc15", "#f97316", "#ef4444"];
            particles.push({
              x: mouthX,
              y: mouthY,
              vx: Math.cos(fireAngle) * spd,
              vy: Math.sin(fireAngle) * spd,
              size: 7 + Math.random() * 14,
              alpha: 0.95,
              decay: 0.028 + Math.random() * 0.02,
              color: fireColors[Math.floor(Math.random() * fireColors.length)],
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.2,
              shape: "fire",
              gravity: -0.05,
            });
          }
        }
      }

      // ===== 2. INDEPENDENCE DAY: Live Cloth-Wave Philippine Flag + Golden Sunbeams =====
      if (theme === "independence_day") {
        const flagW = Math.min(width * 0.46, 360);
        const flagH = flagW * 0.5;
        drawWavingPhilippineFlag(ctx, width * 0.5, height * 0.14, flagW, flagH, t);

        if (frame % 22 === 0) {
          spawnBurst(width * (0.2 + Math.random() * 0.6), height * 0.25, 16, "confetti", 0.95);
        }
      }

      // ===== 3. CHRISTMAS: Live Stardust Trail Following Sleigh Orbit + Snowfall =====
      if (theme === "christmas") {
        const orbitAngle = (t / 5.2) * Math.PI * 2;
        const sx = width * 0.5 + Math.sin(orbitAngle) * Math.min(width * 0.24, 185);
        const sy = height * 0.44 + Math.cos(orbitAngle) * 44;
        for (let k = 0; k < 2; k++) {
          particles.push({
            x: sx + (Math.random() - 0.5) * 26,
            y: sy + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 1.4,
            vy: 0.5 + Math.random() * 1.4,
            size: 2.5 + Math.random() * 4.5,
            alpha: 0.95,
            decay: 0.022,
            color: Math.random() > 0.35 ? "#fde047" : "#ffffff",
            rotation: 0,
            vRot: 0,
            shape: "spark",
            gravity: 0.02,
          });
        }
      }

      // ===== 4. HALLOWEEN: Live Lightning Bolts + Wing-Flapping Bats + Magic Trail =====
      if (theme === "halloween") {
        // Dramatic periodic lightning flashes behind castle
        const flashCycle = t % 2.1;
        if (flashCycle > 0.6 && flashCycle < 0.78) {
          drawLightningBolt(ctx, width * 0.32, 0, height * 0.48, 0.85);
          drawLightningBolt(ctx, width * 0.68, 0, height * 0.44, 0.7);
        }
        // Live animated bats fluttering
        bats.forEach((bat) => {
          bat.x += bat.vx;
          bat.y += bat.vy + Math.sin(t * 6 + bat.phase) * 0.8;
          if (bat.x < -40 || bat.x > width + 40 || bat.y < -40) {
            bat.x = width * (0.4 + Math.random() * 0.2);
            bat.y = height * 0.45;
          }
          drawBat(ctx, bat, t);
        });
        // Witch magic sparks streaming
        if (frame % 3 === 0) {
          const wx = width * (0.15 + Math.min(0.75, t * 0.16));
          const wy = height * (0.42 - Math.sin(t * 1.5) * 0.08);
          particles.push({
            x: wx,
            y: wy,
            vx: -(1.5 + Math.random() * 2.5),
            vy: (Math.random() - 0.5) * 2.2,
            size: 3 + Math.random() * 5,
            alpha: 0.95,
            decay: 0.025,
            color: Math.random() > 0.45 ? "#f97316" : "#c084fc",
            rotation: 0,
            vRot: 0,
            shape: "spark",
            gravity: 0.02,
          });
        }
      }

      // ===== 5. EASTER: Synced Bounce Sparkle & Petal Puffs =====
      if (theme === "holy_week_easter" && frame % 32 === 0) {
        spawnBurst(width * (0.35 + Math.random() * 0.3), height * 0.56, 18, "confetti", 0.85);
      }

      // ===== 6. NEW YEAR: Live Launching Rockets -> Multi-Ring Peony Fireworks =====
      if (theme === "new_year") {
        if (frame % 22 === 0 && t < 4.6) {
          launchRocket();
        }
        for (let r = rockets.length - 1; r >= 0; r--) {
          const rk = rockets[r];
          rk.x += rk.vx;
          rk.y += rk.vy;
          rk.vy += 0.16;

          // Comet trail spark
          particles.push({
            x: rk.x,
            y: rk.y,
            vx: (Math.random() - 0.5) * 0.8,
            vy: 1.5,
            size: 3.2,
            alpha: 0.9,
            decay: 0.06,
            color: "#fde047",
            rotation: 0,
            vRot: 0,
            shape: "spark",
            gravity: 0.04,
          });

          // Draw glowing rocket head
          ctx.save();
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = rk.color1;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(rk.x, rk.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Detonate at apex!
          if (rk.y <= rk.targetY || rk.vy >= -1.2) {
            spawnBurst(rk.x, rk.y, 52, "spark", 1.35, [rk.color1, rk.color2, "#ffffff"]);
            rockets.splice(r, 1);
          }
        }
      }

      // ===== 7. VALENTINE'S DAY: Arrow Impact Heart Explosion =====
      if (theme === "valentines" && !valentinesImpacted && t >= 2.25) {
        valentinesImpacted = true;
        spawnBurst(width * 0.5, height * 0.44, 72, "heart", 1.45);
        spawnBurst(width * 0.5, height * 0.44, 40, "spark", 1.2, ["#fde047", "#ffffff", "#fda4af"]);
      }

      // Continuously replenish themed ambient particles (capped for zero lag)
      if (frame % 10 === 0 && particles.length < 95) {
        spawnAmbientParticle(false);
      }

      // ===== Render & Update All Active Particles (no shadowBlur for 10x faster 60fps) =====
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const sway =
          p.swayPhase !== undefined ? Math.sin(t * 2.0 + p.swayPhase) * 0.6 : 0;
        p.x += p.vx + sway;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02 || p.y > height + 50 || p.y < -50) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "snowflake") {
          drawSnowflake(ctx, p.size);
        } else if (p.shape === "star") {
          drawStar(ctx, p.size);
        } else if (p.shape === "flower") {
          drawFlower(ctx, p.size);
        } else if (p.shape === "coin") {
          drawCoin(ctx, p.size);
        } else if (p.shape === "leaf") {
          drawLeaf(ctx, p.size);
        } else if (p.shape === "heart") {
          drawHeart(ctx, p.size * 1.45);
        } else if (p.shape === "confetti") {
          ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        } else if (p.shape === "fire") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 size-full"
    />
  );
}
