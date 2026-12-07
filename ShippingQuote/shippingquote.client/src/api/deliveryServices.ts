import { apiFetch } from "./apiFetch";

import type { DeliveryServiceResponse } from "../dtos/DeliveryServiceResponse.types";
import type { DeliveryServiceCreateRequest } from "../dtos/DeliveryServiceCreateRequest.types";
import type { DeliveryServiceUpdateRequest } from "../dtos/DeliveryServiceUpdateRequest.types";
import type { DeliveryServiceType } from "../enums/DeliveryServiceType";

export interface DeliveryServicePage {
  items: DeliveryServiceResponse[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export async function getDeliveryServices(
  page = 1,
  pageSize = 5,
  carrierId?: number,
  type?: DeliveryServiceType,
): Promise<DeliveryServicePage> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  if (carrierId !== undefined) {
    params.set("carrierId", String(carrierId));
  }

  if (type !== undefined) {
    params.set("type", type);
  }

  return apiFetch<DeliveryServicePage>(
    `/api/delivery-services?${params.toString()}`,
  );
}

export function createDeliveryService(
  request: DeliveryServiceCreateRequest,
): Promise<DeliveryServiceResponse> {
  return apiFetch<DeliveryServiceResponse>(
    "/api/delivery-services",
    {
      method: "POST",
      body: JSON.stringify(request),
    },
  );
}

export function updateDeliveryService(
  id: number,
  request: DeliveryServiceUpdateRequest,
): Promise<DeliveryServiceResponse> {
  return apiFetch<DeliveryServiceResponse>(
    `/api/delivery-services/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(request),
    },
  );
}

export function deleteDeliveryService(
  id: number,
): Promise<void> {
  return apiFetch<void>(
    `/api/delivery-services/${id}`,
    {
      method: "DELETE",
    },
  );
}