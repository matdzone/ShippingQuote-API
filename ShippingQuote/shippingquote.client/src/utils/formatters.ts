const dateFormatter =
  new Intl.DateTimeFormat("en-GB");

const currencyFormatter =
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",

    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function formatDate(
  value: string | Date,
) {
  return dateFormatter.format(
    typeof value === "string"
      ? new Date(value)
      : value,
  );
}

export function formatCurrency(
  value: number,
) {
  return currencyFormatter.format(value);
}