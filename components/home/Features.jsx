"use client";

import { motion } from "framer-motion";

const FEATURES = [
  {
    title: "Verified equipment owners",
    description:
      "Every listing is reviewed and approved before it goes live, so you always know what you are renting.",
    icon: (
      <>
        <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    title: "Flexible rental periods",
    description:
      "Rent by the day, week, or month. Pick the dates that fit your project and only pay for the time you need.",
    icon: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M3.5 10h17" />
      </>
    ),
  },
  {
    title: "Secure online payments",
    description:
      "Checkout safely and keep every booking, payment, and receipt organised in one simple dashboard.",
    icon: (
      <>
        <rect x="3" y="6" width="18" height="13" rx="2" />
        <path d="M3 10h18M7 15h3" />
      </>
    ),
  },
];

export default function Features() {
  return (
    <section className="border-y border-base-300/70 bg-base-200/50">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            Why RentGear
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
            A rental experience built on trust
          </h2>
          <p className="mt-4 text-base leading-relaxed text-base-content/65">
            Skip the paperwork and the guesswork. RentGear keeps every rental
            clear, flexible, and secure from first search to final return.
          </p>
        </motion.div>

        <div className="mt-12 grid auto-rows-fr gap-5 md:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <motion.article
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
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
                  {feature.icon}
                </svg>
              </span>
              <h3 className="mt-5 text-lg font-bold text-base-content">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                {feature.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
