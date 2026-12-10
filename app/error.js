"use client";

import Link from "next/link";

export default function GlobalError({ error, reset }) {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="rounded-full border border-error/20 bg-error/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-error">
        Something went wrong
      </span>

      <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
        This page could not be loaded
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-base-content/65 sm:text-base">
        An unexpected error interrupted the request. Try again, or head back
        home and keep browsing the gear.
      </p>

      {error?.digest ? (
        <p className="mt-3 rounded-lg bg-base-200 px-3 py-1.5 text-[11px] text-base-content/45">
          Reference: {error.digest}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => reset()}
          className="btn btn-primary px-6 font-semibold"
        >
          Try again
        </button>
        <Link
          href="/"
          className="btn btn-outline border-base-300 px-6 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
