"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1580901368919-7738efb0f87e?auto=format&fit=crop&w=1400&q=85";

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
          className="relative mx-auto w-full max-w-xl lg:justify-self-end"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2.5rem] bg-primary/10 blur-2xl"
          />

          <div className="relative overflow-hidden rounded-[2rem] border border-base-300 bg-base-100 shadow-2xl shadow-primary/15">
            <div className="relative aspect-[4/5] sm:aspect-[5/5]">
              <Image
                src={HERO_IMAGE}
                alt="Yellow excavator on a rocky construction site"
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 90vw, 42vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10"
              />

              <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-5">
                <span className="rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-base-content shadow-sm backdrop-blur">
                  Featured near you
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-success-content shadow-sm">
                  <span className="size-1.5 rounded-full bg-white" />
                  Available
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">
                  Project-ready equipment
                </p>
                <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                  From mixers to excavators.
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/75">
                  Verified owners, clear daily rates, and flexible dates — all in
                  one place.
                </p>
                <div className="mt-4 flex items-center gap-4 border-t border-white/20 pt-4">
                  <p>
                    <span className="block text-xl font-extrabold">$45+</span>
                    <span className="block text-[10px] font-medium uppercase tracking-wide text-white/60">
                      per day
                    </span>
                  </p>
                  <span className="h-8 w-px bg-white/20" aria-hidden="true" />
                  <p className="text-xs font-medium leading-snug text-white/75">
                    12 approved listings
                    <br />
                    across 6 categories
                  </p>
                </div>
              </div>
            </div>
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

          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-3 top-20 rounded-2xl border border-base-300 bg-base-100 px-3.5 py-2.5 shadow-lg shadow-base-content/5 sm:-right-5"
          >
            <p className="text-lg font-extrabold leading-none text-base-content">
              4.9<span className="text-xs text-base-content/45">/5</span>
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-base-content/45">
              Renter rating
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
