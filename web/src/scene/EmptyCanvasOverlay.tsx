interface EmptyCanvasOverlayProps {
  onOpenCreate: () => void;
  onOpenProjects?: () => void;
}

export function EmptyCanvasOverlay({ onOpenCreate, onOpenProjects }: EmptyCanvasOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-12 z-10 flex justify-center px-4">
      <section className="pointer-events-auto w-full max-w-md rounded-lg border border-[#394246] bg-[#1B2023] p-5 text-[#F1F4EF]">
        <h2 className="text-xl font-bold">Kanvas proyek masih kosong</h2>
        <p className="mt-2 text-sm text-[#A5B0AC]">
          Tambah situs pertama untuk mulai menerima telemetri.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={onOpenCreate} className="min-h-12 rounded-md bg-[#D9F485] px-4 font-semibold text-[#1B230C] focus-visible:outline-[#B7D9FF]">Tambah proyek</button>
          {onOpenProjects && <button onClick={onOpenProjects} className="min-h-12 rounded-md border border-[#687671] px-4 focus-visible:outline-[#B7D9FF]">Lihat daftar proyek</button>}
        </div>
      </section>
    </div>
  );
}
