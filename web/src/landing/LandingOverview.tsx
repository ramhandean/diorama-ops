import { type ReactNode, useState, useSyncExternalStore } from 'react';
import { motion, useAnimate, useReducedMotion, type Variants } from 'framer-motion';
import { Plus } from 'lucide-react';
import { LandingButton, landingButton, landingEase, landingFocus, landingSecondary } from './LandingButton';

export const landingContainer = 'mx-auto w-full max-w-[1440px] px-4 min-[380px]:px-6 lg:px-10 xl:px-14';
const twoColumns = 'grid gap-6 lg:grid-cols-[minmax(0,474fr)_minmax(0,814fr)] lg:gap-10';
const sectionSpacing = 'border-t border-border py-9 sm:py-12';
const headingStyle = 'text-[1.75rem] font-bold leading-[1.16] tracking-tight sm:text-[2.125rem]';
const bodyStyle = 'mt-4 max-w-md text-sm leading-relaxed text-foreground-muted sm:text-base';
const panelStyle = 'min-w-0 rounded-lg border border-border bg-surface';
const monoLabel = 'font-mono text-xs uppercase tracking-wide text-foreground-muted';
const revealViewport = { once: true, amount: 0.15 } as const;
const phoneQuery = '(max-width: 639px)';

const steps = [
  { title: 'Tambahkan proyek', body: 'Masukkan nama dan URL situs yang ingin dipantau.' },
  { title: 'Pasang tracker', body: 'Salin cuplikan kode sesuai framework situsmu.' },
  { title: 'Lihat trafik masuk', body: 'Buka situsmu untuk mengirim event pertama ke kanvas.' },
];

const eventStages = [
  { title: 'Situs', action: 'Mengirim event' },
  { title: 'Hub telemetri', action: 'Menerima event' },
  { title: 'Kanvas', action: 'Menampilkan aktivitas' },
];

