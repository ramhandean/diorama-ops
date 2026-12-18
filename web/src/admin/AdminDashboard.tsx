import * as Dialog from '@radix-ui/react-dialog';
import { useState, useEffect, useCallback, useId, useRef, type FormEvent, type ChangeEvent } from 'react';
import {
  Shield,
  Plus,
  Trash2,
  Edit2,
  Upload,
  Download,
  Copy,
  Check,
  Globe,
  X,
  ExternalLink,
  ChevronLeft,
  UploadCloud,
  Code2,
  Sparkles,
} from 'lucide-react';
import { Tenant } from '../types';
import { Logo } from '../components/Logo';
import { TenantAvatar } from '../components/TenantAvatar';
import { ToastContainer, type ToastMessage } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { ConnectModal } from './ConnectModal';

interface AdminDashboardProps {
  onBackToScene: () => void;
  initialCreateOpen?: boolean;
  onCloseCreateModal?: () => void;
  onTenantsChanged?: () => void;
}

interface TenantFormData {
  id: string;
  name: string;
  url: string;
  accent: string;
  origins: string;
  position_x: string;
  position_y: string;
  position_z: string;
  kuma_url: string;
  health_url: string;
  use_favicon: boolean;
}

const emptyForm: TenantFormData = {
  id: '',
  name: '',
  url: '',
  accent: '#3b82f6',
  origins: '',
  position_x: '',
  position_y: '',
  position_z: '',
  kuma_url: '',
  health_url: '',
  use_favicon: true,
};

const NEON_PRESETS = [
  { label: 'Cyan', hex: '#06b6d4' },
  { label: 'Blue', hex: '#3b82f6' },
  { label: 'Purple', hex: '#8b5cf6' },
  { label: 'Emerald', hex: '#10b981' },
  { label: 'Amber', hex: '#f59e0b' },
  { label: 'Rose', hex: '#f43f5e' },
];

