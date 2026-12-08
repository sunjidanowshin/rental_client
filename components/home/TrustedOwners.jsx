"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const OWNER_BENEFITS = [
  "Set your own daily, weekly, or monthly rates",
  "Approve every booking before it is confirmed",
  "Get paid securely through the platform",
];

const PLATFORM_STATS = [
  { value: "1,200+", label: "Rentals completed" },
  { value: "4.9/5", label: "Average rental rating" },
  { value: "35+", label: "Cities served" },
  { value: "98%", label: "On-time returns" },
];

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5"
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export default function TrustedOwners() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[2rem] bg-neutral text-neutral-content shadow-2xl shadow-base-content/10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-primary/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-1/4 size-64 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="p-8 sm:p-12 lg:p-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white/85">
              <span className="size-1.5 rounded-full bg-primary" />
              For equipment owners
            </span>

            <h2 className="mt-5 max-w-lg text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Your gear can work harder.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
              Turn idle equipment into income. RentGear gives owners the tools to
              list, approve, and manage rentals without the usual back-and-forth.
            </p>

            <ul className="mt-6 space-y-3">
              {OWNER_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3 text-sm text-white/80">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-content">
                    <CheckIcon />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="btn border-0 bg-white px-6 font-semibold text-primary hover:bg-red-50"
              >
                List your equipment
              </Link>
              <Link
                href="/equipment"
                className="btn border border-white/25 bg-transparent px-6 font-semibold text-white hover:border-white/60 hover:bg-white/10"
              >
                Browse the catalogue
              </Link>
            </div>
          </div>

          <div className="relative border-t border-white/10 bg-base-100 p-8 text-base-content sm:p-12 lg:border-l lg:border-t-0 lg:p-14">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Trusted by the community
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-base-content/60">
              Owners and renters keep the marketplace moving with clear listings,
              careful handovers, and reliable returns.
            </p>

            <dl className="mt-7 grid grid-cols-2 gap-3">
              {PLATFORM_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-base-300 bg-base-200/50 p-4"
                >
                  <dt className="text-2xl font-extrabold tracking-tight text-base-content">
                    {stat.value}
                  </dt>
                  <dd className="mt-1 text-xs font-medium leading-snug text-base-content/50">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-base-300 p-4">
              <div className="flex -space-x-2">
                {["TR", "MO", "AP", "JC"].map((initials, index) => (
                  <span
                    key={initials}
                    className={`grid size-8 place-items-center rounded-full border-2 border-base-100 text-[10px] font-extrabold text-white ${
                      index % 2 === 0 ? "bg-primary" : "bg-neutral"
                    }`}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <p className="text-xs font-semibold leading-snug text-base-content/60">
                Verified owners across construction, photography, events, and more.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
