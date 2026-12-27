import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Building2, User, CreditCard, X } from "lucide-react";
import { useLeadsStore } from "../../../store/leadsStore";
import { useRestaurantsStore } from "../../../store/restaurantsStore";
import { packagesAPI } from "../../../api/packages";
import { INDIAN_STATES } from "../../../constants/addressConstants";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LIMITS = {
  restaurantName: 120,
  address: 200,
  city: 80,
  pincode: 6,
  adminName: 100,
  adminPhone: 10,
  adminEmail: 120,
};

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

function FieldLabel({ label, required, count, max }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1.5">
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

function calculateEndDate(start, days) {
  if (!start) {
    start = new Date().toISOString().split('T')[0];
  }
  const date = new Date(start);
  date.setDate(date.getDate() + parseInt(days));
  return date.toISOString().split('T')[0];
}

export default function ConvertLeadModal() {
  const { 
    showConvertModal, 
    closeConvertModal, 
    selectedLead,
    convertStep,
    setConvertStep,
    convertData,
    updateConvertData,
    convertLead
  } = useLeadsStore();

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [packages, setPackages] = useState([]);
  const [catalogDurations, setCatalogDurations] = useState([
    { key: "3_months", durationDays: 90, label: "3 Months (90 Days)" },
    { key: "6_months", durationDays: 180, label: "6 Months (180 Days)" },
    { key: "12_months", durationDays: 365, label: "12 Months (1 Year)" },
  ]);
  const { addRestaurant } = useRestaurantsStore();

  useEffect(() => {
    if (showConvertModal) {
      setErrors({});
      packagesAPI.getCatalog({ status: "active" })
        .then((res) => {
          const payload = res.data?.data || {};
          const pkgs = Array.isArray(payload) ? payload : (payload.packages || []);
          const durations = Array.isArray(payload.durations) && payload.durations.length > 0
            ? payload.durations
            : null;
          setPackages(pkgs);
          if (durations) setCatalogDurations(durations);
        })
        .catch(() => {});
    }
  }, [showConvertModal, selectedLead?.id]);

  if (!showConvertModal) return null;

  const updateField = (patch) => {
    updateConvertData(patch);
    const changedKeys = Object.keys(patch);
    if (changedKeys.some((k) => errors[k])) {
      setErrors((prev) => {
        const next = { ...prev };
        changedKeys.forEach((k) => delete next[k]);
        return next;
      });
    }
  };

  const handleNext = () => {
    if (convertStep === 1) {
      const stepErrors = {};
      const restaurantName = (convertData.restaurantName || "").trim();
      const address = (convertData.address || "").trim();
      const city = (convertData.city || "").trim();
      const state = (convertData.state || "").trim();
      const pincode = (convertData.pincode || "").trim();
      const adminName = (convertData.adminName || "").trim();
      const adminPhone = clean10Digits(convertData.adminPhone);
      const adminEmail = (convertData.adminEmail || "").trim();

      if (!restaurantName) {
        stepErrors.restaurantName = "Restaurant name is required";
      } else if (restaurantName.length > LIMITS.restaurantName) {
        stepErrors.restaurantName = `Restaurant name cannot exceed ${LIMITS.restaurantName} characters`;
      }

      if (address.length > LIMITS.address) {
        stepErrors.address = `Address cannot exceed ${LIMITS.address} characters`;
      }

      if (!city) {
        stepErrors.city = "City is required";
      } else if (city.length > LIMITS.city) {
        stepErrors.city = `City cannot exceed ${LIMITS.city} characters`;
      }

      if (!state) {
        stepErrors.state = "State is required";
      }

      if (pincode && !/^\d{6}$/.test(pincode)) {
        stepErrors.pincode = "PIN code must be a valid 6-digit number";
      }

      if (!adminName) {
        stepErrors.adminName = "Admin name is required";
      } else if (adminName.length > LIMITS.adminName) {
        stepErrors.adminName = `Admin name cannot exceed ${LIMITS.adminName} characters`;
      }

      if (!adminPhone) {
        stepErrors.adminPhone = "Admin phone number is required";
      } else if (adminPhone.length !== LIMITS.adminPhone) {
        stepErrors.adminPhone = "Phone number must be a valid 10-digit mobile number";
      }

      if (adminEmail) {
        if (adminEmail.length > LIMITS.adminEmail) {
          stepErrors.adminEmail = `Email cannot exceed ${LIMITS.adminEmail} characters`;
        } else if (!EMAIL_REGEX.test(adminEmail)) {
          stepErrors.adminEmail = "Please enter a valid email address";
        }
      }

      setErrors(stepErrors);
      const firstError = Object.values(stepErrors)[0];
      if (firstError) {
        toast.error(firstError);
        return;
      }

      setConvertStep(2);
    } else if (convertStep === 2) {
      if (!convertData.package) {
        setErrors({ package: "Please select a subscription package" });
        toast.error("Please select a subscription package");
        return;
      }
      setErrors({});
      setConvertStep(3);
    }
  };

  const handleBack = () => {
    if (convertStep > 1) {
      setErrors({});
      setConvertStep(convertStep - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    
    try {
      const cleanPhone = clean10Digits(convertData.adminPhone);
      const submitData = new FormData();
      submitData.append('name', (convertData.restaurantName || '').trim());
      submitData.append('description', selectedLead?.notes || '');
      submitData.append('shortDescription', selectedLead?.notes || '');
      submitData.append('phone', '');
      submitData.append('email', (convertData.adminEmail || '').trim());
      submitData.append('website', '');
      submitData.append('status', convertData.status);
      if (selectedLead?.restaurantType) {
        submitData.append('restaurantType', selectedLead.restaurantType);
      }
      
      submitData.append('address', JSON.stringify({
        city: (convertData.city || '').trim(), 
        state: (convertData.state || '').trim(), 
        country: "India", 
        pincode: (convertData.pincode || '').trim(), 
        fullAddress: (convertData.address || '').trim()
      }));
      
      submitData.append('admin', JSON.stringify({
        name: (convertData.adminName || '').trim(), 
        email: (convertData.adminEmail || '').trim(), 
        phone: cleanPhone
      }));
      
      const selectedPkg = packages.find(p => p.name === convertData.package);
      const durDays = Number(convertData.subscriptionDuration) || 90;
      const selectedTier = selectedPkg?.pricing?.find(t => Number(t.durationDays) === durDays) || selectedPkg?.pricing?.[0];
      const finalDurationDays = Number(selectedTier?.durationDays || durDays);
      const startDateStr = new Date().toISOString().split('T')[0];

      submitData.append('subscription', JSON.stringify({
        packageId: selectedPkg?._id,
        package: selectedPkg?.name || convertData.package, 
        packageName: selectedPkg?.name || convertData.package,
        duration: finalDurationDays,
        durationDisplay: selectedTier?.durationDisplay || `${finalDurationDays} Days`,
        price: Number(selectedTier?.price ?? selectedPkg?.price ?? 0),
        status: "active", 
        startDate: startDateStr, 
        endDate: calculateEndDate(startDateStr, finalDurationDays) 
      }));

      // Create the restaurant in the backend
      const res = await addRestaurant(submitData);
      
      // Hit the API to mark lead as converted and store the new restaurant ID
      await convertLead(res._id);
      toast.success("Lead converted successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to convert lead");
    } finally {
      setLoading(false);
    }
  };

  const selectedPackage = packages.find(p => p.name === convertData.package || p.label === convertData.package);
  const selectedTier = selectedPackage?.pricing?.find(
    t => Number(t.durationDays) === Number(convertData.subscriptionDuration)
  ) || selectedPackage?.pricing?.[0];
  const packageDurationOptions = (selectedPackage?.pricing && selectedPackage.pricing.length > 0)
    ? selectedPackage.pricing.map(t => ({
        value: String(t.durationDays),
        label: t.price === 0 ? t.durationDisplay : `${t.durationDisplay} — ₹${Number(t.price).toLocaleString("en-IN")}`,
      }))
    : catalogDurations.map(d => ({
        value: String(d.durationDays),
        label: d.label,
      }));
  const stateOptions = convertData.state &&
    !INDIAN_STATES.some((s) => s.value.toLowerCase() === convertData.state.toLowerCase())
      ? [{ value: convertData.state, label: convertData.state }, ...INDIAN_STATES]
      : INDIAN_STATES;
  const phoneDisplay = clean10Digits(convertData.adminPhone);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={closeConvertModal} />
      <div className="relative bg-surface rounded-xl border border-theme-faded w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-faded">
          <div>
            <h2 className="text-lg font-semibold text-theme">Convert Lead to Restaurant</h2>
            <p className="text-sm text-secondary">{selectedLead?.restaurantName}</p>
          </div>
          <button
            type="button"
            onClick={closeConvertModal}
            aria-label="Close modal"
            className="h-9 w-9 inline-flex items-center justify-center text-secondary hover:text-theme hover:bg-theme rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-3 border-b border-theme-faded bg-theme">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: "Profile" },
              { num: 2, label: "Subscription" },
              { num: 3, label: "Summary" }
            ].map((step, index) => (
              <div key={step.num} className="flex items-center">
                <div className={`flex items-center gap-2 ${convertStep >= step.num ? "text-primary" : "text-secondary"}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                    convertStep > step.num 
                      ? "bg-green-500 text-white" 
                      : convertStep === step.num 
                        ? "bg-primary text-white" 
                        : "bg-[var(--border)] text-secondary"
                  }`}>
                    {convertStep > step.num ? <Check size={14} /> : step.num}
                  </div>
                  <span className="text-sm hidden sm:inline">{step.label}</span>
                </div>
                {index < 2 && (
                  <div className={`w-12 sm:w-20 h-0.5 mx-2 ${convertStep > step.num ? "bg-green-500" : "bg-[var(--border)]"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {convertStep === 1 && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-theme mb-3 flex items-center gap-2">
                  <Building2 size={16} /> Restaurant Information
                </h4>
                <div className="space-y-4">
                  <div>
                    <FieldLabel
                      label="Restaurant Name"
                      required
                      count={(convertData.restaurantName || "").length}
                      max={LIMITS.restaurantName}
                    />
                    <Input
                      maxLength={LIMITS.restaurantName}
                      value={convertData.restaurantName || ""}
                      onChange={(e) => updateField({ restaurantName: e.target.value })}
                      placeholder="Enter restaurant name"
                      error={errors.restaurantName}
                    />
                  </div>

                  <div>
                    <FieldLabel
                      label="Address"
                      count={(convertData.address || "").length}
                      max={LIMITS.address}
                    />
                    <Input
                      maxLength={LIMITS.address}
                      value={convertData.address || ""}
                      onChange={(e) => updateField({ address: e.target.value })}
                      placeholder="Street address, area, landmark"
                      error={errors.address}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <div>
                      <FieldLabel
                        label="City"
                        required
                        count={(convertData.city || "").length}
                        max={LIMITS.city}
                      />
                      <Input
                        maxLength={LIMITS.city}
                        value={convertData.city || ""}
                        onChange={(e) => updateField({ city: e.target.value })}
                        placeholder="City"
                        error={errors.city}
                      />
                    </div>
                    <div>
                      <FieldLabel label="State" required />
                      <Select
                        value={convertData.state || ""}
                        onChange={(v) => updateField({ state: v })}
                        options={stateOptions}
                        placeholder="Select state"
                        isClearable
                        error={errors.state}
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel
                      label="PIN Code"
                      count={(convertData.pincode || "").length}
                      max={LIMITS.pincode}
                    />
                    <Input
                      maxLength={LIMITS.pincode}
                      value={convertData.pincode || ""}
                      onChange={(e) => updateField({ pincode: e.target.value.replace(/\D/g, '').slice(0, LIMITS.pincode) })}
                      placeholder="6-digit PIN code"
                      error={errors.pincode}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-theme-faded">
                <h4 className="text-sm font-semibold text-theme mb-3 flex items-center gap-2">
                  <User size={16} /> Admin Information
                </h4>
                <div className="space-y-4">
                  <div>
                    <FieldLabel
                      label="Admin Name"
                      required
                      count={(convertData.adminName || "").length}
                      max={LIMITS.adminName}
                    />
                    <Input
                      maxLength={LIMITS.adminName}
                      value={convertData.adminName || ""}
                      onChange={(e) => updateField({ adminName: e.target.value })}
                      placeholder="Full name"
                      error={errors.adminName}
                    />
                  </div>

                  <div>
                    <FieldLabel
                      label="Phone Number"
                      required
                      count={phoneDisplay.length}
                      max={LIMITS.adminPhone}
                    />
                    <div className="flex items-center">
                      <span className="inline-flex items-center h-9 px-3 rounded-l-lg border border-r-0 border-theme bg-theme text-secondary text-sm select-none">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={LIMITS.adminPhone}
                        value={phoneDisplay}
                        onChange={(e) => updateField({ adminPhone: e.target.value.replace(/\D/g, '').slice(0, LIMITS.adminPhone) })}
                        placeholder="9876543210"
                        className={`w-full h-9 px-3 rounded-r-lg border text-sm text-theme bg-surface focus:outline-none focus:ring-2 transition-colors ${
                          errors.adminPhone
                            ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                            : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
                        }`}
                      />
                    </div>
                    {errors.adminPhone && (
                      <p className="text-xs text-red-500 mt-1">{errors.adminPhone}</p>
                    )}
                  </div>

                  <div>
                    <FieldLabel
                      label="Email Address"
                      count={(convertData.adminEmail || "").length}
                      max={LIMITS.adminEmail}
                    />
                    <Input
                      type="email"
                      maxLength={LIMITS.adminEmail}
                      value={convertData.adminEmail || ""}
                      onChange={(e) => updateField({ adminEmail: e.target.value })}
                      placeholder="email@example.com"
                      error={errors.adminEmail}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {convertStep === 2 && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-theme mb-3 flex items-center gap-2">
                  <CreditCard size={16} /> Select Subscription Package
                </h4>
                <div className="divide-y divide-theme-faded border-y border-theme-faded">
                  {packages.map((pkg) => {
                    const baseTier = pkg.pricing?.[0];
                    const displayPrice = baseTier ? baseTier.price : (pkg.price ?? 0);
                    return (
                      <label
                        key={pkg._id || pkg.name}
                        className={`flex items-center justify-between py-3 px-2 cursor-pointer transition-colors ${
                          convertData.package === pkg.name
                            ? "bg-primary-light/10"
                            : "hover:bg-theme/60"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="package"
                            checked={convertData.package === pkg.name}
                            onChange={() =>
                              updateField({
                                package: pkg.name,
                                subscriptionDuration: String(baseTier?.durationDays || catalogDurations[0]?.durationDays || 90),
                              })
                            }
                            className="w-4 h-4 text-primary border-theme"
                          />
                          <div>
                            <p className="font-medium text-theme">{pkg.name}</p>
                            <p className="text-sm text-secondary">
                              Up to {pkg.maxTables || 15} tables · {pkg.features?.length || 0} modules
                            </p>
                          </div>
                        </div>
                        <p className="font-semibold text-theme font-mono-tabular">
                          {displayPrice === 0 ? "Free" : `₹${Number(displayPrice).toLocaleString("en-IN")}`}
                        </p>
                      </label>
                    );
                  })}
                </div>
                {errors.package && (
                  <p className="text-xs text-red-500 mt-1.5">{errors.package}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-theme-faded">
                <Select 
                  label="Duration"
                  value={String(convertData.subscriptionDuration || packageDurationOptions[0]?.value || "90")}
                  onChange={(v) => updateField({ subscriptionDuration: v })}
                  options={packageDurationOptions}
                />
                <Select 
                  label="Status"
                  value={convertData.status}
                  onChange={(v) => updateField({ status: v })}
                  options={[
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                  ]}
                />
              </div>
            </div>
          )}

          {convertStep === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                  <Check size={24} className="text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-theme">Conversion Summary</h3>
                <p className="text-sm text-secondary">Review before completing conversion</p>
              </div>

              <div className="divide-y divide-theme-faded border-y border-theme-faded text-sm">
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Restaurant</span>
                  <span className="text-theme font-medium">{convertData.restaurantName}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Location</span>
                  <span className="text-theme">{convertData.city}{convertData.state && `, ${convertData.state}`}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Admin</span>
                  <span className="text-theme font-medium">{convertData.adminName}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Phone</span>
                  <span className="text-theme">+91 {phoneDisplay}</span>
                </div>
                {convertData.adminEmail && (
                  <div className="py-2.5 flex justify-between">
                    <span className="text-secondary">Email</span>
                    <span className="text-theme">{convertData.adminEmail}</span>
                  </div>
                )}
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Package</span>
                  <span className="text-theme font-medium">{selectedPackage?.name || convertData.package}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Duration</span>
                  <span className="text-theme">{selectedTier?.durationDisplay || `${convertData.subscriptionDuration} days`}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Price</span>
                  <span className="text-theme font-medium font-mono-tabular">
                    {Number(selectedTier?.price || 0) === 0 ? "Free" : `₹${Number(selectedTier?.price || 0).toLocaleString("en-IN")}`}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-secondary">Status</span>
                  <span className="text-green-600 font-medium capitalize">{convertData.status}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-theme-faded flex justify-between">
          <div>
            {convertStep > 1 && (
              <Button variant="secondary" onClick={handleBack}>
                <ArrowLeft size={14} /> Back
              </Button>
            )}
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={closeConvertModal}>Cancel</Button>
            {convertStep < 3 ? (
              <Button onClick={handleNext}>
                Continue <ArrowRight size={14} />
              </Button>
            ) : (
              <Button onClick={handleComplete} loading={loading}>
                Complete Conversion
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}