export function AdminDashboard({
  onBackToScene,
  initialCreateOpen = false,
  onCloseCreateModal,
  onTenantsChanged,
}: AdminDashboardProps) {
  const secretInputId = useId();
  const fileInputId = useId();
  const [adminToken, setAdminToken] = useState<string>(() => {
    return sessionStorage.getItem('diorama_admin_secret') || '';
  });
  const [tokenInput, setTokenInput] = useState<string>('');
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const isAuthenticated = !!adminToken;

  // Custom Toast state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const showToast = useCallback((message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Custom Delete Confirm Modal state
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    tenantId: string;
    tenantName: string;
  }>({
    isOpen: false,
    tenantId: '',
    tenantName: '',
  });

  // Modal states
  const [editModalOpen, setEditModalOpen] = useState<boolean>(initialCreateOpen);
  function closeEditModal() {
    setEditModalOpen(false);
    onCloseCreateModal?.();
  }
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<TenantFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const [uploadingTenant, setUploadingTenant] = useState<Tenant | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function closeUploadModal() {
    setUploadModalOpen(false);
    setSelectedFile(null);
    setFilePreview(null);
    setUploadingTenant(null);
    setUploadError('');
    setIsDragging(false);
  }

  const [promptCopiedId, setPromptCopiedId] = useState<string | null>(null);
  const [keyCopiedId, setKeyCopiedId] = useState<string | null>(null);
  const [connectModalTenant, setConnectModalTenant] = useState<Tenant | null>(null);
  const getAuthHeaders = useCallback((extra: Record<string, string> = {}) => ({
    ...extra,
    Authorization: `Bearer ${adminToken}`,
  }), [adminToken]);

  // Fetch admin tenants list
  const fetchAdminTenants = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/v1/admin/tenants', {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        if (res.status === 401) {
          setErrorMsg('Kredensial tidak valid. Silakan periksa ADMIN_SECRET.');
          setAdminToken('');
          sessionStorage.removeItem('diorama_admin_secret');
        } else {
          setErrorMsg('Gagal memuat daftar tenant.');
        }
        return;
      }
      const data = await res.json();
      setTenants(Array.isArray(data) ? data : []);
    } catch {
      setErrorMsg('Koneksi ke server gagal.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, getAuthHeaders]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAdminTenants();
    }
  }, [isAuthenticated, fetchAdminTenants]);

  const isSelfHostedLimitReached = (tenants?.length ?? 0) >= 1;

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    sessionStorage.setItem('diorama_admin_secret', tokenInput.trim());
    setLoading(true);
    setAdminToken(tokenInput.trim());
  }

  function handleLogout() {
    sessionStorage.removeItem('diorama_admin_secret');
    setAdminToken('');
    setTenants([]);
  }

  // Open Create Modal
  function handleOpenCreate() {
    if (isSelfHostedLimitReached) {
      showToast('Versi Self-Hosted dibatasi 1 project per instance. Untuk project tambahan, jalankan instance baru.', 'warning');
      return;
    }
    setFormData(emptyForm);
    setSaveError('');
    setIsEditing(false);
    setEditModalOpen(true);
  }

  // Open Edit Modal
  function handleOpenEdit(t: Tenant) {
    const rawOrigins = Array.isArray(t.origins)
      ? t.origins.join(', ')
      : '';
    setFormData({
      id: t.id,
      name: t.name,
      url: t.url,
      accent: t.accent || '#3b82f6',
      origins: rawOrigins,
      position_x: t.position_x !== undefined && t.position_x !== null ? String(t.position_x) : '',
      position_y: t.position_y !== undefined && t.position_y !== null ? String(t.position_y) : '',
      position_z: t.position_z !== undefined && t.position_z !== null ? String(t.position_z) : '',
      kuma_url: t.kuma_url || '',
      health_url: t.health_url || '',
      use_favicon: t.use_favicon,
    });
    setSaveError('');
    setIsEditing(true);
    setEditModalOpen(true);
  }

  // Save Tenant (Create or Update)
  async function handleSaveTenant(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaveError('');
    const originsList = formData.origins
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Record<string, unknown> = {
      id: formData.id.trim(),
      name: formData.name.trim(),
      url: formData.url.trim(),
      accent: formData.accent.trim(),
      origins: originsList,
      use_favicon: formData.use_favicon,
      logo_path: isEditing ? tenants.find(tenant => tenant.id === formData.id)?.logo_path : undefined,
    };

    if (formData.position_x !== '') payload.position_x = parseFloat(formData.position_x);
    if (formData.position_y !== '') payload.position_y = parseFloat(formData.position_y);
    if (formData.position_z !== '') payload.position_z = parseFloat(formData.position_z);
    if (formData.kuma_url !== '') payload.kuma_url = formData.kuma_url.trim();
    if (formData.health_url !== '') payload.health_url = formData.health_url.trim();

    const url = isEditing
      ? `/api/v1/admin/tenants/${formData.id}`
      : '/api/v1/admin/tenants';
    const method = isEditing ? 'PUT' : 'POST';

    setSaving(true);
    try {
      const res = await fetch(url, {
        method,
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setSaveError(errData.error || 'Operasi gagal disimpan.');
        return;
      }

      const saved: Tenant = await res.json();
      closeEditModal();
      if (!isEditing) setConnectModalTenant(saved);
      fetchAdminTenants();
      showToast(isEditing ? 'Tenant berhasil diperbarui.' : 'Tenant baru berhasil ditambahkan.', 'success');
      onTenantsChanged?.();
    } catch {
      setSaveError('Koneksi gagal. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  // Delete Tenant Trigger
  function handleDelete(id: string) {
    const target = tenants.find((t) => t.id === id);
    setDeleteConfirm({
      isOpen: true,
      tenantId: id,
      tenantName: target ? target.name : id,
    });
  }

  // Execute Deletion
  async function executeDelete(id: string) {
    try {
      const res = await fetch(`/api/v1/admin/tenants/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast(`Tenant '${id}' berhasil dihapus.`, 'success');
        fetchAdminTenants();
        onTenantsChanged?.();
      } else {
        showToast('Gagal menghapus tenant.', 'error');
      }
    } catch {
      showToast('Terjadi kesalahan jaringan.', 'error');
    } finally {
      setDeleteConfirm({ isOpen: false, tenantId: '', tenantName: '' });
    }
  }

  // Upload Logo
  async function handleUploadLogo(e: FormEvent) {
    e.preventDefault();
    if (!uploadingTenant || !selectedFile) return;

    if (selectedFile.size > 512 * 1024) {
      setUploadError('Ukuran file melebihi batas 512 KB.');
      return;
    }

    const data = new FormData();
    data.append('logo', selectedFile);

    try {
      const res = await fetch(`/api/v1/admin/tenants/${uploadingTenant.id}/logo`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: data,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setUploadError(err.error || 'Upload gagal.');
        return;
      }

      closeUploadModal();
      showToast('Logo berhasil diunggah.', 'success');
      fetchAdminTenants();
      onTenantsChanged?.();
    } catch {
      setUploadError('Terjadi kesalahan koneksi.');
    }
  }

  // Export JSON
  function handleExport() {
    window.open(`/api/v1/admin/export?token=${encodeURIComponent(adminToken)}`, '_blank', 'noopener');
  }

  // Import JSON
  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const res = await fetch('/api/v1/admin/import', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: content,
      });
      if (res.ok) {
        const result = await res.json();
        showToast(`Berhasil mengimpor ${result.imported} tenant.`, 'success');
        fetchAdminTenants();
        onTenantsChanged?.();
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || 'Gagal mengimpor file.', 'error');
      }
    } catch {
      showToast('File JSON tidak valid.', 'error');
    } finally {
      e.target.value = '';
    }
  }

  // Copy Agent Setup Prompt
  function handleCopyAgentPrompt(t: Tenant) {
    const siteKey = t.site_key || '';
    const origin = window.location.origin;
    const promptText = `Tolong pasang script telemetri DioramaOps ke project website '${t.name}':
- URL Script: ${origin}/m.js
- Site Key: ${siteKey}

Panduan integrasi sesuai framework yang digunakan:
1. Next.js (App Router / Pages Router):
   Gunakan komponen resmi 'next/script' dengan strategy="afterInteractive" di root layout (misal app/layout.tsx atau pages/_app.tsx) untuk mencegah React Hydration Error (#418):
   import Script from 'next/script';
   <Script src="${origin}/m.js" data-key="${siteKey}" strategy="afterInteractive" />

2. Nuxt / Vue 3:
   Tambahkan di app.vue atau nuxt.config.ts menggunakan useHead:
   useHead({
     script: [{ src: '${origin}/m.js', 'data-key': '${siteKey}', defer: true }]
   })

3. HTML Polos / PHP / Laravel Blade / Astro / Vite SPA (React / Vue / Svelte):
   Sisipkan tag script berikut di dalam <head> atau sebelum penutup </body>:
   <script defer src="${origin}/m.js" data-key="${siteKey}"></script>

Catatan: Pastikan domain website sudah terdaftar di allowlist origin DioramaOps.`;

    navigator.clipboard.writeText(promptText);
    setPromptCopiedId(t.id);
    setTimeout(() => setPromptCopiedId(null), 2500);
  }

  // Copy Site Key
  function handleCopySiteKey(t: Tenant) {
    const siteKey = t.site_key || '';
    navigator.clipboard.writeText(siteKey);
    setKeyCopiedId(t.id);
    setTimeout(() => setKeyCopiedId(null), 2500);
  }

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="w-full h-full flex items-center justify-center p-4 bg-background text-foreground">
        <div className="w-full max-w-sm p-6 rounded-lg bg-surface border border-border">
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="w-8 h-8 rounded bg-surface-subtle border border-accent/40 flex items-center justify-center text-accent">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Admin Portal</h2>
              <p className="text-xs text-foreground-muted">Otentikasi Rahasia Diperlukan</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor={secretInputId} className="block text-xs text-foreground-muted mb-1.5">
                ADMIN_SECRET
              </label>
              <input
                id={secretInputId}
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Masukkan kode rahasia..."
                className="min-h-11 w-full rounded-md border border-border-strong bg-surface-subtle px-3 text-sm text-foreground"
                autoFocus
              />
            </div>

            {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onBackToScene}
                className="text-xs text-foreground-dim hover:text-foreground flex items-center space-x-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </button>
              <button
                type="submit"
                className="min-h-11 px-4 py-2 rounded bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-medium transition-colors"
              >
                Masuk
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-background text-foreground overflow-hidden font-sans">
      {/* Admin Header */}
      <header className="px-4 sm:px-6 py-3 sm:py-3.5 bg-surface border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBackToScene}
            className="w-10 h-10 rounded-lg hover:bg-surface-subtle text-foreground-dim hover:text-foreground flex items-center justify-center transition-colors mr-0.5 shrink-0"
            title="Kembali ke Diorama 3D"
            aria-label="Kembali ke Diorama 3D"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-lg bg-surface-subtle border border-border flex items-center justify-center shrink-0">
            <Logo size={22} glow={false} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-1.5">
              <h1 className="text-sm font-semibold text-foreground truncate">
                DioramaOps Administration
              </h1>
            </div>
            <p className="text-[11px] text-foreground-muted truncate">Kelola tenant, origin allowlist, dan setup telemetri</p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={handleExport}
            className="min-h-[44px] flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-surface-subtle hover:bg-surface-muted border border-border text-xs text-foreground transition-colors"
            title="Download tenants.config.json"
          >
            <Download className="w-3.5 h-3.5 text-foreground-muted" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>

          {isSelfHostedLimitReached ? (
            <button
              disabled
              className="min-h-[44px] flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-surface-subtle border border-border text-xs text-foreground-dim cursor-not-allowed opacity-50"
              title="Batas 1 project (Self-Host) tercapai"
            >
              <Upload className="w-3.5 h-3.5 text-foreground-muted" />
              <span className="hidden sm:inline">Import JSON</span>
            </button>
          ) : (
            <label htmlFor={fileInputId} className="min-h-[44px] flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-surface-subtle hover:bg-surface-muted border border-border text-xs text-foreground cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-foreground-muted" />
              <span className="hidden sm:inline">Import JSON</span>
              <input
                id={fileInputId}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
              />
            </label>
          )}

          <button
            onClick={handleOpenCreate}
            disabled={isSelfHostedLimitReached}
            className={`min-h-12 flex items-center space-x-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
              isSelfHostedLimitReached
                ? 'bg-surface-muted text-foreground-muted border border-border cursor-not-allowed'
                : 'bg-primary hover:bg-primary-hover text-primary-foreground'
            }`}
            title={
              isSelfHostedLimitReached
                ? 'Batas 1 project (Self-Host) tercapai. Jalankan instance baru untuk project lain.'
                : 'Tambah Proyek'
            }
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Proyek</span>
          </button>

          <button
            onClick={handleLogout}
            className="min-h-[44px] px-3 py-2 rounded-lg hover:bg-surface-subtle text-xs text-rose-400 transition-colors ml-auto md:ml-2"
          >
            Keluar
          </button>
        </div>
      </header>

      {/* Main Body Table */}
      <main className="flex-1 overflow-y-auto p-6 max-w-7xl mx-auto w-full">
        {/* Free Tier Quota Reached Banner */}
        {/* Self-Host Isolation Banner */}
        <div className="mb-4 p-4 rounded-lg border border-sky-500/30 bg-sky-950/20 text-xs flex items-start space-x-3">
          <div className="p-1.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-400 mt-0.5 shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-sky-300">Self-Hosted Edition (1 Instance = 1 Project)</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-500/20 text-sky-300 border border-sky-500/40">
                {(tenants?.length ?? 0)}/1 Project
              </span>
            </div>
            <p className="text-zinc-300 text-[11px] mt-1 leading-relaxed">
              Instance ini didedikasikan untuk isolasi 1 project secara privat di server lokal atau VPS Anda. Untuk memonitor project website lain, jalankan instance container baru.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-xs text-foreground-muted">
            Memuat daftar tenant...
          </div>
        ) : errorMsg ? (
          <div className="space-y-2 text-sm" role="status">
            <p>{errorMsg}</p>
            <button onClick={() => void fetchAdminTenants()} className="min-h-12 rounded-md border border-border px-4">Coba lagi</button>
          </div>
        ) : (tenants?.length ?? 0) === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-dashed border-border rounded-lg">
            <Globe className="w-8 h-8 text-foreground-dim mb-2" />
            <p className="text-sm font-medium text-foreground">Belum ada project terdaftar</p>
            <p className="text-xs text-foreground-muted mt-1 mb-4">
              Daftarkan website pertama Anda atau import langsung dari file konfigurasi JSON.
            </p>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleOpenCreate}
                className="px-3 py-1.5 rounded bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-medium flex items-center space-x-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Project Manual</span>
              </button>
              <label
                htmlFor={fileInputId}
                className="px-3 py-1.5 rounded border border-border bg-surface-subtle hover:bg-surface-muted text-foreground text-xs font-medium cursor-pointer flex items-center space-x-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-foreground-dim" />
                <span>Import dari JSON</span>
              </label>
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Cards View (phone/small tablet) */}
            <div className="block md:hidden space-y-3">
              {tenants.map((t) => {
                const siteKey = t.site_key || '';

                return (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-surface border border-border space-y-3.5"
                  >
                    {/* Header: Avatar, Name, Status */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center space-x-3 min-w-0">
                        <TenantAvatar
                          id={t.id}
                          name={t.name}
                          accent={t.accent}
                          logoPath={t.logo_path}
                          useFavicon={t.use_favicon}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground flex items-center space-x-1.5 truncate">
                            <span className="truncate">{t.name}</span>
                            <span className="text-[10px] text-foreground-dim font-mono shrink-0">({t.id})</span>
                          </div>
                          <a
                            href={t.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-foreground-muted hover:text-accent flex items-center space-x-1 truncate mt-0.5"
                          >
                            <span className="truncate">{t.url.replace(/^https?:\/\//, '')}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                      </div>

                      {/* Status & Live Badge */}
                      <div className="flex items-center space-x-1.5 px-2 py-1 rounded bg-surface-subtle border border-border text-[11px] shrink-0">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            t.status === 'up'
                              ? 'bg-emerald-500'
                              : t.status === 'degraded'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                        />
                        <span className="font-semibold text-foreground">{t.active} live</span>
                      </div>
                    </div>

                    {/* Site Key Box */}
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-border/80 text-xs">
                      <div className="flex items-center space-x-2 min-w-0">
                        <span className="text-[11px] text-foreground-muted font-medium shrink-0">Site Key:</span>
                        <code className="text-[11px] text-foreground font-mono truncate">
                          {siteKey ? `${siteKey.substring(0, 16)}...` : 'n/a'}
                        </code>
                      </div>
                      <button
                        onClick={() => handleCopySiteKey(t)}
                        className="min-h-[36px] px-2.5 rounded-md hover:bg-surface-muted text-foreground-dim hover:text-foreground flex items-center space-x-1 transition-colors"
                        title="Salin Site Key"
                        aria-label="Salin Site Key"
                      >
                        {keyCopiedId === t.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-[10px] text-emerald-400 font-medium">Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[10px]">Salin</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Actions Row */}
                    <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                      <button
                        onClick={() => setConnectModalTenant(t)}
                        className="min-h-[44px] flex-1 flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-800/50 text-xs text-blue-300 font-medium transition-colors"
                        title="Panduan Setup & Integrasi Script"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Setup / Connect</span>
                      </button>

                      <button
                        onClick={() => handleCopyAgentPrompt(t)}
                        className="min-h-[44px] px-3 py-2 rounded-lg bg-surface-subtle hover:bg-surface-muted border border-border text-xs text-accent font-medium flex items-center space-x-1.5 transition-colors"
                        title="Salin Agent Setup Prompt untuk AI coding agent"
                      >
                        {promptCopiedId === t.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Prompt AI</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => {
                            setUploadingTenant(t);
                            setSelectedFile(null);
                            setUploadError('');
                            setUploadModalOpen(true);
                          }}
                          className="w-11 h-11 rounded-lg hover:bg-surface-subtle border border-border text-foreground-dim hover:text-foreground flex items-center justify-center transition-colors"
                          title="Upload Logo"
                          aria-label="Upload Logo"
                        >
                          <Upload className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(t)}
                          className="w-11 h-11 rounded-lg hover:bg-surface-subtle border border-border text-foreground-dim hover:text-foreground flex items-center justify-center transition-colors"
                          title="Edit Tenant"
                          aria-label="Edit Tenant"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="w-11 h-11 rounded-lg hover:bg-surface-subtle border border-border text-foreground-dim hover:text-rose-400 flex items-center justify-center transition-colors"
                          title="Hapus Tenant"
                          aria-label="Hapus Tenant"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block border border-border rounded-lg overflow-x-auto bg-surface">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-subtle text-foreground-muted">
                  <th className="py-3 px-4 font-medium">Tenant</th>
                  <th className="py-3 px-4 font-medium">Site Key</th>
                  <th className="py-3 px-4 font-medium">Aksen</th>
                  <th className="py-3 px-4 font-medium">Status & Live</th>
                  <th className="py-3 px-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenants.map((t) => {
                  const siteKey = t.site_key || '';

                  return (
                    <tr key={t.id} className="hover:bg-surface-subtle/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <TenantAvatar
                            id={t.id}
                            name={t.name}
                            accent={t.accent}
                            logoPath={t.logo_path}
                            useFavicon={t.use_favicon}
                            size="sm"
                          />
                          <div>
                            <div className="font-semibold text-foreground flex items-center space-x-1.5">
                              <span>{t.name}</span>
                              <span className="text-[10px] text-foreground-dim font-mono">({t.id})</span>
                            </div>
                            <a
                              href={t.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-foreground-muted hover:text-accent flex items-center space-x-1 truncate max-w-[200px]"
                            >
                              <span>{t.url.replace(/^https?:\/\//, '')}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <code className="px-2 py-0.5 rounded bg-surface-subtle border border-border text-[11px] text-foreground font-mono">
                            {siteKey ? `${siteKey.substring(0, 10)}...` : 'n/a'}
                          </code>
                          <button
                            onClick={() => handleCopySiteKey(t)}
                            className="p-1 rounded hover:bg-surface-subtle text-foreground-dim hover:text-foreground"
                            title="Salin Site Key"
                          >
                            {keyCopiedId === t.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className="w-3 h-3 rounded-full border border-white/20"
                            style={{ backgroundColor: t.accent }}
                          />
                          <span className="font-mono text-[11px] text-foreground-muted">{t.accent}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              t.status === 'up'
                                ? 'bg-emerald-500'
                                : t.status === 'degraded'
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                          />
                          <span className="capitalize text-foreground-muted">{t.status}</span>
                          <span className="text-foreground-dim">·</span>
                          <span className="font-semibold text-foreground">{t.active} live</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {/* Connect / Setup Modal */}
                          <button
                            onClick={() => setConnectModalTenant(t)}
                            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-blue-950/60 hover:bg-blue-900/60 border border-blue-800/50 text-[11px] text-blue-300 font-medium transition-colors"
                            title="Buka panduan setup & cuplikan script"
                          >
                            <Code2 className="w-3 h-3" />
                            <span>Connect</span>
                          </button>

                          {/* Copy Agent Setup Prompt */}
                          <button
                            onClick={() => handleCopyAgentPrompt(t)}
                            className="flex items-center space-x-1 px-2 py-1 rounded bg-surface-subtle hover:bg-surface-muted border border-border text-[11px] text-accent transition-colors"
                            title="Salin Agent Setup Prompt untuk AI coding agent"
                          >
                            {promptCopiedId === t.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Tersalin!</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3 h-3" />
                                <span>Prompt AI</span>
                              </>
                            )}
                          </button>

                          {/* Upload Logo */}
                          <button
                            onClick={() => {
                              setUploadingTenant(t);
                              setSelectedFile(null);
                              setUploadError('');
                              setUploadModalOpen(true);
                            }}
                            className="p-1.5 rounded hover:bg-surface-subtle text-foreground-dim hover:text-foreground"
                            title="Upload Logo (PNG/WebP/SVG)"
                          >
                            <Upload className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEdit(t)}
                            className="p-1.5 rounded hover:bg-surface-subtle text-foreground-dim hover:text-foreground"
                            title="Edit Tenant"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(t.id)}
                            className="p-1.5 rounded hover:bg-surface-subtle text-foreground-dim hover:text-rose-400"
                            title="Hapus Tenant"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </main>

      {/* Modal: Create/Edit Tenant */}
      <Dialog.Root open={editModalOpen && !loading && !errorMsg && (isEditing || !isSelfHostedLimitReached)} onOpenChange={open => { if (!open && !saving) closeEditModal(); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-surface p-6 text-foreground">
            <Dialog.Title className="text-2xl font-bold">{isEditing ? 'Edit proyek' : 'Tambah proyek'}</Dialog.Title>
            <Dialog.Description className="mb-6 mt-2 text-sm text-foreground-muted">Atur situs, origin yang diizinkan, dan tampilan di kanvas.</Dialog.Description>
            <form onSubmit={handleSaveTenant} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-foreground-muted mb-1">ID (Slug) *</label>
                  <input
                    type="text"
                    required
                    disabled={isEditing}
                    value={formData.id}
                    onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                    placeholder="misal: my-app"
                    className="w-full px-3 py-1.5 rounded bg-surface-subtle border border-border text-foreground font-mono disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-foreground-muted mb-1">Nama Tampilan *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="misal: Situs Utama"
                    className="w-full px-3 py-1.5 rounded bg-surface-subtle border border-border text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-foreground-muted mb-1">Website URL *</label>
                <input
                  type="url"
                  required
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  placeholder="https://app.domain.com"
                  className="w-full px-3 py-1.5 rounded bg-surface-subtle border border-border text-foreground font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-foreground-muted mb-1">Aksen Neon (Hex)</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={formData.accent}
                      onChange={(e) => setFormData({ ...formData, accent: e.target.value })}
                      className="w-7 h-7 rounded border border-border bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.accent}
                      onChange={(e) => setFormData({ ...formData, accent: e.target.value })}
                      className="w-full px-2 py-1.5 rounded bg-surface-subtle border border-border text-foreground font-mono"
                    />
                  </div>
                  {/* Neon Color Presets */}
                  <div className="flex items-center gap-1.5 mt-2">
                    {NEON_PRESETS.map((p) => (
                      <button
                        key={p.hex}
                        type="button"
                        onClick={() => setFormData({ ...formData, accent: p.hex })}
                        title={p.label}
                        className={`w-4 h-4 rounded-full border transition-transform hover:scale-110 ${
                          formData.accent.toLowerCase() === p.hex.toLowerCase()
                            ? 'ring-2 ring-white/60 ring-offset-1 ring-offset-surface-subtle border-white'
                            : 'border-border-strong/60'
                        }`}
                        style={{ backgroundColor: p.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.use_favicon}
                      onChange={(e) => setFormData({ ...formData, use_favicon: e.target.checked })}
                      className="rounded border-border text-accent focus:ring-0"
                    />
                    <span className="text-foreground-muted">Ambil Favicon Otomatis</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-foreground-muted mb-1">
                  Origins Allowlist (Pisahkan koma)
                </label>
                <input
                  type="text"
                  value={formData.origins}
                  onChange={(e) => setFormData({ ...formData, origins: e.target.value })}
                  placeholder="https://app.domain.com, http://localhost:3000"
                  className="w-full px-3 py-1.5 rounded bg-surface-subtle border border-border text-foreground font-mono"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-foreground-muted">
                  Uptime Kuma URL
                  <input type="url" value={formData.kuma_url} onChange={e => setFormData({ ...formData, kuma_url: e.target.value })}
                    className="mt-1 w-full rounded border border-border bg-surface-subtle px-3 py-1.5 text-foreground" />
                </label>
                <label className="block text-foreground-muted">
                  Health Check URL
                  <input type="url" value={formData.health_url} onChange={e => setFormData({ ...formData, health_url: e.target.value })}
                    className="mt-1 w-full rounded border border-border bg-surface-subtle px-3 py-1.5 text-foreground" />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-foreground-muted mb-1">Posisi X (Opt)</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.position_x}
                    onChange={(e) => setFormData({ ...formData, position_x: e.target.value })}
                    placeholder="Auto"
                    className="w-full px-2 py-1.5 rounded bg-surface-subtle border border-border text-foreground font-mono"
                  />
                </div>
                <div>
                  <label className="block text-foreground-muted mb-1">Posisi Y (Opt)</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.position_y}
                    onChange={(e) => setFormData({ ...formData, position_y: e.target.value })}
                    placeholder="0"
                    className="w-full px-2 py-1.5 rounded bg-surface-subtle border border-border text-foreground font-mono"
                  />
                </div>
                <div>
                  <label className="block text-foreground-muted mb-1">Posisi Z (Opt)</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.position_z}
                    onChange={(e) => setFormData({ ...formData, position_z: e.target.value })}
                    placeholder="Auto"
                    className="w-full px-2 py-1.5 rounded bg-surface-subtle border border-border text-foreground font-mono"
                  />
                </div>
              </div>

              {saveError && <p role="alert" className="text-sm text-danger">{saveError}</p>}
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" disabled={saving} onClick={closeEditModal} className="min-h-12 rounded-md border border-border-strong px-4">Batal</button>
                <button type="submit" disabled={saving} className="min-h-12 rounded-md bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-60">
                  {saving ? 'Menyimpan…' : isEditing ? 'Simpan proyek' : 'Simpan dan lanjutkan'}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Modal: Upload Logo */}
      {uploadModalOpen && uploadingTenant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={closeUploadModal}
        >
          <div
            className="w-full max-w-md p-6 rounded-xl bg-surface border border-border text-foreground"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">
                Upload Logo: {uploadingTenant.name}
              </h3>
              <button
                onClick={closeUploadModal}
                className="p-1 rounded text-foreground-dim hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadLogo} className="space-y-4 text-xs">
              <div>
                <p className="text-foreground-muted mb-3 text-[11px]">
                  Format: PNG, WebP, SVG (disanitasi otomatis). Maksimal 512 KB.
                </p>

                {/* Drag and Drop Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                      setUploadError('');
                      if (file.type.startsWith('image/')) {
                        setFilePreview(URL.createObjectURL(file));
                      } else {
                        setFilePreview(null);
                      }
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-xl p-5 text-center transition-all cursor-pointer ${
                    isDragging
                      ? 'border-accent bg-accent/10'
                      : 'border-border-strong/80 bg-surface-subtle/50 hover:border-zinc-500 hover:bg-surface-subtle/80'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png,.webp,.svg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setSelectedFile(file);
                      setUploadError('');
                      if (file && file.type.startsWith('image/')) {
                        setFilePreview(URL.createObjectURL(file));
                      } else {
                        setFilePreview(null);
                      }
                    }}
                  />

                  {selectedFile ? (
                    <div className="flex flex-col items-center space-y-2">
                      {filePreview ? (
                        <img
                          src={filePreview}
                          alt="Preview"
                          className="w-12 h-12 object-contain rounded-lg border border-border bg-background p-1"
                        />
                      ) : (
                        <UploadCloud className="w-8 h-8 text-accent mx-auto" />
                      )}
                      <div className="text-xs font-medium text-foreground">{selectedFile.name}</div>
                      <div className="text-[10px] text-foreground-dim">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </div>
                      <div className="text-[10px] text-accent hover:underline">
                        Klik atau seret file lain untuk mengganti
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center space-y-2">
                      <UploadCloud className="w-8 h-8 text-foreground-dim mx-auto" />
                      <div className="text-xs font-medium text-foreground">
                        Klik atau seret file logo ke sini
                      </div>
                      <div className="text-[10px] text-foreground-dim">
                        PNG, WebP, SVG (Maks. 512 KB)
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {uploadError && <p className="text-xs text-rose-400">{uploadError}</p>}

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={closeUploadModal}
                  className="px-3 py-1.5 rounded border border-border hover:bg-surface-subtle text-foreground-dim"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!selectedFile}
                  className="px-4 py-1.5 rounded bg-primary hover:bg-primary-hover text-primary-foreground font-medium disabled:opacity-50"
                >
                  Upload & Pasang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        title="Konfirmasi Hapus Tenant"
        message={`Apakah Anda yakin ingin menghapus tenant '${deleteConfirm.tenantName || deleteConfirm.tenantId}' secara permanen? Data telemetry yang terkait akan dihapus.`}
        confirmLabel="Hapus Permanen"
        cancelLabel="Batal"
        isDestructive={true}
        onConfirm={() => executeDelete(deleteConfirm.tenantId)}
        onCancel={() => setDeleteConfirm({ isOpen: false, tenantId: '', tenantName: '' })}
      />

      {/* Quick Connect & Setup Guide Modal */}
      <ConnectModal
        key={connectModalTenant?.id}
        tenant={connectModalTenant}
        onClose={() => setConnectModalTenant(null)}
        onCopyPrompt={handleCopyAgentPrompt}
        onCopySiteKey={handleCopySiteKey}
        promptCopied={!!(connectModalTenant && promptCopiedId === connectModalTenant.id)}
        keyCopied={!!(connectModalTenant && keyCopiedId === connectModalTenant.id)}
      />
    </div>
  );
}
