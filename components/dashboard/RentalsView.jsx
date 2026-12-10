"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { formatDate } from "@/lib/booking";
import {
  fetchAllBookings,
  fetchMyBookings,
  fetchOwnerBookings,
} from "@/lib/bookings";
import { formatDateTime, statusBadgeClasses, titleCase } from "@/lib/display";

const LOADERS = {
  customer: fetchMyBookings,
  owner: fetchOwnerBookings,
  admin: fetchAllBookings,
};

const EMPTY_MESSAGES = {
  customer:
    "You have not booked any equipment yet. Browse the catalogue to start your first rental.",
  owner:
    "No rentals have been placed on your equipment yet. New bookings will appear here.",
  admin:
    "No rentals have been created on the platform yet.",
};

function StatusBadge({ value }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusBadgeClasses(
        value,
      )}`}
    >
      {titleCase(value)}
    </span>
  );
}

function EquipmentCell({ booking }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-base-200">
        {booking.equipmentImage ? (
          <Image
            src={booking.equipmentImage}
            alt={booking.equipmentName}
            fill
            unoptimized
            sizes="44px"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="min-w-0">
        <p className="max-w-[16rem] truncate text-sm font-bold text-base-content">
          {booking.equipmentName || "Equipment"}
        </p>
        <p className="truncate text-xs text-base-content/45">
          {booking.equipmentCategory || booking.rentalType || "Rental"}
        </p>
      </div>
    </div>
  );
}

function PersonCell({ name, email }) {
  return (
    <div className="min-w-0">
      <p className="max-w-[12rem] truncate text-sm font-semibold text-base-content">
        {name || "—"}
      </p>
      <p className="max-w-[12rem] truncate text-xs text-base-content/45">
        {email || "—"}
      </p>
    </div>
  );
}

function TableSkeleton({ columns }) {
  return (
    <tbody>
      {Array.from({ length: 4 }).map((_, rowIndex) => (
        <tr key={rowIndex} className="border-b border-base-200 last:border-0">
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <td key={columnIndex} className="px-4 py-4">
              <span className="skeleton block h-4 w-full max-w-[8rem]" />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export default function RentalsView() {
  const { data: session } = useSession();
  const role = session?.user?.role || "customer";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const loader = LOADERS[role] || LOADERS.customer;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const items = await loader();
        if (!cancelled) setBookings(Array.isArray(items) ? items : []);
      } catch (loadError) {
        if (!cancelled) setError(loadError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [role, retryKey]);

  const showCustomer = role !== "customer";
  const showOwner = role === "admin";
  const showQuantity = role !== "customer";
  const columnCount = 5 + (showCustomer ? 1 : 0) + (showOwner ? 1 : 0) + (showQuantity ? 1 : 0);

  const title =
    role === "customer"
      ? "My rentals"
      : role === "owner"
        ? "My equipment rental"
        : "All rentals";

  const description =
    role === "customer"
      ? "Every booking you have made, with dates, payment, and rental status."
      : role === "owner"
        ? "Bookings placed on equipment you own, including customer contact details."
        : "Every booking on the platform, with customer, owner, and payment details.";

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/55">
          {description}
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm shadow-base-content/5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 px-4 py-3.5 sm:px-5">
          <p className="text-sm font-semibold text-base-content">
            {loading ? "Loading rentals…" : `${bookings.length} rental${bookings.length === 1 ? "" : "s"}`}
          </p>
          {role === "customer" ? (
            <Link
              href="/equipment"
              className="btn btn-primary btn-sm font-semibold shadow-sm shadow-primary/20"
            >
              Book equipment
            </Link>
          ) : null}
        </div>

        {error ? (
          <div className="p-5">
            <div className="rounded-xl border border-error/20 bg-error/5 p-4">
              <p className="text-sm font-semibold text-base-content">
                We could not load the rentals.
              </p>
              <p className="mt-1 text-xs text-base-content/55">{error}</p>
              <button
                type="button"
                onClick={() => setRetryKey((key) => key + 1)}
                className="btn btn-outline btn-sm mt-3 border-base-300 font-semibold"
              >
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full min-w-[760px]">
              <thead>
                <tr className="border-base-300 text-[10px] uppercase tracking-wider text-base-content/45">
                  <th className="bg-base-200/50 font-bold">Equipment</th>
                  {showCustomer ? (
                    <th className="bg-base-200/50 font-bold">Customer</th>
                  ) : null}
                  {showOwner ? (
                    <th className="bg-base-200/50 font-bold">Owner</th>
                  ) : null}
                  <th className="bg-base-200/50 font-bold">Rental period</th>
                  {showQuantity ? (
                    <th className="bg-base-200/50 font-bold">Quantity</th>
                  ) : null}
                  <th className="bg-base-200/50 font-bold">Amount</th>
                  <th className="bg-base-200/50 font-bold">Payment</th>
                  <th className="bg-base-200/50 font-bold">Booking status</th>
                  {role === "customer" ? (
                    <th className="bg-base-200/50 font-bold">Booked on</th>
                  ) : null}
                </tr>
              </thead>

              {loading ? (
                <TableSkeleton columns={columnCount} />
              ) : bookings.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={columnCount}>
                      <div className="px-4 py-12 text-center">
                        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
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
                            <rect x="3" y="5" width="18" height="16" rx="2" />
                            <path d="M16 3v4M8 3v4M3 11h18" />
                          </svg>
                        </span>
                        <p className="mt-3 text-sm font-bold text-base-content">
                          No rentals to show
                        </p>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-base-content/50">
                          {EMPTY_MESSAGES[role]}
                        </p>
                        {role === "customer" ? (
                          <Link
                            href="/equipment"
                            className="btn btn-primary btn-sm mt-4 font-semibold"
                          >
                            Browse equipment
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {bookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-base-200 transition-colors hover:bg-base-200/40"
                    >
                      <td>
                        <EquipmentCell booking={booking} />
                      </td>
                      {showCustomer ? (
                        <td>
                          <PersonCell
                            name={booking.customerName}
                            email={booking.customerEmail}
                          />
                        </td>
                      ) : null}
                      {showOwner ? (
                        <td>
                          <PersonCell
                            name={booking.ownerName}
                            email={booking.ownerEmail}
                          />
                        </td>
                      ) : null}
                      <td>
                        <p className="whitespace-nowrap text-sm font-medium text-base-content">
                          {formatDate(booking.rentalStartDate)}
                        </p>
                        <p className="whitespace-nowrap text-xs text-base-content/45">
                          to {formatDate(booking.rentalEndDate)} ·{" "}
                          {booking.rentalDays || 0} day
                          {booking.rentalDays === 1 ? "" : "s"}
                        </p>
                      </td>
                      {showQuantity ? (
                        <td className="text-sm font-medium text-base-content">
                          {booking.requiredQuantity}
                        </td>
                      ) : null}
                      <td className="whitespace-nowrap text-sm font-extrabold text-base-content">
                        ${Number(booking.totalAmount || 0).toFixed(2)}
                      </td>
                      <td>
                        <StatusBadge value={booking.paymentStatus} />
                      </td>
                      <td>
                        <StatusBadge value={booking.bookingStatus} />
                      </td>
                      {role === "customer" ? (
                        <td className="whitespace-nowrap text-xs text-base-content/55">
                          {formatDateTime(booking.createdAt)}
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
