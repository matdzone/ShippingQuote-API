export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;

  userId: number;
  email: string;
  role: "Customer" | "CarrierManager" | "Administrator";

  carrierId: number | null;
}