const views = [
  { title: 'Kanvas 3D', body: 'Lihat pengunjung aktif dan status uptime langsung di stasiun proyek.' },
  { title: 'Daftar 2D', body: 'Cari proyek menurut nama, lalu buka detailnya dari daftar.' },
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

function subscribeToPhoneViewport(onChange: () => void) {
  const query = window.matchMedia(phoneQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function isPhoneViewport() {
  return window.matchMedia(phoneQuery).matches;
}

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
    <div className={`${panelStyle} p-4 pb-5 sm:p-6`}>
      <h3 className={monoLabel}>Simulasi event</h3>
      <div className="relative mt-12 pt-5 text-center sm:mt-14">
        <div className="absolute inset-x-[16.6667%] top-0 h-px bg-border-strong" aria-hidden="true">
          <span className="absolute left-0 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border-strong" />
          <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border-strong" />
          <span className="absolute left-full top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border-strong" />
          <span ref={scope} className="absolute left-0 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-landing-signal" />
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
    <div className={`${panelStyle} p-4 sm:p-6`}>
      <h3 className={monoLabel}>Data simulasi</h3>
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
              className="!min-h-11 !px-2.5 aria-pressed:border-landing-signal aria-pressed:bg-landing-selected aria-pressed:text-landing-signal sm:!px-3"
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
            className={`flex-1 rounded-t-sm ${value === peak ? 'bg-landing-signal' : 'bg-border-strong'}`}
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
  const reducedMotion = useReducedMotion();
  const phone = useSyncExternalStore(subscribeToPhoneViewport, isPhoneViewport);
  const offset = phone ? 8 : 12;
  const heroTransition = { duration: 0.8, ease: landingEase };
  const hero = {
    initial: reducedMotion ? false as const : { opacity: 0, y: offset },
    animate: { opacity: 1, y: 0 },
    transition: heroTransition,
  };
  const reveal = {
    initial: reducedMotion ? false as const : { opacity: 0, y: offset },
    whileInView: reducedMotion ? undefined : { opacity: 1, y: 0 },
    viewport: revealViewport,
    transition: { duration: 1, delay: 0.1, ease: landingEase },
  };
  const stepGroup: Variants = {
    hidden: {},
    visible: { transition: { delayChildren: 0.1, staggerChildren: phone ? 0 : 0.1 } },
  };
  const step: Variants = {
    hidden: { opacity: 0, y: offset },
    visible: { opacity: 1, y: 0, transition: { duration: 1, ease: landingEase } },
  };

  return (
    <main className={landingContainer}>
      <section aria-labelledby="landing-title" className={`${twoColumns} items-center pb-10 pt-8 sm:pb-12 sm:pt-12`}>
        <motion.div {...hero}>
          <h1 id="landing-title" tabIndex={-1} className="text-[2.125rem] font-bold leading-[1.06] tracking-[-0.045em] outline-none sm:text-5xl xl:text-[3.875rem]">
            Lihat trafik web<br />jadi diorama.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-foreground-muted sm:text-xl">
            Pantau pengunjung aktif dan status uptime proyekmu dalam satu kanvas 3D.
          </p>
          <LandingButton primary onClick={onPrimary} className="mt-6 w-full sm:w-auto lg:mt-8">
            {primaryLabel}
          </LandingButton>
          <LandingButton onClick={onDemo} className="mt-4 !hidden lg:!inline-flex">Jelajahi demo</LandingButton>
        </motion.div>

        <motion.figure
          initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={heroTransition}
          className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface-subtle"
        >
          <figcaption className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border px-4 py-3 sm:px-6 sm:py-5 ${monoLabel}`}>
            <span className="text-landing-signal">Pratinjau kanvas</span>
            <span>Data simulasi</span>
          </figcaption>
          <div className="relative aspect-[342/220] max-h-[min(52dvh,28rem)] sm:aspect-[814/446] sm:min-h-60">
            {preview}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-4 py-2.5 text-xs text-foreground sm:px-6 sm:py-5 sm:text-sm">
            <span className="hidden font-mono text-[11px] uppercase tracking-wide text-foreground-muted sm:inline">Contoh proyek</span>
            <span>Dokumentasi</span>
            <span>Web utama</span>
            <span>API</span>
          </div>
        </motion.figure>
        <motion.div {...hero} className="lg:hidden">
          <LandingButton onClick={onDemo} className="w-full sm:w-auto">Jelajahi demo</LandingButton>
        </motion.div>
      </section>

      <section id="cara-kerja" aria-labelledby="setup-title" className={`${twoColumns} ${sectionSpacing} scroll-mt-4`}>
        <motion.h2 {...reveal} id="setup-title" className={headingStyle}>Dari situs ke kanvas</motion.h2>
        <motion.ol
          variants={stepGroup}
          initial={reducedMotion ? false : 'hidden'}
          whileInView={reducedMotion ? undefined : 'visible'}
          viewport={revealViewport}
          className="grid divide-y divide-border sm:grid-cols-3 sm:gap-5 sm:divide-y-0"
        >
          {steps.map(({ title, body }) => (
            <motion.li key={title} variants={step} className="py-4 first:pt-0 last:pb-0 sm:py-0">
              <h3 className="font-semibold sm:text-lg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted sm:text-[0.9375rem]">{body}</p>
            </motion.li>
          ))}
        </motion.ol>
      </section>

      <section id="fitur" aria-labelledby="event-title" className={`${twoColumns} ${sectionSpacing} scroll-mt-4`}>
        <motion.div {...reveal}>
          <h2 id="event-title" className={headingStyle}>Satu event masuk.<br />Trafik langsung terbaca.</h2>
          <p className={bodyStyle}>
            Saat halaman dibuka, tracker mengirim event ke hub. Aktivitas pengunjung lalu tampil di stasiun proyek pada kanvas.
          </p>
        </motion.div>
        <motion.div {...reveal}>
          <EventSimulation />
        </motion.div>
      </section>

      <section aria-labelledby="views-title" className={`${twoColumns} ${sectionSpacing}`}>
        <motion.div {...reveal}>
          <h2 id="views-title" className={headingStyle}>Satu kanvas.<br />Dua cara membaca.</h2>
          <p className={bodyStyle}>
            Beralih antara diorama dan daftar proyek untuk membuka detail trafik dan kesehatan situs.
          </p>
        </motion.div>
        <motion.div {...reveal} className={`${panelStyle} grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0`}>
          {views.map(({ title, body }) => (
            <div key={title} className="p-4 sm:p-6">
              <h3 className="text-sm font-semibold text-landing-signal">{title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-foreground-muted sm:text-base">{body}</p>
            </div>
          ))}
        </motion.div>
      </section>

      <section aria-labelledby="analytics-title" className={`${twoColumns} ${sectionSpacing}`}>
        <motion.div {...reveal}>
          <h2 id="analytics-title" className={headingStyle}>Baca pola trafik<br />setelah kunjungan.</h2>
          <p className={bodyStyle}>
            Bandingkan kunjungan dan sesi dalam 24 jam atau 7 hari. Lihat halaman teratas dan sumber rujukan untuk tiap proyek.
          </p>
        </motion.div>
        <motion.div {...reveal}>
          <TrafficPreview />
        </motion.div>
      </section>

      <section aria-labelledby="deployment-title" className={sectionSpacing}>
        <motion.h2 {...reveal} id="deployment-title" className={headingStyle}>
          <span className="sm:hidden">Cloud atau Self-Hosted</span>
          <span className="hidden sm:inline">Pilih cara menjalankan DioramaOps</span>
        </motion.h2>
        <motion.div {...reveal} className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6">
          <article className={`${panelStyle} flex flex-col items-start p-4 sm:p-6`}>
            <h3 className="text-xl font-semibold sm:text-2xl">Cloud</h3>
            <p className="mb-6 mt-2 max-w-lg text-sm leading-relaxed text-foreground-muted sm:text-base">
              Masuk dengan Google. Paket Gratis memantau hingga dua proyek dalam satu workspace.
            </p>
            <a href="https://diorama-ops.engineroom.my.id/" className={`${landingButton} ${landingSecondary} ${landingFocus} mt-auto w-full sm:w-auto`}>
              Buka DioramaOps Cloud
            </a>
          </article>
          <article className={`${panelStyle} flex flex-col items-start p-4 sm:p-6`}>
            <h3 className="text-xl font-semibold sm:text-2xl">Self-Hosted</h3>
            <p className="mb-6 mt-2 max-w-lg text-sm leading-relaxed text-foreground-muted sm:text-base">
              Kelola server dan data sendiri. Setiap instance memantau satu proyek.
            </p>
            <LandingButton onClick={onSelfHostGuide} className="mt-auto w-full sm:w-auto">
              Buka panduan self-hosting
            </LandingButton>
          </article>
        </motion.div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className={`${twoColumns} ${sectionSpacing} scroll-mt-4`}>
        <motion.h2 {...reveal} id="faq-title" className={headingStyle}>Pertanyaan umum</motion.h2>
        <motion.div {...reveal} className="grid gap-2">
          {questions.map(({ title, body }) => (
            <details key={title} className="group rounded-lg border border-border bg-surface-subtle">
              <summary className={`${landingFocus} flex min-h-[3.25rem] cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold hover:bg-surface [&::-webkit-details-marker]:hidden`}>
                {title}
                <Plus size={16} aria-hidden="true" className="shrink-0 text-foreground-muted group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl px-4 pb-4 text-sm leading-relaxed text-foreground-muted">{body}</p>
            </details>
          ))}
        </motion.div>
      </section>

      <section aria-labelledby="start-title" className="pb-10 sm:pb-12">
        <motion.div {...reveal} className={`${panelStyle} flex flex-col gap-5 px-4 py-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between`}>
          <div>
            <h2 id="start-title" className="text-2xl font-bold leading-tight tracking-tight sm:text-[2rem]">Pantau proyek pertamamu.</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground-muted sm:text-base">
              Tambahkan situs, lalu ambil cuplikan tracker dari proyekmu.
            </p>
          </div>
          <LandingButton primary onClick={onPrimary} className="w-full shrink-0 sm:w-fit">{primaryLabel}</LandingButton>
        </motion.div>
      </section>
    </main>
  );
}
