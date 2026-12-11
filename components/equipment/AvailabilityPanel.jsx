import { formatDate } from "@/lib/booking";
import {
  getAvailableQuantity,
  getNextAvailableDate,
  toDateKey,
} from "@/lib/availability";

function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  );
}

function RangeRow({ range }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-base-300 bg-base-200/40 px-3 py-2.5">
      <span className="min-w-0 text-sm font-medium text-base-content">
        {formatDate(range.rentalStartDate)} – {formatDate(range.rentalEndDate)}
      </span>
      <span className="shrink-0 rounded-full bg-base-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-base-content/55">
        {range.quantity} booked
      </span>
    </li>
  );
}

export default function AvailabilityPanel({ availability, fallbackQuantity = 0, error = "" }) {
  const totalQuantity = Math.max(
    0,
    Number(availability?.totalQuantity ?? fallbackQuantity) || 0,
  );
  const bookedRanges = Array.isArray(availability?.bookedRanges)
    ? availability.bookedRanges
    : [];
  const hasError = Boolean(error);
  const today = toDateKey(new Date().toISOString());
  const availableToday = hasError
    ? totalQuantity
    : getAvailableQuantity(totalQuantity, bookedRanges, today, today);
  const fullyBookedToday =
    !hasError && totalQuantity > 0 && availableToday === 0;
  const nextAvailable = fullyBookedToday
    ? getNextAvailableDate(totalQuantity, bookedRanges, today)
    : null;

  return (
    <article className="mt-6 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
            <CalendarIcon />
          </span>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-base-content">
              Availability
            </h2>
            <p className="mt-1 text-sm text-base-content/55">
              Live dates already reserved by paid or confirmed bookings.
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide ${
            totalQuantity === 0 || fullyBookedToday || hasError
              ? "bg-base-content/10 text-base-content/60"
              : "bg-success/10 text-success"
          }`}
        >
          {hasError
            ? "Live availability unavailable"
            : totalQuantity === 0
              ? "Currently unavailable"
              : fullyBookedToday
                ? "Fully booked today"
                : `${availableToday} of ${totalQuantity} available today`}
        </span>
      </div>

      {error ? (
        <div className="mt-5 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm leading-relaxed text-base-content/70">
          Live booked dates could not be loaded right now. The owner offers{" "}
          {totalQuantity} unit{totalQuantity === 1 ? "" : "s"} and the server
          will re-check availability before payment.
        </div>
      ) : null}

      {fullyBookedToday ? (
        <div className="mt-5 rounded-xl border border-warning/30 bg-warning/10 p-4">
          <p className="text-sm font-bold text-base-content">
            {nextAvailable
              ? `Available from ${formatDate(nextAvailable)}`
              : "Fully booked for the next two years"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-base-content/60">
            Every unit is reserved for today. Pick a later date in the booking
            form, or check the booked ranges below.
          </p>
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45">
            Total quantity
          </p>
          <p className="mt-1 text-2xl font-extrabold tracking-tight text-base-content">
            {totalQuantity} unit{totalQuantity === 1 ? "" : "s"}
          </p>
        </div>
        <p className="text-xs leading-relaxed text-base-content/50 sm:max-w-[18rem] sm:text-right">
          Availability is calculated per calendar day, so a same-day rental
          still occupies one day.
        </p>
      </div>

      <div className="mt-5 border-t border-base-300 pt-5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-base-content/45">
          Already booked dates
        </h3>

        {bookedRanges.length === 0 ? (
          <p className="mt-2 text-sm text-base-content/55">
            {hasError
              ? "Booked dates will appear here once live availability loads."
              : "No paid bookings yet. Every date is currently open."}
          </p>
        ) : (
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
            {bookedRanges.map((range, index) => (
              <RangeRow
                key={`${range.rentalStartDate}-${range.rentalEndDate}-${index}`}
                range={range}
              />
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
