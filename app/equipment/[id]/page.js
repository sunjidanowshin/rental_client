import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrivateRoute from "@/components/auth/PrivateRoute";
import AvailabilityPanel from "@/components/equipment/AvailabilityPanel";
import EquipmentActions from "@/components/equipment/EquipmentActions";
import { fetchEquipmentAvailability, fetchEquipmentById } from "@/lib/api";
import { formatPrice, formatRentalType } from "@/lib/equipment";

export const metadata = {
  title: "Equipment Details",
};

function getInitials(name) {
  return (name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-base-content/50">{label}</dt>
      <dd className="text-right text-sm font-semibold text-base-content">
        {value || "—"}
      </dd>
    </div>
  );
}

export default async function EquipmentDetailsPage({ params }) {
  const { id } = await params;

  const [itemResult, availabilityResult] = await Promise.allSettled([
    fetchEquipmentById(id),
    fetchEquipmentAvailability(id),
  ]);

  if (itemResult.status === "rejected") {
    notFound();
  }

  const item = itemResult.value;

  if (!item?.id) {
    notFound();
  }

  const availability =
    availabilityResult.status === "fulfilled" ? availabilityResult.value : null;
  const availabilityError =
    availabilityResult.status === "rejected"
      ? availabilityResult.reason?.message ||
        "Availability could not be loaded."
      : "";

  const ownerInitials = getInitials(item.owner?.name);

  return (
    <PrivateRoute>
      <section className="border-b border-base-300 bg-base-200/60">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-base-content/50">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="transition-colors hover:text-primary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/equipment"
                  className="transition-colors hover:text-primary"
                >
                  All Equipment
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="truncate text-base-content/75">{item.name}</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-10">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-base-300 bg-base-200">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center text-sm text-base-content/40">
                  No image available
                </div>
              )}
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-base-100/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-base-content shadow-sm backdrop-blur">
                  {item.category}
                </span>
                <span
                  className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide shadow-sm ${
                    item.isAvailable
                      ? "bg-success text-success-content"
                      : "bg-base-content/80 text-white"
                  }`}
                >
                  {item.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>
            </div>

            <article className="mt-8 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5 sm:p-8">
              <h2 className="text-xl font-extrabold tracking-tight text-base-content">
                About this equipment
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-base-content/65 sm:text-base">
                {item.description}
              </p>

              <dl className="mt-6 divide-y divide-base-300 border-t border-base-300">
                <DetailRow label="Condition" value={item.condition} />
                <DetailRow label="Brand" value={item.brand} />
                <DetailRow label="Model" value={item.model} />
                <DetailRow
                  label="Available quantity"
                  value={`${item.availableQuantity} unit${
                    item.availableQuantity === 1 ? "" : "s"
                  }`}
                />
              </dl>
            </article>

            <AvailabilityPanel
              availability={availability}
              fallbackQuantity={item.availableQuantity}
              error={availabilityError}
            />

            <article className="mt-6 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm shadow-base-content/5 sm:p-8">
              <h2 className="text-xl font-extrabold tracking-tight text-base-content">
                Rental terms &amp; conditions
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-base-content/65">
                {item.terms}
              </p>
            </article>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xl shadow-base-content/5 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                {formatRentalType(item.rentalType)} rental
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-base-content">
                {item.name}
              </h1>

              <p className="mt-3 flex items-center gap-1.5 text-sm text-base-content/55">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 text-primary"
                >
                  <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                {item.location}
              </p>

              <div className="mt-6 flex items-end gap-2 border-y border-base-300 py-5">
                <span className="text-4xl font-extrabold tracking-tight text-base-content">
                  {formatPrice(item.rentalPrice)}
                </span>
                <span className="pb-1 text-sm font-medium text-base-content/50">
                  / {item.rentalType}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-base-300 bg-base-200/50 p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-extrabold text-primary">
                  {ownerInitials || "O"}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45">
                    Listed by
                  </p>
                  <p className="truncate text-sm font-bold text-base-content">
                    {item.owner?.name || "Verified owner"}
                  </p>
                  {item.owner?.email ? (
                    <p className="truncate text-xs text-base-content/50">
                      {item.owner.email}
                    </p>
                  ) : null}
                </div>
                <span className="ml-auto rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-success">
                  Verified
                </span>
              </div>

              <EquipmentActions item={item} />

              <Link
                href="/equipment"
                className="btn btn-outline mt-5 w-full border-base-300 font-semibold text-base-content hover:border-primary hover:bg-primary/5 hover:text-primary"
              >
                Back to all equipment
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </PrivateRoute>
  );
}
