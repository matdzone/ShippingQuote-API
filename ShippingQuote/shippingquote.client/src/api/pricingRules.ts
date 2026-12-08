import { apiFetch } from "./apiFetch";

import type { PricingRuleCreateRequest } from "../dtos/PricingRuleCreateRequest.types";
import type { PricingRuleResponse } from "../dtos/PricingRuleResponse.types";
import type { PricingRuleUpdateRequest } from "../dtos/PricingRuleUpdateRequest.types";

export interface PricingRulePage {
  items: PricingRuleResponse[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export async function getPricingRules(
  page = 1,
  pageSize = 5,
  deliveryServiceId?: number,
  isActive?: boolean,
): Promise<PricingRulePage> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  if (deliveryServiceId !== undefined) {
    params.set("deliveryServiceId", String(deliveryServiceId));
  }

  if (isActive !== undefined) {
    params.set("isActive", String(isActive));
  }

  return apiFetch<PricingRulePage>(
    `/api/pricing-rules?${params.toString()}`,
  );
}

export function createPricingRule(
  request: PricingRuleCreateRequest,
): Promise<PricingRuleResponse> {
  return apiFetch<PricingRuleResponse>(
    "/api/pricing-rules",
    {
      method: "POST",
      body: JSON.stringify(request),
    },
  );
}

export function updatePricingRule(
  id: number,
  request: PricingRuleUpdateRequest,
): Promise<PricingRuleResponse> {
  return apiFetch<PricingRuleResponse>(
    `/api/pricing-rules/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(request),
    },
  );
}

export function deletePricingRule(
  id: number,
): Promise<void> {
  return apiFetch<void>(
    `/api/pricing-rules/${id}`,
    {
      method: "DELETE",
    },
  );
}

export async function getServicePricingRules(
  carrierId: number,
  serviceId: number,
): Promise<PricingRuleResponse[]> {
  return apiFetch<PricingRuleResponse[]>(
    `/api/carriers/${carrierId}/services/${serviceId}/pricing-rules`,
  );
}