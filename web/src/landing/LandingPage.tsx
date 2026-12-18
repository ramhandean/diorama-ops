import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Box, Menu, X } from 'lucide-react';
import { Logo } from '../components/Logo';
import { LandingButton, landingFocus } from './LandingButton';
import { LandingOverview, landingContainer } from './LandingOverview';
import { type ShowcaseStage } from './LandingDioramaCanvas';
import { SelfHostGuide } from './SelfHostGuide';
import { CanvasErrorBoundary } from '../scene/CanvasErrorBoundary';

const LandingDioramaCanvas = React.lazy(() =>
  import('./LandingDioramaCanvas').then((m) => ({ default: m.LandingDioramaCanvas }))
);

interface LandingPageProps {
  onEnterApp: () => void;
  publicPage?: string;
  webGLSupported?: boolean;
}

const DEMO_STAGES: Array<{ id: ShowcaseStage; label: string; title: string; body: string }> = [
  {
    id: 'overview',
    label: 'Ikhtisar',
    title: 'Ikhtisar',
    body: 'Pantau semua stasiun proyek dan jalur kunjungan secara bersamaan di satu platform isometrik.',
  },
  {
    id: 'visitors',
    label: 'Trafik',
    title: 'Trafik',
    body: 'Penanda pengunjung bergerak dari portal pusat menuju stasiun tujuan setiap kali halaman dibuka.',
  },
  {
    id: 'uptime',
    label: 'Uptime',
    title: 'Uptime',
    body: 'API disimulasikan sedang terganggu. Status kesehatan situs terbaca pada pelat depan setiap stasiun.',
  },
  {
    id: 'instructions',
    label: 'Prompt AI',
    title: 'Prompt AI',
    body: 'Salin instruksi integrasi tracker siap pakai untuk dibagikan ke asisten coding saat memasang skrip di repo.',
  },
];

const LANDING_LINKS = [
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#fitur', label: 'Fitur' },
  { href: '#faq', label: 'FAQ' },
];

const OPEN_SOURCE_URL = 'https://github.com/ramhandean/diorama-ops';

function DioramaPoster() {
  return (
    <img
      src="/landing-diorama.webp"
      alt="Diorama simulasi dengan tiga stasiun proyek"
      className="absolute inset-[5%] size-[90%] object-contain"
      width={960}
      height={587}
    />
  );
}

function DioramaPreview({ stage, webGLSupported, interactive = false }: {
  stage: ShowcaseStage;
  webGLSupported: boolean;
  interactive?: boolean;
}) {
  const [hasFrame, setHasFrame] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const showCanvas = webGLSupported && !contextLost;

  return (
    <>
      {showCanvas && (
        <div className={`absolute inset-0 ${hasFrame ? '' : 'opacity-0'}`}>
          <CanvasErrorBoundary onUnavailable={() => setContextLost(true)}>
            <React.Suspense fallback={null}>
              <LandingDioramaCanvas
                stage={stage}
                interactive={interactive}
                onReady={() => setHasFrame(true)}
                onUnavailable={() => setContextLost(true)}
              />
            </React.Suspense>
          </CanvasErrorBoundary>
        </div>
      )}
      {(!showCanvas || !hasFrame) && <DioramaPoster />}
      {!showCanvas && interactive && (
        <p className="absolute inset-x-0 bottom-0 border-t border-border bg-surface-subtle px-4 py-2 text-xs text-foreground-muted">
          WebGL tidak tersedia. Pratinjau statis ditampilkan.
        </p>
      )}
    </>
  );
}

