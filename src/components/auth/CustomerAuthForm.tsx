"use client";

import React, { useState, useCallback, memo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, Lock, Mail, User, Eye, EyeOff, Phone } from "lucide-react";
import {
  createSupabaseBrowserClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/client";

type AuthMode = "login" | "signup";

interface CustomerAuthFormProps {
  mode: AuthMode;
}

interface PasswordInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  showPassword: boolean;
  onToggleShow: () => void;
  label: string;
  id: string;
  required?: boolean;
  autoComplete?: string;
  error?: boolean;
}

const PasswordInput = memo(function PasswordInput({
  value,
  onChange,
  placeholder,
  showPassword,
  onToggleShow,
  label,
  id,
  required = true,
  autoComplete,
  error = false,
}: PasswordInputProps) {
  return (
    <div className="relative">
      <label htmlFor={id} className="royal-label">
        {label} *
      </label>
      <div className="relative">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          required={required}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="royal-input pr-12"
          aria-invalid={error}
        />
        <button
          type="button"
          onClick={onToggleShow}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-burgundy-700 transition-colors"
          aria-label={showPassword ? "Hide password" : "Show password"}
          tabIndex={-1}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
});

export function CustomerAuthForm({ mode }: CustomerAuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabasePublicConfigured();

  const redirectTo = searchParams.get("redirect") || "/";
  const isLogin = mode === "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (!isLogin && password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    if (!isLogin) {
      if (!fullName.trim()) {
        errors.fullName = "Full name is required.";
      }
      if (!phone.trim()) {
        errors.phone = "Phone number is required for order tracking.";
      } else {
        const cleanPhone = phone.replace(/\s/g, "");
        if (!/^[\+]?[0-9]{10,}$/.test(cleanPhone)) {
          errors.phone = "Please enter a valid phone number (10+ digits).";
        }
      }
      if (password !== confirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError(Object.values(errors)[0]);
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!validateForm()) return;

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError || !data.user) {
          setError(signInError?.message || "Invalid credentials. Please check your email and password.");
          return;
        }
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError || !data.user) {
          setError(signUpError?.message || "Failed to create account. Please try again.");
          return;
        }

        // If email confirmation is required, show a message
        if (data.user && !data.session) {
          setError("Account created! Please check your email to confirm your account before signing in.");
          return;
        }
      }

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : `${isLogin ? "Sign in" : "Sign up"} failed. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: "google" | "github") => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setError(error.message);
        setLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `OAuth ${provider} failed.`);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="royal-card space-y-5 p-6 sm:p-8" noValidate>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-burgundy-800 text-gold-300">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-serif text-3xl font-semibold text-burgundy-950">
            {isLogin ? "Welcome Back" : "Create Your Account"}
          </h1>
          <p className="text-xs text-ink-600">
            {isLogin
              ? "Sign in to track orders, save favorites, and checkout faster"
              : "Join to enjoy faster checkout, order history, and exclusive offers"}
          </p>
        </div>
      </div>

      {!configured && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          Configure <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
          in <code className="font-mono">.env.local</code> first.
        </div>
      )}

      {!isLogin && (
        <>
          <div>
            <label htmlFor="full-name" className="royal-label">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-400" />
              <input
                id="full-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearFieldError("fullName");
                }}
                placeholder="e.g., Rajesh Sharma"
                className="royal-input pl-10"
                aria-invalid={!!fieldErrors.fullName}
              />
            </div>
            {fieldErrors.fullName && (
              <p className="mt-1 text-xs text-rose-600" role="alert">{fieldErrors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="royal-label">
              Phone Number *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-400" />
              <input
                id="phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearFieldError("phone");
                }}
                placeholder="e.g., +91 98765 43210"
                className="royal-input pl-10"
                aria-invalid={!!fieldErrors.phone}
              />
            </div>
            <p className="mt-1 text-xs text-ink-500">Used for order updates &amp; tracking via SMS/WhatsApp</p>
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-rose-600" role="alert">{fieldErrors.phone}</p>
            )}
          </div>
        </>
      )}

      <div>
        <label htmlFor="email" className="royal-label">
          Email Address *
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-400" />
          <input
            id="email"
            type="email"
            required
            autoComplete={isLogin ? "email" : "email"}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            placeholder="e.g., rajesh@example.com"
            className="royal-input pl-10"
            aria-invalid={!!fieldErrors.email}
          />
        </div>
        {fieldErrors.email && (
          <p className="mt-1 text-xs text-rose-600" role="alert">{fieldErrors.email}</p>
        )}
      </div>

      <PasswordInput
        id="password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          clearFieldError("password");
        }}
        placeholder="Enter your password"
        label="Password"
        showPassword={showPassword}
        onToggleShow={() => setShowPassword(!showPassword)}
        autoComplete={isLogin ? "current-password" : "new-password"}
        error={!!fieldErrors.password}
      />
      {fieldErrors.password && (
        <p className="mt-1 text-xs text-rose-600" role="alert">{fieldErrors.password}</p>
      )}

      {!isLogin && (
        <>
          <PasswordInput
            id="confirm-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError("confirmPassword");
            }}
            placeholder="Confirm your password"
            label="Confirm Password"
            showPassword={showConfirmPassword}
            onToggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
            autoComplete="new-password"
            error={!!fieldErrors.confirmPassword}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1 text-xs text-rose-600" role="alert">{fieldErrors.confirmPassword}</p>
          )}
        </>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !configured}
        className="btn-royal-gold w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{isLogin ? "Signing In..." : "Creating Account..."}</span>
          </>
        ) : (
          <span>{isLogin ? "Sign In" : "Create Account"}</span>
        )}
      </button>

      {/* OAuth Buttons */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gold-400/30" />
        </div>
        <div className="relative flex justify-center text-xs uppercase text-ink-500">
          <span className="bg-[var(--card-bg)] px-2">Or continue with</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuthLogin("google")}
          disabled={loading || !configured}
          className="btn-royal-outline flex items-center justify-center gap-2"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Google</span>
        </button>
        <button
          type="button"
          onClick={() => handleOAuthLogin("github")}
          disabled={loading || !configured}
          className="btn-royal-outline flex items-center justify-center gap-2"
        >
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
          </svg>
          <span>GitHub</span>
        </button>
      </div>

      <p className="text-center text-xs text-ink-600">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <a
          href={`/auth/${isLogin ? "signup" : "login"}`}
          className="font-semibold text-burgundy-700 underline hover:text-burgundy-900"
        >
          {isLogin ? "Sign Up" : "Sign In"}
        </a>
      </p>
    </form>
  );
}