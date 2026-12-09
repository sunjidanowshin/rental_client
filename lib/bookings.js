"use client";

import { authedFetch } from "@/lib/authed-api";

export function fetchMyBookings(options = {}) {
  return authedFetch("/bookings/my", options);
}

export function fetchOwnerBookings(options = {}) {
  return authedFetch("/bookings/owner", options);
}

export function fetchAllBookings(options = {}) {
  return authedFetch("/bookings", options);
}

export function createBooking(body) {
  return authedFetch("/bookings", { method: "POST", body });
}

export function createCheckout(body) {
  return authedFetch("/bookings/checkout", { method: "POST", body });
}

export function confirmCheckout(sessionId) {
  return authedFetch(
    `/bookings/confirm?session_id=${encodeURIComponent(sessionId)}`,
  );
}
