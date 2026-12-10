"use client";

import { useState } from "react";
import { toast } from "sonner";
import AuthErrorAlert from "@/components/auth/AuthErrorAlert";
import { describeAuthClientError } from "@/lib/auth-errors";
import { signIn } from "@/lib/auth-client";

export default function GoogleAuthButton({
  callbackURL = "/dashboard",
  errorCallbackURL = "/login?error=oauth",
  label = "Continue with Google",
  disabled = false,
}) {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleClick() {
    setLoading(true);
    setErrorMessage("");

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL,
      });

      if (error) {
        const message = describeAuthClientError(error);

        setErrorMessage(message);
        toast.error(message);
        setLoading(false);
      }
      // On success BetterAuth redirects to Google, so the spinner stays active
      // until the browser leaves this page.
    } catch (error) {
      const message = describeAuthClientError(error);

      setErrorMessage(message);
      toast.error(message);
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || loading}
        className="btn btn-outline h-12 w-full gap-3 border-base-300 bg-base-100 text-sm font-semibold text-base-content hover:border-primary hover:bg-base-200/60"
      >
        {loading ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            Connecting to Google…
          </>
        ) : (
          <>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.94 11.94 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
              />
            </svg>
            {label}
          </>
        )}
      </button>

      <AuthErrorAlert message={errorMessage} className="mt-3" />
    </div>
  );
}
