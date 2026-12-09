"use client";

import { authedFetch } from "@/lib/authed-api";

export function fetchProfile(options = {}) {
  return authedFetch("/users/me", options);
}

export function updateProfile(body) {
  return authedFetch("/users/me", { method: "PATCH", body });
}

export function fetchUsers(options = {}) {
  return authedFetch("/users", options);
}

export function updateUserRole(userId, role) {
  return authedFetch(`/users/${encodeURIComponent(userId)}/role`, {
    method: "PATCH",
    body: { role },
  });
}
