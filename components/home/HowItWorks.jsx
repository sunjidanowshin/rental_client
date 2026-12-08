"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const STEPS = [
  {
    title: "Search and compare",
    description:
      "Filter by category, location, rental type, and budget to find equipment that fits the job.",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m16.5 16.5 4 4" />
      </>
    ),
  },
  {
    title: "Book your dates",
    description:
      "Choose the days you need, confirm availability with the owner, and see the total before you pay.",
    icon: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M3.5 10h17" />
        <path d="m9 14.5 2 2 4-4" />
      </>
    ),
  },
  {
    title: "Pick up and get to work",
    description:
      "Collect the gear or arrange delivery, then return it when the project is done. It is that simple.",
    icon: (
      <>
        <path d="M3 16V7h11v9" />
        <path d="M14 10h4l3 3v3h-7" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="18" cy="18" r="2" />
      </>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section className="border-y border-base-300/70 bg-base-200/60">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
            From search to site in three steps.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-base-content/65">
            No showroom visits and no paperwork maze. Find the gear, lock in your
            dates, and get moving.
          </p>
        </motion.div>

        <div className="relative mt-10 grid gap-5 md:grid-cols-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden border-t border-dashed border-primary/25 md:block"
          />

          {STEPS.map((step, index) => (
            <motion.article
              key={step.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: Math.min(index * 0.08, 0.24),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative h-full rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5"
            >
              <div className="flex items-center justify-between">
                <span className="relative grid size-12 place-items-center rounded-2xl bg-primary text-primary-content shadow-md shadow-primary/20">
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
                    {step.icon}
                  </svg>
                </span>
                <span className="text-4xl font-extrabold leading-none tracking-tight text-base-300">
                  0{index + 1}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold text-base-content">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-base-content/60">
                {step.description}
              </p>
            </motion.article>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.3 }}
          className="mt-8 flex flex-wrap items-center gap-3"
        >
          <Link
            href="/equipment"
            className="btn btn-primary px-6 font-semibold shadow-sm shadow-primary/20"
          >
            Browse equipment
          </Link>
          <span className="text-sm text-base-content/50">
            Most bookings take less than five minutes.
          </span>
        </motion.div>
      </div>
    </section>
  );
}
