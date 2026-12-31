/** status: [tone, label] */
export const PLAN_STATUS = {
  active: ["green", "On sale"],
  draft: ["amber", "Draft"],
  inactive: ["gray", "Retired"],
};

const SHORT = { 30: "1 month", 90: "3 months", 180: "6 months", 365: "1 year" };
export const durationLabel = (days) => SHORT[days] || `${days} days`;
