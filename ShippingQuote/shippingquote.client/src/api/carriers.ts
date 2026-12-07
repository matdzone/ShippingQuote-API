import { apiFetch } from "./apiFetch";

import type { CarrierCreateRequest } from "../dtos/CarrierCreateRequest.types";
import type { CarrierResponse } from "../dtos/CarrierResponse.types";
import type { CarrierUpdateRequest } from "../dtos/CarrierUpdateRequest.types";

export interface CarrierPage {
  items: CarrierResponse[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export async function getCarriers(
  page = 1,
  pageSize = 10,
  name = ""
): Promise<CarrierPage> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  if (name.trim()) {
    params.set("name", name.trim());
  }

  return apiFetch<CarrierPage>(
    `/api/carriers?${params.toString()}`
  );
}

export async function createCarrier(
  request: CarrierCreateRequest
): Promise<CarrierResponse> {
  return apiFetch<CarrierResponse>("/api/carriers", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function updateCarrier(
  id: number,
  request: CarrierUpdateRequest
): Promise<CarrierResponse> {
  return apiFetch<CarrierResponse>(
    `/api/carriers/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(request),
    }
  );
}

export async function deleteCarrier(
  id: number
): Promise<void> {
  return apiFetch<void>(`/api/carriers/${id}`, {
    method: "DELETE",
  });
}