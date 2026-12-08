export function canManageCarriers(role: string | null) {
  return role === "Administrator";
}

export function canManageShipping(role: string | null) {
  return role === "Administrator" || role === "CarrierManager";
}

export function isAdministrator(role: string | null) {
  return role === "Administrator";
}
export function canManageCarrierResource(
  role: string | null,
  userCarrierId: number | null,
  resourceCarrierId: number,
) {
  if (role === "Administrator") {
    return true;
  }

  return (
    role === "CarrierManager" &&
    userCarrierId !== null &&
    userCarrierId === resourceCarrierId
  );
}
