export const rupees = (value) =>
  `${value < 0 ? "-" : ""}₹${Math.abs(Number(value || 0)).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const showDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
