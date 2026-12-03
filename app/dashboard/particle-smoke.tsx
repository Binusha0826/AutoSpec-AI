
"use client";

import { useEffect, useRef, type PointerEvent } from "react";

type SmokeParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  source: number;
  phase: number;
};

const sources = [
  // Upper-left smoke
  { x: 0.10, y: 0.39, spreadX: 0.055, spreadY: 0.07, direction: -0.65 },
  // Middle-left smoke
  { x: 0.14, y: 0.54, spreadX: 0.05, spreadY: 0.035, direction: -0.8 },
  // Far-left lower smoke
  { x: 0.07, y: 0.62, spreadX: 0.07, spreadY: 0.035, direction: -0.9 },
  // Front wheel smoke
  { x: 0.25, y: 0.66, spreadX: 0.055, spreadY: 0.09, direction: -0.65 },
  // Front wheel lower smoke
  { x: 0.31, y: 0.76, spreadX: 0.06, spreadY: 0.035, direction: -0.7 },
  // Between the wheels
  { x: 0.42, y: 0.76, spreadX: 0.07, spreadY: 0.045, direction: -0.4 },
  // Rear wheel smoke
  { x: 0.47, y: 0.65, spreadX: 0.055, spreadY: 0.08, direction: -0.45 },
  // Under rear section
  { x: 0.57, y: 0.80, spreadX: 0.06, spreadY: 0.035, direction: -0.3 },
  // Rear underside smoke
  { x: 0.70, y: 0.80, spreadX: 0.09, spreadY: 0.04, direction: 0.2 },
  // Exhaust smoke
  { x: 0.85, y: 0.69, spreadX: 0.045, spreadY: 0.055, direction: 1.1 },
  // Far-right exhaust smoke
  { x: 0.96, y: 0.65, spreadX: 0.035, spreadY: 0.06, direction: 0.9 },
];

export default function ParticleSmoke() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let animationId = 0;

    const particles: SmokeParticle[] = [];
    const particleCount = 2500;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = rect.width;
      height = rect.height;

      canvas!.width = width * dpr;
      canvas!.height = height * dpr;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(sourceIndex: number): SmokeParticle {
      const source = sources[sourceIndex];
      const maxLife = 100 + Math.random() * 150;

      return {
        x: (source.x + (Math.random() - 0.5) * source.spreadX) * width,
        y: (source.y + (Math.random() - 0.5) * source.spreadY) * height,
        vx: source.direction + (Math.random() - 0.5) * 1.1,
        vy: -0.25 - Math.random() * 0.65,
        size: 30 + Math.random() * 45,
        life: Math.random() * maxLife,
        maxLife,
        source: sourceIndex,
        phase: Math.random() * Math.PI * 2,
      };
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);

      particles.forEach((p, index) => {
        const source = sources[p.source];

        p.x += p.vx;
        p.y += p.vy + Math.sin(p.phase + p.life * 0.025) * 0.35;

        p.size += 0.008;
        p.life -= 0.4;

        // Cursor interaction
        const dx = p.x - pointer.current.x;
        const dy = p.y - pointer.current.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 145 && distance > 0) {
          const force = (145 - distance) / 145;
          p.x += (dx / distance) * force * 50;
          p.y += (dy / distance) * force * 50;
        }

        if (
          p.life <= 0 ||
          p.x < -50 ||
          p.x > width + 50 ||
          p.y < -50 ||
          p.y > height + 50
        ) {
          particles[index] = createParticle(p.source);
          return;
        }

        const fade = Math.min(
          1,
          p.life / p.maxLife,
          (p.maxLife - p.life + 15) / 45
        );

        const opacity = fade * 0.32;

        // Realistic soft smoke cloud
const smokeOpacity = fade * 0.16;

ctx!.save();

const stretch = 1.5 + Math.random() * 0.3;

const gradient = ctx!.createRadialGradient(
  p.x,
  p.y,
  0,
  p.x,
  p.y,
  p.size * 1.8
);

const smokeColor =
  p.source >= 9 ? "255, 135, 45" : "255, 175, 85";

gradient.addColorStop(0, `rgba(${smokeColor}, ${smokeOpacity})`);
gradient.addColorStop(0.35, `rgba(${smokeColor}, ${smokeOpacity * 0.85})`);
gradient.addColorStop(0.7, `rgba(${smokeColor}, ${smokeOpacity * 0.45})`);
gradient.addColorStop(1, "rgba(195, 215, 230, 0)");

ctx!.fillStyle = gradient;

ctx!.translate(p.x, p.y);
ctx!.rotate(Math.atan2(p.vy, p.vx));
ctx!.scale(stretch, 1);

ctx!.beginPath();
ctx!.ellipse(0, 0, p.size * 1.8, p.size, 0, 0, Math.PI * 2);
ctx!.fill();

ctx!.restore();

// Very subtle floating particles
if (index % 14 === 0) {
  ctx!.beginPath();
  ctx!.arc(p.x, p.y, 0.8, 0, Math.PI * 2);
  ctx!.fillStyle = `rgba(220, 235, 245, ${fade * 0.35})`;
  ctx!.fill();
}

        // Small glowing particles
        if (index % 4 === 0) {
          ctx!.beginPath();
          ctx!.arc(p.x, p.y, 1.1, 0, Math.PI * 2);

          ctx!.fillStyle =
  `rgba(255, ${120 + Math.random() * 100}, 35, ${fade * 0.8})`;
          ctx!.fill();
        }
      });

      animationId = requestAnimationFrame(draw);
    }

    resize();

    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle(i % sources.length));
    }

    draw();

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    pointer.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function handlePointerLeave() {
    pointer.current = { x: -1000, y: -1000 };
  }

    

   
  return (
    <div className="relative mt-12 flex w-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-transparent sm:flex-row">

      {/* Left side - Car and Smoke */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative w-full overflow-hidden sm:w-[58%]"
      >
        <div className="relative aspect-[1.45/1] w-full">
          <img
            src="/dashboard-car.png"
            alt="AutoSpec AI racing car"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#080d16]/20" />

          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />
        </div>
      </div>

      {/* Right side - Theme Controlled Glass Card */}
      <div className="theme-panel relative flex flex-1 flex-col justify-center overflow-hidden border-t border-[var(--theme-border)] bg-white/[0.04] px-7 py-10 backdrop-blur-xl sm:border-l sm:border-t-0 sm:px-8 lg:px-10">

        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-[var(--theme-glow)] blur-3xl" />
        <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-[var(--theme-soft)] blur-3xl" />

        <div className="relative z-20">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[var(--theme-accent)]">
            The Future of Driving
          </p>

          <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-r from-[var(--theme-gradient-start)] via-[var(--theme-accent)] to-[var(--theme-gradient-end)] bg-clip-text text-transparent drop-shadow-[0_0_15px_var(--theme-glow)]">
              BUILT FOR
              <br />
              THE DRIVE.
            </span>
          </h2>

          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
            Discover smarter ways to explore, compare and understand your next vehicle.
          </p>

          <div className="mt-7 flex items-center gap-3">
            <div className="h-[2px] w-10 bg-[var(--theme-accent)] shadow-[0_0_12px_var(--theme-glow)]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Move your cursor through the smoke
            </span>
          </div>
        </div>
      </div>

    </div>
  );


}