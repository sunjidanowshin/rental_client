"use client";

import { motion } from "framer-motion";

const REVIEWS = [
  {
    name: "Maya Chen",
    location: "Austin, TX",
    rating: 5,
    comment:
      "The excavator was delivered on time and the owner walked me through the controls. Booking by the day made the math easy.",
  },
  {
    name: "Daniel Brooks",
    location: "Seattle, WA",
    rating: 5,
    comment:
      "I rented a camera kit for a three-day shoot. Everything arrived charged, cleaned, and in the padded case exactly as listed.",
  },
  {
    name: "Aisha Patel",
    location: "Chicago, IL",
    rating: 4,
    comment:
      "Needed a cargo van for a last-minute move. The listing was accurate, pickup was quick, and the price matched what I saw.",
  },
  {
    name: "Marcus Reed",
    location: "Atlanta, GA",
    rating: 5,
    comment:
      "Our event tent and uplights transformed the space. Clear terms, fair deposit, and a very responsive owner.",
  },
];

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function StarIcon({ filled }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-4 ${
        filled ? "text-warning" : "text-base-content/20"
      }`}
    >
      <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8L12 3Z" />
    </svg>
  );
}

function QuoteIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-8 text-primary/10"
    >
      <path d="M9.2 6C6.3 7.7 4.5 10.3 4.5 13.6c0 2.7 1.5 4.4 3.7 4.4 2 0 3.5-1.4 3.5-3.4 0-1.9-1.3-3.2-3-3.2-.3 0-.6 0-.9.1.5-1.6 1.8-2.9 3.5-3.8L9.2 6Zm9 0c-2.9 1.7-4.7 4.3-4.7 7.6 0 2.7 1.5 4.4 3.7 4.4 2 0 3.5-1.4 3.5-3.4 0-1.9-1.3-3.2-3-3.2-.3 0-.6 0-.9.1.5-1.6 1.8-2.9 3.5-3.8L18.2 6Z" />
    </svg>
  );
}

export default function Reviews() {
  return (
    <section className="border-y border-base-300/70 bg-base-200/60">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
              Customer reviews
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
              Renters keep coming back.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-base-content/65">
              Real feedback from customers who found exactly what they needed —
              and a straightforward rental process to go with it.
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-2xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm">
            <span className="text-3xl font-extrabold tracking-tight text-base-content">
              4.9
            </span>
            <div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <StarIcon key={index} filled />
                ))}
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-base-content/45">
                from 240+ rentals
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-10 grid auto-rows-fr gap-5 md:grid-cols-2">
          {REVIEWS.map((review, index) => (
            <motion.article
              key={review.name}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: Math.min(index * 0.07, 0.28),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex h-full flex-col rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <StarIcon
                        key={starIndex}
                        filled={starIndex < review.rating}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-base-content/40">
                    {review.rating.toFixed(1)} / 5.0
                  </p>
                </div>
                <QuoteIcon />
              </div>

              <p className="mt-4 flex-1 text-sm leading-relaxed text-base-content/70">
                “{review.comment}”
              </p>

              <div className="mt-5 flex items-center gap-3 border-t border-base-300 pt-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                  {getInitials(review.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-base-content">
                    {review.name}
                  </p>
                  <p className="truncate text-xs text-base-content/45">
                    Verified renter · {review.location}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
