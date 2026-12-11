const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseDate(value) {
  if (typeof value !== "string" || !value) {
    return null;
  }

  // Date inputs use YYYY-MM-DD, which must be read as UTC so the calendar day
  // does not shift for users west of UTC. API ranges are full ISO timestamps.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00.000Z`)
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function toTime(value) {
  const date = parseDate(value);
  return date ? date.getTime() : null;
}

/**
 * The API extends a zero-length rental to one full day, so the same rule is
 * applied here when comparing a booking with the selected dates.
 */
function toInterval(startValue, endValue) {
  const start = toTime(startValue);
  const end = toTime(endValue);

  if (start === null || end === null) {
    return null;
  }

  return { start, end: Math.max(end, start + MS_PER_DAY) };
}

export function toDateKey(value) {
  const time = toTime(value);

  return time === null ? "" : new Date(time).toISOString().slice(0, 10);
}

function normalizeRanges(bookedRanges) {
  if (!Array.isArray(bookedRanges)) {
    return [];
  }

  return bookedRanges
    .map((range) => ({
      rentalStartDate: range?.rentalStartDate,
      rentalEndDate: range?.rentalEndDate,
      quantity: Number(range?.quantity) || 0,
    }))
    .filter((range) => {
      const interval = toInterval(range.rentalStartDate, range.rentalEndDate);
      return Boolean(interval) && range.quantity > 0;
    });
}

/**
 * Highest number of units reserved on any day of the requested range. Mirrors
 * the server's peakReservedQuantity() so the booking modal can warn before the
 * checkout request is sent.
 */
export function getReservedQuantity(bookedRanges, startDate, endDate) {
  const requested = toInterval(startDate, endDate);

  if (!requested) {
    return 0;
  }

  const events = [];

  for (const range of normalizeRanges(bookedRanges)) {
    const interval = toInterval(range.rentalStartDate, range.rentalEndDate);
    const start = Math.max(interval.start, requested.start);
    const end = Math.min(interval.end, requested.end);

    if (start >= end) {
      continue;
    }

    events.push({ time: start, delta: range.quantity });
    events.push({ time: end, delta: -range.quantity });
  }

  // End events run first at the same instant so back-to-back rentals do not
  // count as overlapping.
  events.sort((left, right) => left.time - right.time || left.delta - right.delta);

  let current = 0;
  let peak = 0;

  for (const event of events) {
    current += event.delta;
    peak = Math.max(peak, current);
  }

  return peak;
}

export function getAvailableQuantity(
  totalQuantity,
  bookedRanges,
  startDate,
  endDate,
) {
  const total = Math.max(0, Number(totalQuantity) || 0);
  const reserved = getReservedQuantity(bookedRanges, startDate, endDate);

  return Math.max(0, total - reserved);
}

/**
 * Bookings that overlap the selected dates, with the quantity already held.
 */
export function getOverlappingRanges(bookedRanges, startDate, endDate) {
  const requested = toInterval(startDate, endDate);

  if (!requested) {
    return [];
  }

  return normalizeRanges(bookedRanges).filter((range) => {
    const interval = toInterval(range.rentalStartDate, range.rentalEndDate);

    return interval.start < requested.end && interval.end > requested.start;
  });
}

export function getNextAvailableDate(
  totalQuantity,
  bookedRanges,
  fromDate,
  maxDays = 730,
) {
  const total = Math.max(0, Number(totalQuantity) || 0);

  if (total <= 0) {
    return null;
  }

  const ranges = normalizeRanges(bookedRanges);
  const from = toTime(fromDate);

  if (from === null) {
    return null;
  }

  for (let offset = 0; offset < maxDays; offset += 1) {
    const dayStart = from + offset * MS_PER_DAY;
    const dayEnd = dayStart + MS_PER_DAY;
    const dayKey = new Date(dayStart).toISOString().slice(0, 10);

    if (getAvailableQuantity(total, ranges, dayKey, dayKey) > 0) {
      return dayKey;
    }
  }

  return null;
}
