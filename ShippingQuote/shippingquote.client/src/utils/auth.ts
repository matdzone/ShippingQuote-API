import type { AuthResponse } from "../dtos/AuthResponse.types";

export function saveAuth(auth: AuthResponse) {
  localStorage.setItem("accessToken", auth.accessToken);
  localStorage.setItem("refreshToken", auth.refreshToken);
  localStorage.setItem("role", auth.role);
  localStorage.setItem("email", auth.email);
  localStorage.setItem("userId", auth.userId.toString());
}

export function clearAuth() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("role");
  localStorage.removeItem("email");
  localStorage.removeItem("userId");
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