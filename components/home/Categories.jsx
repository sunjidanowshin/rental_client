"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  EQUIPMENT_CATEGORIES,
  getCategoryImage,
} from "@/lib/equipment";

const CATEGORY_COPY = {
  "Construction Equipment": "Excavators, mixers, and site essentials.",
  "Photography Equipment": "Cameras, lenses, gimbals, and lighting.",
  "Vehicles & Transportation": "Vans, trailers, and transport gear.",
  "Agriculture Equipment": "Tractors, chippers, and field equipment.",
  Electronics: "Projectors, audio, and presentation kit.",
  "Event Equipment": "Tents, uplighting, and party essentials.",
};

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Categories() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-2xl"
      >
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
          Browse by category
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
          The right equipment for every kind of work.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-base-content/65">
          From heavy construction to weekend events, explore the six categories
          our renters search for most.
        </p>
      </motion.div>

      <div className="mt-10 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {EQUIPMENT_CATEGORIES.map((category, index) => (
          <motion.article
            key={category}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              delay: Math.min(index * 0.06, 0.3),
              ease: [0.22, 1, 0.36, 1],
            }}
            className="group overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-sm shadow-base-content/5 transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/10"
          >
            <Link
              href={`/equipment?category=${encodeURIComponent(category)}`}
              className="block"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-base-200">
                <Image
                  src={getCategoryImage(category)}
                  alt={`${category} rentals`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                />

                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-base-content shadow-sm">
                  Popular
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="text-xl font-extrabold leading-snug tracking-tight">
                    {category}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">
                    {CATEGORY_COPY[category]}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-white">
                    Explore category
                    <ArrowIcon />
                  </span>
                </div>
              </div>
            </Link>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
