import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { connectMongo, getDb, getMongoClient } from "@/lib/mongodb";

const trimUrl = (value) => (value || "").trim().replace(/\/+$/, "");

const normalizeOrigin = (value) => {
  const trimmed = trimUrl(value);

  if (!trimmed) return "";

  try {
    return new URL(trimmed).origin;
  } catch {
    return "";
  }
};

const hostFromUrl = (value) => {
  const origin = normalizeOrigin(value);

  if (!origin) return "";

  try {
    return new URL(origin).host;
  } catch {
    return "";
  }
};

const splitList = (value) =>
  (value || "")
    .split(",")
    .map((entry) => trimUrl(entry))
    .filter(Boolean);

const configuredBaseUrl = trimUrl(process.env.BETTER_AUTH_URL);
const isVercel = Boolean(process.env.VERCEL);
const localHosts = isVercel ? [] : ["localhost:3000", "127.0.0.1:3000"];
const localOrigins = isVercel
  ? []
  : ["http://localhost:3000", "http://127.0.0.1:3000"];
const vercelProductionHost = (process.env.VERCEL_PROJECT_PRODUCTION_URL || "")
  .trim()
  .replace(/^https?:\/\//, "");
const vercelDeploymentHost = (process.env.VERCEL_URL || "")
  .trim()
  .replace(/^https?:\/\//, "");

/**
 * BetterAuth is served from the Next.js app itself, so the base URL is this
 * client's origin. Use a dynamic base URL so the same code works on localhost,
 * the production domain, and Vercel preview deployments without hardcoding a
 * hostname. BETTER_AUTH_URL is still the canonical fallback and must match the
 * Express server's BETTER_AUTH_URL.
 */
const allowedHosts = [
  ...new Set(
    [
      ...localHosts,
      hostFromUrl(configuredBaseUrl),
      vercelProductionHost,
      vercelDeploymentHost,
      ...splitList(process.env.BETTER_AUTH_ALLOWED_HOSTS),
    ].filter(Boolean),
  ),
];

const fallbackBaseUrl =
  normalizeOrigin(configuredBaseUrl) ||
  (vercelProductionHost
    ? `https://${vercelProductionHost}`
    : "http://localhost:3000");

const trustedOrigins = [
  ...new Set(
    [
      ...localOrigins,
      normalizeOrigin(configuredBaseUrl),
      vercelProductionHost ? `https://${vercelProductionHost}` : "",
      vercelDeploymentHost ? `https://${vercelDeploymentHost}` : "",
      ...splitList(process.env.BETTER_AUTH_TRUSTED_ORIGINS).map((entry) =>
        normalizeOrigin(entry) || trimUrl(entry),
      ),
    ].filter(Boolean),
  ),
];

const secret = (process.env.BETTER_AUTH_SECRET || "").trim();

if (!secret) {
  throw new Error(
    "BETTER_AUTH_SECRET is not set. Use the same value locally and on Vercel.",
  );
}

const googleClientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
const googleClientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
const googleEnabled = Boolean(googleClientId && googleClientSecret);

if (googleEnabled) {
  console.info("[auth] Google sign-in is enabled.");
} else {
  const missing = [
    !googleClientId ? "GOOGLE_CLIENT_ID" : "",
    !googleClientSecret ? "GOOGLE_CLIENT_SECRET" : "",
  ].filter(Boolean);

  console.warn(
    `[auth] Google sign-in is disabled. Missing: ${missing.join(", ")}. ` +
      "Add both values to .env.local and to the Vercel project, then redeploy.",
  );
}

// Await the connection before the Db is handed to BetterAuth. On Vercel a cold
// start can otherwise pass an unconnected Db to the adapter, which then reports
// a closed topology while creating indexes during sign-up.
//
// Do not connect while Next.js collects page data for `next build`. The build
// machine may not be allowed to reach Atlas, and a failed build leaves Vercel
// serving the previous deployment. Runtime requests still connect here.
if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) {
  await connectMongo();
}

const mongoClient = getMongoClient();

export const auth = betterAuth({
  baseURL: {
    allowedHosts,
    fallback: fallbackBaseUrl,
    // Vercel terminates TLS and forwards the public protocol/host.
    protocol: "auto",
  },
  secret,
  trustedOrigins,
  advanced: {
    // Vercel terminates TLS and forwards the public host/protocol. This also
    // lets custom domains resolve to the real browser origin.
    trustedProxyHeaders: true,
  },
  database: mongodbAdapter(getDb(), {
    // Reuse the same cached client as the rest of the app.
    client: mongoClient,
    // Local standalone MongoDB does not support transactions.
    transaction: false,
  }),
  emailAndPassword: {
    enabled: true,
    // The assignment requires a minimum of 6 characters (BetterAuth defaults to 8).
    minPasswordLength: 6,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies ownership of the email address. This lets a user who
      // registered with email/password sign in with Google using the same
      // address instead of failing with `account_not_linked`.
      trustedProviders: ["google"],
      // Email verification is not enabled in this app, so the local address
      // would never be marked verified. Google's verified email is the source
      // of truth for the link decision.
      requireLocalEmailVerified: false,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        // Clients cannot choose their own role during sign-up.
        input: false,
      },
    },
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
    : {},
  // Log the real auth failure to the runtime logs (visible in Vercel).
  onAPIError: {
    onError(error) {
      const details = {
        name: error?.name,
        message: error?.message,
        status: error?.status,
        code: error?.body?.code,
        cause: error?.cause?.message,
      };

      console.error("[auth] BetterAuth request failed", details);

      if (error?.stack) {
        console.error("[auth] stack", error.stack);
      }
    },
  },
  logger: {
    level: "error",
  },
  plugins: [jwt(), nextCookies()],
});
