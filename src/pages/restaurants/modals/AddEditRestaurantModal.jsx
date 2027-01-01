import { getBackendOrigin } from "../../../utils/network";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import SelectReact from "react-select";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useRestaurantsStore } from "../../../store/restaurantsStore";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";
import Select from "../../../components/ui/Select";
import ImageUploader from "../../../components/ui/ImageUploader";
import { INDIAN_STATES, COUNTRY_OPTIONS, selectCustomStyles } from "../../../constants/addressConstants";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEBSITE_REGEX = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i;

// Exact character limits enforced by api-backend Restaurant & User Mongoose schemas
const LIMITS = {
  name: 120,
  description: 1000,
  phone: 10,
  email: 120,
  website: 255,
  line1: 150,
  line2: 150,
  area: 100,
  landmark: 100,
  city: 80,
  state: 80,
  country: 80,
  pincode: 10,
  adminName: 100,
  adminEmail: 120,
  adminPhone: 10,
};

const STEPS = [
  { id: 1, title: "Restaurant & contact" },
  { id: 2, title: "Address" },
  { id: 3, title: "Admin details" },
];

// Strictly extract up to 10 digits without country code (+91 / 91)
const clean10Digits = (val) => {
  if (!val) return "";
  let digits = String(val).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length > 10) {
    digits = digits.slice(-10);
  }
  return digits;
};

const getInitialFormData = (restaurant = null) => ({
  name: restaurant?.name || "",
  logo: restaurant?.logo || null,
  logoFile: null,
  description: restaurant?.description || "",
  houseNumber:
    restaurant?.detailedAddress?.line1 !== undefined
      ? restaurant.detailedAddress.line1
      : restaurant?.detailedAddress?.houseNumber || "",
  street:
    restaurant?.detailedAddress?.line2 !== undefined
      ? restaurant.detailedAddress.line2
      : restaurant?.detailedAddress?.street !== undefined
      ? restaurant.detailedAddress.street
      : "",
  area: restaurant?.detailedAddress?.area || "",
  landmark: restaurant?.detailedAddress?.landmark || "",
  city: restaurant?.detailedAddress?.city || restaurant?.address?.city || "",
  state: restaurant?.detailedAddress?.state || restaurant?.address?.state || "Rajasthan",
  country: restaurant?.detailedAddress?.country || restaurant?.address?.country || "India",
  pincode: restaurant?.detailedAddress?.pincode || restaurant?.address?.pincode || "",
  address: restaurant?.address?.fullAddress || "",
  // Contact Information (clean 10 digits without 91)
  phone: clean10Digits(restaurant?.phone || restaurant?.contact?.primaryPhone),
  email: restaurant?.email || restaurant?.contact?.email || "",
  website:
    restaurant?.websiteUrl ||
    (typeof restaurant?.website === "string"
      ? restaurant.website
      : restaurant?.website?.url || restaurant?.website?.subdomain) ||
    "",
  status: restaurant?.status || "active",
  // Admin Information
  adminName: restaurant?.admin?.name || "",
  adminEmail: restaurant?.admin?.email || "",
  adminPhone: clean10Digits(restaurant?.admin?.phone),
});

function FieldLabel({ label, required, count, max }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1">
      <label className="text-sm font-medium text-theme">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {max && (
        <span className="text-[11px] font-mono-tabular text-muted">
          {count}/{max}
        </span>
      )}
    </div>
  );
}

