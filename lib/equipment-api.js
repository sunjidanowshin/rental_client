"use client";

import { authedFetch } from "@/lib/authed-api";

export function fetchMyEquipment(options = {}) {
  return authedFetch("/equipment/my", options);
}

export function fetchAllEquipment({ status = "" } = {}, options = {}) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";

  return authedFetch(`/equipment/all${query}`, options);
}

export function fetchManagedEquipment(id, options = {}) {
  return authedFetch(`/equipment/${encodeURIComponent(id)}`, options);
}

export function createEquipment(body) {
  return authedFetch("/equipment", { method: "POST", body });
}

export function updateEquipment(id, body) {
  return authedFetch(`/equipment/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body,
  });
}

export function deleteEquipment(id) {
  return authedFetch(`/equipment/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function updateEquipmentStatus(id, status) {
  return authedFetch(`/equipment/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });
}
