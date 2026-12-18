import { Tenant } from '../types';
import { TenantAvatar } from '../components/TenantAvatar';
import { siteHealthLabel } from '../types';

interface Fallback2DProps {
  tenants: Tenant[];
  query: string;
  selectedID?: string;
  onQueryChange: (query: string) => void;
  onSelectTenant: (tenant: Tenant) => void;
  onOpenCreate?: () => void;
  onSwitch3D?: () => void;
}

export function Fallback2D({ tenants, query, selectedID, onQueryChange, onSelectTenant, onOpenCreate, onSwitch3D }: Fallback2DProps) {
  const search = query.trim().toLocaleLowerCase('id-ID');
  const results = tenants.filter(tenant =>
    [tenant.name, tenant.url, tenant.id].some(value => value.toLocaleLowerCase('id-ID').includes(search)),
  );
  return (
    <section className="mx-auto h-full max-w-6xl overflow-y-auto p-4 text-foreground sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Daftar proyek</h1>
        <div className="flex flex-wrap gap-2">
          {onSwitch3D && <button onClick={onSwitch3D} className="min-h-11 rounded-md border border-border-strong bg-surface px-4 text-sm hover:bg-surface-muted">Tampilan 3D</button>}
          {onOpenCreate && <button onClick={onOpenCreate} className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Tambah proyek</button>}
        </div>
      </div>
      {tenants.length === 0 ? (
        <p className="mt-6 text-foreground-muted">Belum ada proyek. Tambahkan situs untuk mulai menerima telemetri.</p>
      ) : (
        <>
          <label className="my-4 block max-w-md text-sm">
            Cari proyek
            <input type="search" value={query} onChange={event => onQueryChange(event.target.value)}
              className="mt-2 min-h-12 w-full rounded-md border border-border-strong bg-surface-subtle px-3 focus-visible:outline-focus"
              placeholder="Nama atau domain" />
          </label>
          <p role="status" className="mb-3 text-sm text-foreground-muted">
            {results.length ? `${results.length} dari ${tenants.length} proyek` : 'Proyek tidak ditemukan. Coba nama atau domain lain.'}
          </p>
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {results.map(tenant => {
              const isSelected = tenant.id === selectedID;
              return (
                <li key={tenant.id}>
                  <button
                    aria-current={isSelected ? 'true' : undefined}
                    onClick={() => onSelectTenant(tenant)}
                    className={`flex min-h-12 w-full flex-wrap items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${isSelected ? 'border-l-2 border-accent bg-surface-subtle' : ''}`}
                  >
                    <TenantAvatar id={tenant.id} name={tenant.name} logoPath={tenant.logo_path} useFavicon={tenant.use_favicon} accent={tenant.accent} />
                    <span className="min-w-0 flex-1 break-words">
                      <strong className="block">{tenant.name}</strong>
                      <span className="text-sm text-foreground-muted">{tenant.url}</span>
                    </span>
                    <span className="text-sm text-foreground-muted">{siteHealthLabel[tenant.status]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
