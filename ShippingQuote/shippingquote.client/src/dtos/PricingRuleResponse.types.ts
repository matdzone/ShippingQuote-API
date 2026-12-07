export interface PricingRuleResponse {
  id: number;
  deliveryServiceId: number;
  minWeightKg: number;
  maxWeightKg: number;
  price: number;
  freeFromOrderValue: number | null;
  validFrom: string;
  validTo: string | null;
  isActive: boolean;
}