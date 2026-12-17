import configuredApiUrl from "../config/api";

const API_BASE_URL = (configuredApiUrl || "http://localhost:2300").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(localStorage.getItem("medicare-token")
        ? { Authorization: `Bearer ${localStorage.getItem("medicare-token")}` }
        : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed (${response.status})`);
  }
  return result;
}

export { API_BASE_URL };
