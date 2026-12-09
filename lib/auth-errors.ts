const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/missing-email": "Please enter your email address first.",
  "auth/missing-password": "Please enter your password.",
  "auth/user-disabled": "This account has been disabled. Please contact support.",
  "auth/user-not-found": "No account was found with that email.",
  "auth/wrong-password": "That password does not match this account.",
  "auth/invalid-credential": "That email or password looks wrong. Please check and try again.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in instead.",
  "auth/weak-password": "That password is too short. Please use at least 6 characters.",
  "auth/operation-not-allowed":
    "This sign-in method is not enabled yet in Firebase Authentication.",
  "auth/too-many-requests":
    "Too many attempts in a short time. Please wait a minute and try again.",
  "auth/network-request-failed":
    "Could not reach the network. Check your internet connection and try again.",
  "auth/popup-closed-by-user": "Google sign-in was closed before finishing.",
  "auth/popup-blocked":
    "Your browser blocked the Google sign-in popup. Allow popups for this site and try again.",
  "auth/cancelled-popup-request": "Sign-in was cancelled. Please try again.",
  "auth/account-exists-with-different-credential":
    "An account already exists with this email using a different sign-in method.",
};

/**
 * Maps Firebase Auth error codes to short, plain-English messages.
 */
export function getFriendlyAuthError(error: unknown): string {
  if (error && typeof error === "object") {
    const maybeCode = (error as { code?: unknown }).code;
    if (typeof maybeCode === "string" && maybeCode in AUTH_ERROR_MESSAGES) {
      return AUTH_ERROR_MESSAGES[maybeCode];
    }

    const maybeMessage = (error as { message?: unknown }).message;
    if (typeof maybeMessage === "string") {
      if (maybeMessage.toLowerCase().includes("not initialized")) {
        return "Firebase is not configured yet. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local.";
      }
      for (const [code, friendly] of Object.entries(AUTH_ERROR_MESSAGES)) {
        if (maybeMessage.includes(code)) {
          return friendly;
        }
      }
    }
  }

  return "Something went wrong while signing in. Please try again.";
}
