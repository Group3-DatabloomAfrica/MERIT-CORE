const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export function getAuthToken() {
  return localStorage.getItem("meritCoreToken");
}

export function getCurrentUser() {
  try {
    const value = localStorage.getItem("meritCoreUser");
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function saveSession({ token, user }) {
  if (!token || !user) throw new Error("The server did not return a valid session.");
  localStorage.setItem("meritCoreToken", token);
  localStorage.setItem("meritCoreUser", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("meritCoreToken");
  localStorage.removeItem("meritCoreUser");
}

export async function apiFetch(path, options = {}) {
  // Auth endpoints (e.g. Google sign-in) handle their own errors inline.
  // They must not trigger the global "session expired" redirect on a 401,
  // otherwise a rejected sign-in attempt silently bounces back to /login.
  const { skipAuthRedirect = false, ...fetchOptions } = options;

  const headers = new Headers(fetchOptions.headers || {});
  headers.set("ngrok-skip-browser-warning", "true");
  const token = getAuthToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (fetchOptions.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_BASE_URL}${path}`, { ...fetchOptions, headers });

  if (response.status === 401 && !skipAuthRedirect) {
    clearSession();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("merit:session-expired"));
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }
  }
  return response;
}
