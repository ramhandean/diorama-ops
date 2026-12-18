import * as Dialog from '@radix-ui/react-dialog';
import React, { useState } from 'react';
import {
  X,
  Code2,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { Tenant } from '../types';
import { TenantAvatar } from '../components/TenantAvatar';

interface ConnectModalProps {
  tenant: Tenant | null;
  onClose: () => void;
  onCopyPrompt: (tenant: Tenant) => void;
  onCopySiteKey: (tenant: Tenant) => void;
  promptCopied: boolean;
  keyCopied: boolean;
}

type FrameworkTab = 'html' | 'nextjs' | 'vue' | 'ai';

export const ConnectModal: React.FC<ConnectModalProps> = ({
  tenant,
  onClose,
  onCopyPrompt,
  onCopySiteKey,
  promptCopied,
  keyCopied,
}) => {
  const [activeTab, setActiveTab] = useState<FrameworkTab>('html');
  const [snippetCopied, setSnippetCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  if (!tenant) return null;

  const siteKey = tenant.site_key || '';
  const origin = window.location.origin;

  const snippets: Record<Exclude<FrameworkTab, 'ai'>, { label: string; code: string; desc: string }> = {
    html: {
      label: 'HTML / PHP / Laravel / Astro / Vite SPA',
      code: `<!-- Tambahkan tag script ini ke dalam <head> atau sebelum </body> -->\n<script defer src="${origin}/m.js" data-key="${siteKey}"></script>`,
      desc: 'Pelacakan murni berbasis presensi memori, tanpa cookie (< 1.5 KB gzip).',
    },
    nextjs: {
      label: 'Next.js (App / Pages Router)',
      code: `// Sisipkan di root layout (app/layout.tsx atau pages/_app.tsx)\nimport Script from 'next/script';\n\n<Script\n  src="${origin}/m.js"\n  data-key="${siteKey}"\n  strategy="afterInteractive"\n/>`,
      desc: 'Gunakan strategy="afterInteractive". Opsional: tambahkan data-transport="beacon" untuk mode HTTP tanpa WebSocket.',
    },
    vue: {
      label: 'Nuxt 3 / Vue 3 (useHead)',
      code: `// Tambahkan di app.vue atau nuxt.config.ts\nuseHead({\n  script: [\n    {\n      src: '${origin}/m.js',\n      'data-key': '${siteKey}',\n      defer: true\n    }\n  ]\n})`,
      desc: 'Inject otomatis ke SSR head dan terhidrasi dengan aman di sisi klien.',
    },
  };

  const handleCopySnippet = async () => {
    if (activeTab === 'ai') return;
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(snippets[activeTab].code);
      setSnippetCopied(true);
      setTimeout(() => setSnippetCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border border-border bg-surface text-left">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-surface-subtle">
          <div className="flex items-center space-x-3 min-w-0">
            <TenantAvatar
              id={tenant.id}
              name={tenant.name}
              accent={tenant.accent}
              logoPath={tenant.logo_path}
              useFavicon={tenant.use_favicon}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center space-x-2 truncate">
                <Dialog.Title className="text-sm font-semibold text-foreground sm:text-base">
                  Pasang tracker · {tenant.name}
                </Dialog.Title>
                <span className="text-[10px] text-foreground-muted font-mono px-1.5 py-0.5 rounded bg-surface-subtle border border-border">
                  {tenant.id}
                </span>
              </div>
              <a
                href={tenant.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-foreground-muted hover:text-blue-400 flex items-center space-x-1 truncate mt-0.5"
              >
                <span className="truncate">{tenant.url}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-surface-muted text-foreground-muted hover:text-white flex items-center justify-center transition-colors shrink-0 ml-2"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-6 text-xs text-foreground">
          {/* Site Key Quick Bar */}
          <div className="p-3 rounded-lg bg-surface-subtle border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0 space-y-0.5">
              <span className="text-[11px] text-foreground-muted font-medium">Public Site Key Project:</span>
              <div className="font-mono text-xs text-foreground select-all break-all">{siteKey || 'n/a'}</div>
            </div>
            <button
              onClick={() => onCopySiteKey(tenant)}
              className="min-h-12 px-3 py-1.5 rounded-md bg-surface hover:bg-background border border-border-strong text-foreground text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              {keyCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" />
                  <span className="text-success">Site Key Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-foreground-muted" />
                  <span>Salin Site Key</span>
                </>
              )}
            </button>
          </div>

          {/* Tracker Integration Tabs */}
          <div className="p-4 rounded-lg bg-surface-subtle border border-border space-y-3">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-md bg-surface border border-border text-focus">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-xs sm:text-sm text-foreground">
                  Pasang kode tracker
                </h3>
                <p className="text-[11px] text-foreground-muted">Pilih framework atau salin instruksi untuk asisten coding.</p>
              </div>
            </div>

            {/* Framework Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-b border-border pb-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['html', 'nextjs', 'vue', 'ai'] as FrameworkTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`min-h-12 px-3 py-1.5 rounded-md text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
                      activeTab === tab
                        ? 'bg-primary text-primary-foreground font-semibold'
                        : 'text-foreground-muted hover:text-foreground hover:bg-surface'
                    }`}
                  >
                    {tab === 'html' ? 'HTML / Astro' : tab === 'nextjs' ? 'Next.js' : tab === 'vue' ? 'Nuxt / Vue 3' : 'Asisten coding'}
                  </button>
                ))}
              </div>

              {activeTab !== 'ai' && (
                <button
                  onClick={handleCopySnippet}
                  className="min-h-12 px-3 py-1 rounded-md bg-surface hover:bg-background border border-border-strong text-foreground text-xs flex items-center space-x-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
                >
                  {snippetCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-success" />
                      <span className="text-success">Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Kode</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {activeTab === 'ai' ? (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-foreground-muted">
                  Salin instruksi ini dan tempelkan ke asisten coding (Cursor, Claude Code, Copilot, atau ChatGPT) untuk memasang tracker secara manual.
                </p>
                <button
                  onClick={() => onCopyPrompt(tenant)}
                  className="w-full min-h-12 px-4 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-xs flex items-center justify-center space-x-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
                >
                  {promptCopied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Instruksi Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Salin instruksi asisten coding</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <>
                {/* Code Snippet Box */}
                <pre className="p-3.5 rounded-md bg-background border border-border font-mono text-[11px] text-foreground overflow-x-auto leading-relaxed">
                  {snippets[activeTab].code}
                </pre>
                <p className="text-[11px] text-foreground-muted">{snippets[activeTab].desc}</p>
              </>
            )}
          </div>

          {copyError && <p role="alert" className="text-sm text-danger">Kode gagal disalin. Pilih dan salin kode secara manual.</p>}
          <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
            <h3 className="text-sm font-semibold">Hubungkan tracker</h3>
            <p className="text-sm text-foreground-muted">Pasang kode, deploy, lalu buka situs dari origin yang terdaftar.</p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border bg-surface-subtle flex items-center justify-end">
          <button
            onClick={onClose}
            className="min-h-12 px-4 py-2 rounded-md bg-surface hover:bg-background border border-border-strong text-foreground text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
          >
            Selesai
          </button>
        </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
