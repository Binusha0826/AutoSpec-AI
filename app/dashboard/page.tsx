
import ParticleSmoke from "./particle-smoke";
import ThemeSelector from "./theme-selector";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

async function DashboardContent() {
  const session = await getCurrentUser();

  if (!session) {
    redirect("/login");
  }

  await connectDB();

  const user = await User.findById(session.userId).select(
    "name email"
  );

  if (!user) {
    redirect("/login");
  }

  const name = user.name || user.email.split("@")[0] || "Driver";
  const firstName = name.split(" ")[0];

  const cards = [
    {
      icon: "♡",
      title: "Saved Vehicles",
      description: "Access the vehicles you have saved for later.",
      href: "/favorites",
      label: "Your Collection",
    },
    {
      icon: "⇄",
      title: "Compare Cars",
      description: "Compare vehicle specifications and explore differences.",
      href: "/comparisons",
      label: "Smart Comparison",
    },
    {
      icon: "◷",
      title: "Recently Viewed",
      description: "Continue exploring vehicles you viewed previously.",
      href: "/history",
      label: "Browsing Activity",
    },
    {
      icon: "▣",
      title: "My Garage",
      description: "Manage your personal vehicle collection.",
      href: "/garage",
      label: "Your Garage",
    },
    {
      icon: "⚙",
      title: "Preferences",
      description: "Manage your automotive preferences and settings.",
      href: "/settings",
      label: "Personal Settings",
    },
    {
      icon: "↗",
      title: "Explore Vehicles",
      description: "Discover specifications and find your next vehicle.",
      href: "/",
      label: "Discover More",
    },
  ];

  return (
    <main className="relative isolate min-h-screen overflow-hidden text-white">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        >
          <source
            src="/dashboard-right-video.mp4"
            type="video/mp4"
          />
        </video>

        <div className="absolute inset-0 bg-[#050609]/85" />
      </div>

      <nav className="relative z-10 border-b border-white/[0.08] bg-black/25 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-8">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-soft)] font-black text-[var(--theme-accent)]">
              A
            </div>

            <div>
              <p className="text-lg font-black tracking-wide">
                AutoSpec{" "}
                <span className="text-[var(--theme-accent)]">
                  AI
                </span>
              </p>

              <p className="text-[9px] uppercase tracking-[0.3em] text-zinc-500">
                Intelligent automotive
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <ThemeSelector />

            <Link
              href="/"
              className="text-sm font-semibold text-zinc-300 transition hover:text-[var(--theme-accent)]"
            >
              Home
            </Link>

            <Link
              href="/profile"
              className="text-sm font-semibold text-zinc-300 transition hover:text-[var(--theme-accent)]"
            >
              Profile
            </Link>

            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </nav>

      <section className="relative mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-[var(--theme-glow)] blur-[130px]" />
        <div className="pointer-events-none absolute -left-40 top-96 h-80 w-80 rounded-full bg-[var(--theme-glow)] blur-[120px]" />

        <div className="relative">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--theme-accent)]">
                Personal Dashboard
              </p>

              <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">
                <span className="bg-gradient-to-r from-[var(--theme-gradient-start)] via-[var(--theme-accent)] to-[var(--theme-gradient-end)] bg-clip-text text-transparent drop-shadow-[0_0_15px_var(--theme-glow)]">
                  Welcome back, {firstName}.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
                Your automotive journey, all in one place.
                Explore vehicles, compare specifications and
                manage your saved collection.
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex w-fit items-center gap-3 rounded-full bg-[var(--theme-accent)] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[var(--theme-glow)] transition hover:scale-[1.03] hover:brightness-110"
            >
              Explore Cars <span>↗</span>
            </Link>
          </div>

          <ParticleSmoke />

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/30 p-6 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                Account
              </p>
              <p className="mt-3 text-lg font-bold text-emerald-300">
                Active
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Your account is ready
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 p-6 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                Member
              </p>
              <p className="mt-3 text-lg font-bold">{firstName}</p>
              <p className="mt-1 text-xs text-zinc-500">
                AutoSpec AI member
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 p-6 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                Your Space
              </p>
              <p className="mt-3 text-lg font-bold text-[var(--theme-accent)]">
                Dashboard
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Your automotive workspace
              </p>
            </div>
          </div>

          <div className="mt-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--theme-accent)]">
                Your Workspace
              </p>

              <h2 className="mt-3 bg-gradient-to-r from-[var(--theme-gradient-start)] via-[var(--theme-accent)] to-[var(--theme-gradient-end)] bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
                Manage Your Automotive Life
              </h2>

              <p className="mt-3 text-sm text-zinc-400">
                Everything you need to continue your vehicle research.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => (
                <Link
                  href={card.href}
                  key={card.title}
                  className="group rounded-3xl border border-white/10 bg-black/30 p-7 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-[var(--theme-accent)] hover:bg-[var(--theme-soft)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-soft)] text-2xl text-[var(--theme-accent)]">
                      {card.icon}
                    </div>

                    <span className="text-xl text-zinc-500 transition group-hover:translate-x-1 group-hover:text-[var(--theme-accent)]">
                      ↗
                    </span>
                  </div>

                  <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                    {card.label}
                  </p>

                  <h3 className="mt-3 text-xl font-bold">
                    {card.title}
                  </h3>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-zinc-400">
                    {card.description}
                  </p>

                  <p className="mt-6 text-sm font-semibold text-zinc-300 transition group-hover:text-[var(--theme-accent)]">
                    Open Feature →
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-14 rounded-3xl border border-white/10 bg-black/30 p-7 backdrop-blur-xl md:p-9">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--theme-accent)]">
                  Account Overview
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  Your Account Information
                </h2>

                <p className="mt-2 text-sm text-zinc-400">
                  Manage your personal account details.
                </p>
              </div>

              <Link
                href="/profile"
                className="w-fit rounded-full border border-[var(--theme-border)] px-5 py-3 text-sm font-semibold text-[var(--theme-accent)] transition hover:bg-[var(--theme-soft)]"
              >
                Manage Profile →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 border-t border-white/10 pt-7 md:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                  Email Address
                </p>

                <p className="mt-3 break-all text-sm text-zinc-200">
                  {user.email}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                  Account ID
                </p>

                <p className="mt-3 break-all font-mono text-xs text-zinc-400">
                  {user._id.toString()}
                </p>
              </div>
            </div>
          </div>

          <footer className="mt-14 border-t border-white/10 pt-7 text-center text-xs text-zinc-500">
            © 2026 AutoSpec AI. All rights reserved.
          </footer>
        </div>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#07090d] text-white">
          <p className="animate-pulse text-sm text-zinc-400">
            Loading your dashboard...
          </p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
