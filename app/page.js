import Link from "next/link";
import Hero from "@/components/home/Hero";
import Features from "@/components/home/Features";
import FeaturedEquipment from "@/components/home/FeaturedEquipment";
import Categories from "@/components/home/Categories";
import HowItWorks from "@/components/home/HowItWorks";
import TrustedOwners from "@/components/home/TrustedOwners";
import Reviews from "@/components/home/Reviews";
import { fetchFeaturedEquipment } from "@/lib/api";

export default async function HomePage() {
  let featuredEquipment = [];

  try {
    featuredEquipment = await fetchFeaturedEquipment({ limit: 6 });
  } catch {
    featuredEquipment = [];
  }

  return (
    <>
      <Hero />
      <FeaturedEquipment items={featuredEquipment} />
      <Features />
      <Categories />
      <HowItWorks />
      <TrustedOwners />
      <Reviews />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-content sm:px-10 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-black/10"
          />

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to rent with confidence?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                Create a free account to book equipment, save favourites, and
                manage every rental from one dashboard.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="btn btn-lg border-0 bg-white px-7 font-semibold text-primary hover:bg-red-50"
              >
                Create free account
              </Link>
              <Link
                href="/equipment"
                className="btn btn-lg border border-white/50 bg-transparent px-7 font-semibold text-white hover:border-white hover:bg-white/10"
              >
                Browse equipment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
