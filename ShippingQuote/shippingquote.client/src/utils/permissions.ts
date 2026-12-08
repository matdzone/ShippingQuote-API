export function canManageCarriers(
  role: string | null,
) {
  return role === "Administrator";
}

export function canManageShipping(
  role: string | null,
) {
  return (
    role === "Administrator" ||
    role === "CarrierManager"
  );
}

export function isAdministrator(
  role: string | null,
) {
  return role === "Administrator";
}