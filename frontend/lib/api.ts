import { useAuthStore } from "@/stores/authStore";
import { AuthResponse } from "@/types/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

let refreshPromise: Promise<string | null> | null = null;

/**
 * Refresh Access Token (RAW fetch - no apiRequest!)
 */
async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const refreshToken =
        typeof window !== "undefined"
          ? localStorage.getItem("refresh_token")
          : null;

      if (!refreshToken) return null;

      const res = await fetch(`${API_BASE}/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) return null;

      const data: AuthResponse = await res.json();

      if (typeof window !== "undefined") {
        useAuthStore.getState().setAccessToken(data.access_token);
      }

      return data.access_token;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Base API Request
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const token = useAuthStore.getState().accessToken;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...(isFormData
        ? {} // Let browser set multipart boundary
        : {
            "Content-Type": "application/json",
            accept: "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          }),
      ...options.headers,
    },
  });

  // Handle 401 → refresh → retry
  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      useAuthStore.getState().setAccessToken(newToken);
      return apiRequest<T>(endpoint, options, false);
    }

    const excludePaths = ["/auth/login", "/auth/register"];

    if (excludePaths.includes(window.location.pathname)) {
      useAuthStore.getState().logout();
      throw new Error("Unauthorized");
    } else {
      // Optional: force logout
      if (typeof window !== "undefined") {
        useAuthStore.getState().setAccessToken(null);
        localStorage.removeItem("refresh_token");
        window.location.href = "/";
      }
      useAuthStore.getState().logout();
      throw new Error("Unauthorized");
    }
  }

  // Safely parse response
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || "API Error");
  }

  return data;
}

/**
 * FormData helper (optional wrapper)
 */
export async function apiRequestFormData<T>(
  endpoint: string,
  options: RequestInit,
  formData: FormData,
): Promise<T> {
  return apiRequest<T>(endpoint, {
    ...options,
    body: formData,
  });
}
