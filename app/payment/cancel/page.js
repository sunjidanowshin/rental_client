import Link from "next/link";

export const metadata = {
  title: "Payment cancelled",
};

export default async function PaymentCancelPage({ searchParams }) {
  const params = await searchParams;
  const bookingId =
    typeof params?.booking_id === "string" ? params.booking_id : "";

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="rounded-3xl border border-base-300 bg-base-100 p-8 text-center shadow-sm shadow-base-content/5 sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-warning/10 text-warning">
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

        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-warning">
          Checkout cancelled
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
          Payment was not completed
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
          No charge was made. Your booking is still pending payment, so you can
          return to the equipment and start checkout again whenever you are
          ready.
        </p>

        {bookingId ? (
          <p className="mx-auto mt-4 max-w-md truncate rounded-xl bg-base-200/60 px-3 py-2 text-xs text-base-content/45">
            Booking reference: {bookingId}
          </p>
        ) : null}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/equipment"
            className="btn btn-primary font-semibold shadow-sm shadow-primary/20"
          >
            Back to equipment
          </Link>
          <Link
            href="/dashboard/rentals"
            className="btn btn-outline border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
          >
            View my rentals
          </Link>
        </div>
      </div>
    </section>
  );
}