export default function AddEditRestaurantModal() {
  const { showAddModal, closeAddModal, addRestaurant, updateRestaurant, editingRestaurant } =
    useRestaurantsStore();
  const isEdit = !!editingRestaurant;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(getInitialFormData());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (showAddModal) {
      setFormData(getInitialFormData(editingRestaurant));
      setErrors({});
      setStep(1);
    }
  }, [showAddModal, editingRestaurant]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateStep = (targetStep) => {
    const stepErrors = {};

    if (targetStep === 1) {
      const name = formData.name.trim();
      if (!name) {
        stepErrors.name = "Restaurant name is required";
      } else if (name.length > LIMITS.name) {
        stepErrors.name = `Restaurant name cannot exceed ${LIMITS.name} characters`;
      }

      if (formData.description.trim().length > LIMITS.description) {
        stepErrors.description = `Description cannot exceed ${LIMITS.description} characters`;
      }

      const cleanRestPhone = clean10Digits(formData.phone);
      if (formData.phone && cleanRestPhone.length !== LIMITS.phone) {
        stepErrors.phone = "Restaurant phone must be a 10-digit mobile number";
      }

      const restEmail = formData.email.trim();
      if (restEmail) {
        if (restEmail.length > LIMITS.email) {
          stepErrors.email = `Email cannot exceed ${LIMITS.email} characters`;
        } else if (!EMAIL_REGEX.test(restEmail)) {
          stepErrors.email = "Please enter a valid email address";
        }
      }

      const website = formData.website.trim();
      if (website) {
        if (website.length > LIMITS.website) {
          stepErrors.website = `Website URL cannot exceed ${LIMITS.website} characters`;
        } else if (!WEBSITE_REGEX.test(website)) {
          stepErrors.website = "Please enter a valid website URL or domain";
        }
      }
    }

    if (targetStep === 2) {
      if (formData.houseNumber.trim().length > LIMITS.line1) {
        stepErrors.houseNumber = `Cannot exceed ${LIMITS.line1} characters`;
      }
      if (formData.street.trim().length > LIMITS.line2) {
        stepErrors.street = `Cannot exceed ${LIMITS.line2} characters`;
      }
      if (formData.area.trim().length > LIMITS.area) {
        stepErrors.area = `Cannot exceed ${LIMITS.area} characters`;
      }
      if (formData.landmark.trim().length > LIMITS.landmark) {
        stepErrors.landmark = `Cannot exceed ${LIMITS.landmark} characters`;
      }

      const city = formData.city.trim();
      if (!city) {
        stepErrors.city = "City is required";
      } else if (city.length > LIMITS.city) {
        stepErrors.city = `City cannot exceed ${LIMITS.city} characters`;
      }

      const state = (formData.state || "").trim();
      if (!state) {
        stepErrors.state = "State is required";
      } else if (state.length > LIMITS.state) {
        stepErrors.state = `State cannot exceed ${LIMITS.state} characters`;
      }

      const country = (formData.country || "").trim();
      if (!country) {
        stepErrors.country = "Country is required";
      } else if (country.length > LIMITS.country) {
        stepErrors.country = `Country cannot exceed ${LIMITS.country} characters`;
      }

      const pincode = formData.pincode.trim();
      if (!pincode) {
        stepErrors.pincode = "PIN code is required";
      } else if (country === "India" && !/^\d{6}$/.test(pincode)) {
        stepErrors.pincode = "PIN code must be a valid 6-digit number";
      } else if (pincode.length > LIMITS.pincode) {
        stepErrors.pincode = `PIN code cannot exceed ${LIMITS.pincode} characters`;
      }
    }

    if (targetStep === 3) {
      const adminName = formData.adminName.trim();
      if (!adminName) {
        stepErrors.adminName = "Admin name is required";
      } else if (adminName.length > LIMITS.adminName) {
        stepErrors.adminName = `Admin name cannot exceed ${LIMITS.adminName} characters`;
      }

      const adminEmail = formData.adminEmail.trim();
      if (!adminEmail) {
        stepErrors.adminEmail = "Admin email is required";
      } else if (adminEmail.length > LIMITS.adminEmail) {
        stepErrors.adminEmail = `Admin email cannot exceed ${LIMITS.adminEmail} characters`;
      } else if (!EMAIL_REGEX.test(adminEmail)) {
        stepErrors.adminEmail = "Please enter a valid admin email address";
      }

      const cleanAdminPhone = clean10Digits(formData.adminPhone);
      if (!cleanAdminPhone || cleanAdminPhone.length !== LIMITS.adminPhone) {
        stepErrors.adminPhone = "Admin phone must be a 10-digit mobile number";
      }
    }

    setErrors(stepErrors);
    const firstMsg = Object.values(stepErrors)[0];
    if (firstMsg) {
      toast.error(firstMsg);
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(3, s + 1));
    }
  };

  const handleStepClick = (target) => {
    if (target === step) return;
    if (target < step) {
      setErrors({});
      setStep(target);
      return;
    }
    // Validate intermediate steps before jumping ahead
    for (let s = step; s < target; s++) {
      if (!validateStep(s)) {
        setStep(s);
        return;
      }
    }
    setStep(target);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    for (const s of [1, 2, 3]) {
      if (!validateStep(s)) {
        setStep(s);
        return;
      }
    }

    setLoading(true);
    try {
      const cleanRestPhone = clean10Digits(formData.phone);
      const cleanAdminPhone = clean10Digits(formData.adminPhone);
      const restEmail = formData.email.trim().toLowerCase();

      const submitData = new FormData();
      submitData.append("name", formData.name.trim());
      submitData.append("description", formData.description.trim());
      submitData.append("phone", cleanRestPhone);
      submitData.append("email", restEmail);
      submitData.append("website", formData.website.trim());
      submitData.append("websiteUrl", formData.website.trim());
      submitData.append(
        "contact",
        JSON.stringify({
          primaryPhone: cleanRestPhone,
          email: restEmail,
        })
      );
      submitData.append("status", formData.status);

      const houseNumber = formData.houseNumber.trim();
      const street = formData.street.trim();
      const area = formData.area.trim();
      const landmark = formData.landmark.trim();
      const city = formData.city.trim();
      const state = (formData.state || "").trim();
      const pincode = formData.pincode.trim();
      const country = (formData.country || "India").trim();

      const fullAddress = [
        houseNumber,
        street,
        area,
        landmark ? `Near ${landmark}` : "",
        city,
        state,
        pincode,
        country,
      ]
        .filter(Boolean)
        .join(", ");

      submitData.append(
        "detailedAddress",
        JSON.stringify({ line1: houseNumber, line2: street, area, landmark, city, state, pincode, country })
      );
      submitData.append(
        "address",
        JSON.stringify({
          city,
          state,
          country,
          pincode,
          fullAddress: fullAddress || formData.address?.trim() || "",
        })
      );

      submitData.append(
        "admin",
        JSON.stringify({
          name: formData.adminName.trim(),
          email: formData.adminEmail.trim().toLowerCase(),
          phone: cleanAdminPhone,
        })
      );

      if (formData.logoFile) {
        submitData.append("logo", formData.logoFile);
      } else if (formData.logo) {
        submitData.append("logo", formData.logo);
      }

      if (isEdit) {
        await updateRestaurant(editingRestaurant._id || editingRestaurant.id, submitData);
        toast.success("Restaurant updated successfully");
      } else {
        await addRestaurant(submitData);
        toast.success("Restaurant created successfully");
      }
    } catch {
      // Error toast is handled by the store
    } finally {
      setLoading(false);
    }
  };

  if (!showAddModal) return null;

  const isIndiaRest = (formData.country || "India") === "India";

  const currentStateOption =
    INDIAN_STATES.find((s) => s.value.toLowerCase() === (formData.state || "").toLowerCase()) ||
    (formData.state ? { value: formData.state, label: formData.state } : null);

  const currentCountryOption =
    COUNTRY_OPTIONS.find((c) => c.value.toLowerCase() === (formData.country || "India").toLowerCase()) || {
      value: formData.country || "India",
      label: formData.country || "India",
    };

  return (
    <Modal
      isOpen={showAddModal}
      onClose={closeAddModal}
      title={isEdit ? "Edit restaurant" : "Add restaurant"}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Stepper Header (flat, separator-based) */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-theme-faded">
          {STEPS.map((s, idx) => {
            const isCompleted = step > s.id;
            const isActive = step === s.id;
            return (
              <div key={s.id} className="flex items-center gap-2 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => handleStepClick(s.id)}
                  className="flex items-center gap-2 text-left cursor-pointer group min-w-0"
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-medium font-mono-tabular flex items-center justify-center shrink-0 transition-colors ${
                      isCompleted
                        ? "bg-[#16a34a] text-white"
                        : isActive
                        ? "bg-primary text-white"
                        : "bg-surface-raised border border-theme text-secondary group-hover:text-theme"
                    }`}
                  >
                    {isCompleted ? <Check size={13} strokeWidth={2} /> : s.id}
                  </span>
                  <span
                    className={`text-xs font-medium truncate ${
                      isActive ? "text-theme" : "text-secondary group-hover:text-theme"
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div className="h-px bg-[var(--color-border-faded)] flex-1 hidden sm:block" />
                )}
              </div>
            );
          })}
        </div>

        {/* STEP 1: Restaurant & Contact Information */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-theme">Restaurant details</h3>
              <p className="text-xs text-secondary mt-0.5">Basic identity and profile details for the outlet.</p>
            </div>

            <div className="space-y-4">
              <div>
                <FieldLabel
                  label="Restaurant name"
                  required
                  count={formData.name.length}
                  max={LIMITS.name}
                />
                <Input
                  required
                  maxLength={LIMITS.name}
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Enter restaurant name"
                  error={errors.name}
                />
              </div>

              <ImageUploader
                label="Restaurant logo (max 1 MB)"
                value={
                  formData.logo
                    ? formData.logo.startsWith("http") || formData.logo.startsWith("blob:")
                      ? formData.logo
                      : `${getBackendOrigin()}${formData.logo}`
                    : ""
                }
                onChange={(url, file) => {
                  if (file && file.size > 1024 * 1024) {
                    toast.error("Logo size must be under 1MB");
                    return;
                  }
                  handleChange("logo", url);
                  if (file) handleChange("logoFile", file);
                }}
              />

              <Textarea
                label="Description"
                maxLength={LIMITS.description}
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Brief description about the restaurant"
                error={errors.description}
                rows={3}
              />
            </div>

            {/* Separator + Heading */}
            <div className="pt-5 border-t border-theme-faded space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-theme">Contact information</h3>
                <p className="text-xs text-secondary mt-0.5">Public contact phone, email, and outlet status.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <FieldLabel label="Restaurant phone" count={formData.phone.length} max={LIMITS.phone} />
                  <div className="flex relative">
                    <span className="inline-flex items-center h-9 px-3 rounded-l-lg border border-r-0 border-theme bg-surface-raised text-secondary text-sm select-none font-mono-tabular">
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={LIMITS.phone}
                      value={formData.phone}
                      onChange={(e) => handleChange("phone", e.target.value.replace(/\D/g, "").slice(0, LIMITS.phone))}
                      className={`w-full h-9 px-3 rounded-r-lg border text-sm font-mono-tabular text-theme bg-surface focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                          : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                      }`}
                      placeholder="9876543210"
                    />
                  </div>
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <FieldLabel label="Public email" count={formData.email.length} max={LIMITS.email} />
                  <Input
                    type="email"
                    maxLength={LIMITS.email}
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="restaurant@example.com"
                    error={errors.email}
                  />
                </div>

                <div>
                  <FieldLabel label="Website" count={formData.website.length} max={LIMITS.website} />
                  <Input
                    maxLength={LIMITS.website}
                    value={formData.website}
                    onChange={(e) => handleChange("website", e.target.value)}
                    placeholder="https://restaurant.com"
                    error={errors.website}
                  />
                </div>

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
        )}

        {/* STEP 2: Restaurant Address */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-theme">Restaurant address</h3>
              <p className="text-xs text-secondary mt-0.5">Structured address details synced with website map and profile.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel
                  label="House / building / flat no."
                  count={formData.houseNumber.length}
                  max={LIMITS.line1}
                />
                <Input
                  maxLength={LIMITS.line1}
                  value={formData.houseNumber}
                  onChange={(e) => handleChange("houseNumber", e.target.value)}
                  placeholder="e.g. Shop 4 / Plot 45"
                  error={errors.houseNumber}
                />
              </div>

              <div>
                <FieldLabel
                  label="Street / road"
                  count={formData.street.length}
                  max={LIMITS.line2}
                />
                <Input
                  maxLength={LIMITS.line2}
                  value={formData.street}
                  onChange={(e) => handleChange("street", e.target.value)}
                  placeholder="e.g. Station Road, MG Marg"
                  error={errors.street}
                />
              </div>

              <div>
                <FieldLabel label="Area / locality" count={formData.area.length} max={LIMITS.area} />
                <Input
                  maxLength={LIMITS.area}
                  value={formData.area}
                  onChange={(e) => handleChange("area", e.target.value)}
                  placeholder="e.g. Shastri Nagar"
                  error={errors.area}
                />
              </div>

              <div>
                <FieldLabel label="Landmark" count={formData.landmark.length} max={LIMITS.landmark} />
                <Input
                  maxLength={LIMITS.landmark}
                  value={formData.landmark}
                  onChange={(e) => handleChange("landmark", e.target.value)}
                  placeholder="e.g. Opposite City Hospital"
                  error={errors.landmark}
                />
              </div>

              <div>
                <FieldLabel label="City" required count={formData.city.length} max={LIMITS.city} />
                <Input
                  required
                  maxLength={LIMITS.city}
                  value={formData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  placeholder="e.g. Barmer, Jaipur"
                  error={errors.city}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme mb-1">
                  State <span className="text-red-500">*</span>
                </label>
                <SelectReact
                  options={INDIAN_STATES}
                  value={currentStateOption}
                  onChange={(opt) => handleChange("state", opt?.value || "")}
                  placeholder="Select State"
                  styles={selectCustomStyles}
                  isClearable
                />
                {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
              </div>

              <div>
                <FieldLabel
                  label="PIN code"
                  required
                  count={formData.pincode.length}
                  max={isIndiaRest ? 6 : LIMITS.pincode}
                />
                <Input
                  required
                  maxLength={isIndiaRest ? 6 : LIMITS.pincode}
                  value={formData.pincode}
                  onChange={(e) => {
                    const max = isIndiaRest ? 6 : LIMITS.pincode;
                    const val = isIndiaRest
                      ? e.target.value.replace(/\D/g, "").slice(0, max)
                      : e.target.value.slice(0, max);
                    handleChange("pincode", val);
                  }}
                  placeholder={isIndiaRest ? "6-digit PIN code" : "Postal code"}
                  error={errors.pincode}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme mb-1">
                  Country <span className="text-red-500">*</span>
                </label>
                <SelectReact
                  options={COUNTRY_OPTIONS}
                  value={currentCountryOption}
                  onChange={(opt) => handleChange("country", opt?.value || "India")}
                  styles={selectCustomStyles}
                />
                {errors.country && <p className="text-xs text-red-500 mt-1">{errors.country}</p>}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Admin Details */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-theme">Restaurant administrator</h3>
              <p className="text-xs text-secondary mt-0.5">Primary account owner credentials and contact number.</p>
            </div>

            <div className="space-y-4">
              <div>
                <FieldLabel
                  label="Admin name"
                  required
                  count={formData.adminName.length}
                  max={LIMITS.adminName}
                />
                <Input
                  required
                  maxLength={LIMITS.adminName}
                  value={formData.adminName}
                  onChange={(e) => handleChange("adminName", e.target.value)}
                  placeholder="John Doe"
                  error={errors.adminName}
                />
              </div>

              <div>
                <FieldLabel
                  label="Admin email"
                  required
                  count={formData.adminEmail.length}
                  max={LIMITS.adminEmail}
                />
                <Input
                  type="email"
                  required
                  maxLength={LIMITS.adminEmail}
                  value={formData.adminEmail}
                  onChange={(e) => handleChange("adminEmail", e.target.value)}
                  placeholder="admin@restaurant.com"
                  error={errors.adminEmail}
                />
              </div>

              <div>
                <FieldLabel
                  label="Admin phone"
                  required
                  count={formData.adminPhone.length}
                  max={LIMITS.adminPhone}
                />
                <div className="flex relative">
                  <span className="inline-flex items-center h-9 px-3 rounded-l-lg border border-r-0 border-theme bg-surface-raised text-secondary text-sm select-none font-mono-tabular">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={LIMITS.adminPhone}
                    value={formData.adminPhone}
                    onChange={(e) =>
                      handleChange("adminPhone", e.target.value.replace(/\D/g, "").slice(0, LIMITS.adminPhone))
                    }
                    className={`w-full h-9 px-3 rounded-r-lg border text-sm font-mono-tabular text-theme bg-surface focus:outline-none focus:ring-2 ${
                      errors.adminPhone
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                    }`}
                    placeholder="9876543210"
                  />
                </div>
                {errors.adminPhone && <p className="text-xs text-red-500 mt-1">{errors.adminPhone}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-theme-faded">
          <div>
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                disabled={loading}
                onClick={() => {
                  setErrors({});
                  setStep((s) => Math.max(1, s - 1));
                }}
              >
                <ChevronLeft size={15} strokeWidth={1.5} />
                Previous
              </Button>
            ) : (
              <Button type="button" variant="secondary" disabled={loading} onClick={closeAddModal}>
                Cancel
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button type="button" variant="ghost" disabled={loading} onClick={closeAddModal}>
                Cancel
              </Button>
            )}

            {step < 3 ? (
              <Button type="button" disabled={loading} onClick={handleNext}>
                Next
                <ChevronRight size={15} strokeWidth={1.5} />
              </Button>
            ) : (
              <Button type="submit" loading={loading}>
                {isEdit ? "Update restaurant" : "Create restaurant"}
              </Button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
