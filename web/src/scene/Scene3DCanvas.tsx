import { Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Tenant, AvatarItem, siteHealthLabel } from '../types';
import { CloudStations, healthColor } from './CloudStations';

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

class CanvasErrorBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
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
    <section className="h-full overflow-auto bg-[#131619] p-4 text-[#F1F4EF] sm:p-8" aria-label="Kanvas proyek">
      {tenants.length > 0 && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Kanvas proyek</h1>
            <p className="mt-1 text-sm text-[#A5B0AC]">Pantau trafik dan kesehatan proyek.</p>
          </div>
          {onSwitch2D && (
            <button
              onClick={onSwitch2D}
              className="min-h-12 rounded-md border border-[#394246] bg-[#1B2023] px-4 text-sm font-medium text-[#F1F4EF] hover:bg-[#161A1C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
            >
              Tampilan 2D
            </button>
          )}
        </div>
      )}
      <div className={tenants.length ? 'grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]' : 'h-full'}>
        <div className={tenants.length ? 'relative h-[min(56dvh,38rem)] min-h-72 overflow-hidden rounded-lg border border-[#394246] bg-[#131619]' : 'h-full'}>
          {tenants.length > 0 && (
            <span className="pointer-events-none absolute left-4 top-3 z-10 font-mono text-[11px] uppercase tracking-wider text-[#A5B0AC]">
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
              className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-md border border-[#394246] bg-[#1B2023] px-4 py-2 text-xs font-medium text-[#F1F4EF] hover:border-[#687671] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
            >
              {selectedTenant.name}
            </button>
          )}
        </div>
        {tenants.length > 0 && (
          <aside className="flex flex-col justify-between rounded-lg border border-[#394246] bg-[#1B2023] p-4">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-semibold">Proyek di kanvas</h2>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#A5B0AC]">{tenants.length} PROYEK</span>
              </div>
              <ul className="mt-3 max-h-[46dvh] divide-y divide-[#394246] overflow-y-auto">
                {tenants.map(tenant => {
                  const isSelected = tenant.id === selectedID;
                  return (
                    <li key={tenant.id}>
                      <button
                        aria-current={isSelected ? 'true' : undefined}
                        className={`min-h-12 w-full break-words px-2 py-2.5 text-left transition-colors hover:bg-[#161A1C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${isSelected ? 'border-l-2 border-[#D9F485] bg-[#161A1C]' : ''}`}
                        onClick={() => onSelectTenant(tenant)}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium">{tenant.name}</span>
                          <span className="font-mono text-xs text-[#A5B0AC]">{tenant.active} aktif</span>
                        </div>
                        <span className="text-xs" style={{ color: healthColor[tenant.status] }}>{siteHealthLabel[tenant.status]}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            {connected !== undefined && (
              <p className="mt-4 border-t border-[#394246] pt-3 text-xs" style={{ color: connected ? '#A9D8AB' : '#FFD58A' }}>
                {connected ? 'Hub terhubung' : 'Hub terputus'}
              </p>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
