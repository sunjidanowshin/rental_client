import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// BetterAuth uses the MongoDB driver, which requires the Node.js runtime.
export const runtime = "nodejs";

export const { GET, POST } = toNextJsHandler(auth);
