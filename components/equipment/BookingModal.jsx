"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  calculateBookingTotal,
  calculateRentalDays,
  calculateRentalUnits,
  formatDate,
  formatMoney,
  getUnitLabel,
  todayInputValue,
  validateBooking,
} from "@/lib/booking";
import {
  getAvailableQuantity,
  getNextAvailableDate,
  getOverlappingRanges,
} from "@/lib/availability";
import { fetchEquipmentAvailability } from "@/lib/api";
import { createCheckout } from "@/lib/bookings";
import { formatPrice, formatRentalType } from "@/lib/equipment";

const EMPTY_FORM = {
  rentalStartDate: "",
  rentalEndDate: "",
  requiredQuantity: "1",
  contactNumber: "",
  deliveryAddress: "",
  additionalNotes: "",
};

const INPUT_CLASSES =
  "h-11 w-full rounded-xl border border-base-300 bg-base-100 px-3 text-sm text-base-content outline-none transition placeholder:text-base-content/35 focus:border-primary focus:ring-2 focus:ring-primary/15";

function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="size-5"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-base-content/50"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-error">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-base-content/45">{hint}</p>
      ) : null}
    </div>
  );
}

export default function BookingModal({ item }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [availability, setAvailability] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  const availableQuantity = Number(item.availableQuantity) || 0;
  const rentalUnitWord =
    item.rentalType === "daily"
      ? "day"
      : item.rentalType === "weekly"
        ? "week"
        : "month";
  const rentalDays = calculateRentalDays(
    form.rentalStartDate,
    form.rentalEndDate,
  );
  const quantity = Number(form.requiredQuantity) || 0;
  const units = calculateRentalUnits(rentalDays, item.rentalType);
  const total = calculateBookingTotal({
    rentalPrice: item.rentalPrice,
    rentalType: item.rentalType,
    rentalDays,
    quantity,
  });

  const totalQuantity = Math.max(
    0,
    Number(availability?.totalQuantity ?? availableQuantity) || 0,
  );
  const bookedRanges = Array.isArray(availability?.bookedRanges)
    ? availability.bookedRanges
    : [];
  const hasValidRange = rentalDays > 0;
  const selectedAvailable =
    hasValidRange && availability
      ? getAvailableQuantity(
          totalQuantity,
          bookedRanges,
          form.rentalStartDate,
          form.rentalEndDate,
        )
      : totalQuantity;
  const overlappingRanges = hasValidRange
    ? getOverlappingRanges(
        bookedRanges,
        form.rentalStartDate,
        form.rentalEndDate,
      )
    : [];
  const reservedForSelection = hasValidRange
    ? Math.max(0, totalQuantity - selectedAvailable)
    : 0;
  const fullyBooked =
    Boolean(availability) && hasValidRange && selectedAvailable === 0;
  const nextAvailableDate = fullyBooked
    ? getNextAvailableDate(
        totalQuantity,
        bookedRanges,
        form.rentalStartDate,
      )
    : null;
  const maxSelectable = hasValidRange ? selectedAvailable : totalQuantity;

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function loadAvailability() {
    setAvailabilityLoading(true);
    setAvailabilityError("");

    try {
      const data = await fetchEquipmentAvailability(item.id);
      setAvailability(data);
    } catch (error) {
      setAvailability(null);
      setAvailabilityError(
        error.message || "Availability could not be loaded.",
      );
    } finally {
      setAvailabilityLoading(false);
    }
  }

  function openModal() {
    setOpen(true);
    loadAvailability();
  }

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function closeModal() {
    if (submitting) return;
    setOpen(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || availabilityLoading) return;

    if (fullyBooked) {
      setErrors({
        requiredQuantity:
          "Every unit is booked for these dates. Choose different dates.",
      });
      toast.error("Those dates are fully booked", {
        description: nextAvailableDate
          ? `Available from ${formatDate(nextAvailableDate)}.`
          : "Choose a different rental period.",
      });
      return;
    }

    const nextErrors = validateBooking(form, {
      availableQuantity: hasValidRange ? selectedAvailable : totalQuantity,
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);

    try {
      const checkout = await createCheckout({
        equipmentId: item.id,
        rentalStartDate: form.rentalStartDate,
        rentalEndDate: form.rentalEndDate,
        requiredQuantity: Number(form.requiredQuantity),
        contactNumber: form.contactNumber.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        additionalNotes: form.additionalNotes.trim(),
      });

      const checkoutUrl = checkout?.url || checkout?.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("Stripe did not return a checkout URL. Please try again.");
      }

      toast.success("Redirecting to secure checkout", {
        description: `${item.name} • ${formatDate(form.rentalStartDate)} – ${formatDate(
          form.rentalEndDate,
        )} • ${formatMoney(checkout?.booking?.totalAmount ?? total)}`,
      });

      // The Stripe Checkout session is created on the server; the browser only
      // follows the hosted URL and never sees a Stripe secret key.
      window.location.assign(checkoutUrl);
    } catch (error) {
      setSubmitting(false);
      toast.error("Could not start the payment", {
        description:
          error?.message ||
          "The server did not return an error message. Please try again.",
      });
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        disabled={!item.isAvailable}
        className="btn btn-primary w-full font-semibold shadow-sm shadow-primary/20 disabled:bg-base-300 disabled:text-base-content/40"
      >
        <CalendarIcon />
        {item.isAvailable ? "Book now" : "Currently unavailable"}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-start justify-center p-4 sm:items-center sm:p-6">
            <button
              type="button"
              aria-label="Close booking dialog"
              onClick={closeModal}
              className="fixed inset-0 bg-base-content/50 backdrop-blur-sm"
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-modal-title"
              className="relative z-10 my-4 w-full max-w-2xl rounded-3xl border border-base-300 bg-base-100 shadow-2xl shadow-base-content/20"
            >
              <div className="flex items-start justify-between gap-4 border-b border-base-300 p-5 sm:p-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                    Reserve equipment
                  </p>
                  <h2
                    id="booking-modal-title"
                    className="mt-1.5 text-xl font-extrabold tracking-tight text-base-content sm:text-2xl"
                  >
                    {item.name}
                  </h2>
                  <p className="mt-1 text-sm text-base-content/55">
                    {formatPrice(item.rentalPrice)} /{" "}
                    {formatRentalType(item.rentalType).toLowerCase()} •{" "}
                    {totalQuantity} unit{totalQuantity === 1 ? "" : "s"} total
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close"
                  className="btn btn-ghost btn-sm btn-square shrink-0 text-base-content/50 hover:bg-base-200 hover:text-base-content"
                >
                  <CloseIcon />
                </button>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                  <Field
                    id="rental-start-date"
                    label="Rental start date"
                    error={errors.rentalStartDate}
                  >
                    <input
                      id="rental-start-date"
                      type="date"
                      value={form.rentalStartDate}
                      min={todayInputValue()}
                      onChange={(event) =>
                        updateField("rentalStartDate", event.target.value)
                      }
                      className={INPUT_CLASSES}
                      required
                    />
                  </Field>

                  <Field
                    id="rental-end-date"
                    label="Rental end date"
                    error={errors.rentalEndDate}
                  >
                    <input
                      id="rental-end-date"
                      type="date"
                      value={form.rentalEndDate}
                      min={form.rentalStartDate || todayInputValue()}
                      onChange={(event) =>
                        updateField("rentalEndDate", event.target.value)
                      }
                      className={INPUT_CLASSES}
                      required
                    />
                  </Field>

                  <Field
                    id="required-quantity"
                    label="Quantity"
                    error={errors.requiredQuantity}
                    hint={
                      hasValidRange && !availabilityError
                        ? `${selectedAvailable} of ${totalQuantity} unit${
                            totalQuantity === 1 ? " is" : "s are"
                          } free for these dates.`
                        : `Up to ${totalQuantity} unit${
                            totalQuantity === 1 ? "" : "s"
                          } per booking.`
                    }
                  >
                    <input
                      id="required-quantity"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max={Math.max(0, maxSelectable)}
                      step="1"
                      value={form.requiredQuantity}
                      onChange={(event) =>
                        updateField("requiredQuantity", event.target.value)
                      }
                      className={INPUT_CLASSES}
                      required
                    />
                  </Field>

                  <Field
                    id="contact-number"
                    label="Contact number"
                    error={errors.contactNumber}
                  >
                    <input
                      id="contact-number"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={30}
                      value={form.contactNumber}
                      onChange={(event) =>
                        updateField("contactNumber", event.target.value)
                      }
                      placeholder="(512) 555-0142"
                      className={INPUT_CLASSES}
                      required
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <Field
                      id="delivery-address"
                      label="Delivery address"
                      error={errors.deliveryAddress}
                    >
                      <textarea
                        id="delivery-address"
                        rows={2}
                        autoComplete="street-address"
                        maxLength={500}
                        value={form.deliveryAddress}
                        onChange={(event) =>
                          updateField("deliveryAddress", event.target.value)
                        }
                        placeholder="Street, city, state, ZIP code"
                        className={`${INPUT_CLASSES} h-auto resize-y py-2.5`}
                        required
                      />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <Field
                      id="additional-notes"
                      label="Additional notes (optional)"
                      error={errors.additionalNotes}
                      hint={`${form.additionalNotes.length}/1000 characters`}
                    >
                      <textarea
                        id="additional-notes"
                        rows={3}
                        maxLength={1000}
                        value={form.additionalNotes}
                        onChange={(event) =>
                          updateField("additionalNotes", event.target.value)
                        }
                        placeholder="Delivery instructions, site details, or anything the owner should know."
                        className={`${INPUT_CLASSES} h-auto resize-y py-2.5`}
                      />
                    </Field>
                  </div>
                </div>

                <div className="mx-5 mb-4 sm:mx-6">
                  {availabilityLoading ? (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-xl border border-base-300 bg-base-200/50 px-3.5 py-3 text-xs font-semibold text-base-content/60"
                    >
                      <span className="loading loading-spinner loading-xs text-primary" />
                      Checking live availability…
                    </div>
                  ) : fullyBooked ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-error/25 bg-error/5 p-3.5"
                    >
                      <p className="text-sm font-bold text-base-content">
                        {nextAvailableDate
                          ? `Available from ${formatDate(nextAvailableDate)}`
                          : "Fully booked"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-base-content/60">
                        All {totalQuantity} unit
                        {totalQuantity === 1 ? " is" : "s are"} already booked
                        for the dates you selected. Choose a different rental
                        period to continue.
                      </p>
                    </div>
                  ) : availabilityError ? (
                    <div
                      role="status"
                      className="rounded-xl border border-warning/30 bg-warning/10 p-3.5"
                    >
                      <p className="text-sm font-bold text-base-content">
                        Live availability could not be loaded
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-base-content/60">
                        {availabilityError} The server will re-check availability
                        when you continue to payment.
                      </p>
                    </div>
                  ) : hasValidRange && reservedForSelection > 0 ? (
                    <div
                      role="status"
                      className="rounded-xl border border-warning/30 bg-warning/10 p-3.5"
                    >
                      <p className="text-sm font-bold text-base-content">
                        Some units are already booked for these dates
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-base-content/60">
                        {selectedAvailable} of {totalQuantity} unit
                        {totalQuantity === 1 ? "" : "s"} free between{" "}
                        {formatDate(form.rentalStartDate)} and{" "}
                        {formatDate(form.rentalEndDate)}.{" "}
                        {overlappingRanges.length} existing booking
                        {overlappingRanges.length === 1 ? "" : "s"} overlap
                        {overlappingRanges.length === 1 ? "s" : ""} your dates.
                      </p>
                    </div>
                  ) : hasValidRange && availability ? (
                    <div
                      role="status"
                      className="rounded-xl border border-success/25 bg-success/5 p-3.5"
                    >
                      <p className="text-sm font-bold text-base-content">
                        All {totalQuantity} unit
                        {totalQuantity === 1 ? " is" : "s are"} available
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-base-content/60">
                        No paid or confirmed bookings overlap{" "}
                        {formatDate(form.rentalStartDate)} –{" "}
                        {formatDate(form.rentalEndDate)}.
                      </p>
                    </div>
                  ) : (
                    <p className="rounded-xl border border-base-300 bg-base-200/40 px-3.5 py-3 text-xs leading-relaxed text-base-content/55">
                      Choose your rental dates to see how many units are free.
                    </p>
                  )}
                </div>

                <div className="mx-5 mb-5 rounded-2xl border border-base-300 bg-base-200/60 p-4 sm:mx-6 sm:mb-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45">
                        Estimated total
                      </p>
                      <p className="mt-1 text-2xl font-extrabold tracking-tight text-base-content">
                        {total > 0 ? formatMoney(total) : "—"}
                      </p>
                    </div>
                    <p className="max-w-[16rem] text-xs leading-relaxed text-base-content/50 sm:text-right">
                      {rentalDays > 0 && quantity > 0
                        ? `${rentalDays} rental day${
                            rentalDays === 1 ? "" : "s"
                          } • ${getUnitLabel(
                            item.rentalType,
                            units,
                          )} • ${quantity} unit${
                            quantity === 1 ? "" : "s"
                          }`
                        : "Select your dates and quantity to see the total."}
                    </p>
                  </div>
                  <p className="mt-3 border-t border-base-300 pt-3 text-xs text-base-content/45">
                    Rent is charged per started {rentalUnitWord}. The API
                    confirms the final total when the booking is created.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-base-300 p-5 sm:flex-row sm:justify-end sm:p-6">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={submitting}
                    className="btn btn-outline border-base-300 font-semibold text-base-content/70 hover:border-base-content/30 hover:bg-base-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || availabilityLoading || fullyBooked}
                    aria-busy={submitting || availabilityLoading}
                    className="btn btn-primary font-semibold shadow-sm shadow-primary/20"
                  >
                    {submitting ? (
                      <>
                        <span className="loading loading-spinner loading-xs" />
                        Opening checkout…
                      </>
                    ) : availabilityLoading ? (
                      <>
                        <span className="loading loading-spinner loading-xs" />
                        Checking availability…
                      </>
                    ) : fullyBooked ? (
                      "Fully booked for these dates"
                    ) : (
                      "Continue to payment"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
