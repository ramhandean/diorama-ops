interface EmptyCanvasOverlayProps {
  onOpenCreate: () => void;
  onOpenProjects?: () => void;
}

export function EmptyCanvasOverlay({ onOpenCreate, onOpenProjects }: EmptyCanvasOverlayProps) {
  return (
    <div className="flex shrink-0 justify-center px-4 pb-4 sm:px-6 sm:pb-6">
      <section className="w-full max-w-lg rounded-lg border border-border bg-surface p-4 text-foreground sm:p-5">
        <h2 className="text-xl font-bold">Kanvas proyek masih kosong</h2>
        <p className="mt-2 text-sm text-foreground-muted">
          Tambah situs pertama untuk mulai menerima telemetri.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={onOpenCreate} className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Tambah proyek</button>
          {onOpenProjects && <button onClick={onOpenProjects} className="min-h-11 rounded-md border border-border-strong px-4 text-sm hover:bg-surface-muted">Lihat daftar proyek</button>}
        </div>
      </section>
    </div>
  );
}
