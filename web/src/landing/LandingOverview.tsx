import { type ReactNode, useState } from 'react';
import { useAnimate, useReducedMotion } from 'framer-motion';
import { Activity, ArrowRight, Box, Code2, Plus, Radio } from 'lucide-react';
import { LandingButton, landingButton, landingEase, landingSecondary } from './LandingButton';

export const landingContainer = 'mx-auto w-full max-w-[1440px] px-4 sm:px-7 lg:px-10 xl:px-14';
const sectionSpacing = 'border-t border-border py-10 sm:py-14 lg:py-16';
const headingStyle = 'text-2xl font-bold leading-tight tracking-tight sm:text-3xl';
const panelStyle = 'min-w-0 rounded-lg border border-border bg-surface';
const monoLabel = 'font-mono text-xs uppercase tracking-wide text-foreground-muted';

const steps = [
  { icon: Plus, title: 'Tambahkan proyek', body: 'Masukkan nama dan URL situs yang ingin dipantau.' },
  { icon: Code2, title: 'Pasang tracker', body: 'Salin cuplikan kode sesuai framework situsmu.' },
  { icon: Radio, title: 'Lihat trafik masuk', body: 'Buka situsmu untuk mengirim event pertama ke kanvas.' },
];

const eventStages = [
  { title: 'Situs', action: 'Mengirim event' },
  { title: 'Hub telemetri', action: 'Menerima event' },
  { title: 'Kanvas', action: 'Menampilkan aktivitas' },
];

const trafficRanges = {
  '24h': { label: '24 jam', start: '00.00', end: '23.59', visits: [14, 20, 18, 35, 47, 36, 55, 39] },
  '7d': { label: '7 hari', start: 'Hari 1', end: 'Hari 7', visits: [92, 110, 135, 121, 164, 148, 172] },
};

const questions = [
  { title: 'Apakah demo memerlukan akun?', body: 'Demo dapat dibuka tanpa akun dan menggunakan data simulasi.' },
  { title: 'Apakah tracker memakai cookie?', body: 'Tracker mencatat kunjungan dan pengunjung aktif tanpa cookie analitik.' },
  { title: 'Apakah saya harus memakai WebGL?', body: 'DioramaOps menyediakan daftar 2D untuk melihat proyek dan membuka analitik saat WebGL tidak tersedia.' },
];

