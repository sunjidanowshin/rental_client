"use client";

import { createAuthClient } from "better-auth/react";

// BetterAuth is served by this same Next.js app, so the client intentionally
// uses the current browser origin. That keeps localhost and Vercel working
// without a hardcoded URL. Pass `{ baseURL }` here only if auth moves to a
// different origin.
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
