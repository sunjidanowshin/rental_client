"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AuthErrorAlert from "@/components/auth/AuthErrorAlert";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { signIn, useSession } from "@/lib/auth-client";
import { isValidEmail } from "@/lib/validation";

const INPUT_CLASSES =
  "h-12 w-full rounded-xl border border-base-300 bg-base-100 px-4 text-sm text-base-content outline-none transition placeholder:text-base-content/35 focus:border-primary focus:ring-2 focus:ring-primary/15";

export default function LoginForm({
  redirectTo = "/dashboard",
  oauthError = "",
  oauthErrorDescription = "",
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const oauthErrorMessage = getAuthErrorMessage(
    oauthError,
    oauthErrorDescription,
  );
  const oauthErrorCallbackURL =
    redirectTo === "/dashboard"
      ? "/login?error=oauth"
      : `/login?error=oauth&redirect=${encodeURIComponent(redirectTo)}`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (oauthErrorMessage) {
      toast.error(oauthErrorMessage);
    }
  }, [oauthErrorMessage]);

  useEffect(() => {
    if (!isPending && session) {
      router.replace(redirectTo);
    }
  }, [isPending, session, redirectTo, router]);

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(Object.values(nextErrors)[0]);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const { error } = await signIn.email({
      email: email.trim(),
      password,
      rememberMe,
    });

    setSubmitting(false);

    if (error) {
      toast.error(error.message || "Could not log you in. Check your details.");
      return;
    }

    toast.success("Logged in successfully. Welcome back!");
    router.replace(redirectTo);
    router.refresh();
  }

  return (
    <div>
      <AuthErrorAlert message={oauthErrorMessage} className="mb-5" />
      <GoogleAuthButton
        callbackURL={redirectTo}
        errorCallbackURL={oauthErrorCallbackURL}
      />

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-base-300" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-base-content/40">
          or continue with email
        </span>
        <span className="h-px flex-1 bg-base-300" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-base-content"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) {
                setErrors((current) => ({ ...current, email: undefined }));
              }
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={INPUT_CLASSES}
          />
          {errors.email ? (
            <p id="email-error" className="mt-1.5 text-xs font-medium text-error">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-base-content"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password) {
                  setErrors((current) => ({ ...current, password: undefined }));
                }
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={`${INPUT_CLASSES} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-base-content/45 transition-colors hover:bg-base-200 hover:text-primary"
            >
              {showPassword ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A10.5 10.5 0 0 1 12 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.1 2.3-2 3.4M6.2 6.2C4.2 7.6 2.9 9.5 2.5 12c1 2.8 4.5 7 9.5 7 1.2 0 2.3-.2 3.3-.6" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                >
                  <path d="M2.5 12C3.5 9.2 7 5 12 5s8.5 4.2 9.5 7c-1 2.8-4.5 7-9.5 7s-8.5-4.2-9.5-7Z" />
                  <circle cx="12" cy="12" r="2.5" />
                </svg>
              )}
            </button>
          </div>
          {errors.password ? (
            <p
              id="password-error"
              className="mt-1.5 text-xs font-medium text-error"
            >
              {errors.password}
            </p>
          ) : null}
        </div>

        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-base-content/65">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="checkbox checkbox-primary checkbox-sm"
          />
          Keep me signed in
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary h-12 w-full text-base font-semibold shadow-md shadow-primary/20"
        >
          {submitting ? (
            <>
              <span className="loading loading-spinner loading-sm" />
              Logging in…
            </>
          ) : (
            "Login"
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-base-content/60">
        New to RentGear?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
