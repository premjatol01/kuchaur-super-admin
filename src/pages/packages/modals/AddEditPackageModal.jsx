import { useState, useEffect } from "react";
import { toast } from "sonner";
import { usePackagesStore } from "../../../store/packagesStore";
import { packageFeatureGroups } from "../data/featureData";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";
import Select from "../../../components/ui/Select";

const getInitialFormData = (pkg = null) => ({
  name: pkg?.name || "",
  description: pkg?.description || "",
  maxTables: pkg?.maxTables ?? 15,
  pricing: Array.isArray(pkg?.pricing) ? pkg.pricing.map((t) => ({ ...t })) : [],
  features: Array.isArray(pkg?.features) ? [...pkg.features] : [],
  status: pkg?.status || "active",
});

export default function AddEditPackageModal() {
  const { showAddModal, closeAddModal, updatePackage, editingPackage } = usePackagesStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(getInitialFormData());

  useEffect(() => {
    if (showAddModal) {
      setFormData(getInitialFormData(editingPackage));
    }
  }, [showAddModal, editingPackage]);

  const handleChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const handleTierPriceChange = (index, rawValue) => {
    const clean = Number(String(rawValue).replace(/\D/g, "")) || 0;
    setFormData((prev) => ({
      ...prev,
      pricing: prev.pricing.map((tier, i) => (i === index ? { ...tier, price: clean } : tier)),
    }));
  };

  const handleFeatureToggle = (featureId) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter((f) => f !== featureId)
        : [...prev.features, featureId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingPackage) return;

    if (!formData.description.trim()) {
      toast.error("Description is required");
      return;
    }
    const maxTablesNum = Number(formData.maxTables);
    if (!maxTablesNum || maxTablesNum < 1) {
      toast.error("Maximum tables must be at least 1");
      return;
    }
    if (formData.features.length === 0) {
      toast.error("Select at least one feature");
      return;
    }

    setLoading(true);
    try {
      const targetId = editingPackage._id || editingPackage.id;
      await updatePackage(targetId, {
        description: formData.description.trim(),
        maxTables: maxTablesNum,
        pricing: formData.pricing,
        features: formData.features,
        status: formData.status,
      });
      toast.success("Package updated successfully");
      closeAddModal();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to update package");
    } finally {
      setLoading(false);
    }
  };

  if (!showAddModal || !editingPackage) return null;

  return (
    <Modal isOpen={showAddModal} onClose={closeAddModal} title={`Edit ${formData.name}`} size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-theme">Package configuration</h3>
            <p className="text-xs text-secondary mt-0.5">
              Update table capacity, status, and module description for this static tier
            </p>
          </div>
          <Input label="Package name" value={formData.name} disabled />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Max table capacity"
              type="number"
              min={1}
              max={10000}
              required
              value={formData.maxTables}
              onChange={(e) => handleChange("maxTables", e.target.value)}
            />
            <Select
              label="Package status"
              value={formData.status}
              onChange={(v) => handleChange("status", v)}
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
          </div>
          <Textarea
            label="Description"
            required
            maxLength={500}
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Describe what this package includes"
            rows={3}
          />
        </div>

        {formData.pricing.length > 0 && (
          <div className="pt-5 border-t border-theme-faded space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-theme">Duration pricing (₹)</h3>
              <p className="text-xs text-secondary mt-0.5">
                Configure prices for supported durations (3, 6, and 12 months)
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {formData.pricing.map((tier, idx) => (
                <Input
                  key={tier.duration}
                  label={tier.durationDisplay}
                  type="number"
                  min={0}
                  disabled={tier.duration === "free_trial"}
                  value={tier.price}
                  onChange={(e) => handleTierPriceChange(idx, e.target.value)}
                />
              ))}
            </div>
          </div>
        )}

        <div className="pt-5 border-t border-theme-faded space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-theme">Included modules</h3>
            <p className="text-xs text-secondary mt-0.5">
              Select modules included in this package ({formData.features.length} selected)
            </p>
          </div>
          <div className="space-y-5">
            {packageFeatureGroups.map((group) => (
              <div key={group.group} className="space-y-2.5">
                <h4 className="text-xs font-medium text-secondary">{group.group}</h4>
                <div className="divide-y divide-theme-faded">
                  {group.features.map((feature) => (
                    <label
                      key={feature.id}
                      className="flex items-start gap-3 py-2.5 cursor-pointer hover:bg-surface-raised/40 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={formData.features.includes(feature.id)}
                        onChange={() => handleFeatureToggle(feature.id)}
                        className="mt-0.5 rounded border-theme text-primary accent-[var(--color-primary)]"
                      />
                      <div>
                        <p className="font-medium text-theme text-sm">{feature.name}</p>
                        <p className="text-xs text-secondary">{feature.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-theme-faded">
          <Button type="button" variant="secondary" onClick={closeAddModal}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
