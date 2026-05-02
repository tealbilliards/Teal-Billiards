"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password.");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7F5EF" }}>
      <div
        className="w-full max-w-md rounded-2xl shadow-sm p-10"
        style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
      >
        {/* Logo / Brand */}
        <div className="mb-8 text-center">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ backgroundColor: "#063F3B" }}
          >
            <span className="text-2xl font-extrabold" style={{ color: "#F6F1E8" }}>T</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "#151817" }}>
            Teal Billiards
          </h1>
          <p className="text-sm mt-1" style={{ color: "#6C746F" }}>
            Billiards Hall Management System
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold mb-1 uppercase tracking-wide"
              style={{ color: "#6C746F" }}
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@tealbilliards.com"
              className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none"
              style={{
                border: "1px solid #E2DDD2",
                backgroundColor: "#F7F5EF",
                color: "#151817",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold mb-1 uppercase tracking-wide"
              style={{ color: "#6C746F" }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none"
              style={{
                border: "1px solid #E2DDD2",
                backgroundColor: "#F7F5EF",
                color: "#151817",
              }}
            />
          </div>

          {error && (
            <p
              className="text-sm rounded-lg px-4 py-2"
              style={{
                color: "#C8443C",
                backgroundColor: "rgba(200,68,60,0.08)",
                border: "1px solid rgba(200,68,60,0.2)",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-sm font-bold rounded-lg transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#0B5B55", color: "#F6F1E8" }}
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
