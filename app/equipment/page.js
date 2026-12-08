import Link from "next/link";
import EquipmentBrowser from "@/components/equipment/EquipmentBrowser";
import {
  EQUIPMENT_CATEGORIES,
  RENTAL_TYPES,
  SORT_OPTIONS,
} from "@/lib/equipment";

export const metadata = {
  title: "All Equipment",
  description:
    "Browse approved construction, photography, vehicle, agriculture, electronics, and event equipment for rent.",
};

const asString = (value) =>
  Array.isArray(value) ? value[0] || "" : typeof value === "string" ? value : "";

const readPrice = (value) => {
  const text = asString(value);

  if (!text) return "";

  const price = Number(text);

  return Number.isFinite(price) && price >= 0 ? String(price) : "";
};

function readInitialFilters(searchParams = {}) {
  const category = asString(searchParams.category);
  const rentalType = asString(searchParams.rentalType);
  const availability = asString(searchParams.availability);
  const sort = asString(searchParams.sort);

  return {
    search: asString(searchParams.search).slice(0, 100).trim(),
    category: EQUIPMENT_CATEGORIES.includes(category) ? category : "",
    rentalType: RENTAL_TYPES.some((type) => type.value === rentalType)
      ? rentalType
      : "",
    minPrice: readPrice(searchParams.minPrice),
    maxPrice: readPrice(searchParams.maxPrice),
    availability: availability === "true" || availability === "false"
      ? availability
      : "",
    sort: SORT_OPTIONS.some((option) => option.value === sort)
      ? sort
      : "recent",
  };
}

export default async function EquipmentPage({ searchParams }) {
  const params = await searchParams;
  const initialFilters = readInitialFilters(params);

  return (
    <>
      <section className="relative overflow-hidden border-b border-base-300 bg-base-200/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_90%_0%,rgba(220,38,38,0.12),transparent_70%),radial-gradient(45%_50%_at_0%_100%,rgba(220,38,38,0.06),transparent_70%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-base-content/50">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="transition-colors hover:text-primary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-base-content/75">All Equipment</li>
            </ol>
          </nav>

          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            Approved listings
          </span>

          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-base-content sm:text-4xl lg:text-5xl">
            Find the right gear for the job.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-base-content/60 sm:text-base">
            Search by name or location, narrow the catalogue with filters, and
            sort by price or the newest listings. Every item here is approved and
            ready to rent.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <EquipmentBrowser initialFilters={initialFilters} />
      </section>
    </>
  );
}
