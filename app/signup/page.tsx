
"use client";

import { useState } from "react";
import Link from "next/link";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create your account.");
      }

      setSuccess(
        "Your AutoSpec AI account has been created successfully. You can now sign in."
      );

      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070707] px-5 py-12 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(255,255,255,0.09),transparent_40%)]" />

      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#101010] shadow-2xl lg:grid-cols-2">
        <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden p-12 lg:flex">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-60"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/20" />

          <Link href="/" className="relative text-xl font-bold tracking-[0.2em]">
            AUTOSPEC<span className="text-zinc-500">.</span>
          </Link>

          <div className="relative">
            <p className="mb-4 text-xs uppercase tracking-[0.35em] text-zinc-400">
              Your automotive journey starts here
            </p>

            <h1 className="text-5xl font-semibold leading-tight">
              Discover.
              <br />
              Configure.
              <br />
              <span className="text-zinc-400">Drive smarter.</span>
            </h1>

            <p className="mt-6 max-w-sm leading-7 text-zinc-300">
              Explore vehicles, discover their specifications and build your
              personal automotive collection.
            </p>
          </div>

          <p className="relative text-xs text-zinc-400">
            © 2026 AutoSpec AI
          </p>
        </section>

        <section className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">
          <Link
            href="/"
            className="mb-12 text-lg font-bold tracking-[0.2em] lg:hidden"
          >
            AUTOSPEC<span className="text-zinc-500">.</span>
          </Link>

          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
            Create your account
          </p>

          <h2 className="mt-3 text-4xl font-semibold tracking-tight">
            Join AutoSpec.
          </h2>

          <p className="mt-3 text-sm text-zinc-400">
            Create your account and start exploring.
          </p>

          <form onSubmit={handleSignup} className="mt-9 space-y-5">
            {!success && (
              <>
                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Full name
                  </label>

                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm outline-none transition placeholder:text-zinc-600 focus:border-white/40"
                  />
                </div>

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
                  <label className="mb-2 block text-sm text-zinc-300">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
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
              </>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
              >
                {error}
              </p>
            )}

            {success && (
              <div
                role="status"
                className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-400/10">
                    <span className="text-2xl">✓</span>
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      Account Created!
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-zinc-400">
  Welcome to AutoSpec AI! Your account has been created successfully.
  You're all set to explore, discover, and experience smarter driving.
</p>
                  </div>
                </div>

                <Link
                  href="/login"
                  className="mt-5 block w-full rounded-xl bg-white py-3.5 text-center text-sm font-semibold text-black transition hover:bg-zinc-200"
                >
                  Go to Sign In →
                </Link>
              </div>
            )}

            {!success && (
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Creating account..." : "Create Account →"}
              </button>
            )}
          </form>

          <p className="mt-8 text-center text-sm text-zinc-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-white hover:underline"
            >
              Sign in
            </Link>
          </p>

          <Link
            href="/"
            className="mt-8 text-center text-xs text-zinc-600 hover:text-white"
          >
            ← Back to homepage
          </Link>
        </section>
      </div>
    </main>
  );
}
