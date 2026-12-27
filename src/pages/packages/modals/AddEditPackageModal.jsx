import { useState, useEffect } from "react";
import { toast } from "sonner";
import { usePackagesStore } from "../../../store/packagesStore";
import { packageFeatureGroups } from "../data/featureData";
import { durationOptions } from "../data/packageData";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";
import Select from "../../../components/ui/Select";

const getInitialFormData = (pkg = null) => ({
  name: pkg?.name || "",
  description: pkg?.description || "",
  duration: pkg?.duration || "30_days",
  features: pkg?.features || [],
  status: pkg?.status || "active",
});

export default function AddEditPackageModal() {
  const { showAddModal, closeAddModal, addPackage, updatePackage, editingPackage } = usePackagesStore();
  const isEdit = !!editingPackage;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(getInitialFormData());

  useEffect(() => {
    if (showAddModal) {
      setFormData(getInitialFormData(editingPackage));
    }
  }, [showAddModal, editingPackage]);

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleFeatureToggle = (featureId) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter(f => f !== featureId)
        : [...prev.features, featureId]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error("Package name is required");
      return;
    }
    if (!formData.description.trim()) {
      toast.error("Description is required");
      return;
    }
    if (formData.features.length === 0) {
      toast.error("Select at least one feature");
      return;
    }

    setLoading(true);
    
    setTimeout(() => {
      const pkgData = {
        name: formData.name,
        description: formData.description,
        duration: formData.duration,
        features: formData.features,
        status: formData.status,
      };
      
      if (isEdit) {
        updatePackage(editingPackage.id, pkgData);
        toast.success("Package updated successfully");
      } else {
        addPackage(pkgData);
        toast.success("Package created successfully");
      }
      setLoading(false);
    }, 500);
  };

  if (!showAddModal) return null;

  return (
    <Modal isOpen={showAddModal} onClose={closeAddModal} title={isEdit ? "Edit package" : "Add package"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-theme">Package information</h3>
            <p className="text-xs text-secondary mt-0.5">Basic details about the subscription package</p>
          </div>
          <Input
            label="Package name"
            required
            maxLength={100}
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="e.g., Basic, Standard, Premium"
          />
          <Select
            label="Duration"
            required
            value={formData.duration}
            onChange={(v) => handleChange("duration", v)}
            options={durationOptions.map(d => ({ value: d.value, label: d.label }))}
          />
          <Textarea
            label="Description"
            required
            maxLength={500}
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Describe what this package includes"
            rows={3}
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

        <div className="pt-5 border-t border-theme-faded space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-theme">Features</h3>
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
          <Button type="button" variant="secondary" onClick={closeAddModal}>Cancel</Button>
          <Button type="submit" loading={loading}>
            {isEdit ? "Update package" : "Create package"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}