import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from '../components/Logo';
import { LandingButton, landingFocus } from './LandingButton';
import { LandingOverview, landingContainer } from './LandingOverview';
import { type ShowcaseStage } from './LandingDioramaCanvas';
import { SelfHostGuide } from './SelfHostGuide';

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
    body: 'Status kesehatan situs (beroperasi, terganggu, tidak beroperasi) terbaca langsung pada pelat depan stasiun.',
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
          <React.Suspense fallback={null}>
            <LandingDioramaCanvas
              stage={stage}
              interactive={interactive}
              onReady={() => setHasFrame(true)}
              onUnavailable={() => setContextLost(true)}
            />
          </React.Suspense>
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
  const [copiedPrompt, setCopiedPrompt] = useState(false);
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
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Clipboard blocked by browser policy
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground" lang="id">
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
        <main className={`${landingContainer} py-8`}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 id="demo-title" tabIndex={-1} className="text-2xl font-bold outline-none sm:text-3xl">Demo DioramaOps</h1>
              <p className="mt-1 text-sm text-[#A5B0AC]">Jelajahi stasiun telemetri dengan data simulasi.</p>
            </div>
            <LandingButton onClick={() => changeDemoView(false)}>Kembali</LandingButton>
          </div>

          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Tahap demo">
            {DEMO_STAGES.map((stage) => (
              <button
                key={stage.id}
                role="tab"
                aria-selected={showcaseStage === stage.id}
                onClick={() => setShowcaseStage(stage.id)}
                className={`min-h-12 rounded-md border px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
                  showcaseStage === stage.id
                    ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                    : 'border-[#394246] bg-[#1B2023] text-[#A5B0AC] hover:text-[#F1F4EF]'
                }`}
              >
                {stage.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
            <div className="relative h-[min(54dvh,32rem)] min-h-72 overflow-hidden rounded-lg border border-[#394246] bg-[#161A1C]">
              <span className="pointer-events-none absolute left-4 top-3 z-10 font-mono text-[11px] uppercase tracking-wider text-[#A5B0AC]">
                DATA SIMULASI
              </span>
              <DioramaPreview stage={showcaseStage} webGLSupported={webGLSupported} interactive />
            </div>

            <aside className="flex flex-col justify-between rounded-lg border border-[#394246] bg-[#1B2023] p-5">
              <div>
                <h2 className="text-lg font-semibold text-[#F1F4EF]">{activeStage.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#A5B0AC]">{activeStage.body}</p>

                {showcaseStage === 'instructions' && (
                  <div className="mt-4 rounded-md border border-[#394246] bg-[#161A1C] p-3">
                    <pre className="overflow-x-auto font-mono text-xs text-[#F1F4EF] whitespace-pre-wrap break-all">
                      {DEMO_PROMPT}
                    </pre>
                    <button
                      onClick={handleCopyPrompt}
                      className="mt-3 min-h-10 rounded border border-[#687671] px-3 text-xs font-medium text-[#F1F4EF] hover:bg-[#1B2023] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
                    >
                      {copiedPrompt ? 'Tersalin' : 'Salin instruksi'}
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={onEnterApp}
                className="mt-6 min-h-12 w-full rounded-md bg-[#D9F485] px-4 text-sm font-semibold text-[#1B230C] hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
              >
                {primaryLabel}
              </button>
            </aside>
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
