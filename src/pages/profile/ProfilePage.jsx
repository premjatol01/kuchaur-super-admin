import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  Calendar,
} from "lucide-react";
import SelectReact from "react-select";
import { toast } from "sonner";
import { profileAPI } from "../../api/profile.api";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import {
  INDIAN_STATES,
  COUNTRY_OPTIONS,
  selectCustomStyles,
} from "../../constants/addressConstants";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("details"); // 'details' | 'security'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Raw account data from API
  const [accountData, setAccountData] = useState(null);

  // Form states for Admin & Personal Address
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    line1: "",
    line2: "",
    area: "",
    landmark: "",
    city: "",
    state: "Rajasthan",
    pincode: "",
    country: "India",
  });

  const [formErrors, setFormErrors] = useState({});

  // Password change states
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});

  // Fetch super admin profile data
  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await profileAPI.getProfile();
      if (res?.success && res?.data) {
        const d = res.data;
        setAccountData(d);
        const addr = d.personalAddress || {};
        setFormData({
          name: d.name || "",
          email: d.email || "",
          mobile: d.phone || d.mobile || "",
          line1: addr.line1 || "",
          line2: addr.line2 || "",
          area: addr.area || "",
          landmark: addr.landmark || "",
          city: addr.city || "",
          state: addr.state || "Rajasthan",
          pincode: addr.pincode || "",
          country: addr.country || "India",
        });
      } else {
        toast.error("Failed to load profile details");
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      toast.error(err.response?.data?.message || err.message || "Failed to load profile details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [activeTab]);

  const validateProfileField = (field, value, nextData) => {
    const trimmed = String(value || "").trim();
    switch (field) {
      case "name":
        if (!trimmed) return "Full name is required";
        if (trimmed.length < 2) return "Full name must be at least 2 characters";
        if (trimmed.length > 50) return "Full name cannot exceed 50 characters";
        return "";
      case "mobile": {
        const cleanMobile = String(value || "").replace(/\D/g, "");
        if (!cleanMobile) return "Mobile number is required";
        if (cleanMobile.length !== 10) return `Mobile number must be 10 digits (${cleanMobile.length}/10)`;
        return "";
      }
      case "line1":
      case "line2":
        if (String(value || "").length > 120) return "Cannot exceed 120 characters";
        return "";
      case "area":
      case "landmark":
        if (String(value || "").length > 80) return "Cannot exceed 80 characters";
        return "";
      case "city":
        if (!trimmed) return "City is required";
        if (trimmed.length < 2) return "City must be at least 2 characters";
        if (trimmed.length > 50) return "City cannot exceed 50 characters";
        return "";
      case "state":
        if (!trimmed) return "State is required";
        return "";
      case "pincode":
        if (!trimmed) return "PIN Code is required";
        if (nextData.country === "India" && !/^\d{6}$/.test(trimmed)) {
          return `Please enter a valid 6-digit PIN code (${trimmed.length}/6)`;
        }
        return "";
      case "country":
        if (!trimmed) return "Country is required";
        return "";
      default:
        return "";
    }
  };

  const handleFieldChange = (field, value) => {
    const nextData = { ...formData, [field]: value };
    setFormData(nextData);
    setFormErrors((prev) => {
      const updated = { ...prev, [field]: validateProfileField(field, value, nextData) };
      if (field === "country" && nextData.pincode) {
        updated.pincode = validateProfileField("pincode", nextData.pincode, nextData);
      }
      return updated;
    });
  };

  // Validation
  const validateForm = () => {
    const errors = {
      name: validateProfileField("name", formData.name, formData),
      mobile: validateProfileField("mobile", formData.mobile, formData),
      city: validateProfileField("city", formData.city, formData),
      state: validateProfileField("state", formData.state, formData),
      pincode: validateProfileField("pincode", formData.pincode, formData),
      country: validateProfileField("country", formData.country, formData),
    };
    const filtered = Object.fromEntries(Object.entries(errors).filter(([, msg]) => Boolean(msg)));
    setFormErrors(filtered);
    return Object.keys(filtered).length === 0;
  };

  const handleSaveDetails = async (e) => {
    e?.preventDefault();
    if (!validateForm()) {
      toast.error("Please fill in all compulsory fields correctly.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: formData.name.trim(),
        mobile: formData.mobile.replace(/\D/g, ""),
        personalAddress: {
          line1: formData.line1.trim(),
          line2: formData.line2.trim(),
          area: formData.area.trim(),
          landmark: formData.landmark.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
          country: formData.country.trim(),
        },
      };

      const res = await profileAPI.updateProfile(payload);
      if (res?.success) {
        toast.success("Super admin profile updated successfully!");
        setAccountData((prev) => ({
          ...prev,
          name: payload.name,
          mobile: payload.mobile,
          phone: payload.mobile,
          personalAddress: payload.personalAddress,
        }));

        // Update stored user if name changed
        try {
          const stored = localStorage.getItem("user");
          if (stored) {
            const parsed = JSON.parse(stored);
            parsed.name = payload.name;
            localStorage.setItem("user", JSON.stringify(parsed));
          }
        } catch {}
      } else {
        toast.error(res?.message || "Failed to update profile");
      }
    } catch (err) {
      console.error("Error saving profile:", err);
      toast.error(err.response?.data?.message || err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleResetForm = () => {
    if (accountData) {
      const addr = accountData.personalAddress || {};
      setFormData({
        name: accountData.name || "",
        email: accountData.email || "",
        mobile: accountData.phone || accountData.mobile || "",
        line1: addr.line1 || "",
        line2: addr.line2 || "",
        area: addr.area || "",
        landmark: addr.landmark || "",
        city: addr.city || "",
        state: addr.state || "Rajasthan",
        pincode: addr.pincode || "",
        country: addr.country || "India",
      });
      setFormErrors({});
      toast.info("Changes reverted to saved details.");
    }
  };

  // Change Password
  const handleChangePassword = async (e) => {
    e?.preventDefault();
    const errors = {};
    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required";
    }
    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordData.newPassword.length < 6) {
      errors.newPassword = "New password must be at least 6 characters";
    }
    if (!passwordData.confirmPassword) {
      errors.confirmPassword = "Confirm password is required";
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    try {
      setUpdatingPassword(true);
      const res = await profileAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword,
      });

      if (res?.success) {
        toast.success("Password changed successfully!");
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordErrors({});
      } else {
        toast.error(res?.message || "Failed to change password");
      }
    } catch (err) {
      console.error("Error changing password:", err);
      toast.error(err.response?.data?.message || err.message || "Failed to change password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const currentStateOption =
    INDIAN_STATES.find(
      (s) => s.value.toLowerCase() === (formData.state || "").toLowerCase()
    ) || (formData.state ? { value: formData.state, label: formData.state } : null);

  const currentCountryOption =
    COUNTRY_OPTIONS.find(
      (c) => c.value.toLowerCase() === (formData.country || "India").toLowerCase()
    ) || { value: formData.country || "India", label: formData.country || "India" };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="h-32 bg-surface rounded-xl border border-theme-faded p-6 opacity-60" />
        <div className="h-9 bg-surface rounded-xl border border-theme-faded w-64 opacity-60" />
        <div className="h-80 bg-surface rounded-xl border border-theme-faded opacity-60" />
      </div>
    );
  }

  const initials = (accountData?.name || "Super Admin")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Overview Header */}
      <div className="pb-5 border-b border-theme-faded">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#171614] text-[#efe9de] font-medium text-lg flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg font-medium text-theme">
                  {accountData?.name || "Super Admin"}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme-faded text-secondary font-medium">
                  <ShieldCheck size={12} strokeWidth={1.5} className="text-primary" />
                  Super administrator
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-secondary font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                  Active
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-secondary mt-2">
                <span className="flex items-center gap-1.5">
                  <Mail size={13} strokeWidth={1.5} className="text-muted" />
                  {accountData?.email || "N/A"}
                </span>
                <span className="flex items-center gap-1.5 font-mono-tabular">
                  <Phone size={13} strokeWidth={1.5} className="text-muted" />
                  {accountData?.phone || accountData?.mobile ? `+91 ${accountData.phone || accountData.mobile}` : "Not provided"}
                </span>
                {accountData?.createdAt && (
                  <span className="flex items-center gap-1.5 font-mono-tabular">
                    <Calendar size={13} strokeWidth={1.5} className="text-muted" />
                    Joined {new Date(accountData.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col items-start sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-theme-faded">
            <span className="text-xs text-muted">Access level</span>
            <span className="text-xs font-medium text-theme mt-0.5">
              Global platform oversight
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="inline-flex items-center gap-1 bg-surface-raised p-1 rounded-xl border border-theme-faded">
        <button
          type="button"
          onClick={() => setActiveTab("details")}
          className={`flex items-center gap-2 px-3.5 h-8 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
            activeTab === "details"
              ? "bg-surface text-theme shadow-xs"
              : "text-secondary hover:text-theme"
          }`}
        >
          <User size={14} strokeWidth={1.5} className={activeTab === "details" ? "text-primary" : "text-muted"} />
          <span>Profile and address</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={`flex items-center gap-2 px-3.5 h-8 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
            activeTab === "security"
              ? "bg-surface text-theme shadow-xs"
              : "text-secondary hover:text-theme"
          }`}
        >
          <KeyRound size={14} strokeWidth={1.5} className={activeTab === "security" ? "text-primary" : "text-muted"} />
          <span>Security and password</span>
        </button>
      </div>

      {/* TAB 1: Profile & Address Details */}
      {activeTab === "details" && (
        <form onSubmit={handleSaveDetails} className="space-y-6">
          {/* Super Admin Info Section */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-theme">Administrator Information</h3>
              <p className="text-xs text-secondary mt-0.5">Super Administrator credentials and contact phone number.</p>
            </div>
            <div className="space-y-4 max-w-xl">
              <Input
                label="Super Admin Name"
                required
                maxLength={50}
                showCount
                placeholder="e.g. Master Admin"
                value={formData.name}
                onChange={(e) => handleFieldChange("name", e.target.value)}
                error={formErrors.name}
              />

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-sm font-medium text-theme">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <span className={`text-[11px] font-mono-tabular ${formData.mobile.length >= 10 ? "text-amber-600 font-medium" : "text-secondary"}`}>
                    {formData.mobile.length}/10
                  </span>
                </div>
                <div className="flex items-center">
                  <span className="inline-flex items-center h-9 px-3 rounded-l-lg border border-r-0 border-theme bg-theme text-secondary text-sm select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) =>
                      handleFieldChange("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="9876543210"
                    className={`w-full h-9 px-3 rounded-r-lg border text-sm text-theme bg-surface focus:outline-none transition-colors ${
                      formErrors.mobile
                        ? "border-red-400 focus:border-red-500 ring-1 ring-red-200"
                        : "border-theme focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
                    }`}
                  />
                </div>
                {formErrors.mobile ? (
                  <p className="text-xs text-red-500 mt-1">{formErrors.mobile}</p>
                ) : (
                  <p className="text-[11px] text-secondary mt-1">10-digit primary phone</p>
                )}
              </div>

              <Input
                label="Email Address"
                type="email"
                value={formData.email}
                disabled
                hint="Platform root login email (read-only)"
                className="bg-theme cursor-not-allowed"
              />
            </div>
          </section>

          {/* Personal Address Details */}
          <section className="space-y-4 pt-6 border-t border-theme-faded">
            <div>
              <h3 className="text-sm font-semibold text-theme">Personal Address Details</h3>
              <p className="text-xs text-secondary mt-0.5">Super Administrator residential or communication address.</p>
            </div>
            <div className="space-y-4 max-w-xl">
              <Input
                label="House / Building / Flat No."
                maxLength={120}
                showCount
                placeholder="e.g. Flat 101 / Suite 402 / Plot 15"
                value={formData.line1}
                onChange={(e) => handleFieldChange("line1", e.target.value)}
                error={formErrors.line1}
              />

              <Input
                label="Street Address / Road"
                maxLength={120}
                showCount
                placeholder="e.g. Civil Lines, Main Highway Road"
                value={formData.line2}
                onChange={(e) => handleFieldChange("line2", e.target.value)}
                error={formErrors.line2}
              />

              <Input
                label="Area / Locality"
                maxLength={80}
                showCount
                placeholder="e.g. Malviya Nagar, C-Scheme"
                value={formData.area}
                onChange={(e) => handleFieldChange("area", e.target.value)}
                error={formErrors.area}
              />

              <Input
                label="Landmark"
                maxLength={80}
                showCount
                placeholder="e.g. Near Central Plaza"
                value={formData.landmark}
                onChange={(e) => handleFieldChange("landmark", e.target.value)}
                error={formErrors.landmark}
              />

              <Input
                label="City"
                required
                maxLength={50}
                showCount
                placeholder="e.g. Jaipur, Delhi, Mumbai"
                value={formData.city}
                onChange={(e) => handleFieldChange("city", e.target.value)}
                error={formErrors.city}
              />

              <div>
                <label className="block text-sm font-medium text-theme mb-1.5">
                  State <span className="text-red-500">*</span>
                </label>
                <SelectReact
                  options={INDIAN_STATES}
                  value={currentStateOption}
                  onChange={(opt) => handleFieldChange("state", opt?.value || "")}
                  placeholder="Select State"
                  styles={selectCustomStyles}
                  isClearable
                />
                {formErrors.state && (
                  <p className="text-xs text-red-500 mt-1">{formErrors.state}</p>
                )}
              </div>

              <Input
                label="PIN Code"
                required
                maxLength={6}
                showCount
                placeholder="e.g. 302017 (6 digits)"
                value={formData.pincode}
                onChange={(e) =>
                  handleFieldChange("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                error={formErrors.pincode}
              />

              <div>
                <label className="block text-sm font-medium text-theme mb-1.5">
                  Country <span className="text-red-500">*</span>
                </label>
                <SelectReact
                  options={COUNTRY_OPTIONS}
                  value={currentCountryOption}
                  onChange={(opt) => handleFieldChange("country", opt?.value || "India")}
                  styles={selectCustomStyles}
                />
                {formErrors.country && (
                  <p className="text-xs text-red-500 mt-1">{formErrors.country}</p>
                )}
              </div>

              <p className="text-xs text-secondary">
                City, State, PIN Code, and Country are required fields. Other address fields are optional.
              </p>
            </div>
          </section>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-theme-faded">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleResetForm}
              disabled={saving}
            >
              <RotateCcw size={15} />
              Reset
            </Button>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              <Save size={15} />
              Save Profile Details
            </Button>
          </div>
        </form>
      )}

      {/* TAB 2: Security & Password */}
      {activeTab === "security" && (
        <form onSubmit={handleChangePassword} className="space-y-6">
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-theme">Change Super Admin Password</h3>
              <p className="text-xs text-secondary mt-0.5">Update the master credentials used to access the Super Admin control panel.</p>
            </div>
            <div className="max-w-xl space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-sm font-medium text-theme">
                    Current Password <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-mono-tabular text-secondary">
                    {passwordData.currentPassword.length}/64
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    maxLength={64}
                    value={passwordData.currentPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPasswordData((prev) => ({ ...prev, currentPassword: val }));
                      setPasswordErrors((prev) => ({
                        ...prev,
                        currentPassword: val ? "" : "Current password is required",
                      }));
                    }}
                    placeholder="Enter current password"
                    className={`w-full h-9 px-3 pr-10 rounded-lg border text-sm text-theme bg-surface focus:outline-none transition-colors ${
                      passwordErrors.currentPassword
                        ? "border-red-400 focus:border-red-500 ring-1 ring-red-200"
                        : "border-theme focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-theme cursor-pointer"
                  >
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <p className="text-xs text-red-500 mt-1">{passwordErrors.currentPassword}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-sm font-medium text-theme">
                    New Password <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-mono-tabular text-secondary">
                    {passwordData.newPassword.length}/64
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    maxLength={64}
                    value={passwordData.newPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPasswordData((prev) => ({ ...prev, newPassword: val }));
                      setPasswordErrors((prev) => ({
                        ...prev,
                        newPassword: !val
                          ? "New password is required"
                          : val.length < 6
                          ? `New password must be at least 6 characters (${val.length}/6)`
                          : "",
                        confirmPassword:
                          passwordData.confirmPassword && val !== passwordData.confirmPassword
                            ? "Passwords do not match"
                            : passwordData.confirmPassword
                            ? ""
                            : prev.confirmPassword,
                      }));
                    }}
                    placeholder="Enter new password (min. 6 characters)"
                    className={`w-full h-9 px-3 pr-10 rounded-lg border text-sm text-theme bg-surface focus:outline-none transition-colors ${
                      passwordErrors.newPassword
                        ? "border-red-400 focus:border-red-500 ring-1 ring-red-200"
                        : "border-theme focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-theme cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="text-xs text-red-500 mt-1">{passwordErrors.newPassword}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-sm font-medium text-theme">
                    Confirm New Password <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-mono-tabular text-secondary">
                    {passwordData.confirmPassword.length}/64
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    maxLength={64}
                    value={passwordData.confirmPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPasswordData((prev) => ({ ...prev, confirmPassword: val }));
                      setPasswordErrors((prev) => ({
                        ...prev,
                        confirmPassword: !val
                          ? "Confirm password is required"
                          : val !== passwordData.newPassword
                          ? "Passwords do not match"
                          : "",
                      }));
                    }}
                    placeholder="Re-enter new password"
                    className={`w-full h-9 px-3 pr-10 rounded-lg border text-sm text-theme bg-surface focus:outline-none transition-colors ${
                      passwordErrors.confirmPassword
                        ? "border-red-400 focus:border-red-500 ring-1 ring-red-200"
                        : "border-theme focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-theme cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordErrors.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">{passwordErrors.confirmPassword}</p>
                )}
              </div>

              <p className="text-xs text-secondary pt-1">
                Password must be at least 6 characters. Using uppercase/lowercase letters, numbers, and symbols is recommended.
              </p>
            </div>

            <div className="pt-4 border-t border-theme-faded">
              <Button type="submit" variant="primary" size="md" loading={updatingPassword}>
                <KeyRound size={15} />
                Update Master Password
              </Button>
            </div>
          </section>
        </form>
      )}
    </div>
  );
}
