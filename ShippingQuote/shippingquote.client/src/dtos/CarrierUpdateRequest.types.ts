export interface CarrierUpdateRequest {
  name: string;
  code: string;
  description?: string | null;
  isActive: boolean;
}