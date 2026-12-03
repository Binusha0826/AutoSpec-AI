
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to sign in.");
      }

      router.push("/");
router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070707] px-5 py-12 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_50%,rgba(255,255,255,0.08),transparent_45%)]" />

      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#101010] shadow-2xl lg:grid-cols-2">

        <section className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden p-12 lg:flex">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-60"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/20" />

          <Link href="/" className="relative text-xl font-bold tracking-[0.2em]">
            AUTOSPEC<span className="text-zinc-500">.</span>
          </Link>

          <div className="relative">
            <p className="mb-4 text-xs uppercase tracking-[0.35em] text-zinc-400">
              Welcome back
            </p>

            <h1 className="text-5xl font-semibold leading-tight">
              Your garage.
              <br />
              Your choices.
              <br />
              <span className="text-zinc-400">Your journey.</span>
            </h1>

            <p className="mt-6 max-w-sm leading-7 text-zinc-300">
              Continue exploring vehicles and managing your personal
              automotive collection.
            </p>
          </div>

          <p className="relative text-xs text-zinc-400">
            © 2026 AutoSpec AI
          </p>
        </section>

        <section className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">
          <Link href="/" className="mb-12 text-lg font-bold tracking-[0.2em] lg:hidden">
            AUTOSPEC<span className="text-zinc-500">.</span>
          </Link>

          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
            Account access
          </p>

          <h2 className="mt-3 text-4xl font-semibold tracking-tight">
            Welcome back.
          </h2>

          <p className="mt-3 text-sm text-zinc-400">
            Sign in to access your personal garage.
          </p>

          <form onSubmit={handleLogin} className="mt-9 space-y-5">
            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Email address
              </label>

              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm outline-none transition placeholder:text-zinc-600 focus:border-white/40"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm text-zinc-300">
                  Password
                </label>

                <Link href="/forgot-password" className="text-xs text-zinc-500 hover:text-white">
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 pr-20 text-sm outline-none transition placeholder:text-zinc-600 focus:border-white/40"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-zinc-500">
            Don't have an account?{" "}
            <Link href="/signup" className="font-medium text-white hover:underline">
              Create account
            </Link>
          </p>

          <Link href="/" className="mt-8 text-center text-xs text-zinc-600 hover:text-white">
            ← Back to homepage
          </Link>
        </section>
      </div>
    </main>
  );
}
