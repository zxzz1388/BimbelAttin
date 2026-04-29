import type { LoginResult } from "@workspace/api-client-react";

const KEY = "bimbel-attin-auth";

export function getAuth(): LoginResult | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LoginResult;
  } catch {
    return null;
  }
}

export function setAuth(data: LoginResult) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function clearAuth() {
  localStorage.removeItem(KEY);
}
