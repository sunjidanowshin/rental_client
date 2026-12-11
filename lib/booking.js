const MS_PER_DAY = 24 * 60 * 60 * 1000;

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatMoney(value) {
  const amount = Number(value);

  return Number.isFinite(amount) ? moneyFormatter.format(amount) : "—";
}

export function parseRentalDate(value) {
  if (typeof value !== "string" || !value) {
    return null;
  }

  // <input type="date"> returns YYYY-MM-DD, which Date parses as UTC.
  // API responses return a full ISO timestamp for booking dates.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00.000Z`)
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function calculateRentalDays(startDate, endDate) {
  const start = parseRentalDate(startDate);
  const end = parseRentalDate(endDate);

  if (!start || !end || end < start) {
    return 0;
  }

  return Math.max(1, Math.ceil((end.getTime() - start.getTime()) / MS_PER_DAY));
}

/**
 * Mirrors the server rule: rent is charged per started day, week, or month.
 */
export function calculateRentalUnits(rentalDays, rentalType) {
  if (!rentalDays) {
    return 0;
  }

  if (rentalType === "weekly") {
    return Math.ceil(rentalDays / 7);
  }

  if (rentalType === "monthly") {
    return Math.ceil(rentalDays / 30);
  }

  return rentalDays;
}

export function calculateBookingTotal({
  rentalPrice,
  rentalType,
  rentalDays,
  quantity,
}) {
  const units = calculateRentalUnits(rentalDays, rentalType);
  const total = Number(rentalPrice) * units * Number(quantity);

  if (!Number.isFinite(total) || total <= 0) {
    return 0;
  }

  return Math.round(total * 100) / 100;
}

export function getUnitLabel(rentalType, units) {
  if (rentalType === "weekly") {
    return `${units} week${units === 1 ? "" : "s"}`;
  }

  if (rentalType === "monthly") {
    return `${units} month${units === 1 ? "" : "s"}`;
  }

  return `${units} day${units === 1 ? "" : "s"}`;
}

export function formatDate(value) {
  const date = parseRentalDate(value);

  return date
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).format(date)
    : "—";
}

export function todayInputValue() {
  const now = new Date();

  // Keep the minimum on the user's local calendar day, not UTC.
  return new Date(now.getTime() - now.getTimezoneOffset() * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

export function validateBooking(form, { availableQuantity = 1 } = {}) {
  const errors = {};
  const quantity = Number(form.requiredQuantity);

  if (!form.rentalStartDate) {
    errors.rentalStartDate = "Choose a rental start date.";
  }

  if (!form.rentalEndDate) {
    errors.rentalEndDate = "Choose a rental end date.";
  }

  if (
    form.rentalStartDate &&
    form.rentalEndDate &&
    parseRentalDate(form.rentalEndDate) < parseRentalDate(form.rentalStartDate)
  ) {
    errors.rentalEndDate = "The end date cannot be before the start date.";
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.requiredQuantity = "Enter a whole quantity of at least 1.";
  } else if (quantity > availableQuantity) {
    errors.requiredQuantity =
      availableQuantity <= 0
        ? "Every unit is booked for these dates. Choose different dates."
        : `Only ${availableQuantity} unit${
            availableQuantity === 1 ? " is" : "s are"
          } available.`;
  }

  const contact = form.contactNumber?.trim() || "";

  if (contact.length < 5 || contact.length > 30) {
    errors.contactNumber = "Enter a contact number between 5 and 30 characters.";
  }

  const address = form.deliveryAddress?.trim() || "";

  if (address.length < 5 || address.length > 500) {
    errors.deliveryAddress = "Enter a delivery address between 5 and 500 characters.";
  }

  if ((form.additionalNotes?.trim() || "").length > 1000) {
    errors.additionalNotes = "Notes cannot be longer than 1000 characters.";
  }

  return errors;
}
