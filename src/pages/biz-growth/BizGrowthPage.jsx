import { getBackendOrigin } from "../../utils/network";
import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Video,
  FileText,
  Newspaper,
  Share2,
  ExternalLink,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { bizGrowthApi } from "../../api/bizGrowth.api";
import { useAsyncAction } from "../../utils/useAsyncAction";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import Select from "../../components/ui/Select";
import EmptyState from "../../components/ui/EmptyState";
import BizGrowthModal from "./modals/BizGrowthModal";

const TYPE_CONFIG = {
  youtube: { label: "YouTube", icon: Video },
  blog: { label: "Blog guide", icon: FileText },
  news: { label: "News", icon: Newspaper },
  social: { label: "Social", icon: Share2 },
};

export default function BizGrowthPage() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, youtube: 0, blog: 0, news: 0, social: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const { isBusy, run } = useAsyncAction();

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bizGrowthApi.getAll({
        search: search.trim() || undefined,
        type: typeFilter !== "all" ? typeFilter : undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
      });
      const isSuccess = res?.success ?? res?.data?.success;
      const dataPayload = res?.data?.items ? res.data : (res?.data?.data || res?.data || res || {});
      if (isSuccess || dataPayload?.items) {
        setItems(dataPayload.items || []);
        if (dataPayload.stats) {
          setStats(dataPayload.stats);
        }
      }
    } catch (err) {
      console.error("Failed to load Biz Growth resources:", err);
      toast.error("Failed to load Biz Growth resources");
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSaveResource = async (payload) => {
    setSaving(true);
    try {
      if (editingItem) {
        const id = editingItem._id || editingItem.id;
        await bizGrowthApi.update(id, payload);
        toast.success("Biz Growth resource updated successfully");
      } else {
        await bizGrowthApi.create(payload);
        toast.success("Biz Growth resource created successfully");
      }
      setModalOpen(false);
      fetchResources();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save resource");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    return run(`delete:${id}`, async () => {
      try {
        await bizGrowthApi.delete(id);
        toast.success("Resource deleted successfully");
        await fetchResources();
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to delete resource");
      }
    });
  };

  const handleToggleStatus = (id) =>
    run(`toggle:${id}`, async () => {
      try {
        const res = await bizGrowthApi.toggleStatus(id);
        const isSuccess = res?.success ?? res?.data?.success;
        const updatedItem = res?.data?.data || res?.data;
        if (isSuccess && updatedItem) {
          toast.success(res?.message || res?.data?.message || "Status updated");
          setItems((prev) =>
            prev.map((item) => ((item._id === id || item.id === id) ? updatedItem : item))
          );
        }
      } catch {
        toast.error("Failed to toggle status");
      }
    });

  return (
    <div className="flex-1 min-h-0 flex flex-col space-y-4">
      {/* Quiet Ledger Strip */}
      <div className="flex-none bg-surface rounded-xl border border-theme-faded grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-theme-faded">
        <div className="px-5 py-4">
          <p className="text-xs text-muted">Total resources</p>
          <p className="text-xl sm:text-2xl font-medium font-mono-tabular text-theme mt-1">
            {stats.total || items.length}
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs text-muted">YouTube videos</p>
          <p className="text-xl sm:text-2xl font-medium font-mono-tabular text-theme mt-1">
            {stats.youtube || 0}
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs text-muted">Blog guides</p>
          <p className="text-xl sm:text-2xl font-medium font-mono-tabular text-theme mt-1">
            {stats.blog || 0}
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs text-muted">News and social</p>
          <p className="text-xl sm:text-2xl font-medium font-mono-tabular text-theme mt-1">
            {(stats.news || 0) + (stats.social || 0)}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex-none flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 w-full">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search resources"
          />
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-44">
            <Select
              value={typeFilter}
              onChange={setTypeFilter}
              options={[
                { value: "all", label: "All types" },
                { value: "youtube", label: "YouTube videos" },
                { value: "blog", label: "Blog guides" },
                { value: "news", label: "Industry news" },
                { value: "social", label: "Social media" },
              ]}
            />
          </div>
          <div className="w-full sm:w-36">
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All status" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
          </div>
          <Button
            size="md"
            onClick={handleOpenCreate}
            className="w-full sm:w-auto shrink-0 whitespace-nowrap"
          >
            <Plus size={16} strokeWidth={1.5} /> Add resource
          </Button>
        </div>
      </div>

      {/* Resources Table */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {loading ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-secondary">Loading resources</p>
          </div>
        ) : items.length === 0 ? (
          <div className="p-10">
            <EmptyState
              title="No resources found"
              description="Add articles, videos and news links for restaurant owners."
              actionLabel="Add first resource"
              onAction={handleOpenCreate}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-auto min-h-0">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-theme border-b border-theme-faded text-xs font-medium text-muted sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-4">Resource</th>
                  <th className="py-3 px-4">Type and category</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-faded">
                {items.map((item) => {
                  const id = item._id || item.id;
                  const typeConf = TYPE_CONFIG[item.type] || TYPE_CONFIG.blog;
                  const TypeIcon = typeConf.icon;
                  const thumb = item.thumbnail
                    ? item.thumbnail.startsWith("http")
                      ? item.thumbnail
                      : `${getBackendOrigin()}${item.thumbnail}`
                    : null;

                  return (
                    <tr key={id} className="hover:bg-surface-raised/45 transition-colors duration-150">
                      {/* Resource details */}
                      <td className="py-3.5 px-4 min-w-[280px]">
                        <div className="flex items-start gap-3">
                          <div className="w-16 h-12 rounded-lg border border-theme-faded bg-surface-raised overflow-hidden shrink-0 flex items-center justify-center relative">
                            {thumb ? (
                              <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
                            ) : (
                              <TypeIcon size={18} strokeWidth={1.5} className="text-secondary" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-theme text-sm line-clamp-1">{item.title}</h4>
                              {item.featured && (
                                <span className="text-[11px] font-medium text-primary shrink-0">Featured</span>
                              )}
                            </div>
                            <p className="text-xs text-muted line-clamp-1 mt-0.5">{item.description || "No description"}</p>
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline mt-1 font-mono-tabular truncate max-w-xs"
                              >
                                <span>{item.url}</span>
                                <ExternalLink size={11} strokeWidth={1.5} />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Type & Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme-faded text-xs font-medium text-theme">
                            <TypeIcon size={12} strokeWidth={1.5} className="text-muted" />
                            {typeConf.label}
                          </span>
                          <span className="block text-xs text-muted">{item.category || "General"}</span>
                        </div>
                      </td>

                      {/* Source & Read Time */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="text-xs">
                          <p className="font-medium text-theme">{item.sourceName || "KuchAur"}</p>
                          <p className="text-muted mt-0.5">{item.readTime || (item.type === "youtube" ? "Video" : "Article")}</p>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isBusy(`toggle:${id}`) || isBusy(`delete:${id}`)}
                          onClick={() => handleToggleStatus(id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme-faded text-xs font-medium text-theme cursor-pointer hover:border-[var(--color-primary)]/40 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Toggle status"
                        >
                          {isBusy(`toggle:${id}`) ? (
                            <Loader2 size={12} className="animate-spin text-primary" />
                          ) : (
                            <span className={`w-1.5 h-1.5 rounded-full ${item.status === "active" ? "bg-[#16a34a]" : "bg-[#7b7266]"}`} />
                          )}
                          <span>{item.status === "active" ? "Active" : "Inactive"}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-muted hover:text-theme hover:bg-surface-raised rounded-lg transition-colors duration-150"
                              title="Open link"
                            >
                              <ExternalLink size={15} strokeWidth={1.5} />
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={isBusy(`delete:${id}`)}
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 text-muted hover:text-theme hover:bg-surface-raised rounded-lg transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Edit resource"
                          >
                            <Pencil size={15} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy(`delete:${id}`) || isBusy(`toggle:${id}`)}
                            onClick={() => handleDelete(id, item.title)}
                            className="p-1.5 text-muted hover:text-red-600 hover:bg-red-500/10 rounded-lg transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete resource"
                          >
                            {isBusy(`delete:${id}`) ? (
                              <Loader2 size={15} strokeWidth={1.5} className="animate-spin text-red-600" />
                            ) : (
                              <Trash2 size={15} strokeWidth={1.5} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <BizGrowthModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingItem}
        onSave={handleSaveResource}
        saving={saving}
      />
    </div>
  );
}
