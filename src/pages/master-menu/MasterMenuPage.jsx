import { getBackendOrigin } from "../../utils/network";
import { useState, useEffect, useMemo } from "react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import SearchInput from "../../components/ui/SearchInput";
import Modal from "../../components/ui/Modal";
import Select from "../../components/ui/Select";
import ImageUploader from "../../components/ui/ImageUploader";
import Pagination from "../restaurants/components/Pagination";
import { Plus, Edit2, Loader2, ToggleLeft, ToggleRight, RotateCcw } from "lucide-react";
import { masterMenuAPI } from "../../api/masterMenu";
import { useAsyncAction } from "../../utils/useAsyncAction";
import { toast } from "sonner";

export default function MasterMenuPage() {
  const [activeTab, setActiveTab] = useState("categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { isBusy, run } = useAsyncAction();

  // Pagination states
  const [categoryPagination, setCategoryPagination] = useState({ page: 1, limit: 10 });
  const [itemPagination, setItemPagination] = useState({ page: 1, limit: 10 });

  // Form State
  const [formData, setFormData] = useState({});
  const [modalTouched, setModalTouched] = useState({ name: false, categoryId: false, description: false });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [catsRes, itemsRes] = await Promise.all([
        masterMenuAPI.getCategories(),
        masterMenuAPI.getItems()
      ]);
      setCategories(catsRes.data || []);
      setItems(itemsRes.data || []);
    } catch (error) {
      toast.error("Failed to fetch master menu data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    if (activeTab === "categories") {
      setCategoryPagination(prev => ({ ...prev, page: 1 }));
    } else {
      setItemPagination(prev => ({ ...prev, page: 1 }));
    }
  };

  const handleCategoryFilterChange = (val) => {
    setCategoryFilter(val || "all");
    setItemPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleStatusFilterChange = (val) => {
    setStatusFilter(val || "all");
    if (activeTab === "categories") {
      setCategoryPagination(prev => ({ ...prev, page: 1 }));
    } else {
      setItemPagination(prev => ({ ...prev, page: 1 }));
    }
  };

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "all" || (activeTab === "items" && categoryFilter !== "all");

  const handleResetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
    if (activeTab === "categories") {
      setCategoryPagination(prev => ({ ...prev, page: 1 }));
    } else {
      setItemPagination(prev => ({ ...prev, page: 1 }));
    }
  };

  const categoryFilterOptions = useMemo(() => {
    return [
      { value: "all", label: "All Categories" },
      ...categories.map(c => ({ value: c._id, label: c.name }))
    ];
  }, [categories]);

  const statusFilterOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" }
  ];

  // Filtered & Paginated Categories
  const filteredCategories = useMemo(() => {
    let result = categories;

    if (statusFilter !== "all") {
      result = result.filter(c => (c.status || "active") === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => 
        c.name?.toLowerCase().includes(q) || 
        c.description?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [categories, statusFilter, searchQuery]);

  const paginatedCategories = useMemo(() => {
    const start = (categoryPagination.page - 1) * categoryPagination.limit;
    return filteredCategories.slice(start, start + categoryPagination.limit);
  }, [filteredCategories, categoryPagination]);

  // Filtered & Paginated Items
  const filteredItems = useMemo(() => {
    let result = items;

    if (categoryFilter !== "all") {
      result = result.filter(item => {
        const catId = item.categoryId?._id || item.categoryId;
        return catId === categoryFilter;
      });
    }

    if (statusFilter !== "all") {
      result = result.filter(item => (item.status || "active") === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.name?.toLowerCase().includes(q) || 
        item.description?.toLowerCase().includes(q) || 
        item.categoryId?.name?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [items, categoryFilter, statusFilter, searchQuery]);

  const paginatedItems = useMemo(() => {
    const start = (itemPagination.page - 1) * itemPagination.limit;
    return filteredItems.slice(start, start + itemPagination.limit);
  }, [filteredItems, itemPagination]);

  const handleAdd = () => {
    setSelectedItem(null);
    setFormData({ status: 'active', name: '', description: '', categoryId: '' });
    setModalTouched({ name: false, categoryId: false, description: false });
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData({ ...item, status: item.status || 'active' });
    setModalTouched({ name: false, categoryId: false, description: false });
    setIsModalOpen(true);
  };

  const validateModalFields = () => {
    const errs = {};
    const rawName = String(formData.name || "");
    const trimmedName = rawName.trim();
    if (!trimmedName) {
      errs.name = rawName.length > 0 ? "Name cannot contain only spaces" : `${activeTab === "categories" ? "Category" : "Item"} name is required`;
    } else if (trimmedName.length < 2) {
      errs.name = "Name must be at least 2 characters";
    } else if (rawName.length > 100) {
      errs.name = "Name cannot exceed 100 characters";
    } else if (activeTab === "categories") {
      const dup = categories.some(
        (c) => c.name?.trim().toLowerCase() === trimmedName.toLowerCase() && String(c._id) !== String(selectedItem?._id)
      );
      if (dup) errs.name = "Category name already exists";
    } else {
      const catId = formData.categoryId?._id || formData.categoryId;
      if (!catId) {
        errs.categoryId = "Please select a category";
      }
    }

    const rawDesc = String(formData.description || "");
    if (rawDesc.length > 500) {
      errs.description = "Description cannot exceed 500 characters";
    } else if (rawDesc.length > 0 && rawDesc.trim().length === 0) {
      errs.description = "Description cannot contain only spaces";
    }
    return errs;
  };

  const liveModalErrors = validateModalFields();
  const modalNameErr = modalTouched.name ? liveModalErrors.name : "";
  const modalCatErr = modalTouched.categoryId ? liveModalErrors.categoryId : "";
  const modalDescErr = modalTouched.description ? liveModalErrors.description : "";

  const handleToggleCategoryStatus = (cat) =>
    run(`cat:${cat._id}`, async () => {
      const newStatus = (cat.status === 'active' || !cat.status) ? 'inactive' : 'active';
      try {
        const submitData = new FormData();
        submitData.append('status', newStatus);
        await masterMenuAPI.updateCategory(cat._id, submitData);
        setCategories(prev => prev.map(c => c._id === cat._id ? { ...c, status: newStatus } : c));
        toast.success(`Category "${cat.name}" marked as ${newStatus}`);
      } catch (error) {
        toast.error(error.message || "Failed to update category status");
      }
    });

  const handleToggleItemStatus = (item) =>
    run(`item:${item._id}`, async () => {
      const newStatus = (item.status === 'active' || !item.status) ? 'inactive' : 'active';
      try {
        const submitData = new FormData();
        submitData.append('status', newStatus);
        await masterMenuAPI.updateItem(item._id, submitData);
        setItems(prev => prev.map(i => i._id === item._id ? { ...i, status: newStatus } : i));
        toast.success(`Item "${item.name}" marked as ${newStatus}`);
      } catch (error) {
        toast.error(error.message || "Failed to update item status");
      }
    });

  const handleSave = async () => {
    setModalTouched({ name: true, categoryId: true, description: true });
    const errs = validateModalFields();
    const firstErr = errs.name || errs.categoryId || errs.description;
    if (firstErr) {
      toast.error(firstErr);
      return;
    }

    setIsSaving(true);
    try {
      if (activeTab === "categories") {
        const submitData = new FormData();
        submitData.append('name', formData.name.trim());
        if (formData.description) submitData.append('description', formData.description.trim());
        if (formData.status) submitData.append('status', formData.status);

        if (formData.imageFile) {
          submitData.append('image', formData.imageFile);
        } else if (formData.image) {
          submitData.append('image', formData.image);
        } else if (selectedItem && (formData.image === null || formData.image === '')) {
          submitData.append('image', '');
        }

        if (selectedItem) {
          await masterMenuAPI.updateCategory(selectedItem._id, submitData);
          toast.success("Category updated successfully");
        } else {
          await masterMenuAPI.createCategory(submitData);
          toast.success("Category created successfully");
        }
      } else {
        const catId = formData.categoryId?._id || formData.categoryId;
        const submitData = new FormData();
        submitData.append('name', formData.name.trim());
        submitData.append('categoryId', catId);
        if (formData.description !== undefined) submitData.append('description', String(formData.description || '').trim());
        if (formData.status) submitData.append('status', formData.status);
        
        if (formData.imageFile) {
          submitData.append('image', formData.imageFile);
        } else if (formData.image) {
          submitData.append('image', formData.image);
        } else if (selectedItem && (formData.image === null || formData.image === '')) {
          submitData.append('image', '');
        }

        if (selectedItem) {
          await masterMenuAPI.updateItem(selectedItem._id, submitData);
          toast.success("Item updated successfully");
        } else {
          await masterMenuAPI.createItem(submitData);
          toast.success("Item created successfully");
        }
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };
  
  const activeCategories = categories.filter(c => c.status === 'active' || !c.status);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Borderless Master Menu Container */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Tabs Bar */}
        <div className="flex-none border-b border-theme-faded flex px-1">
          <button
            onClick={() => handleTabChange("categories")}
            className={`px-4 py-3 text-sm font-medium transition-colors duration-150 cursor-pointer flex items-center gap-2 border-b-2 -mb-px ${
              activeTab === "categories"
                ? "border-primary text-theme"
                : "border-transparent text-secondary hover:text-theme"
            }`}
          >
            <span>Categories</span>
            <span className={`text-xs font-mono-tabular px-2 py-0.5 rounded-md ${
              activeTab === "categories" ? "bg-surface border border-theme text-theme" : "text-muted"
            }`}>
              {categories.length}
            </span>
          </button>
          <button
            onClick={() => handleTabChange("items")}
            className={`px-4 py-3 text-sm font-medium transition-colors duration-150 cursor-pointer flex items-center gap-2 border-b-2 -mb-px ${
              activeTab === "items"
                ? "border-primary text-theme"
                : "border-transparent text-secondary hover:text-theme"
            }`}
          >
            <span>Menu items</span>
            <span className={`text-xs font-mono-tabular px-2 py-0.5 rounded-md ${
              activeTab === "items" ? "bg-surface border border-theme text-theme" : "text-muted"
            }`}>
              {items.length}
            </span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex-none py-3 border-b border-theme-faded flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
            <div className="w-full sm:w-64">
              <SearchInput 
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder={`Search ${activeTab === "categories" ? "categories" : "menu items"}`}
                maxLength={60}
                showCount
              />
            </div>

            {/* Category Filter (Menu Items Tab Only) */}
            {activeTab === "items" && (
              <div className="w-full sm:w-52">
                <Select
                  value={categoryFilter}
                  onChange={handleCategoryFilterChange}
                  options={categoryFilterOptions}
                  placeholder="All categories"
                  isSearchable={true}
                />
              </div>
            )}

            {/* Status Filter */}
            <div className="w-full sm:w-40">
              <Select
                value={statusFilter}
                onChange={handleStatusFilterChange}
                options={statusFilterOptions}
                placeholder="All status"
                isSearchable={false}
              />
            </div>

            {/* Reset Filters */}
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1.5 px-3 text-xs font-medium text-secondary hover:text-theme bg-surface-raised hover:bg-surface-raised/80 border border-theme rounded-lg transition-colors duration-150 cursor-pointer h-9"
                title="Reset filters"
              >
                <RotateCcw size={14} strokeWidth={1.5} />
                <span>Reset</span>
              </button>
            )}

            <Button onClick={handleAdd} className="whitespace-nowrap">
              <Plus size={16} strokeWidth={1.5} />
              <span>Add {activeTab === "categories" ? "category" : "menu item"}</span>
            </Button>
          </div>

          <div className="text-xs font-mono-tabular text-muted">
            <span className="text-theme font-medium">{activeTab === "categories" ? filteredCategories.length : filteredItems.length}</span> {activeTab === "categories" ? "categories" : "items"}
          </div>
        </div>

        {/* Table Scroll Area with Sticky Thead */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto relative">
          {isLoading ? (
            <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center p-12 text-center">
              <Loader2 className="animate-spin text-primary mb-3" size={32} />
              <p className="text-sm text-secondary">Loading {activeTab === "categories" ? "categories" : "menu items"}...</p>
            </div>
          ) : activeTab === "categories" ? (
            <CategoriesTable categories={paginatedCategories} onEdit={handleEdit} onToggleStatus={handleToggleCategoryStatus} isBusy={isBusy} hasActiveFilters={hasActiveFilters} />
          ) : (
            <ItemsTable items={paginatedItems} onEdit={handleEdit} onToggleStatus={handleToggleItemStatus} isBusy={isBusy} hasActiveFilters={hasActiveFilters} />
          )}
        </div>

        {/* Pinned Bottom Pagination */}
        <Pagination
          pagination={activeTab === "categories" ? categoryPagination : itemPagination}
          totalItems={activeTab === "categories" ? filteredCategories.length : filteredItems.length}
          onPageChange={(newPage) => {
            if (activeTab === "categories") {
              setCategoryPagination(prev => ({ ...prev, page: newPage }));
            } else {
              setItemPagination(prev => ({ ...prev, page: newPage }));
            }
          }}
          onLimitChange={(newLimit) => {
            if (activeTab === "categories") {
              setCategoryPagination({ page: 1, limit: newLimit });
            } else {
              setItemPagination({ page: 1, limit: newLimit });
            }
          }}
          itemName={activeTab === "categories" ? "categories" : "items"}
        />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`${selectedItem ? "Edit" : "Add"} ${activeTab === "categories" ? "Category" : "Menu Item"}`}
      >
        <div className="space-y-4">
          {activeTab === "categories" ? (
            <>
              <ImageUploader 
                label="Category Image" 
                hint="Upload file or internet URL"
                value={formData.image ? (formData.image.startsWith('http') || formData.image.startsWith('blob:') ? formData.image : `${getBackendOrigin()}${formData.image}`) : ''} 
                onChange={(url, file) => setFormData({...formData, image: url, imageFile: file})} 
              />
              <Input 
                label="Category Name" 
                maxLength={100}
                showCount
                value={formData.name || ''} 
                onChange={(e) => {
                  setModalTouched((prev) => ({ ...prev, name: true }));
                  setFormData({...formData, name: e.target.value.slice(0, 100)});
                }}
                onBlur={() => setModalTouched((prev) => ({ ...prev, name: true }))}
                placeholder="e.g. Appetizers" 
                error={modalNameErr}
                required 
              />
              <Input 
                label="Description" 
                maxLength={500}
                showCount
                value={formData.description || ''} 
                onChange={(e) => {
                  setModalTouched((prev) => ({ ...prev, description: true }));
                  setFormData({...formData, description: e.target.value.slice(0, 500)});
                }}
                onBlur={() => setModalTouched((prev) => ({ ...prev, description: true }))}
                error={modalDescErr}
                placeholder="Short description" 
              />
              <Select 
                label="Status" 
                value={formData.status || 'active'}
                onChange={(val) => setFormData({...formData, status: val})}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' }
                ]}
              />
            </>
          ) : (
            <>
              <ImageUploader 
                label="Item Image" 
                hint="Upload file or internet URL"
                value={formData.image ? (formData.image.startsWith('http') || formData.image.startsWith('blob:') ? formData.image : `${getBackendOrigin()}${formData.image}`) : ''} 
                onChange={(url, file) => setFormData({...formData, image: url, imageFile: file})} 
              />
              <Input 
                label="Item Name" 
                maxLength={100}
                showCount
                value={formData.name || ''} 
                onChange={(e) => {
                  setModalTouched((prev) => ({ ...prev, name: true }));
                  setFormData({...formData, name: e.target.value.slice(0, 100)});
                }}
                onBlur={() => setModalTouched((prev) => ({ ...prev, name: true }))}
                placeholder="e.g. Margherita Pizza" 
                error={modalNameErr}
                required 
              />
              {activeCategories.length > 0 ? (
                <Select 
                  label="Category" 
                  required
                  value={formData.categoryId?._id || formData.categoryId || ''}
                  onChange={(val) => {
                    setModalTouched((prev) => ({ ...prev, categoryId: true }));
                    setFormData({...formData, categoryId: val});
                  }}
                  placeholder="Select Category"
                  error={modalCatErr}
                  options={activeCategories.map(c => ({ value: c._id, label: c.name }))} 
                />
              ) : (
                <div className="bg-amber-500/10 text-amber-700 p-3 rounded-lg text-sm border border-amber-500/20 mt-2">
                  You must create an active Category first before adding a Menu Item.
                </div>
              )}
              <Input 
                label="Description" 
                maxLength={500}
                showCount
                value={formData.description || ''} 
                onChange={(e) => {
                  setModalTouched((prev) => ({ ...prev, description: true }));
                  setFormData({...formData, description: e.target.value.slice(0, 500)});
                }}
                onBlur={() => setModalTouched((prev) => ({ ...prev, description: true }))}
                error={modalDescErr}
                placeholder="Short culinary description" 
              />
              <Select 
                label="Status" 
                value={formData.status || 'active'}
                onChange={(val) => setFormData({...formData, status: val})}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' }
                ]}
              />
            </>
          )}
          <div className="flex justify-end gap-2 pt-4 border-t border-theme-faded">
            <Button variant="secondary" disabled={isSaving} onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={isSaving}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function CategoriesTable({ categories, onEdit, onToggleStatus, isBusy, hasActiveFilters }) {
  if (!categories.length) {
    return (
      <table className="w-full text-left border-collapse">
        <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
          <tr>
            <th className="px-6 py-3 text-xs font-medium text-muted">Category</th>
            <th className="px-6 py-3 text-xs font-medium text-muted">Description</th>
            <th className="px-6 py-3 text-xs font-medium text-muted">Status</th>
            <th className="px-6 py-3 text-xs font-medium text-muted text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={4} className="px-6 py-20 text-center text-sm text-muted">
              {hasActiveFilters ? "No categories match your filters" : "No categories found"}
            </td>
          </tr>
        </tbody>
      </table>
    );
  }

  return (
    <table className="w-full text-left border-collapse">
      <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
        <tr>
          <th className="px-6 py-3 text-xs font-medium text-muted">Category</th>
          <th className="px-6 py-3 text-xs font-medium text-muted">Description</th>
          <th className="px-6 py-3 text-xs font-medium text-muted">Status</th>
          <th className="px-6 py-3 text-xs font-medium text-muted text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        {categories.map((cat) => (
          <tr key={cat._id} className="border-b border-theme-faded hover:bg-surface-raised/45 transition-colors duration-150">
            <td className="px-6 py-3.5 text-sm font-medium text-theme">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-surface-raised rounded-lg overflow-hidden flex items-center justify-center text-secondary font-medium text-xs shrink-0 border border-theme">
                  {cat.image ? (
                    <img 
                      src={cat.image.startsWith('http') ? cat.image : `${getBackendOrigin()}${cat.image}`} 
                      alt={cat.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    (cat.name || 'C').charAt(0).toUpperCase()
                  )}
                </div>
                <span>{cat.name}</span>
              </div>
            </td>
            <td className="px-6 py-3.5 text-xs text-secondary">{cat.description || "-"}</td>
            <td className="px-6 py-3.5 text-sm">
              <button
                type="button"
                disabled={isBusy(`cat:${cat._id}`)}
                onClick={() => onToggleStatus(cat)}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme cursor-pointer hover:border-[var(--color-primary)]/40 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                title={`Click to mark as ${cat.status === 'active' || !cat.status ? 'inactive' : 'active'}`}
              >
                {isBusy(`cat:${cat._id}`) ? (
                  <Loader2 size={12} className="animate-spin text-primary" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full ${cat.status === 'active' || !cat.status ? 'bg-[#16a34a]' : 'bg-[#dc2626]'}`} />
                )}
                <span className="capitalize">{cat.status || 'active'}</span>
              </button>
            </td>
            <td className="px-6 py-3.5 text-right">
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  disabled={isBusy(`cat:${cat._id}`)}
                  onClick={() => onToggleStatus(cat)} 
                  className={`p-1.5 rounded-lg transition-colors duration-150 cursor-pointer flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed ${
                    cat.status === 'active' || !cat.status
                      ? 'text-[#16a34a] hover:bg-emerald-500/10'
                      : 'text-muted hover:text-red-600 hover:bg-red-500/10'
                  }`}
                  title={cat.status === 'active' || !cat.status ? 'Deactivate category' : 'Activate category'}
                >
                  {isBusy(`cat:${cat._id}`) ? (
                    <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />
                  ) : cat.status === 'active' || !cat.status ? (
                    <ToggleRight size={18} strokeWidth={1.5} />
                  ) : (
                    <ToggleLeft size={18} strokeWidth={1.5} />
                  )}
                </button>
                <button 
                  onClick={() => onEdit(cat)} 
                  className="p-1.5 text-muted hover:text-theme hover:bg-surface-raised rounded-lg transition-colors duration-150 cursor-pointer"
                  title="Edit category"
                >
                  <Edit2 size={15} strokeWidth={1.5} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ItemsTable({ items, onEdit, onToggleStatus, isBusy, hasActiveFilters }) {
  if (!items.length) {
    return (
      <table className="w-full text-left border-collapse">
        <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
          <tr>
            <th className="px-6 py-3 text-xs font-medium text-muted">Item</th>
            <th className="px-6 py-3 text-xs font-medium text-muted">Category</th>
            <th className="px-6 py-3 text-xs font-medium text-muted">Description</th>
            <th className="px-6 py-3 text-xs font-medium text-muted">Status</th>
            <th className="px-6 py-3 text-xs font-medium text-muted text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={5} className="px-6 py-20 text-center text-sm text-muted">
              {hasActiveFilters ? "No menu items match your filters" : "No menu items found"}
            </td>
          </tr>
        </tbody>
      </table>
    );
  }

  return (
    <table className="w-full text-left border-collapse">
      <thead className="bg-theme border-b border-theme-faded sticky top-0 z-10">
        <tr>
          <th className="px-6 py-3 text-xs font-medium text-muted">Item</th>
          <th className="px-6 py-3 text-xs font-medium text-muted">Category</th>
          <th className="px-6 py-3 text-xs font-medium text-muted">Description</th>
          <th className="px-6 py-3 text-xs font-medium text-muted">Status</th>
          <th className="px-6 py-3 text-xs font-medium text-muted text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item._id} className="border-b border-theme-faded hover:bg-surface-raised/45 transition-colors duration-150">
            <td className="px-6 py-3.5 text-sm font-medium text-theme">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-surface-raised border border-theme rounded-lg overflow-hidden flex items-center justify-center text-secondary font-medium text-xs shrink-0">
                  {item.image ? (
                    <img 
                      src={item.image.startsWith('http') ? item.image : `${getBackendOrigin()}${item.image}`} 
                      alt={item.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    (item.name || 'M').charAt(0).toUpperCase()
                  )}
                </div>
                <span className="font-medium">{item.name}</span>
              </div>
            </td>
            <td className="px-6 py-3.5 text-sm text-secondary">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-secondary text-xs font-medium">
                {item.categoryId?.name || 'Uncategorized'}
              </span>
            </td>
            <td className="px-6 py-3.5 text-xs text-secondary max-w-xs truncate" title={item.description || ''}>
              {item.description || "-"}
            </td>
            <td className="px-6 py-3.5 text-sm">
              <button
                type="button"
                disabled={isBusy(`item:${item._id}`)}
                onClick={() => onToggleStatus(item)}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-xs font-medium text-theme cursor-pointer hover:border-[var(--color-primary)]/40 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                title={`Click to mark as ${item.status === 'active' || !item.status ? 'inactive' : 'active'}`}
              >
                {isBusy(`item:${item._id}`) ? (
                  <Loader2 size={12} className="animate-spin text-primary" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'active' || !item.status ? 'bg-[#16a34a]' : 'bg-[#dc2626]'}`} />
                )}
                <span className="capitalize">{item.status || 'active'}</span>
              </button>
            </td>
            <td className="px-6 py-3.5 text-right">
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  disabled={isBusy(`item:${item._id}`)}
                  onClick={() => onToggleStatus(item)} 
                  className={`p-1.5 rounded-lg transition-colors duration-150 cursor-pointer flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed ${
                    item.status === 'active' || !item.status
                      ? 'text-[#16a34a] hover:bg-emerald-500/10'
                      : 'text-muted hover:text-red-600 hover:bg-red-500/10'
                  }`}
                  title={item.status === 'active' || !item.status ? 'Deactivate item' : 'Activate item'}
                >
                  {isBusy(`item:${item._id}`) ? (
                    <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />
                  ) : item.status === 'active' || !item.status ? (
                    <ToggleRight size={18} strokeWidth={1.5} />
                  ) : (
                    <ToggleLeft size={18} strokeWidth={1.5} />
                  )}
                </button>
                <button 
                  onClick={() => onEdit(item)} 
                  className="p-1.5 text-muted hover:text-theme hover:bg-surface-raised rounded-lg transition-colors duration-150 cursor-pointer"
                  title="Edit item"
                >
                  <Edit2 size={15} strokeWidth={1.5} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
