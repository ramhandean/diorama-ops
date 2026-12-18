import * as Dialog from '@radix-ui/react-dialog';
import { Tenant, siteHealthLabel } from '../types';
import { TenantAvatar } from '../components/TenantAvatar';
import { X, ExternalLink, Users, Activity, Globe } from 'lucide-react';

interface TenantDetailModalProps {
  tenant: Tenant | null;
  onClose: () => void;
}

export function TenantDetailModal({ tenant, onClose }: TenantDetailModalProps) {
  if (!tenant) return null;

  const accentColor = tenant.accent || '#3b82f6';

  return (
    <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-surface p-6 text-foreground">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-md hover:bg-surface-subtle text-foreground-dim hover:text-foreground transition-colors"
          aria-label="Tutup panel detail"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <TenantAvatar
            id={tenant.id}
            name={tenant.name}
            accent={accentColor}
            logoPath={tenant.logo_path}
            useFavicon={tenant.use_favicon}
            size="lg"
          />
          <div>
            <Dialog.Title className="text-base font-semibold text-foreground">{tenant.name}</Dialog.Title>
            <div className="flex items-center space-x-2 mt-0.5 text-xs text-foreground-muted">
              <span
                className={`w-2 h-2 rounded-full ${
                  tenant.status === 'up'
                    ? 'bg-emerald-500'
                    : tenant.status === 'degraded'
                    ? 'bg-amber-500'
                    : tenant.status === 'down' ? 'bg-rose-500' : 'bg-zinc-500'
                }`}
              />
              <span className="capitalize">{siteHealthLabel[tenant.status]}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 py-3 border-y border-border text-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-2 text-foreground-muted">
              <Globe className="w-4 h-4 text-foreground-dim" />
              <span>URL Situs</span>
            </span>
            <a
              href={tenant.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 text-accent hover:underline truncate max-w-[200px]"
            >
              <span>{tenant.url.replace(/^https?:\/\//, '')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-2 text-foreground-muted">
              <Users className="w-4 h-4 text-foreground-dim" />
              <span>Pengunjung Aktif</span>
            </span>
            <span className="font-semibold text-foreground">
              {tenant.active} live
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-2 text-foreground-muted">
              <Activity className="w-4 h-4 text-foreground-dim" />
              <span>Kesehatan Sistem</span>
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-surface-subtle border border-border uppercase tracking-wide">
              {siteHealthLabel[tenant.status]}
            </span>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <a
            href={tenant.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center space-x-2 min-h-11 w-full px-4 py-2 rounded-md bg-primary hover:bg-primary-hover text-primary-foreground text-sm font-medium transition-colors"
          >
            <span>Kunjungi Situs</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
