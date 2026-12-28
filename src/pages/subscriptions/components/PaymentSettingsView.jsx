import { getApiUrl } from "../../../utils/network";
import { useState, useEffect } from "react";
import { Upload, QrCode, Save, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useSubscriptionsStore } from "../../../store/subscriptionsStore";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/;

function getImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  const apiBase = getApiUrl();
  const base = apiBase.replace(/\/api\/?$/, "");
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

export default function PaymentSettingsView() {
  const { paymentConfig, configLoading, fetchPaymentConfig, savePaymentConfig } = useSubscriptionsStore();

  const [upiId, setUpiId] = useState("");
  const [accountName, setAccountName] = useState("");
  const [bankDetails, setBankDetails] = useState("");
  const [instructions, setInstructions] = useState("");
  const [qrFile, setQrFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const validateField = (field, value) => {
    const val = String(value || "").trim();
    switch (field) {
      case "upiId":
        if (!val) return "UPI ID is required";
        if (val.length > 100) return "UPI ID cannot exceed 100 characters";
        if (!UPI_REGEX.test(val)) return "Enter a valid UPI ID (e.g., merchant@upi)";
        return "";
      case "accountName":
        if (!val) return "Account / merchant name is required";
        if (val.length < 2) return "Account name must be at least 2 characters";
        if (val.length > 100) return "Account name cannot exceed 100 characters";
        return "";
      case "bankDetails":
        if (val.length > 200) return "Bank details cannot exceed 200 characters";
        return "";
      case "instructions":
        if (val.length > 500) return "Instructions cannot exceed 500 characters";
        return "";
      default:
        return "";
    }
  };

  useEffect(() => {
    fetchPaymentConfig();
  }, []);

  useEffect(() => {
    if (paymentConfig) {
      setUpiId(paymentConfig.paymentUpiId || "kuchaur@upi");
      setAccountName(paymentConfig.paymentAccountName || "KuchAur Technologies");
      setBankDetails(paymentConfig.paymentBankDetails || "");
      setInstructions(
        paymentConfig.paymentInstructions ||
          "Scan the QR code using any UPI app (GPay, PhonePe, Paytm), complete the payment, and upload the screenshot with transaction reference / UTR number."
      );
      if (paymentConfig.paymentQrUrl) {
        setPreviewUrl(getImageUrl(paymentConfig.paymentQrUrl));
      }
    }
  }, [paymentConfig]);

  const handleQrChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, qrFile: "Please select a PNG, JPG, or WEBP image" }));
      toast.error("Please select a PNG, JPG, or WEBP image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, qrFile: "QR image must be 5 MB or smaller" }));
      toast.error("QR image must be 5 MB or smaller");
      return;
    }
    setErrors((prev) => ({ ...prev, qrFile: "" }));
    setQrFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFieldChange = (field, value, setter) => {
    setter(value);
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {
      upiId: validateField("upiId", upiId),
      accountName: validateField("accountName", accountName),
      bankDetails: validateField("bankDetails", bankDetails),
      instructions: validateField("instructions", instructions),
      qrFile: errors.qrFile || "",
    };
    setErrors(nextErrors);
    const firstError = Object.values(nextErrors).find(Boolean);
    if (firstError) {
      toast.error(firstError);
      return;
    }
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("paymentUpiId", upiId.trim());
      formData.append("paymentAccountName", accountName.trim());
      formData.append("paymentBankDetails", bankDetails.trim());
      formData.append("paymentInstructions", instructions.trim());
      if (qrFile) {
        formData.append("paymentQr", qrFile);
      }

      await savePaymentConfig(formData);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (configLoading && !paymentConfig) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 text-center text-secondary text-sm">
        <div className="inline-block w-7 h-7 border-3 border-primary border-t-transparent rounded-full animate-spin mb-2" />
        <p>Loading payment settings...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto py-4">
      <div className="max-w-2xl space-y-6">
        <div>
          <h3 className="text-base font-semibold text-theme">Manual payment &amp; QR configuration</h3>
          <p className="text-xs text-secondary mt-0.5">
            This Payment QR Code and UPI ID will be displayed to restaurant admins when they buy or renew their subscription plans.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5 pt-4 border-t border-theme-faded">
          {/* QR Code Upload */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-theme block">Payment QR code image</label>
            <div className="flex items-center gap-5">
              <div className="w-36 h-36 border border-theme rounded-xl bg-white p-2 flex items-center justify-center shrink-0 shadow-xs">
                {previewUrl ? (
                  <img src={previewUrl} alt="Payment QR" className="w-full h-full object-contain rounded" />
                ) : (
                  <div className="text-center text-secondary text-xs">
                    <QrCode size={36} className="mx-auto mb-1 opacity-40" />
                    <span>No QR Uploaded</span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => document.getElementById("qr-upload-input")?.click()}
                >
                  <Upload size={14} /> Upload New QR Code
                </Button>
                <input
                  id="qr-upload-input"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleQrChange}
                />
                <p className="text-[11px] text-secondary">
                  Upload your merchant UPI QR code (GPay, PhonePe, Paytm, or BharatPe). Max 5 MB, recommended 500x500 px.
                </p>
                {errors.qrFile && <p className="text-xs text-red-600">{errors.qrFile}</p>}
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="UPI ID"
              required
              maxLength={100}
              showCount
              placeholder="e.g., yourcompany@upi"
              value={upiId}
              onChange={(e) => handleFieldChange("upiId", e.target.value, setUpiId)}
              error={errors.upiId}
              hint="The UPI VPA where restaurants will send payments"
            />
            <Input
              label="Account / Merchant Name"
              required
              maxLength={100}
              showCount
              placeholder="e.g., KuchAur Technologies"
              value={accountName}
              onChange={(e) => handleFieldChange("accountName", e.target.value, setAccountName)}
              error={errors.accountName}
            />
          </div>

          <Input
            label="Bank Details (Optional)"
            maxLength={200}
            showCount
            placeholder="e.g., HDFC Bank, A/C: 50200012345678, IFSC: HDFC0001234"
            value={bankDetails}
            onChange={(e) => handleFieldChange("bankDetails", e.target.value, setBankDetails)}
            error={errors.bankDetails}
            hint="Optional NEFT / IMPS transfer details"
          />

          <Textarea
            label="Payment Instructions for Restaurants"
            rows={3}
            maxLength={500}
            value={instructions}
            onChange={(e) => handleFieldChange("instructions", e.target.value, setInstructions)}
            error={errors.instructions}
            placeholder="Instructions displayed to restaurants when making payment..."
          />

          <div className="pt-3 border-t border-theme flex justify-end">
            <Button type="submit" loading={saving} disabled={saving}>
              <Save size={14} /> Save Payment Settings
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
