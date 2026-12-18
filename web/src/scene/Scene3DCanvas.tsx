import { Canvas } from '@react-three/fiber';
import { Tenant, AvatarItem, siteHealthLabel } from '../types';
import { CloudStations, healthColor } from './CloudStations';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

interface Scene3DCanvasProps {
  tenants: Tenant[];
  avatars: AvatarItem[];
  onSelectTenant: (tenant: Tenant) => void;
  selectedID?: string;
  onUnavailable: () => void;
  onOpenCreate: () => void;
  onSwitch2D?: () => void;
  connected?: boolean;
}

function tenantLogoUrl(tenant: Tenant): string | null {
  return tenant.logo_path || (tenant.use_favicon ? `/api/v1/favicon/${tenant.id}` : null);
}

export default function Scene3DCanvas({
  tenants, avatars, onSelectTenant, selectedID, onUnavailable, onOpenCreate, onSwitch2D, connected,
}: Scene3DCanvasProps) {
  const stations = tenants.map(tenant => ({
    id: tenant.id,
    accent: tenant.accent,
    position: tenant.position_x != null && tenant.position_z != null
      ? [tenant.position_x, tenant.position_y ?? 0, tenant.position_z] as [number, number, number]
      : undefined,
    label: tenant.name,
    status: tenant.status,
    selected: tenant.id === selectedID,
    logoUrl: tenantLogoUrl(tenant),
    active: tenant.active,
    onClick: () => onSelectTenant(tenant),
  }));

  const selectedTenant = tenants.find(t => t.id === selectedID);

  return (
    <section className="min-h-64 flex-1 bg-background p-4 text-foreground sm:p-6" aria-label="Kanvas proyek">
      {tenants.length > 0 && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Kanvas proyek</h1>
            <p className="mt-1 text-sm text-foreground-muted">Pantau trafik dan kesehatan proyek.</p>
          </div>
          {onSwitch2D && (
            <button
              onClick={onSwitch2D}
              className="min-h-12 rounded-md border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              Tampilan 2D
            </button>
          )}
        </div>
      )}
      <div className={tenants.length ? 'grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]' : 'h-full'}>
        <div className={tenants.length ? 'relative h-[min(56dvh,38rem)] min-h-72 overflow-hidden rounded-lg border border-border bg-viewport' : 'h-full rounded-lg border border-border bg-viewport'}>
          {tenants.length > 0 && (
            <span className="pointer-events-none absolute left-4 top-3 z-10 font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
              KANVAS 3D
            </span>
          )}
          <CanvasErrorBoundary onUnavailable={onUnavailable}>
            <Canvas orthographic frameloop="demand" dpr={[1, 1.5]} camera={{ near: 0.1, far: 100 }}>
              <CloudStations stations={stations} avatars={avatars} onUnavailable={onUnavailable} onOpenCreate={onOpenCreate} />
            </Canvas>
          </CanvasErrorBoundary>
          {selectedTenant && (
            <button
              onClick={() => onSelectTenant(selectedTenant)}
              className="absolute bottom-3 left-1/2 z-10 min-h-11 max-w-[90%] -translate-x-1/2 truncate rounded-md border border-border-strong bg-surface px-4 text-xs font-medium text-foreground hover:bg-surface-muted"
            >
              {selectedTenant.name}
            </button>
          )}
        </div>
        {tenants.length > 0 && (
          <aside className="flex flex-col justify-between rounded-lg border border-border bg-surface p-4">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-semibold">Proyek di kanvas</h2>
                <span className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">{tenants.length} PROYEK</span>
              </div>
              <ul className="mt-3 max-h-[46dvh] divide-y divide-border overflow-y-auto">
                {tenants.map(tenant => {
                  const isSelected = tenant.id === selectedID;
                  return (
                    <li key={tenant.id}>
                      <button
                        aria-current={isSelected ? 'true' : undefined}
                        className={`min-h-12 w-full break-words px-2 py-2.5 text-left transition-colors hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${isSelected ? 'border-l-2 border-accent bg-surface-subtle' : ''}`}
                        onClick={() => onSelectTenant(tenant)}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium">{tenant.name}</span>
                          <span className="font-mono text-xs text-foreground-muted">{tenant.active} aktif</span>
                        </div>
                        <span className="text-xs" style={{ color: healthColor[tenant.status] }}>{siteHealthLabel[tenant.status]}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            {connected !== undefined && (
              <p className={`mt-4 border-t border-border pt-3 text-xs ${connected ? 'text-success' : 'text-warning'}`}>
                {connected ? 'Hub terhubung' : 'Hub terputus'}
              </p>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
