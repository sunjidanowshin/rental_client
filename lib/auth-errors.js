const OAUTH_ERROR_MESSAGES = {
  access_denied: "Google sign-in was cancelled. You can try again or use email.",
  account_not_linked:
    "An account with this email already exists. Sign in with your password, then try Google again.",
  account_already_linked_to_different_user:
    "This Google account is already linked to a different RentGear account.",
  email_does_not_match:
    "The Google email does not match the email on this RentGear account.",
  email_not_found:
    "Google did not share an email address for this account. Use email and password instead.",
  email_not_verified:
    "Google has not verified this email address, so it cannot be used to sign in.",
  invalid_callback_request:
    "Google returned an incomplete sign-in response. Please try again.",
  invalid_code:
    "Google sign-in could not be completed. Please try again.",
  no_callback_url:
    "The sign-in redirect was missing. Please start Google sign-in again.",
  no_code: "Google did not return a sign-in code. Please try again.",
  nonce_binding_missing:
    "The Google sign-in response could not be verified. Please try again.",
  oauth_provider_not_found:
    "Google sign-in is not configured on this deployment. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, then redeploy.",
  issuer_mismatch:
    "The Google sign-in response came from an unexpected issuer. Please try again.",
  issuer_missing:
    "The Google sign-in response was missing its issuer. Please try again.",
  state_mismatch:
    "Your sign-in session expired or was tampered with. Please start again.",
  state_not_found:
    "Your sign-in session expired. Please start Google sign-in again.",
  unable_to_create_user:
    "RentGear could not create your account. Please try again or use email sign-up.",
  unable_to_get_user_info:
    "Google did not return the account details RentGear needs. Please try again.",
  unable_to_link_account:
    "RentGear could not link this Google account. Please try again or use email login.",
  internal_server_error:
    "The authentication service could not complete Google sign-in. Please try again in a moment.",
};

const FALLBACK_OAUTH_ERROR =
  "Google sign-in could not be completed. Please try again.";

function toList(value) {
  if (Array.isArray(value)) {
    return value.filter((entry) => typeof entry === "string" && entry);
  }

  return typeof value === "string" && value ? [value] : [];
}

/**
 * BetterAuth appends its own `error` value to the errorCallbackURL, which can
 * leave two values in the URL (for example `?error=oauth&error=invalid_code`).
 * Prefer the specific value over the generic marker.
 */
export function getAuthErrorCode(value) {
  const values = toList(value);
  const specific = values.filter((entry) => entry !== "oauth");

  return specific.at(-1) || values.at(-1) || "";
}

export function getAuthErrorMessage(errorCode, errorDescription) {
  const code = getAuthErrorCode(errorCode);

  if (!code) {
    return "";
  }

  if (OAUTH_ERROR_MESSAGES[code]) {
    return OAUTH_ERROR_MESSAGES[code];
  }

  const description = toList(errorDescription).at(-1);

  if (description) {
    return `${FALLBACK_OAUTH_ERROR} (${description})`;
  }

  return FALLBACK_OAUTH_ERROR;
}

/**
 * Turn a BetterAuth client error (or a plain message) into a readable message.
 */
export function describeAuthClientError(error) {
  if (!error) {
    return FALLBACK_OAUTH_ERROR;
  }

  if (typeof error === "string") {
    const normalized = error.toLowerCase();

    return OAUTH_ERROR_MESSAGES[normalized] || error;
  }

  const code = String(error.code || "").toLowerCase();
  const message = String(error.message || "");

  if (OAUTH_ERROR_MESSAGES[code]) {
    return OAUTH_ERROR_MESSAGES[code];
  }

  if (message.toLowerCase() === "provider not found") {
    return OAUTH_ERROR_MESSAGES.oauth_provider_not_found;
  }

  if (OAUTH_ERROR_MESSAGES[message.toLowerCase()]) {
    return OAUTH_ERROR_MESSAGES[message.toLowerCase()];
  }

  return message || FALLBACK_OAUTH_ERROR;
}
