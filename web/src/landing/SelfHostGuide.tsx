import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface SelfHostGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApp?: () => void;
}

type GuideTab = 'docker' | 'binary' | 'proxy' | 'backup';

const GUIDE_CONTENT: Record<GuideTab, { tabLabel: string; title: string; subtitle: string; code: string }> = {
  docker: {
    tabLabel: 'Docker',
    title: 'Jalankan dengan Docker Compose',
    subtitle: 'Cocok untuk satu instance self-hosted dengan volume SQLite persisten.',
    code: `git clone https://github.com/ramhandean/diorama-ops.git
cd diorama-ops/docker
cp .env.example .env
# Ubah ADMIN_SECRET di .env
docker compose up -d`,
  },
  binary: {
    tabLabel: 'Binary Go',
    title: 'Kompilasi dan jalankan binary Go',
    subtitle: 'Bangun satu executable untuk Linux atau macOS tanpa runtime tambahan.',
    code: `git clone https://github.com/ramhandean/diorama-ops.git
cd diorama-ops
go build -o dioramaops ./cmd/dioramaops
ADMIN_SECRET="token_rahasia" PORT=7437 ./dioramaops serve`,
  },
  proxy: {
    tabLabel: 'Reverse proxy',
    title: 'Konfigurasi Caddy dengan HTTPS otomatis',
    subtitle: 'Teruskan trafik domain serta koneksi WebSocket /ws ke port lokal.',
    code: `diorama.domainanda.com {
    reverse_proxy 127.0.0.1:7437
}`,
  },
  backup: {
    tabLabel: 'Cadangan',
    title: 'Cadangkan data SQLite dan aset',
    subtitle: 'Hentikan layanan sejenak sebelum mengarsipkan direktori data.',
    code: `docker compose stop
tar -czf "dioramaops-backup-$(date +%F).tar.gz" ./data/
docker compose start`,
  },
};

export const SelfHostGuide: React.FC<SelfHostGuideProps> = ({ isOpen, onClose, onOpenApp }) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('docker');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const content = GUIDE_CONTENT[activeTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked by browser policy
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="selfhost-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#394246] bg-[#1B2023] text-[#F1F4EF]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#394246] px-6 py-4">
          <div>
            <h2 id="selfhost-modal-title" className="text-xl font-bold text-[#F1F4EF]">
              Panduan self-hosting
            </h2>
            <p className="mt-1 text-sm text-[#A5B0AC]">
              Jalankan DioramaOps di server yang kamu kelola. Satu instance memantau satu proyek.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup panduan self-hosting"
            className="flex min-h-12 min-w-12 items-center justify-center rounded-md border border-[#394246] bg-[#161A1C] text-[#A5B0AC] hover:text-[#F1F4EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-6 md:grid-cols-[13rem_minmax(0,1fr)]">
          <nav className="flex flex-row gap-2 overflow-x-auto md:flex-col" aria-label="Metode self-hosting">
            {(Object.keys(GUIDE_CONTENT) as GuideTab[]).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setCopied(false);
                  }}
                  className={`min-h-12 shrink-0 rounded-md border px-4 text-left text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF] ${
                    active
                      ? 'border-[#D9F485] bg-[#161A1C] text-[#D9F485]'
                      : 'border-[#394246] bg-[#161A1C] text-[#A5B0AC] hover:text-[#F1F4EF]'
                  }`}
                >
                  {GUIDE_CONTENT[tab].tabLabel}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-col justify-between rounded-lg border border-[#394246] bg-[#131619] p-5">
            <div>
              <h3 className="text-base font-semibold text-[#F1F4EF]">{content.title}</h3>
              <p className="mt-1 text-sm text-[#A5B0AC]">{content.subtitle}</p>
              <pre className="mt-4 overflow-x-auto rounded-md border border-[#394246] bg-[#161A1C] p-4 font-mono text-xs leading-relaxed text-[#F1F4EF]">
                {content.code}
              </pre>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={handleCopy}
                className="min-h-12 rounded-md bg-[#D9F485] px-5 text-sm font-semibold text-[#1B230C] hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
              >
                {copied ? 'Perintah tersalin' : 'Salin perintah'}
              </button>
              <a
                href="https://github.com/ramhandean/diorama-ops"
                target="_blank"
                rel="noreferrer"
                className="min-h-12 inline-flex items-center rounded-md border border-[#394246] bg-[#1B2023] px-4 text-sm text-[#F1F4EF] hover:bg-[#161A1C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
              >
                Buka repositori
              </a>
              {onOpenApp && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenApp();
                  }}
                  className="min-h-12 rounded-md border border-[#394246] bg-[#1B2023] px-4 text-sm text-[#F1F4EF] hover:bg-[#161A1C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7D9FF]"
                >
                  Masuk ke aplikasi
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
