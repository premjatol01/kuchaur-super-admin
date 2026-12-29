import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Store,
  CreditCard,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import Button from "../../components/ui/Button";
import useAuthStore from "../../store/authStore";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [localError, setLocalError] = useState("");

  const navigate = useNavigate();
  const { login, isLoading, error } = useAuthStore();

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email address is required";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!validate()) return;

    try {
      await login(email.trim(), password, rememberMe);
      toast.success("Signed in to Super Admin dashboard");
      navigate("/", { replace: true });
    } catch (err) {
      setLocalError(err?.message || "Invalid email or password");
    }
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-theme text-theme flex">
      {/* Left Context Panel (Desktop) — Quiet Obsidian Ledger */}
      <div className="hidden lg:flex lg:w-[46%] bg-[#171614] text-[#efe9de] flex-col justify-between p-12 border-r border-white/10">
        <div>
          <div className="inline-flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center font-medium text-xs text-white">
              KA
            </div>
            <div>
              <span className="text-base font-medium tracking-[-0.01em] text-[#efe9de] block">
                KuchAur
              </span>
              <span className="text-xs text-[#aaa398] block">
                Super admin console
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-8 max-w-md">
          <h2 className="text-3xl font-medium leading-[1.15] tracking-[-0.02em] text-[#efe9de]">
            Oversee restaurants, subscriptions and platform operations in one place
          </h2>

          <div className="space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 text-[#efe9de]">
                <Store size={16} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-medium text-[#efe9de]">Restaurant directory</p>
                <p className="text-xs text-[#aaa398] mt-0.5 leading-relaxed">
                  Onboard outlets, verify status and track live table volume across regions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 text-[#efe9de]">
                <CreditCard size={16} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-medium text-[#efe9de]">Subscriptions and billing</p>
                <p className="text-xs text-[#aaa398] mt-0.5 leading-relaxed">
                  Manage plan tiers, verify manual payment proofs and handle renewals.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 text-[#efe9de]">
                <SlidersHorizontal size={16} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-medium text-[#efe9de]">Global controls</p>
                <p className="text-xs text-[#aaa398] mt-0.5 leading-relaxed">
                  Configure master menu items, QR templates and maintenance settings.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#8a847a]">
          Authorized platform administrators only
        </p>
      </div>

      {/* Right Login Form Panel */}
      <div className="w-full lg:w-[54%] flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md bg-surface rounded-2xl border border-theme p-6 sm:p-8 shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
          {/* Header */}
          <div className="mb-6">
            <div className="w-10 h-10 rounded-xl bg-surface-raised border border-theme text-theme flex items-center justify-center mb-4">
              <ShieldCheck size={18} strokeWidth={1.5} className="text-primary" />
            </div>
            <h1 className="text-2xl font-medium tracking-[-0.02em] text-theme">
              Sign in to Super Admin
            </h1>
            <p className="text-sm text-secondary mt-1">
              Enter your administrator email and password
            </p>
          </div>

          {displayError && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-xs flex items-start gap-2"
            >
              <AlertCircle size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} noValidate className="space-y-4">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="super-admin-email" className="text-sm font-medium text-theme">
                Email address <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
                  <Mail size={16} strokeWidth={1.5} />
                </span>
                <input
                  id="super-admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
                    if (localError) setLocalError("");
                  }}
                  placeholder="superadmin@kuchaur.com"
                  className={`w-full h-10 pl-9 pr-3 rounded-lg border text-sm text-theme bg-surface transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-2 ${
                    fieldErrors.email
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                  }`}
                  required
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="super-admin-password" className="text-sm font-medium text-theme">
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
                  <Lock size={16} strokeWidth={1.5} />
                </span>
                <input
                  id="super-admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
                    if (localError) setLocalError("");
                  }}
                  placeholder="Enter password"
                  className={`w-full h-10 pl-9 pr-10 rounded-lg border text-sm text-theme bg-surface transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-2 ${
                    fieldErrors.password
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted hover:text-theme transition-colors duration-150"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--color-primary)] cursor-pointer"
                />
                <span>Keep me signed in (3-day active session)</span>
              </label>
            </div>

            <Button type="submit" loading={isLoading} size="lg" className="w-full mt-2">
              <span>{isLoading ? "Signing in..." : "Sign in"}</span>
              {!isLoading && <ArrowRight size={16} strokeWidth={1.5} />}
            </Button>
          </form>

          <p className="mt-6 pt-4 border-t border-theme text-center text-xs text-muted">
            Restricted to Super Admin accounts
          </p>
        </div>
      </div>
    </div>
  );
}
