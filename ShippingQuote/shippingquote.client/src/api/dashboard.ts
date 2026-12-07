import { apiFetch } from "./apiFetch";
import type { DashboardResponse } from "../dtos/DashboardResponse.types";

export function getDashboard(): Promise<DashboardResponse> {
  return apiFetch<DashboardResponse>("/api/dashboard");
}