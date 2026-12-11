const configuredBaseUrl = process.env.NEXT_PUBLIC_API_URL;

if (!configuredBaseUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Add it to .env.local or your deployment environment.",
  );
}

export const API_BASE_URL = configuredBaseUrl.replace(/\/+$/, "");

function buildUrl(path) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function apiFetch(path, { signal, cache = "no-store" } = {}) {
  const response = await fetch(buildUrl(path), {
    signal,
    cache,
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const body = await response.json();
      const serverMessage = body?.message || body?.error;

      if (typeof serverMessage === "string" && serverMessage.trim()) {
        message = serverMessage;
      }
    } catch {
      // The API did not return JSON; keep the status-based message.
    }

    throw new Error(message);
  }

  return response.json();
}

export function buildEquipmentQuery(filters = {}) {
  const params = new URLSearchParams();
  const search = filters.search?.trim();

  if (search) params.set("search", search);
  if (filters.category) params.set("category", filters.category);
  if (filters.rentalType) params.set("rentalType", filters.rentalType);
  if (filters.minPrice !== "" && filters.minPrice !== undefined) {
    params.set("minPrice", filters.minPrice);
  }
  if (filters.maxPrice !== "" && filters.maxPrice !== undefined) {
    params.set("maxPrice", filters.maxPrice);
  }
  if (filters.availability) params.set("availability", filters.availability);
  if (filters.sort) params.set("sort", filters.sort);

  return params.toString();
}

export function fetchEquipment(filters = {}, options = {}) {
  const query = buildEquipmentQuery(filters);

  return apiFetch(`/equipment${query ? `?${query}` : ""}`, options);
}

export async function fetchFeaturedEquipment({ limit = 6, ...options } = {}) {
  const items = await apiFetch("/equipment/featured", options);

  return Array.isArray(items) ? items.slice(0, limit) : [];
}

export function fetchEquipmentById(id, options = {}) {
  return apiFetch(`/equipment/${encodeURIComponent(id)}`, options);
}

export function fetchEquipmentAvailability(id, options = {}) {
  return apiFetch(
    `/equipment/${encodeURIComponent(id)}/availability`,
    options,
  );
}
