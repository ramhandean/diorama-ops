import { useState, useMemo, useEffect, Suspense, lazy } from 'react';
import { Box, Layers, ShieldCheck, Users, Radio, Home, Menu, X } from 'lucide-react';
import { useDioramaSocket } from './hooks/useDioramaSocket';
import { Logo } from './components/Logo';
import { EmptyCanvasOverlay } from './scene/EmptyCanvasOverlay';

const LandingPage = lazy(() => import('./landing/LandingPage').then(m => ({ default: m.LandingPage })));
const Scene3DCanvas = lazy(() => import('./scene/Scene3DCanvas'));
const Fallback2D = lazy(() => import('./fallback2d/Fallback2D').then(m => ({ default: m.Fallback2D })));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AnalyticsDrawer = lazy(() => import('./hud/AnalyticsDrawer').then(m => ({ default: m.AnalyticsDrawer })));
const TenantDetailModal = lazy(() => import('./hud/TenantDetailModal').then(m => ({ default: m.TenantDetailModal })));

function checkWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGL2RenderingContext && canvas.getContext('webgl2')
    );
  } catch {
    return false;
  }
}

export default function App() {
  const [adminCreateOpen, setAdminCreateOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [webGLSupported] = useState(checkWebGL);
  const [webGLFailed, setWebGLFailed] = useState(false);
  const canvasMode = webGLSupported && !webGLFailed ? '3d' : '2d';
  const [viewMode, setViewMode] = useState<'landing' | '3d' | '2d' | 'admin'>(() => {
    if (window.location.pathname.startsWith('/admin') || window.location.hash === '#admin') {
      return 'admin';
    }
    return ['/demo', '/self-hosting'].includes(window.location.pathname) ? 'landing' : canvasMode;
  });

  const [focusedID, setFocusedID] = useState<string>();
  const [projectQuery, setProjectQuery] = useState('');
  const { tenants, avatars, connected, loadState, selectedTenant: selection, setSelectedTenant, refetch } =
    useDioramaSocket();
  const selectedTenant = selection && tenants.find(tenant => tenant.id === selection.id);
  const [hadConnection, setHadConnection] = useState(false);
  useEffect(() => { if (connected) setHadConnection(true); }, [connected]);
  const openCreateProject = () => {
    setAdminCreateOpen(true);
    setViewMode('admin');
  };
  const hubLabel = connected ? 'Tersambung' : hadConnection ? 'Hub terputus' : 'Menyambung…';

  const [analyticsOpen, setAnalyticsOpen] = useState<boolean>(false);

  const totalActiveVisitors = useMemo(() => {
    return tenants.reduce((acc, t) => acc + t.active, 0);
  }, [tenants]);

  if (viewMode === 'landing') {
    return (
      <div className="w-full min-h-dvh bg-background">
        <Suspense fallback={null}>
          <LandingPage
            onEnterApp={() => {
              window.history.replaceState(null, '', '/');
              setViewMode(canvasMode);
            }}
            publicPage={window.location.pathname}
            webGLSupported={canvasMode === '3d'}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[100dvh] flex flex-col bg-background text-foreground select-none overflow-hidden font-sans">
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-3 py-2 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setMobileMenuOpen(false); setViewMode('landing'); }}
            className="flex min-h-11 items-center gap-1.5 rounded-md sm:gap-2.5"
            aria-label="Kembali ke Beranda"
          >
            <Logo size={24} glow={false} />
            <span className="text-sm font-semibold tracking-tight text-foreground">DioramaOps</span>
          </button>
          <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
            SELF-HOSTED
          </span>
        </div>

        {/* Desktop Toolbar (md and above) */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setViewMode(canvasMode)}
            className={`min-h-11 px-3 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
              viewMode === '3d' || viewMode === '2d'
                ? 'border-accent bg-surface-subtle text-accent'
                : 'border-border bg-surface text-foreground hover:bg-surface-subtle'
            }`}
          >
            Kanvas
          </button>

          <button
            onClick={() => {
              setAdminCreateOpen(false);
              setViewMode(viewMode === 'admin' ? canvasMode : 'admin');
            }}
            className={`min-h-11 px-3 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
              viewMode === 'admin'
                ? 'border-accent bg-surface-subtle text-accent'
                : 'border-border bg-surface text-foreground hover:bg-surface-subtle'
            }`}
            aria-label="Proyek"
          >
            Proyek
          </button>

          <button
            onClick={() => setAnalyticsOpen(true)}
            className="min-h-11 px-3 rounded-md border border-border bg-surface hover:bg-surface-subtle text-xs font-medium text-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            aria-label="Buka Analitik"
          >
            Analitik
          </button>

        </div>

        {/* Mobile Toolbar (< md) */}
        <div className="flex md:hidden items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 min-h-11 rounded-md bg-surface border border-border text-xs text-foreground">
            <Users className="w-3.5 h-3.5 text-accent" />
            <span className="font-semibold text-[11px]">{totalActiveVisitors}</span>
          </div>


          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-11 min-w-11 rounded-md bg-surface hover:bg-surface-subtle border border-border text-foreground flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? 'workspace-mobile-nav' : undefined}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav id="workspace-mobile-nav" aria-label="Navigasi kanvas" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] space-y-2 overflow-y-auto border-b border-border bg-surface p-4 md:hidden">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setViewMode(canvasMode);
              }}
              className={`w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
                viewMode === '3d' || viewMode === '2d'
                  ? 'border-accent bg-surface-subtle text-accent'
                  : 'bg-surface-subtle hover:bg-background border-border text-foreground'
              }`}
            >
              <span>Kanvas</span>
              <span className="text-[10px] font-mono text-foreground-muted">{canvasMode === '3d' && viewMode !== '2d' ? '3D' : '2D'}</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setAdminCreateOpen(false);
                setViewMode(viewMode === 'admin' ? canvasMode : 'admin');
              }}
              className={`w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
                viewMode === 'admin'
                  ? 'border-accent bg-surface-subtle text-accent'
                  : 'bg-surface-subtle hover:bg-background border-border text-foreground'
              }`}
            >
              <span>Proyek</span>
              <span className="text-[10px] font-mono text-foreground-muted">Kelola Proyek</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setAnalyticsOpen(true);
              }}
              className="w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md bg-surface-subtle hover:bg-background border border-border text-xs text-foreground font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span>Analitik</span>
              <span className="text-[10px] font-mono text-foreground-muted">Trafik & Uptime</span>
            </button>

            {canvasMode === '3d' && viewMode !== 'admin' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setViewMode('3d');
                  }}
                  className={`min-h-12 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors border focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
                    viewMode === '3d'
                      ? 'border-accent bg-surface-subtle text-accent'
                      : 'bg-surface-subtle text-foreground-muted border-border'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Tampilan 3D</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setViewMode('2d');
                  }}
                  className={`min-h-12 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors border focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
                    viewMode === '2d'
                      ? 'border-accent bg-surface-subtle text-accent'
                      : 'bg-surface-subtle text-foreground-muted border-border'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Tampilan 2D</span>
                </button>
              </div>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setViewMode('landing');
              }}
              className="w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md bg-surface-subtle hover:bg-background border border-border text-xs text-foreground font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              <div className="flex items-center gap-2.5">
                <Home className="w-4 h-4 text-foreground-muted" />
                <span>Beranda</span>
              </div>
            </button>


            <div className="pt-1 flex items-center justify-between text-[11px] text-foreground-muted px-1">
              <span>Status Hub:</span>
              <div className="flex items-center gap-1.5 font-mono">
                <span className={`w-2 h-2 rounded-full ${connected ? 'bg-success' : 'bg-warning'}`} />
                <span>{hubLabel}</span>
              </div>
            </div>
          </nav>
        )}
      </header>

      {hadConnection && !connected && viewMode !== 'admin' && (
        <p role="status" className="shrink-0 border-b border-border bg-surface px-4 py-2 text-xs text-warning sm:px-6">
          Hub terputus. Menampilkan data terakhir.
        </p>
      )}

      {/* Main View Area */}
      <main className="relative min-h-0 w-full flex-1">
        <Suspense
          fallback={
            <div className="w-full h-full flex flex-col items-center justify-center text-xs text-foreground-muted">
              <Box className="w-6 h-6 mb-2 text-accent animate-spin" />
              <span>Memuat antarmuka...</span>
            </div>
          }
        >
          {viewMode === 'admin' ? (
            <AdminDashboard
              onBackToScene={() => {
                setAdminCreateOpen(false);
                setViewMode(canvasMode);
              }}
              initialCreateOpen={adminCreateOpen}
              onCloseCreateModal={() => setAdminCreateOpen(false)}
              onTenantsChanged={refetch}
            />
          ) : loadState !== 'ready' && tenants.length === 0 ? (
            <div className="grid h-full place-content-center gap-3 text-center" role="status">
              {loadState === 'loading' ? 'Memuat proyek…' : 'Daftar proyek gagal dimuat.'}
              {loadState === 'error' && <button className="min-h-12 rounded-md border border-border-strong" onClick={() => void refetch()}>Coba lagi</button>}
            </div>
          ) : viewMode === '3d' && canvasMode === '3d' ? (
            <div className="flex h-full flex-col overflow-y-auto">
              <Scene3DCanvas
                tenants={tenants}
                avatars={avatars}
                selectedID={focusedID}
                onOpenCreate={openCreateProject}
                onUnavailable={() => { setWebGLFailed(true); setViewMode('2d'); }}
                onSelectTenant={tenant => { setFocusedID(tenant.id); setSelectedTenant(tenant); }}
                onSwitch2D={() => setViewMode('2d')}
                connected={connected}
              />
              {(tenants?.length ?? 0) === 0 && (
                <EmptyCanvasOverlay
                  onOpenCreate={openCreateProject}
                  onOpenProjects={() => {
                    setAdminCreateOpen(false);
                    setViewMode('admin');
                  }}
                />
              )}
            </div>
          ) : (
            <Fallback2D
              tenants={tenants}
              query={projectQuery}
              selectedID={focusedID}
              onQueryChange={setProjectQuery}
              onSelectTenant={tenant => { setFocusedID(tenant.id); setSelectedTenant(tenant); }}
              onOpenCreate={openCreateProject}
              onSwitch3D={canvasMode === '3d' ? () => setViewMode('3d') : undefined}
            />
          )}
        </Suspense>
      </main>

      {/* Footer Privacy Note */}
      <footer className="flex shrink-0 items-center gap-2 border-t border-border bg-surface-subtle px-4 py-2 text-xs text-foreground-dim sm:px-6">
        <ShieldCheck className="size-4 shrink-0 text-accent" aria-hidden="true" />
        <span>Privasi: Tanpa cookie, tanpa log IP mentah, rotasi salt harian</span>
      </footer>

      {/* Detail Modal */}
      {selectedTenant && (
        <Suspense fallback={null}>
          <TenantDetailModal
            tenant={selectedTenant}
            onClose={() => setSelectedTenant(null)}
          />
        </Suspense>
      )}

      {/* Analytics Drawer */}
      {analyticsOpen && (
        <Suspense fallback={null}>
          <AnalyticsDrawer
            isOpen={analyticsOpen}
            onClose={() => setAnalyticsOpen(false)}
            tenants={tenants}
          />
        </Suspense>
      )}

    </div>
  );
}
