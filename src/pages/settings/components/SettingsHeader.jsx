import PlatformStatusBadge from './PlatformStatusBadge';

export default function SettingsHeader({ platformStatus = 'Active' }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-theme bg-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div>
        <h2 className="text-lg font-medium text-theme">Platform settings</h2>
        <p className="text-xs text-secondary mt-1">Manage global platform configuration, branding and maintenance mode</p>
      </div>

      <div className="mt-4 sm:mt-0 flex items-center gap-2 shrink-0">
        <span className="text-xs text-muted">Status</span>
        <PlatformStatusBadge status={platformStatus} />
      </div>
    </div>
  );
}
