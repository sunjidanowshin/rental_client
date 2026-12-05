"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const FEATURED_ITEMS = [
  {
    name: "Mini Excavator",
    category: "Construction",
    price: "$120",
    tone: "bg-amber-100 text-amber-700",
    icon: (
      <>
        <path d="M4 17h11v-4H6l-2 4Z" />
        <path d="M9 13V8h5l3 5" />
        <path d="M17 8l3-4 2 1.5-2 3.5" />
        <circle cx="7" cy="19" r="2" />
        <circle cx="13" cy="19" r="2" />
      </>
    ),
  },
  {
    name: "DSLR Camera Kit",
    category: "Photography",
    price: "$45",
    tone: "bg-sky-100 text-sky-700",
    icon: (
      <>
        <path d="M4 7h4l2-2h5l2 2h3v12H4V7Z" />
        <circle cx="12" cy="13" r="3.5" />
      </>
    ),
  },
  {
    name: "Event Sound System",
    category: "Event Equipment",
    price: "$80",
    tone: "bg-violet-100 text-violet-700",
    icon: (
      <>
        <rect x="6" y="3" width="12" height="18" rx="2" />
        <circle cx="12" cy="9" r="2.5" />
        <circle cx="12" cy="16" r="2" />
      </>
    ),
  },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_10%,rgba(220,38,38,0.10),transparent_70%),radial-gradient(50%_50%_at_10%_90%,rgba(220,38,38,0.05),transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:px-8 lg:pb-28 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            Equipment rental, simplified
          </span>

          <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-base-content sm:text-5xl lg:text-6xl">
            Rent the <span className="text-primary">right gear</span> for every
            project.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-base-content/65 sm:text-lg">
            From excavators to cameras, RentGear connects you with verified local
            owners. Book by the day, week, or month — and get to work faster.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/equipment"
              className="btn btn-primary btn-lg px-7 font-semibold shadow-md shadow-primary/20"
            >
              Browse Equipment
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link
              href="/register"
              className="btn btn-outline btn-lg border-base-300 px-7 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
            >
              List your equipment
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-base-content/60">
            {["Verified owners", "Flexible rentals", "Secure payments"].map(
              (item) => (
                <li key={item} className="flex items-center gap-2">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4 text-primary"
                  >
                    <path d="m5 12.5 4.5 4.5L19 7" />
                  </svg>
                  {item}
                </li>
              ),
            )}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md lg:justify-self-end"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2.5rem] bg-primary/10 blur-2xl"
          />

          <div className="relative rounded-3xl border border-base-300 bg-base-100 p-5 shadow-2xl shadow-primary/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Featured
                </p>
                <h2 className="mt-1 text-lg font-bold text-base-content">
                  Gear near you
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
                <span className="size-1.5 rounded-full bg-success" />
                Available
              </span>
            </div>

            <ul className="mt-5 space-y-3">
              {FEATURED_ITEMS.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center gap-3 rounded-2xl border border-base-300/70 bg-base-100 p-3 transition-colors hover:border-primary/30"
                >
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-xl ${item.tone}`}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-6"
                    >
                      {item.icon}
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-base-content">
                      {item.name}
                    </span>
                    <span className="block text-xs text-base-content/55">
                      {item.category}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-bold text-base-content">
                      {item.price}
                    </span>
                    <span className="block text-[10px] font-medium uppercase tracking-wide text-base-content/45">
                      per day
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href="/equipment"
              className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-base-200 py-2.5 text-sm font-semibold text-base-content/75 transition-colors hover:bg-primary/10 hover:text-primary"
            >
              View all equipment
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-6 -left-3 flex items-center gap-2 rounded-2xl border border-base-300 bg-base-100 px-3.5 py-2.5 shadow-lg shadow-base-content/5 sm:-left-6"
          >
            <span className="grid size-7 place-items-center rounded-full bg-success/10 text-success">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="m5 12.5 4.5 4.5L19 7" />
              </svg>
            </span>
            <span className="text-xs font-semibold text-base-content">
              Every owner is verified
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
