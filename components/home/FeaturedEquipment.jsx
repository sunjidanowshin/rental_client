"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import EquipmentCard from "@/components/equipment/EquipmentCard";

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
      className="size-4"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function FeaturedEquipment({ items = [] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            Featured equipment
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl">
            Gear renters are booking this week.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-base-content/65">
            Six recently approved listings from verified owners, ready for your
            next project. Every item includes clear pricing and pickup details.
          </p>
        </div>

        <Link
          href="/equipment"
          className="btn btn-outline btn-sm w-fit border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
        >
          View all equipment
          <ArrowIcon />
        </Link>
      </motion.div>

      {items.length > 0 ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <EquipmentCard key={item.id} item={item} index={index} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-base-300 bg-base-200/40 px-6 py-14 text-center">
          <h3 className="text-lg font-bold text-base-content">
            Featured listings are on the way
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/55">
            Browse the full catalogue while our newest approved equipment is
            being added.
          </p>
          <Link href="/equipment" className="btn btn-primary btn-sm mt-5 font-semibold">
            Browse all equipment
          </Link>
        </div>
      )}
    </section>
  );
}
