const DOTS = {
  green: "bg-[#16a34a]",
  amber: "bg-amber-500",
  red: "bg-[#dc2626]",
  blue: "bg-blue-500",
  gray: "bg-[#7b7266]",
};

export default function StatusDot({ tone = "gray", children }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-theme whitespace-nowrap">
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOTS[tone]}`} />
      {children}
    </span>
  );
}
