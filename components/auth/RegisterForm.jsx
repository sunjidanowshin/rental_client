"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AuthErrorAlert from "@/components/auth/AuthErrorAlert";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { signUp, useSession } from "@/lib/auth-client";
import {
  PASSWORD_RULES,
  getPasswordIssues,
  isValidEmail,
  isValidHttpUrl,
} from "@/lib/validation";

const INPUT_CLASSES =
  "h-12 w-full rounded-xl border border-base-300 bg-base-100 px-4 text-sm text-base-content outline-none transition placeholder:text-base-content/35 focus:border-primary focus:ring-2 focus:ring-primary/15";

function describePasswordIssues(issues) {
  const phrases = issues.map(
    (issue) => issue.charAt(0).toLowerCase() + issue.slice(1),
  );

  if (phrases.length === 1) {
    return `Password must contain ${phrases[0]}.`;
  }

  if (phrases.length === 2) {
    return `Password must contain ${phrases[0]} and ${phrases[1]}.`;
  }

  return `Password must contain ${phrases.slice(0, -1).join(", ")}, and ${phrases.at(-1)}.`;
}

export default function RegisterForm({
  oauthError = "",
  oauthErrorDescription = "",
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const oauthErrorMessage = getAuthErrorMessage(
    oauthError,
    oauthErrorDescription,
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (oauthErrorMessage) {
      toast.error(oauthErrorMessage);
    }
  }, [oauthErrorMessage]);

  useEffect(() => {
    if (!isPending && session) {
      router.replace("/dashboard");
    }
  }, [isPending, session, router]);

  const photoPreview = photo.trim();
  const showPhotoPreview = isValidHttpUrl(photoPreview);

  function clearError(field) {
    setErrors((current) => {
      if (!current[field]) return current;
      return { ...current, [field]: undefined };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhoto = photo.trim();
    const passwordIssues = getPasswordIssues(password);

    if (trimmedName.length < 2) {
      nextErrors.name = "Please enter your full name.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!trimmedPhoto) {
      nextErrors.photo = "A profile photo URL is required.";
    } else if (!isValidHttpUrl(trimmedPhoto)) {
      nextErrors.photo =
        "Enter a valid image URL starting with http:// or https://.";
    }

    if (passwordIssues.length > 0) {
      nextErrors.password = describePasswordIssues(passwordIssues);
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(Object.values(nextErrors)[0]);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const { error } = await signUp.email({
      name: trimmedName,
      email: trimmedEmail,
      password,
      image: trimmedPhoto,
    });

    setSubmitting(false);

    if (error) {
      toast.error(error.message || "Could not create your account.");
      return;
    }

    toast.success("Account created successfully. Welcome to RentGear!");
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div>
      <AuthErrorAlert message={oauthErrorMessage} className="mb-5" />
      <GoogleAuthButton
        callbackURL="/dashboard"
        errorCallbackURL="/register?error=oauth"
        label="Sign up with Google"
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
            htmlFor="name"
            className="mb-2 block text-sm font-semibold text-base-content"
          >
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
            placeholder="Ayesha Rahman"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={INPUT_CLASSES}
          />
          {errors.name ? (
            <p id="name-error" className="mt-1.5 text-xs font-medium text-error">
              {errors.name}
            </p>
          ) : null}
        </div>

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
              clearError("email");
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
            htmlFor="photo"
            className="mb-2 block text-sm font-semibold text-base-content"
          >
            Profile photo URL
          </label>
          <input
            id="photo"
            name="photo"
            type="url"
            autoComplete="photo"
            value={photo}
            onChange={(event) => {
              setPhoto(event.target.value);
              clearError("photo");
            }}
            placeholder="https://example.com/photo.jpg"
            aria-invalid={Boolean(errors.photo)}
            aria-describedby={errors.photo ? "photo-error" : "photo-help"}
            className={INPUT_CLASSES}
          />
          {errors.photo ? (
            <p id="photo-error" className="mt-1.5 text-xs font-medium text-error">
              {errors.photo}
            </p>
          ) : (
            <p id="photo-help" className="mt-1.5 text-xs text-base-content/45">
              Paste a direct image link (imgbb, Gravatar, or any public URL).
            </p>
          )}

          {showPhotoPreview ? (
            <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-base-300 bg-base-200/40 p-2">
              <Image
                src={photoPreview}
                alt="Profile photo preview"
                width={36}
                height={36}
                unoptimized
                className="size-9 rounded-full object-cover"
              />
              <span className="text-xs font-medium text-base-content/55">
                Photo preview
              </span>
            </div>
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
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              placeholder="Create a strong password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby="password-requirements"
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

          <ul
            id="password-requirements"
            aria-label="Password requirements"
            className="mt-2.5 space-y-1.5"
          >
            {PASSWORD_RULES.map((rule) => {
              const met = rule.test(password);

              return (
                <li
                  key={rule.id}
                  className={`flex items-center gap-2 text-xs ${
                    met ? "font-medium text-success" : "text-base-content/45"
                  }`}
                >
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded-full ${
                      met ? "bg-success/10 text-success" : "bg-base-200"
                    }`}
                  >
                    {met ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-2.5"
                      >
                        <path d="m5 12.5 4.5 4.5L19 7" />
                      </svg>
                    ) : (
                      <span className="size-1 rounded-full bg-current" />
                    )}
                  </span>
                  {rule.label}
                </li>
              );
            })}
          </ul>

          {errors.password ? (
            <p className="mt-2 text-xs font-medium text-error">
              {errors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary h-12 w-full text-base font-semibold shadow-md shadow-primary/20"
        >
          {submitting ? (
            <>
              <span className="loading loading-spinner loading-sm" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-base-content/60">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
