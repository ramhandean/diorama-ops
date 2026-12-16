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
      <div className="w-full h-[100dvh] overflow-y-auto bg-background">
        <Suspense fallback={null}>
          <LandingPage
            onEnterApp={() => {
              window.history.replaceState(null, '', '/');
              setViewMode(canvasMode);
            }}
            publicPage={window.location.pathname}
            webGLSupported={webGLSupported}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[100dvh] flex flex-col bg-[#131619] text-foreground select-none overflow-hidden font-sans">
      <header className="relative z-20 flex shrink-0 items-center justify-between px-4 py-2.5 bg-[#131619] border-b border-[#394246]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setMobileMenuOpen(false); setViewMode('landing'); }}
            className="flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
            aria-label="Kembali ke Beranda"
          >
            <Logo size={24} glow={false} />
            <span className="text-sm font-semibold tracking-tight text-[#F1F4EF]">DioramaOps</span>
          </button>
          <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-[#A5B0AC]">
            SELF-HOSTED
          </span>
        </div>

        {/* Desktop Toolbar (md and above) */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setViewMode(canvasMode)}
            className={`min-h-10 px-3 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
              viewMode === '3d' || viewMode === '2d'
                ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                : 'border-[#394246] bg-[#1B2023] text-[#F1F4EF] hover:bg-[#161A1C]'
            }`}
          >
            Kanvas
          </button>

          <button
            onClick={() => {
              setAdminCreateOpen(false);
              setViewMode(viewMode === 'admin' ? canvasMode : 'admin');
            }}
            className={`min-h-10 px-3 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
              viewMode === 'admin'
                ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                : 'border-[#394246] bg-[#1B2023] text-[#F1F4EF] hover:bg-[#161A1C]'
            }`}
            aria-label="Proyek"
          >
            Proyek
          </button>

          <button
            onClick={() => setAnalyticsOpen(true)}
            className="min-h-10 px-3 rounded-md border border-[#394246] bg-[#1B2023] hover:bg-[#161A1C] text-xs font-medium text-[#F1F4EF] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
            aria-label="Buka Analitik"
          >
            Analitik
          </button>

        </div>

        {/* Mobile Toolbar (< md) */}
        <div className="flex md:hidden items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 min-h-11 rounded-md bg-[#1B2023] border border-[#394246] text-xs text-[#F1F4EF]">
            <Users className="w-3.5 h-3.5 text-[#D9F485]" />
            <span className="font-semibold text-[11px]">{totalActiveVisitors}</span>
          </div>


          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-11 min-w-11 rounded-md bg-[#1B2023] hover:bg-[#161A1C] border border-[#394246] text-[#F1F4EF] flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 z-30 bg-[#1B2023] border-b border-[#394246] p-4 space-y-2.5 shadow-2xl">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setViewMode(canvasMode);
            }}
            className={`w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
              viewMode === '3d' || viewMode === '2d'
                ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                : 'bg-[#161A1C] hover:bg-[#131619] border-[#394246] text-[#F1F4EF]'
            }`}
          >
            <span>Kanvas</span>
            <span className="text-[10px] font-mono text-[#A5B0AC]">{viewMode === '2d' ? '2D' : '3D'}</span>
          </button>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setAdminCreateOpen(false);
              setViewMode(viewMode === 'admin' ? canvasMode : 'admin');
            }}
            className={`w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md border text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
              viewMode === 'admin'
                ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                : 'bg-[#161A1C] hover:bg-[#131619] border-[#394246] text-[#F1F4EF]'
            }`}
          >
            <span>Proyek</span>
            <span className="text-[10px] font-mono text-[#A5B0AC]">Kelola Proyek</span>
          </button>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setAnalyticsOpen(true);
            }}
            className="w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md bg-[#161A1C] hover:bg-[#131619] border border-[#394246] text-xs text-[#F1F4EF] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
          >
            <span>Analitik</span>
            <span className="text-[10px] font-mono text-[#A5B0AC]">Trafik & Uptime</span>
          </button>

          {canvasMode === '3d' && viewMode !== 'admin' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setViewMode('3d');
                }}
                className={`min-h-12 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
                  viewMode === '3d'
                    ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                    : 'bg-[#161A1C] text-[#A5B0AC] border-[#394246]'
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
                className={`min-h-12 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors border focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
                  viewMode === '2d'
                    ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                    : 'bg-[#161A1C] text-[#A5B0AC] border-[#394246]'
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
            className="w-full min-h-12 flex items-center justify-between px-3.5 py-2.5 rounded-md bg-[#161A1C] hover:bg-[#131619] border border-[#394246] text-xs text-[#F1F4EF] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
          >
            <div className="flex items-center gap-2.5">
              <Home className="w-4 h-4 text-[#A5B0AC]" />
              <span>Beranda</span>
            </div>
          </button>


          <div className="pt-1 flex items-center justify-between text-[11px] text-[#A5B0AC] px-1">
            <span>Status Hub:</span>
            <div className="flex items-center gap-1.5 font-mono">
              <span className={`w-2 h-2 rounded-full ${connected ? 'bg-[#A9D8AB]' : 'bg-[#FFD58A]'}`} />
              <span>{hubLabel}</span>
            </div>
          </div>
        </div>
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
              {loadState === 'error' && <button className="min-h-12 rounded-md border border-[#687671]" onClick={() => void refetch()}>Coba lagi</button>}
            </div>
          ) : viewMode === '3d' && canvasMode === '3d' ? (
            <>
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
            </>
          ) : (
            <Fallback2D
              tenants={tenants}
              query={projectQuery}
              selectedID={focusedID}
              onQueryChange={setProjectQuery}
              onSelectTenant={tenant => { setFocusedID(tenant.id); setSelectedTenant(tenant); }}
              onOpenCreate={openCreateProject}
            />
          )}
        </Suspense>
      </main>

      {hadConnection && !connected && viewMode !== 'admin' && (
        <p role="status" className="pointer-events-none absolute bottom-10 right-4 z-20 rounded-md border border-[#687671] bg-[#1B2023] px-3 py-2 text-sm text-[#FFD58A]">Hub terputus. Menampilkan data terakhir.</p>
      )}

      {/* Footer Privacy Note */}
      <footer className="absolute bottom-3 left-4 z-10 flex items-center space-x-2 text-[11px] text-foreground-dim pointer-events-none">
        <ShieldCheck className="w-3.5 h-3.5 text-accent" />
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
