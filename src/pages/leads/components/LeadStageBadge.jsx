import { leadStages } from "../data/leadData";

export default function LeadStageBadge({ stage }) {
  const stageInfo = leadStages.find(s => s.value === stage) || { label: stage, color: "#7b7266" };
  
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme">
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: stageInfo.color }} />
      <span>{stageInfo.label}</span>
    </span>
  );
}