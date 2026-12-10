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
    <div className="min-h-screen bg-theme flex">
      {/* Left Branding Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#c93b07] via-[#d9480f] to-[#f76707] text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 rounded-full bg-amber-300/15 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center font-bold text-lg shadow-lg">
              SA
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-tight">KuchAur</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/20 border border-white/30 tracking-wider">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-white/80 font-medium">Platform Control Console</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <h2 className="text-3xl font-extrabold leading-tight">
            Manage restaurants, subscriptions, and platform operations from one console.
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Store size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">Restaurant Oversight</p>
                <p className="text-xs text-white/80">Onboard, monitor, and manage restaurant accounts across the platform.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <CreditCard size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">Packages & Billing Verification</p>
                <p className="text-xs text-white/80">Configure subscription plans, verify payments, and manage renewals.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <SlidersHorizontal size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">Global Settings & Master Menu</p>
                <p className="text-xs text-white/80">Control maintenance mode, QR templates, and master catalogue items.</p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/75">
          Authorized platform administrators only.
        </p>
      </div>

      {/* Right Login Form Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md bg-surface rounded-2xl shadow-lg border border-theme p-6 sm:p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary-light text-primary flex items-center justify-center mx-auto mb-4">
              <ShieldCheck size={24} />
            </div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary-light text-primary mb-2">
              Super Admin Portal
            </span>
            <h1 className="text-2xl font-bold text-theme">Super Admin Login</h1>
            <p className="text-sm text-secondary mt-1">
              Sign in with your administrator credentials
            </p>
          </div>

          {displayError && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs flex items-start gap-2"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} noValidate className="space-y-4">
            {/* Email */}
            <div className="flex flex-col gap-1">
              <label htmlFor="super-admin-email" className="text-sm font-medium text-theme">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondary">
                  <Mail size={16} />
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
                  className={`w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm text-theme bg-surface transition-colors focus:outline-none focus:ring-2 ${
                    fieldErrors.email
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                  }`}
                  required
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-red-500">{fieldErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label htmlFor="super-admin-password" className="text-sm font-medium text-theme">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondary">
                  <Lock size={16} />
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
                  placeholder="••••••••"
                  className={`w-full pl-9 pr-10 py-2.5 rounded-lg border text-sm text-theme bg-surface transition-colors focus:outline-none focus:ring-2 ${
                    fieldErrors.password
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-secondary hover:text-primary transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-red-500">{fieldErrors.password}</p>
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
                <span>Remember me</span>
              </label>
            </div>

            <Button type="submit" loading={isLoading} size="lg" className="w-full mt-2">
              <span>{isLoading ? "Signing In..." : "Sign In"}</span>
              {!isLoading && <ArrowRight size={16} />}
            </Button>
          </form>

          <p className="mt-6 pt-4 border-t border-theme text-center text-xs text-secondary">
            Restricted access. Only Super Admin accounts can sign in here.
          </p>
        </div>
      </div>
    </div>
  );
}
