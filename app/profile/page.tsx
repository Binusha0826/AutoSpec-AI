
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
};

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<ProfileUser | null>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        if (!response.ok || !data.user) {
          throw new Error(data.error || "Unable to load your profile.");
        }

        if (mounted) {
          setUser(data.user);
          setFullName(data.user.name || "");
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your profile."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [router]);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fullName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update your profile.");
      }

      setUser(data.user);
      setFullName(data.user.name);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to sign out. Please try again.");
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign out. Please try again."
      );
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07090d] text-white">
        <p className="animate-pulse text-sm text-zinc-400">
          Loading your profile...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07090d] px-5 text-white">
        <p className="text-sm text-red-300">
          {error || "Unable to load your profile."}
        </p>
      </main>
    );
  }

  const name =
    user.name || user.email?.split("@")[0] || "Driver";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Unavailable";

  return (
    <main className="min-h-screen overflow-hidden bg-[#07090d] text-white">
      {/* Navigation */}
      <header className="border-b border-white/[0.08] bg-[#07090d]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 font-black text-cyan-300">
              A
            </div>

            <div>
              <p className="text-lg font-black">
                AutoSpec <span className="text-cyan-400">AI</span>
              </p>
              <p className="text-[9px] uppercase tracking-[0.3em] text-zinc-500">
                Intelligent automotive
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/"
              className="text-sm font-semibold text-zinc-400 transition hover:text-cyan-300"
            >
              Home
            </Link>

            <Link
              href="/dashboard"
              className="text-sm font-semibold text-zinc-400 transition hover:text-cyan-300"
            >
              Dashboard
            </Link>

            <Link
              href="/maintenance"
              className="text-sm font-semibold text-cyan-400 transition hover:text-cyan-300"
            >
              Maintenance
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold transition hover:border-red-400/50 hover:text-red-300"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Profile Content */}
      <section className="relative mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-20">
        <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-cyan-500/[0.08] blur-[130px]" />

        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-400">
            Account Settings
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            My Profile<span className="text-cyan-400">.</span>
          </h1>

          <p className="mt-4 text-zinc-400">
            Manage your personal information and account details.
          </p>

          {/* Profile Information */}
          <div className="mt-12 grid gap-7 md:grid-cols-[0.8fr_1.2fr]">
            {/* Account Card */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-2xl font-black text-cyan-300">
                {initials || "D"}
              </div>

              <h2 className="mt-6 text-2xl font-bold">{name}</h2>

              <p className="mt-2 break-all text-sm text-zinc-400">
                {user.email}
              </p>

              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                  Member Since
                </p>

                <p className="mt-3 text-sm font-semibold text-zinc-200">
                  {joinedDate}
                </p>
              </div>

              <div className="mt-6">
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  Active Account
                </span>
              </div>
            </div>

            {/* Personal Information */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 md:p-9">
              <h2 className="text-xl font-bold">
                Personal Information
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                Update the information associated with your account.
              </p>

              <form onSubmit={handleSave} className="mt-8 space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    maxLength={80}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-white outline-none transition placeholder:text-zinc-600 focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={user.email || ""}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-zinc-500 outline-none"
                  />

                  <p className="mt-2 text-xs text-zinc-600">
                    Email address cannot be changed here.
                  </p>
                </div>

                {message && (
                  <p className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300">
                    {message}
                  </p>
                )}

                {error && (
                  <p className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving || !fullName.trim()}
                  className="w-full rounded-xl bg-cyan-400 px-6 py-3.5 font-bold text-black transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </form>
            </div>
          </div>

          {/* My Maintenance Card */}
          <div className="group relative mt-7 overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/[0.08] to-white/[0.02] p-7 transition duration-300 hover:border-cyan-400/40 md:p-8">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/[0.08] blur-[80px] transition group-hover:bg-cyan-400/[0.15]" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-2xl">
                    🔧
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-400">
                      Vehicle Care
                    </p>

                    <h2 className="mt-1 text-xl font-black">
                      My Maintenance
                    </h2>
                  </div>
                </div>

                <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-400">
                  Keep track of your vehicle services, maintenance
                  history and upcoming service dates in one place.
                </p>
              </div>

              <Link
                href="/maintenance"
                className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-cyan-400 px-6 py-3.5 text-sm font-bold text-black shadow-lg shadow-cyan-400/10 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Open Maintenance
                <span className="transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </Link>
            </div>
          </div>

          {/* Account ID */}
          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
              Account ID
            </p>

            <p className="mt-3 break-all font-mono text-xs text-zinc-400">
              {user.id}
            </p>
          </div>

          {/* Back Link */}
          <div className="mt-10 text-center">
            <Link
              href="/"
              className="text-sm text-zinc-500 transition hover:text-cyan-300"
            >
              ← Back to AutoSpec AI
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
