import axios from "axios";

/**
 * The one Axios instance for the whole app. Feature services import this and
 * nothing else talks to the API directly.
 *
 * withCredentials sends the session cookie to the API. The API must allow the
 * web origin in CORS and set its cookie domain accordingly (e.g. .hazri.io).
 */
export const apiClient = axios.create({
  // Server: call the API directly. Browser: NEXT_PUBLIC_API_URL, or the same origin
  // (through the /api rewrite) when it is unset.
  baseURL:
    typeof window === "undefined"
      ? (process.env.API_ORIGIN ?? process.env.NEXT_PUBLIC_API_URL)
      : process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

// Response interceptors (401 handling, token refresh, error normalisation)
// are added here once the auth contract with hazri-api is fixed.
