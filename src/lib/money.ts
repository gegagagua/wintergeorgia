/** Transfers are sold in US dollars. Lift passes, rental and events stay in lari. */
export const usd = (amount: number): string => `$${amount.toLocaleString("en-US")}`;

export const gel = (amount: number): string => `${amount.toLocaleString("en-US")} ₾`;

export const money = (amount: number, currency: "USD" | "GEL"): string => (currency === "USD" ? usd(amount) : gel(amount));
