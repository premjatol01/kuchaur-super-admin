import { ExternalLink } from "lucide-react";

export default function CMSHeader({ onPreviewWebsite }) {
  return (
    <div className="flex flex-col gap-4 border-b border-theme pb-6 sm:flex-row sm:items-end sm:justify-end">
      <div className="flex shrink-0 gap-2">
        <button
          onClick={onPreviewWebsite}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          <ExternalLink className="h-4 w-4" />
          Preview website
        </button>
      </div>
    </div>
  );
}