const DEMO_PROMPT = `Pasang skrip telemetri DioramaOps ke aplikasi web ini:
<script defer src="${window.location.origin}/m.js" data-key="CONTOH_SITE_KEY"></script>`;

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  publicPage = '/',
  webGLSupported = true,
}) => {
  const [selfHostGuideOpen, setSelfHostGuideOpen] = useState(publicPage === '/self-hosting');
  const [demoOpen, setDemoOpen] = useState(publicPage === '/demo');
  const [showcaseStage, setShowcaseStage] = useState<ShowcaseStage>('overview');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const focusAfterViewChange = useRef(false);

  useEffect(() => {
    if (focusAfterViewChange.current) {
      focusAfterViewChange.current = false;
      document.getElementById(demoOpen ? 'demo-title' : 'landing-title')?.focus();
    }
  }, [demoOpen]);

  const changeDemoView = (open: boolean) => {
    focusAfterViewChange.current = true;
    setMobileMenuOpen(false);
    setDemoOpen(open);
  };

  useEffect(() => {
    if (publicPage === '/demo') setDemoOpen(true);
    if (publicPage === '/self-hosting') setSelfHostGuideOpen(true);
  }, [publicPage]);

  const primaryLabel = 'Buka kanvas';

  const activeStage = DEMO_STAGES.find((s) => s.id === showcaseStage) ?? DEMO_STAGES[0];

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_PROMPT);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground" lang="id">
      <header className="relative border-b border-border">
        <div className={`${landingContainer} flex min-h-16 items-center justify-between gap-3 lg:min-h-[4.5rem]`}>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Logo size={26} glow={false} />
            <span className="font-semibold tracking-tight sm:text-lg">DioramaOps</span>
            <span className="font-mono text-[10px] uppercase tracking-wide text-foreground-muted sm:text-xs">
              Self-Hosted
            </span>
          </div>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-3 lg:flex">
            {!demoOpen && LANDING_LINKS.map(({ href, label }) => (
              <a key={href} href={href} className={`${landingFocus} inline-flex min-h-11 items-center rounded px-3 text-sm text-foreground-muted hover:text-foreground`}>
                {label}
              </a>
            ))}
            <a
              href={OPEN_SOURCE_URL}
              target="_blank"
              rel="noreferrer"
              className={`${landingFocus} inline-flex min-h-11 items-center whitespace-nowrap rounded px-3 text-sm text-foreground-muted hover:text-foreground`}
            >
              Open source
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`${landingFocus} flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle hover:bg-surface active:bg-background lg:hidden`}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? 'landing-mobile-nav' : undefined}
          >
            {mobileMenuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            id="landing-mobile-nav"
            aria-label="Navigasi utama"
            className="absolute inset-x-0 top-full z-30 grid gap-1 border-b border-border bg-surface p-4 lg:hidden"
          >
            {!demoOpen && LANDING_LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={`${landingFocus} flex min-h-11 items-center rounded px-3 text-sm hover:bg-surface-subtle`}
              >
                {label}
              </a>
            ))}
            <a
              href={OPEN_SOURCE_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className={`${landingFocus} flex min-h-11 items-center rounded px-3 text-sm hover:bg-surface-subtle`}
            >
              Open source
            </a>
          </nav>
        )}
      </header>

      {demoOpen ? (
        <main className={`${landingContainer} flex-1 py-6 sm:py-10`}>
          <LandingButton onClick={() => changeDemoView(false)} className="mb-4 gap-2">
            <ArrowLeft size={16} aria-hidden="true" /> Kembali ke beranda
          </LandingButton>
          <h1 id="demo-title" tabIndex={-1} className="mb-5 text-3xl font-bold tracking-tight outline-none sm:mb-7 sm:text-4xl">Demo DioramaOps</h1>

          <div className="grid items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)] lg:gap-6">
            <figure className="min-w-0 overflow-hidden rounded-lg border border-border bg-viewport">
              <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-surface px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-semibold"><Box size={17} className="text-accent" aria-hidden="true" /> Kanvas 3D</span>
                <span className="font-mono text-xs uppercase text-foreground-muted">Data simulasi</span>
              </figcaption>
              <div className="relative aspect-[4/3] min-h-56 sm:aspect-[16/10] lg:max-h-[32rem]">
                <DioramaPreview stage={showcaseStage} webGLSupported={webGLSupported} interactive />
              </div>
            </figure>

            <section aria-label="Kontrol demo" className="min-w-0 rounded-lg border border-border bg-surface">
              <div className="grid grid-cols-2 gap-2 border-b border-border p-3" role="group" aria-label="Tahap demo">
                {DEMO_STAGES.map((stage) => (
                  <LandingButton
                    key={stage.id}
                    aria-pressed={showcaseStage === stage.id}
                    onClick={() => setShowcaseStage(stage.id)}
                    className="!px-2 aria-pressed:border-accent aria-pressed:bg-selected aria-pressed:text-accent"
                  >
                    {stage.label}
                  </LandingButton>
                ))}
              </div>
              <div className="p-4 sm:p-5">
                <div aria-live="polite">
                  <h2 className="text-lg font-semibold text-foreground">{activeStage.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{activeStage.body}</p>
                </div>

                {showcaseStage === 'instructions' && (
                  <div className="mt-4 rounded-md border border-border bg-surface-subtle p-3">
                    <pre className="whitespace-pre-wrap break-all font-mono text-xs text-foreground">
                      {DEMO_PROMPT}
                    </pre>
                    <LandingButton onClick={handleCopyPrompt} className="mt-3">
                      Salin instruksi
                    </LandingButton>
                    <p role="status" className="mt-2 text-xs text-foreground-muted empty:hidden">
                      {copyStatus === 'copied' && 'Instruksi tersalin.'}
                      {copyStatus === 'error' && 'Gagal menyalin. Pilih dan salin instruksi secara manual.'}
                    </p>
                  </div>
                )}
                <LandingButton primary onClick={onEnterApp} className="mt-6 w-full">{primaryLabel}</LandingButton>
              </div>
            </section>
          </div>
        </main>
      ) : (
        <LandingOverview
          preview={<DioramaPreview stage="overview" webGLSupported={webGLSupported} />}
          primaryLabel={primaryLabel}
          onPrimary={onEnterApp}
          onDemo={() => changeDemoView(true)}
          onSelfHostGuide={() => setSelfHostGuideOpen(true)}
        />
      )}

      <footer className="border-t border-border">
        <div className={`${landingContainer} flex flex-wrap items-center gap-x-5 gap-y-2 py-6 text-sm text-foreground-muted`}>
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Logo size={18} glow={false} />
            <span>DioramaOps</span>
          </div>
          <p>Pelacakan trafik tanpa cookie analitik.</p>
        </div>
      </footer>

      <SelfHostGuide
        isOpen={selfHostGuideOpen}
        onClose={() => setSelfHostGuideOpen(false)}
        onOpenApp={onEnterApp}
      />
    </div>
  );
};
