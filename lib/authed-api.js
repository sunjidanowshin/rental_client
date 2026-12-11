"use client";

import { API_BASE_URL } from "@/lib/api";

async function readErrorMessage(response) {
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

  return message;
}

/**
 * BetterAuth issues a short-lived JWT through its JWT plugin. The Express API
 * verifies that token with the public keys exposed at /api/auth/jwks.
 */
export async function getAuthToken() {
  const response = await fetch("/api/auth/token", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Your session expired. Please sign in again.");
  }

  const data = await response.json();

  if (!data?.token) {
    throw new Error("Could not get an API token. Please sign in again.");
  }

  return data.token;
}

function sendAuthedRequest(path, token, { method, body, signal }) {
  return fetch(
    `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`,
    {
      method,
      signal,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    },
  );
}

export async function authedFetch(path, { method = "GET", body, signal } = {}) {
  let token = await getAuthToken();
  let response = await sendAuthedRequest(path, token, {
    method,
    body,
    signal,
  });

  // A token can be rejected once after a BetterAuth key rotation or a cold
  // server that has not refreshed its JWKS cache yet. Fetch a fresh token and
  // retry once before asking the user to sign in again.
  if (response.status === 401) {
    token = await getAuthToken();
    response = await sendAuthedRequest(path, token, {
      method,
      body,
      signal,
    });
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "The API rejected your token. Sign out, sign in again, and make sure both deployments use the same BETTER_AUTH_URL.",
      );
    }

    throw new Error(await readErrorMessage(response));
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
