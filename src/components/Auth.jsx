
import { useState } from "react";
import {
  Headphones,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Ticket,
  ChartNoAxesColumn,
  LoaderCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (isLogin) {
        const { error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (error) throw error;
      } else {
        const { data, error } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              emailRedirectTo:
                window.location.origin + "/",
            },
          });

        if (error) throw error;

        if (!data.session) {
          setMessage(
            "Registration successful! Check your email to confirm your account."
          );
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin(!isLogin);
    setError("");
    setMessage("");
    setPassword("");
    setShowPassword(false);
  }

  const features = [
    {
      icon: Ticket,
      title: "Smart Ticket Management",
      description:
        "Create, assign and resolve support requests.",
    },
    {
      icon: ShieldCheck,
      title: "Role-Based Access",
      description:
        "Secure workspaces for employees, agents and admins.",
    },
    {
      icon: ChartNoAxesColumn,
      title: "Interactive Analytics",
      description:
        "Monitor ticket status and support operations.",
    },
  ];

  return (
    <div className="grid min-h-screen bg-[#09090f] text-white lg:grid-cols-2">

      {/* Left Branding Section */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-violet-950/60 via-[#11111b] to-[#09090f] p-12 lg:flex">

        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-violet-600 p-4">
            <Headphones size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              SupportFlow
            </h1>
            <p className="text-sm text-gray-400">
              IT Service Management
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">

          <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-violet-400">
            Your IT Support Workspace
          </p>

          <h2 className="text-5xl font-bold leading-tight">
            Resolve issues.
            <span className="block text-violet-400">
              Empower teams.
            </span>
          </h2>

          <p className="mt-6 leading-relaxed text-gray-400">
            A centralized platform for managing IT
            support requests, tracking incidents and
            improving service operations.
          </p>

          <div className="mt-12 space-y-6">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >
                  <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-3 text-violet-400">
                    <Icon size={23} />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        <p className="text-xs text-gray-500">
          SupportFlow v1.0 — IT Helpdesk Platform
        </p>

      </section>

      {/* Login Section */}
      <section className="flex items-center justify-center p-5 sm:p-10">

        <div className="w-full max-w-md">

          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-violet-600 p-3">
              <Headphones size={24} />
            </div>
            <h1 className="text-xl font-bold">
              SupportFlow
            </h1>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#11111b] p-6 shadow-2xl sm:p-9">

            <h2 className="text-3xl font-bold">
              {isLogin
                ? "Welcome back"
                : "Create an account"}
            </h2>

            <p className="mt-2 text-sm text-gray-400 ">
              {isLogin
                ? "Sign in to your SupportFlow workspace."
                : "Get started with SupportFlow."}
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] py-4 pl-12 pr-4 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isLogin
                        ? "current-password"
                        : "new-password"
                    }
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    placeholder="Enter your password"
                    required
                    minLength={isLogin ? undefined : 6}
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] py-4 pl-12 pr-12 text-sm outline-none focus:border-violet-500"
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Messages */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
                >
                  {error}
                </div>
              )}

              {message && (
                <div
                  role="status"
                  className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400"
                >
                  {message}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 font-semibold transition hover:bg-violet-500 disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                ) : (
                  <>
                    {isLogin
                      ? "Sign In"
                      : "Create Account"}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

            <div className="mt-7 text-center text-sm text-gray-400">
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={switchMode}
                disabled={loading}
                className="ml-2 font-semibold text-violet-400 hover:text-violet-300"
              >
                {isLogin ? "Register" : "Sign In"}
              </button>
            </div>

          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
            <ShieldCheck size={15} />
            Protected by secure authentication
          </div>

        </div>

      </section>

    </div>
  );
}

export default Auth;
