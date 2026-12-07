import type { PricingRuleResponse } from "../../../dtos/PricingRuleResponse.types";
import type { DeliveryServiceResponse } from "../../../dtos/DeliveryServiceResponse.types";

export type PricingRuleFormValues = {
  deliveryServiceId: number;
  minWeightKg: number;
  maxWeightKg: number;
  price: number;
  freeFromOrderValue: number | null;
  validFrom: string;
  validTo: string | null;
  isActive: boolean;
};

export interface PricingRuleDialogProps {
  open: boolean;
  rule: PricingRuleResponse | null;
  deliveryServices: DeliveryServiceResponse[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: PricingRuleFormValues) => Promise<void>;
}