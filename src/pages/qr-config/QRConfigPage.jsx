import { getBackendOrigin } from "../../utils/network";
import { useEffect } from "react";
import { Plus, LayoutTemplate, Trash2, Edit3, Loader2 } from "lucide-react";
import { useAsyncAction } from "../../utils/useAsyncAction";
import Button from "../../components/ui/Button";
import { useQRTemplateStore } from "../../store/qrTemplateStore";
import UploadTemplateModal from "./modals/UploadTemplateModal";
import MapCoordinatesModal from "./modals/MapCoordinatesModal";

function TemplateCard({ template, onEdit, onDelete, deleting = false, API_BASE }) {
  return (
    <div className="bg-surface border border-theme-faded rounded-2xl overflow-hidden flex flex-col group relative">
      {/* Canvas container for the template image */}
      <div className="relative h-64 bg-surface-raised border-b border-theme-faded flex items-center justify-center p-3 overflow-hidden group">
        {/* Precise image wrapper that strictly shrink-wraps the rendered image */}
        <div className="relative max-h-full max-w-full inline-block shadow-xs">
          <img 
            src={template.imagePath?.startsWith('http') ? template.imagePath : `${API_BASE}${template.imagePath}`} 
            alt={template.name}
            className="max-h-56 max-w-full w-auto h-auto object-contain rounded-sm select-none block"
            style={{ imageRendering: "auto" }}
          />
          
          {/* QR Preview Box */}
          {template.qrSize > 0 && (
            <div 
              className="absolute border-2 border-primary bg-primary/20 flex items-center justify-center pointer-events-none z-10"
              style={{
                left: `${template.qrX}%`,
                top: `${template.qrY}%`,
                width: `${template.qrSize}%`,
                aspectRatio: '1 / 1',
              }}
            >
              <div className="w-full h-full flex flex-col items-center justify-center p-0.5">
                <span className="text-[10px] font-mono-tabular font-medium text-white bg-black/70 px-1 py-0.5 rounded leading-none select-none">
                  QR
                </span>
              </div>
            </div>
          )}
        </div>
        
        {/* Hover Actions overlay */}
        <div className={`absolute inset-0 bg-black/55 transition-opacity duration-150 flex items-center justify-center gap-2.5 z-20 ${deleting ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
          <button 
            type="button"
            disabled={deleting}
            onClick={() => onEdit(template)}
            className="p-2.5 bg-surface text-theme rounded-lg hover:bg-primary hover:text-white transition-colors duration-150 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Map QR coordinates"
          >
            <Edit3 size={16} strokeWidth={1.5} />
          </button>
          <button 
            type="button"
            disabled={deleting}
            onClick={() => {
              if (window.confirm(`Delete "${template.name}" template?`)) {
                onDelete(template._id);
              }
            }}
            className="p-2.5 bg-surface text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-colors duration-150 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Delete template"
          >
            {deleting ? <Loader2 size={16} strokeWidth={1.5} className="animate-spin" /> : <Trash2 size={16} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between bg-surface">
        <div>
          <h3 className="font-medium text-sm text-theme truncate" title={template.name}>{template.name}</h3>
          <p className="text-xs text-muted mt-1 font-mono-tabular">
            {template.qrSize > 0 
              ? `[${template.qrX.toFixed(1)}%, ${template.qrY.toFixed(1)}%] · ${template.qrSize.toFixed(1)}%` 
              : 'Not mapped yet'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function QRConfigPage() {
  const { 
    templates, 
    loading, 
    fetchTemplates, 
    openUploadModal, 
    openMapModal, 
    deleteTemplate 
  } = useQRTemplateStore();
  const { isBusy, run } = useAsyncAction();

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const API_BASE = getBackendOrigin();

  return (
    <div className="flex-1 min-h-0 flex flex-col space-y-4">
      {/* Actions */}
      <div className="flex-none flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium text-theme">QR templates and mapping</h2>
          <p className="text-xs text-secondary mt-0.5">
            Upload branded standees and flyers with square QR placement coordinates
          </p>
        </div>
        <Button size="md" onClick={openUploadModal} className="self-start sm:self-auto">
          <Plus size={16} strokeWidth={1.5} /> Upload template
        </Button>
      </div>

      {/* Grid */}
      {loading && templates.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-12 text-xs text-secondary">Loading templates</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {templates.map(template => (
            <TemplateCard
              key={template._id}
              template={template}
              onEdit={openMapModal}
              deleting={isBusy(`delete:${template._id}`)}
              onDelete={(id) => run(`delete:${id}`, () => deleteTemplate(id))}
              API_BASE={API_BASE}
            />
          ))}
          
          {templates.length === 0 && (
            <div className="col-span-full py-16 text-center text-secondary border border-dashed border-theme-faded rounded-2xl bg-surface">
              <LayoutTemplate size={36} strokeWidth={1.5} className="mx-auto mb-3 text-muted" />
              <p className="font-medium text-sm text-theme">No QR templates uploaded</p>
              <p className="text-xs text-muted mt-1">Upload a high-resolution standee or table flyer template to begin mapping</p>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <UploadTemplateModal />
      <MapCoordinatesModal />
    </div>
  );
}
