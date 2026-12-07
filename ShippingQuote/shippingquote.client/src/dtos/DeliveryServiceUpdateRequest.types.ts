import type { DeliveryServiceType } from "../enums/DeliveryServiceType";

export interface DeliveryServiceUpdateRequest {
  carrierId: number;
  name: string;
  type: DeliveryServiceType;
  maxWeightKg: number;
  maxLengthCm: number;
  maxWidthCm: number;
  maxHeightCm: number;
  minDeliveryDays: number;
  maxDeliveryDays: number;
  isActive: boolean;
}