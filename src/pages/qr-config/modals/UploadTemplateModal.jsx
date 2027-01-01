import { useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { useQRTemplateStore } from "../../../store/qrTemplateStore";

export default function UploadTemplateModal() {
  const { showUploadModal, closeUploadModal, uploadTemplate, loading } = useQRTemplateStore();
  
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});

  const validateName = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "Template name is required";
    if (trimmed.length < 2) return "Template name must be at least 2 characters";
    if (trimmed.length > 100) return "Template name cannot exceed 100 characters";
    return "";
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (!selected.type.startsWith('image/')) {
        setErrors((prev) => ({ ...prev, file: 'Please select an image file (JPG, PNG, or WEBP)' }));
        toast.error('Please select an image file');
        return;
      }
      if (selected.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, file: 'Image must be 5 MB or smaller' }));
        toast.error('Image must be 5 MB or smaller');
        return;
      }
      setErrors((prev) => ({ ...prev, file: '' }));
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleClose = () => {
    setErrors({});
    closeUploadModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nameErr = validateName(name);
    const fileErr = !file ? "Please upload a template image" : errors.file || "";
    setErrors({ name: nameErr, file: fileErr });

    if (nameErr || fileErr) {
      toast.error(nameErr || fileErr);
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("templateImage", file);

    try {
      await uploadTemplate(formData);
      toast.success("Template uploaded successfully!");
      setName("");
      setFile(null);
      setPreview(null);
      setErrors({});
    } catch (err) {
      toast.error(err.message || "Failed to upload template");
    }
  };

  return (
    <Modal isOpen={showUploadModal} onClose={handleClose} title="Upload New Template">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input 
          label="Template Name" 
          maxLength={100}
          showCount
          value={name} 
          onChange={(e) => {
            const val = e.target.value;
            setName(val);
            setErrors((prev) => ({ ...prev, name: validateName(val) }));
          }}
          error={errors.name}
          placeholder="e.g. Standard Pink Template" 
          required 
        />

        <div>
          <label className="block text-sm font-medium text-theme mb-2">
            Template Image <span className="text-red-500">*</span>
          </label>
          <div className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer hover:bg-primary-light/5 transition-colors relative ${errors.file ? "border-red-500" : "border-theme-faded"}`}
               onClick={() => document.getElementById('template-upload').click()}
          >
            <input 
              id="template-upload" 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange} 
            />
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-48 mx-auto object-contain rounded-lg" />
            ) : (
              <div className="py-6 flex flex-col items-center text-secondary">
                <Upload size={32} className="mb-2 opacity-50" />
                <p className="text-sm font-medium">Click to upload image</p>
                <p className="text-xs mt-1">JPG, PNG (Max 5MB)</p>
              </div>
            )}
          </div>
          {errors.file && <p className="text-xs text-red-600 mt-1">{errors.file}</p>}
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-theme-faded">
          <Button variant="secondary" onClick={handleClose} type="button" disabled={loading}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={!file || !name.trim()}>Upload</Button>
        </div>
      </form>
    </Modal>
  );
}
