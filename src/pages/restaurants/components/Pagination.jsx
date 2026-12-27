import { ChevronLeft, ChevronRight } from "lucide-react";
import Select from "../../../components/ui/Select";
import Button from "../../../components/ui/Button";

export default function Pagination({ 
  pagination, 
  totalItems = 0, 
  onPageChange, 
  onLimitChange,
  itemName = "records"
}) {
  const { page = 1, limit = 10 } = pagination || {};
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  return (
    <div className="flex-none flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-theme-faded">
      <p className="text-xs text-secondary font-mono-tabular">
        Showing <span className="font-medium text-theme">{startItem}</span>–<span className="font-medium text-theme">{endItem}</span> of <span className="font-medium text-theme">{totalItems}</span> {itemName}
      </p>
      
      <div className="flex items-center gap-3">
        <Select 
          value={String(limit)} 
          onChange={(v) => onLimitChange?.(Number(v))} 
          options={[
            { value: "10", label: "10 / page" },
            { value: "20", label: "20 / page" },
            { value: "50", label: "50 / page" },
          ]} 
          className="w-28 sm:w-32"
        />
        
        <div className="flex items-center gap-1">
          <Button 
            variant="secondary" 
            size="icon" 
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
            aria-label="Previous page"
            title="Previous page"
          >
            <ChevronLeft size={16} strokeWidth={1.75} className="shrink-0" />
          </Button>
          
          <span className="px-2.5 py-1 text-xs font-mono-tabular text-secondary whitespace-nowrap">
            Page <span className="text-theme font-medium">{page}</span> of {totalPages}
          </span>
          
          <Button 
            variant="secondary" 
            size="icon" 
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
            aria-label="Next page"
            title="Next page"
          >
            <ChevronRight size={16} strokeWidth={1.75} className="shrink-0" />
          </Button>
        </div>
      </div>
    </div>
  );
}
