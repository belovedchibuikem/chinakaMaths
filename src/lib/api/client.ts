import { ApiRequestError, type ApiErrorBody } from "./types.ts";

export function apiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return "";
  }

  const configured = process.env.API_PROXY_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  return configured.replace(/\/$/, "");
}

export function apiUrl(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${apiBaseUrl()}${suffix}`;
}

export async function readApiError(response: Response): Promise<ApiRequestError> {
  let body: Partial<ApiErrorBody> = {};

  try {
    body = (await response.json()) as Partial<ApiErrorBody>;
  } catch {
    body = {};
  }

  return new ApiRequestError(
    response.status,
    body.code ?? "http_error",
    body.message ?? "The request could not be completed.",
    body.request_id ?? response.headers.get("X-Request-Id") ?? "",
    body.errors,
  );
}

type ApiRequest = RequestInit & { redirectOn401?: boolean };

export async function apiFetch<T>(path: string, init: ApiRequest = {}): Promise<T> {
  const { redirectOn401 = true, ...request } = init;
  const method = (request.method ?? "GET").toUpperCase();
  const headers = new Headers(request.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (request.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (method !== "GET" && method !== "HEAD") {
    const token = await csrfToken();
    if (token) {
      headers.set("X-XSRF-TOKEN", token);
    }
  }

  let response: Response;

  try {
    response = await fetch(apiUrl(path), {
      ...request,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiRequestError(
      0,
      "network_error",
      "ChinkaMathsSteps could not reach the learning server. Check your connection and try again.",
      "",
    );
  }

  if (!response.ok) {
    const error = await readApiError(response);

    if (error.status === 401 && redirectOn401 && shouldSendToLogin(path)) {
      window.dispatchEvent(new Event("chinka:login-required"));
      return new Promise(() => undefined);
    }

    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function shouldSendToLogin(path: string): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const page = window.location.pathname;
  if (page === "/" || page === "/welcome" || page === "/role" || page.startsWith("/setup") || page.startsWith("/auth/")) {
    return false;
  }

  return !["/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/forgot-password", "/api/v1/auth/reset-password"].some((endpoint) => path.includes(endpoint));
}

async function csrfToken(): Promise<string | null> {
  if (typeof document === "undefined") {
    return null;
  }

  await fetch(apiUrl("/sanctum/csrf-cookie"), { credentials: "include" });
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("XSRF-TOKEN="));

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(cookie.slice("XSRF-TOKEN=".length));
}
