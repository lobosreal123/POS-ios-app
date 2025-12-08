export const formatCurrency = (amount: number, currency: "USD" | "GHS"): string => {
  if (currency === "GHS") {
    return `₵${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(amount);
};