function EventSimulation() {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState<'idle' | 'playing' | 'complete'>('idle');
  const [scope, animate] = useAnimate<HTMLSpanElement>();

  async function play() {
    if (stage === 'playing') return;
    if (!reducedMotion) setStage('playing');

    await animate(
      scope.current,
      { left: reducedMotion ? '100%' : ['0%', '100%'] },
      { duration: reducedMotion ? 0 : 1.2, ease: landingEase },
    );
    setStage('complete');
  }

  return (
    <div className="min-w-0 p-4 sm:p-6">
      <p className={monoLabel}>Simulasi event</p>
      <div className="relative mt-12 pt-5 text-center sm:mt-14">
        <div className="absolute inset-x-[16.6667%] top-0 h-px bg-border-strong" aria-hidden="true">
          <span className="absolute left-0 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border-strong" />
          <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border-strong" />
          <span className="absolute left-full top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border-strong" />
          <span ref={scope} className="absolute left-0 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
        </div>
        <ol className="grid grid-cols-3">
          {eventStages.map(({ title, action }) => (
            <li key={title} className="text-xs font-semibold sm:text-sm">
              {title}
              <span className="sr-only sm:not-sr-only sm:mt-1.5 sm:block sm:text-xs sm:font-normal sm:text-foreground-muted">
                {action}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-7 flex flex-col sm:flex-row sm:items-center sm:gap-4">
        <LandingButton onClick={play} aria-disabled={stage === 'playing'} className="shrink-0">
          {stage === 'complete' ? 'Putar ulang' : 'Putar simulasi'}
        </LandingButton>
        <p className="text-xs leading-relaxed text-foreground-muted max-sm:[&:not(:empty)]:mt-2" role="status">
          {stage === 'playing' && 'Event sedang dikirim…'}
          {stage === 'complete' && 'Event tiba di kanvas.'}
        </p>
      </div>
    </div>
  );
}

function TrafficPreview() {
  const [range, setRange] = useState<keyof typeof trafficRanges>('24h');
  const { label, visits, start, end } = trafficRanges[range];
  const peak = Math.max(...visits);
  const total = visits.reduce((sum, value) => sum + value, 0);

  return (
    <div className="min-w-0 p-4 sm:p-6">
      <p className={monoLabel}>Data simulasi</p>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-2 sm:gap-4">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-[2rem] font-bold leading-none tabular-nums sm:text-[2.5rem]">{total}</p>
          <p className="mt-2 text-xs text-foreground-muted">
            Kunjungan halaman<span className="sr-only"> dalam {label}</span>
          </p>
        </div>
        <div role="group" aria-label="Rentang analitik" className="flex gap-1">
          {(['24h', '7d'] as const).map((option) => (
            <LandingButton
              key={option}
              aria-pressed={option === range}
              onClick={() => setRange(option)}
              className="!min-h-11 !px-2.5 aria-pressed:border-accent aria-pressed:bg-selected aria-pressed:text-accent sm:!px-3"
            >
              {trafficRanges[option].label}
            </LandingButton>
          ))}
        </div>
      </div>
      <div
        className="mt-4 flex h-24 items-end gap-2 border-b border-border sm:h-32 sm:gap-3"
        role="img"
        aria-label={`Kunjungan per interval selama ${label}: ${visits.join(', ')}.`}
      >
        {visits.map((value, index) => (
          <span
            key={index}
            className={`flex-1 rounded-t-sm ${value === peak ? 'bg-accent' : 'bg-accent/55'}`}
            style={{ height: `${(value / peak) * 100}%` }}
            aria-hidden="true"
          />
        ))}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-foreground-muted" aria-hidden="true">
        <span>{start}</span>
        <span>{end}</span>
      </div>
    </div>
  );
}

interface LandingOverviewProps {
  preview: ReactNode;
  primaryLabel: string;
  onPrimary: () => void;
  onDemo: () => void;
  onSelfHostGuide: () => void;
}

export function LandingOverview({
  preview, primaryLabel, onPrimary, onDemo, onSelfHostGuide,
}: LandingOverviewProps) {
  return (
    <main className={landingContainer}>
      <section aria-labelledby="landing-title" className="grid items-center gap-7 pb-10 pt-9 sm:gap-10 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:py-16">
        <div>
          <h1 id="landing-title" tabIndex={-1} className="max-w-[12ch] text-balance text-[clamp(2.25rem,6vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.055em] outline-none">
            Lihat trafik web jadi diorama.
          </h1>
          <p className="mt-4 max-w-[34ch] text-base leading-relaxed text-foreground-muted sm:mt-5 sm:text-lg">
            Pantau pengunjung aktif dan status uptime proyekmu dalam satu kanvas 3D.
          </p>
          <div className="mt-6 grid gap-2 min-[410px]:flex min-[410px]:flex-wrap lg:mt-8">
            <LandingButton primary onClick={onPrimary}>{primaryLabel}</LandingButton>
            <LandingButton onClick={onDemo} className="gap-2">
              Jelajahi demo <ArrowRight size={16} aria-hidden="true" />
            </LandingButton>
          </div>
        </div>

        <figure className="min-w-0 overflow-hidden rounded-lg border border-border bg-viewport">
          <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-surface px-4 py-3 sm:px-5">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Box size={17} className="text-accent" aria-hidden="true" /> Pratinjau kanvas
            </span>
            <span className={monoLabel}>Data simulasi</span>
          </figcaption>
          <div className="relative aspect-[4/3] min-h-52 sm:aspect-[16/10] lg:max-h-[30rem]">
            {preview}
          </div>
          <ul aria-label="Contoh proyek" className="grid grid-cols-[1.25fr_1fr_.65fr] divide-x divide-border border-t border-border bg-surface">
            {['Dokumentasi', 'Web utama', 'API'].map((name) => (
              <li key={name} className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2.5 py-2.5 text-xs font-medium sm:px-5 sm:py-3 sm:text-sm">
                {name}
              </li>
            ))}
          </ul>
        </figure>
      </section>

      <section id="cara-kerja" aria-labelledby="setup-title" className={sectionSpacing}>
        <h2 id="setup-title" className={headingStyle}>Dari situs ke kanvas</h2>
        <ol className="mt-5 grid divide-y divide-border rounded-lg border border-border bg-surface-subtle sm:mt-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {steps.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex items-start gap-3 p-4 sm:flex-col sm:gap-4 lg:p-6">
              <Icon size={21} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="fitur" aria-labelledby="features-title" className={sectionSpacing}>
        <h2 id="features-title" className={headingStyle}>Trafik langsung dan riwayat kunjungan</h2>
        <div className="mt-5 grid gap-4 sm:mt-6 md:grid-cols-2 lg:gap-6">
          <article className={`${panelStyle} flex flex-col`}>
            <div className="border-b border-border px-4 py-5 sm:px-6">
              <h3 className="flex items-center gap-2 font-semibold"><Radio size={18} className="text-accent" aria-hidden="true" /> Aktivitas langsung</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                Setiap kunjungan muncul di stasiun proyek pada kanvas 3D. Beralih ke daftar 2D untuk mencari proyek dan membuka detailnya.
              </p>
            </div>
            <div className="my-auto"><EventSimulation /></div>
          </article>
          <article className={panelStyle}>
            <div className="border-b border-border px-4 py-5 sm:px-6">
              <h3 className="flex items-center gap-2 font-semibold"><Activity size={18} className="text-accent" aria-hidden="true" /> Analitik proyek</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                Bandingkan kunjungan dalam 24 jam atau 7 hari. Buka analitik untuk melihat sesi, halaman teratas, dan sumber rujukan.
              </p>
            </div>
            <TrafficPreview />
          </article>
        </div>
      </section>

      <section aria-labelledby="deployment-title" className={sectionSpacing}>
        <h2 id="deployment-title" className={headingStyle}>Cloud atau Self-Hosted</h2>
        <div className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-2 lg:gap-6">
          <article className={`${panelStyle} flex flex-col items-start p-4 sm:p-6`}>
            <h3 className="text-xl font-semibold">Cloud</h3>
            <p className="mb-5 mt-2 max-w-lg text-sm leading-relaxed text-foreground-muted">
              Masuk dengan Google. Paket Gratis memantau hingga dua proyek dalam satu workspace.
            </p>
            <a
              href="https://diorama-ops.engineroom.my.id/"
              className={`${landingButton} ${landingSecondary} mt-auto w-full sm:w-auto`}
            >
              Buka DioramaOps Cloud
            </a>
          </article>
          <article className={`${panelStyle} flex flex-col items-start p-4 sm:p-6`}>
            <h3 className="text-xl font-semibold">Self-Hosted</h3>
            <p className="mb-5 mt-2 max-w-lg text-sm leading-relaxed text-foreground-muted">
              Kelola server dan data sendiri. Setiap instance memantau satu proyek.
            </p>
            <LandingButton onClick={onSelfHostGuide} className="mt-auto w-full sm:w-auto">
              Buka panduan self-hosting
            </LandingButton>
          </article>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className={`${sectionSpacing} grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12`}>
        <h2 id="faq-title" className={headingStyle}>Pertanyaan umum</h2>
        <div className="divide-y divide-border rounded-lg border border-border bg-surface-subtle">
          {questions.map(({ title, body }) => (
            <details key={title} className="group">
              <summary className="flex min-h-[3.25rem] cursor-pointer list-none items-center justify-between gap-3 rounded-md px-4 py-2.5 text-sm font-semibold hover:bg-surface [&::-webkit-details-marker]:hidden">
                {title}
                <Plus size={17} aria-hidden="true" className="shrink-0 text-accent group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl px-4 pb-4 text-sm leading-relaxed text-foreground-muted">{body}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
