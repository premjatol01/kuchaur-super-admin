import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLeadsStore } from "../../../store/leadsStore";
import { leadStages, restaurantTypes } from "../data/leadData";
import { INDIAN_STATES } from "../../../constants/addressConstants";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";
import Select from "../../../components/ui/Select";

const LIMITS = {
  restaurantName: 100,
  address: 200,
  city: 50,
  pincode: 6,
  contactPerson: 50,
  phone: 10,
  email: 100,
  website: 250,
  notes: 1000,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEBSITE_REGEX = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i;

const clean10Digits = (val) => {
  if (!val) return "";
  let digits = String(val).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length > 10) digits = digits.slice(-10);
  return digits;
};

const getInitialFormData = (lead = null) => ({
  restaurantName: lead?.restaurantName || "",
  address: lead?.address?.fullAddress || "",
  city: lead?.address?.city || "",
  state: lead?.address?.state || "",
  pincode: lead?.address?.pincode || "",
  contactPerson: lead?.contactPerson || "",
  phone: clean10Digits(lead?.phone),
  email: lead?.email || "",
  restaurantType: lead?.restaurantType || "",
  website: lead?.website || "",
  stage: lead?.stage || "prospect",
  status: lead?.status || "active",
  notes: lead?.notes || "",
});

export default function AddEditLeadModal() {
  const { showAddModal, closeAddModal, addLead, updateLead, editingLead } = useLeadsStore();
  const isEdit = !!editingLead;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(getInitialFormData());
  const [touched, setTouched] = useState({});
  const [phoneWarning, setPhoneWarning] = useState("");

  useEffect(() => {
    if (showAddModal) {
      setFormData(getInitialFormData(editingLead));
      setTouched({});
      setPhoneWarning("");
    }
  }, [showAddModal, editingLead]);

  const handleChange = (field, value) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const validateFields = (data = formData) => {
    const errs = {};
    const rName = data.restaurantName.trim();
    if (!rName) {
      errs.restaurantName = data.restaurantName.length > 0 ? "Cannot contain only spaces" : "Restaurant name is required";
    } else if (rName.length < 2) {
      errs.restaurantName = "Must be at least 2 characters";
    }

    const addr = data.address.trim();
    if (!addr) {
      errs.address = data.address.length > 0 ? "Cannot contain only spaces" : "Restaurant address is required";
    } else if (addr.length < 5) {
      errs.address = "Enter a more complete address (min 5 characters)";
    }

    const city = data.city.trim();
    if (!city) {
      errs.city = data.city.length > 0 ? "Cannot contain only spaces" : "City is required";
    }

    const pin = data.pincode.trim();
    if (pin && !/^\d{6}$/.test(pin)) {
      errs.pincode = `PIN code must be 6 digits (${pin.length}/6)`;
    }

    const cp = data.contactPerson.trim();
    if (!cp) {
      errs.contactPerson = data.contactPerson.length > 0 ? "Cannot contain only spaces" : "Contact person name is required";
    } else if (cp.length < 2) {
      errs.contactPerson = "Must be at least 2 characters";
    }

    const digits = clean10Digits(data.phone);
    if (!digits) {
      errs.phone = phoneWarning || "Phone number is required";
    } else if (digits.length < 10) {
      errs.phone = `Enter a 10-digit mobile number (${digits.length}/10)`;
    } else if (!/^[6-9]\d{9}$/.test(digits)) {
      errs.phone = "Mobile number must start with 6, 7, 8, or 9";
    }

    const email = data.email.trim();
    if (email && !EMAIL_REGEX.test(email)) {
      errs.email = "Please enter a valid email address";
    }

    const website = data.website.trim();
    if (website && !WEBSITE_REGEX.test(website)) {
      errs.website = "Enter a valid website URL (e.g. https://restaurant.com)";
    }

    if (data.notes.length > 0 && data.notes.trim().length === 0) {
      errs.notes = "Notes cannot contain only spaces";
    }

    return errs;
  };

  const liveErrors = validateFields();
  const errFor = (key) => {
    if (key === "phone") return touched.phone || formData.phone.length > 0 || phoneWarning ? liveErrors.phone : "";
    return touched[key] || String(formData[key] || "").length > 0 ? liveErrors[key] : "";
  };

  const stateOptions =
    formData.state && !INDIAN_STATES.some((s) => s.value.toLowerCase() === formData.state.toLowerCase())
      ? [{ value: formData.state, label: formData.state }, ...INDIAN_STATES]
      : INDIAN_STATES;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      restaurantName: true,
      address: true,
      city: true,
      pincode: true,
      contactPerson: true,
      phone: true,
      email: true,
      website: true,
      notes: true,
    });

    const errs = validateFields();
    const firstErr = Object.values(errs)[0];
    if (firstErr) {
      toast.error(firstErr);
      return;
    }

    setLoading(true);
    try {
      const lead = {
        restaurantName: formData.restaurantName.trim(),
        address: {
          fullAddress: formData.address.trim(),
          city: formData.city.trim(),
          state: formData.state,
          pincode: formData.pincode.trim(),
          country: "India",
        },
        contactPerson: formData.contactPerson.trim(),
        phone: clean10Digits(formData.phone),
        email: formData.email.trim(),
        restaurantType: formData.restaurantType,
        website: formData.website.trim(),
        stage: formData.stage,
        status: formData.status,
        notes: formData.notes.trim(),
      };

      if (isEdit) {
        await updateLead(editingLead.id, lead);
        toast.success("Lead updated successfully");
      } else {
        await addLead(lead);
        toast.success("Lead created successfully");
      }
    } catch (err) {
      toast.error(err.message || "Failed to save lead");
    } finally {
      setLoading(false);
    }
  };

  if (!showAddModal) return null;

  const phoneErr = errFor("phone");

  return (
    <Modal isOpen={showAddModal} onClose={closeAddModal} title={isEdit ? "Edit Lead" : "Add Lead"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-theme">Restaurant Information</h4>
            <p className="text-xs text-secondary mt-0.5">Basic details about the restaurant</p>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Restaurant Name"
                required
                maxLength={LIMITS.restaurantName}
                showCount
                value={formData.restaurantName}
                onChange={(e) => handleChange("restaurantName", e.target.value.slice(0, LIMITS.restaurantName))}
                onBlur={() => handleBlur("restaurantName")}
                error={errFor("restaurantName")}
                placeholder="Enter restaurant name"
              />
              <Select
                label="Restaurant Type"
                value={formData.restaurantType}
                onChange={(v) => handleChange("restaurantType", v)}
                options={restaurantTypes.map((t) => ({ value: t, label: t }))}
                placeholder="Select type"
              />
            </div>
            <Textarea
              label="Restaurant Address"
              required
              maxLength={LIMITS.address}
              value={formData.address}
              onChange={(e) => handleChange("address", e.target.value.slice(0, LIMITS.address))}
              onBlur={() => handleBlur("address")}
              error={errFor("address")}
              placeholder="Street address, area, landmark"
              rows={2}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="City"
                required
                maxLength={LIMITS.city}
                showCount
                value={formData.city}
                onChange={(e) => handleChange("city", e.target.value.slice(0, LIMITS.city))}
                onBlur={() => handleBlur("city")}
                error={errFor("city")}
                placeholder="City"
              />
              <Select
                label="State"
                value={formData.state}
                onChange={(v) => handleChange("state", v)}
                options={stateOptions}
                placeholder="Select state"
                isClearable
              />
            </div>
            <Input
              label="Pincode"
              maxLength={LIMITS.pincode}
              showCount
              value={formData.pincode}
              onChange={(e) => handleChange("pincode", e.target.value.replace(/\D/g, "").slice(0, LIMITS.pincode))}
              onBlur={() => handleBlur("pincode")}
              error={errFor("pincode")}
              placeholder="6-digit Pincode"
            />
          </div>
        </div>

        <div className="space-y-4 pt-5 border-t border-theme-faded">
          <h4 className="text-sm font-semibold text-theme">Contact Information</h4>
          <div className="space-y-4">
            <Input
              label="Contact Person Name"
              required
              maxLength={LIMITS.contactPerson}
              showCount
              value={formData.contactPerson}
              onChange={(e) => handleChange("contactPerson", e.target.value.slice(0, LIMITS.contactPerson))}
              onBlur={() => handleBlur("contactPerson")}
              error={errFor("contactPerson")}
              placeholder="Full name"
            />
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-sm font-medium text-theme">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] font-mono-tabular text-muted">
                  {formData.phone.length}/10
                </span>
              </div>
              <div className="flex items-center">
                <span className="inline-flex items-center h-9 px-3 rounded-l-lg border border-r-0 border-theme bg-theme text-secondary text-sm">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={LIMITS.phone}
                  value={formData.phone}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setPhoneWarning(/[^\d]/.test(raw) ? "Digits (0-9) only" : "");
                    handleChange("phone", raw.replace(/\D/g, "").slice(0, LIMITS.phone));
                  }}
                  onBlur={() => handleBlur("phone")}
                  className={`w-full h-9 px-3 rounded-r-lg border text-sm text-theme bg-surface focus:outline-none focus:ring-2 ${
                    phoneErr
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                  }`}
                  placeholder="9876543210"
                />
              </div>
              {phoneErr && <p className="text-xs text-red-500 mt-1">{phoneErr}</p>}
            </div>
            <Input
              label="Email Address"
              type="email"
              maxLength={LIMITS.email}
              showCount
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value.slice(0, LIMITS.email))}
              onBlur={() => handleBlur("email")}
              error={errFor("email")}
              placeholder="email@example.com"
            />
          </div>
        </div>

        <div className="space-y-4 pt-5 border-t border-theme-faded">
          <h4 className="text-sm font-semibold text-theme">Additional Information</h4>
          <div className="space-y-4">
            <Input
              label="Website"
              maxLength={LIMITS.website}
              showCount
              value={formData.website}
              onChange={(e) => handleChange("website", e.target.value.slice(0, LIMITS.website))}
              onBlur={() => handleBlur("website")}
              error={errFor("website")}
              placeholder="https://restaurant.com"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Lead Stage"
                value={formData.stage}
                onChange={(v) => handleChange("stage", v)}
                options={leadStages.map((s) => ({ value: s.value, label: s.label }))}
              />
              <Select
                label="Status"
                value={formData.status}
                onChange={(v) => handleChange("status", v)}
                options={[
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-5 border-t border-theme-faded">
          <h4 className="text-sm font-semibold text-theme">Notes</h4>
          <Textarea
            maxLength={LIMITS.notes}
            value={formData.notes}
            onChange={(e) => handleChange("notes", e.target.value.slice(0, LIMITS.notes))}
            onBlur={() => handleBlur("notes")}
            error={errFor("notes")}
            placeholder="Add notes about this lead..."
            rows={3}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-theme-faded">
          <Button type="button" variant="secondary" onClick={closeAddModal} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? "Save Changes" : "Create Lead"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
