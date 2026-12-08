import type { AuthResponse } from "../dtos/AuthResponse.types";

export function saveAuth(auth: AuthResponse) {
  localStorage.setItem("accessToken", auth.accessToken);
  localStorage.setItem("refreshToken", auth.refreshToken);
  localStorage.setItem("email", auth.email);
  localStorage.setItem("role", auth.role);

  if (auth.carrierId != null) {
    localStorage.setItem("carrierId", auth.carrierId.toString());
  } else {
    localStorage.removeItem("carrierId");
  }
}

export function clearAuth() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("email");
  localStorage.removeItem("role");
  localStorage.removeItem("carrierId");
}

export function isAuthenticated() {
  return !!localStorage.getItem("accessToken");
}

export function getRole() {
  return localStorage.getItem("role");
}

export function getEmail() {
  return localStorage.getItem("email");
}

export function getRefreshToken() {
  return localStorage.getItem("refreshToken");
}
export function getCarrierId(): number | null {
  const carrierId = localStorage.getItem("carrierId");

  if (!carrierId) {
    return null;
  }

  const parsed = Number(carrierId);

  return Number.isNaN(parsed) ? null : parsed;
}
