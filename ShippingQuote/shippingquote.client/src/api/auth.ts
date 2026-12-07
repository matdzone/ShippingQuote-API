import type { AuthResponse } from "../dtos/AuthResponse.types";
import type { LoginRequest } from "../dtos/LoginRequest.types";
import type { RegisterRequest } from "../dtos/RegisterRequest.types";

import { apiFetch } from "./apiFetch";

export function login(request: LoginRequest): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function register(request: RegisterRequest): Promise<void> {
  return apiFetch<void>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(request),
  });
}
