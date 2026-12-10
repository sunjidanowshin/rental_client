"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatDate, formatMoney } from "@/lib/booking";
import { confirmCheckout } from "@/lib/bookings";
import { statusBadgeClasses, titleCase } from "@/lib/display";

function ResultSkeleton() {
  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm shadow-base-content/5">
      <span className="mx-auto block size-14 rounded-full skeleton" />
      <span className="mx-auto mt-5 block h-6 w-52 skeleton" />
      <span className="mx-auto mt-3 block h-4 w-72 skeleton" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <span key={index} className="block h-10 w-full skeleton rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-base-content/50">{label}</dt>
      <dd className="text-right text-sm font-semibold text-base-content">
        {value || "—"}
      </dd>
    </div>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState("loading");
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!sessionId) {
        setStatus("error");
        setError("The Stripe session id is missing from this link.");
        return;
      }

      setStatus("loading");
      setError("");

      try {
        const result = await confirmCheckout(sessionId);
        if (cancelled) return;
        setBooking(result);
        setStatus("success");
      } catch (confirmError) {
        if (cancelled) return;
        setError(confirmError.message);
        setStatus("error");
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [sessionId, retryKey]);

  if (status === "loading") {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="mt-3 text-sm font-semibold text-base-content">
            Confirming your payment…
          </p>
          <p className="mt-1 text-xs text-base-content/50">
            This only takes a moment. Do not close this page.
          </p>
        </div>
        <ResultSkeleton />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-3xl border border-error/20 bg-base-100 p-8 text-center shadow-sm shadow-base-content/5 sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-error/10 text-error">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="size-7"
          >
            <path d="M12 8v5M12 16.5h.01" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content">
          We could not confirm the payment
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
          {error}
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-base-content/45">
          If you completed the payment, retry confirmation. If you are signed
          out, sign in with the same account and open this link again.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className="btn btn-primary font-semibold shadow-sm shadow-primary/20"
          >
            Retry confirmation
          </button>
          <Link
            href="/dashboard/rentals"
            className="btn btn-outline border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
          >
            Go to my rentals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5 sm:p-8">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-7"
          >
            <path d="m5 12.5 4.5 4.5L19 7" />
          </svg>
        </span>
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-success">
          Payment successful
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
          Your rental is confirmed
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
          Stripe has processed the payment. The booking and transaction details
          are saved to your account.
        </p>
      </div>

      <div className="mt-7 rounded-2xl border border-base-300 bg-base-200/40 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4 border-b border-base-300 pb-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">
              Equipment
            </p>
            <p className="mt-1 truncate text-lg font-extrabold text-base-content">
              {booking.equipmentName}
            </p>
            <p className="truncate text-xs text-base-content/50">
              {booking.equipmentCategory}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-success/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-success">
            {titleCase(booking.paymentStatus)}
          </span>
        </div>

        <dl className="divide-y divide-base-300">
          <SummaryRow
            label="Rental period"
            value={`${formatDate(booking.rentalStartDate)} – ${formatDate(
              booking.rentalEndDate,
            )}`}
          />
          <SummaryRow
            label="Quantity"
            value={`${booking.requiredQuantity} unit${
              booking.requiredQuantity === 1 ? "" : "s"
            }`}
          />
          <SummaryRow label="Total paid" value={formatMoney(booking.totalAmount)} />
          <SummaryRow
            label="Booking status"
            value={
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusBadgeClasses(
                  booking.bookingStatus,
                )}`}
              >
                {titleCase(booking.bookingStatus)}
              </span>
            }
          />
        </dl>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/dashboard/rentals"
          className="btn btn-primary font-semibold shadow-sm shadow-primary/20"
        >
          View my rentals
        </Link>
        <Link
          href="/equipment"
          className="btn btn-outline border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
        >
          Browse more equipment
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<ResultSkeleton />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
