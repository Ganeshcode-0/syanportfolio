'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Film,
  User,
  Phone,
  Inbox,
  Shield,
  Save,
  Plus,
  Trash2,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Play,
  FolderKanban,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  AspectRatio,
  Category,
  InquirySubmission,
  PortfolioData,
  VideoWork,
} from '@/types/portfolio';
import { VideoEmbed } from './VideoEmbed';
import { CreatorLogoMark, CREATOR_ICON_OPTIONS } from './CreatorLogoMark';

type TabKey = 'videos' | 'categories' | 'profile' | 'contact' | 'inquiries' | 'security';

interface AdminDashboardClientProps {
  initialData: PortfolioData;
  initialInquiries: InquirySubmission[];
  adminEmail: string;
  storageMode?: 'upstash' | 'supabase' | 'local';
  isVercel?: boolean;
  cloudinaryConfigured?: boolean;
}

export function AdminDashboardClient({
  initialData,
  initialInquiries,
  adminEmail,
  storageMode = 'local',
  isVercel = false,
  cloudinaryConfigured = false,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [data, setData] = useState<PortfolioData>(initialData);
  const [inquiries, setInquiries] = useState<InquirySubmission[]>(initialInquiries);
  const [tab, setTab] = useState<TabKey>('videos');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [previewWorkId, setPreviewWorkId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<{
    id: string;
    progress: number;
  } | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState(adminEmail);
  const [newPassword, setNewPassword] = useState('');
  const [updatingAuth, setUpdatingAuth] = useState(false);

  const placeholderCount = data.works.filter((w) => w.isPlaceholder).length;
  const needsContactSetup =
    data.contact.whatsappUrl === 'https://wa.me/' ||
    data.contact.instagramUrl === 'https://www.instagram.com/';

  async function savePortfolio(nextData: PortfolioData = data) {
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextData),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({ type: 'err', text: json.error || 'Failed to save changes.' });
      } else {
        setData(json as PortfolioData);
        setToast({ type: 'ok', text: 'Portfolio saved and published live!' });
      }
    } catch {
      setToast({ type: 'err', text: 'Network error saving portfolio.' });
    } finally {
      setSaving(false);
    }
  }

  async function uploadVideoToCloudinary(targetId: string, file: File) {
    if (!file) return;
    setToast(null);
    setUploadingTarget({ id: targetId, progress: 0 });

    try {
      const signRes = await fetch('/api/cloudinary/sign', { method: 'POST' });
      const signJson = (await signRes.json()) as {
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        signature?: string;
        folder?: string;
        error?: string;
      };

      if (!signRes.ok || !signJson.cloudName || !signJson.apiKey || !signJson.signature) {
        setToast({
          type: 'err',
          text: signJson.error || 'Could not sign Cloudinary upload.',
        });
        setUploadingTarget(null);
        return;
      }

      const { cloudName, apiKey, timestamp, signature, folder } = signJson;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', String(timestamp));
      formData.append('signature', signature);
      if (folder) formData.append('folder', folder);

      const uploadResult = await new Promise<{
        secure_url: string;
        public_id?: string;
      }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(
          'POST',
          `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`
        );
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            const pct = Math.min(99, Math.round((ev.loaded / ev.total) * 100));
            setUploadingTarget({ id: targetId, progress: pct });
          }
        };
        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
              resolve(parsed);
            } else {
              reject(
                new Error(parsed?.error?.message || 'Cloudinary upload failed.')
              );
            }
          } catch {
            reject(new Error('Unexpected response from Cloudinary.'));
          }
        };
        xhr.onerror = () => reject(new Error('Network error uploading video.'));
        xhr.send(formData);
      });

      const autoPoster = uploadResult.public_id
        ? `https://res.cloudinary.com/${cloudName}/video/upload/so_0/${uploadResult.public_id}.jpg`
        : '';

      let nextData: PortfolioData;
      if (targetId === '__showreel__') {
        nextData = {
          ...data,
          showreel: {
            ...data.showreel,
            videoUrl: uploadResult.secure_url,
            posterUrl: autoPoster || data.showreel.posterUrl,
          },
        };
      } else {
        nextData = {
          ...data,
          works: data.works.map((w) =>
            w.id === targetId
              ? {
                  ...w,
                  videoUrl: uploadResult.secure_url,
                  posterUrl: autoPoster || w.posterUrl,
                  isPlaceholder: false,
                }
              : w
          ),
        };
      }

      setData(nextData);
      await savePortfolio(nextData);
      setToast({
        type: 'ok',
        text: 'Video uploaded to Cloudinary and published live!',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Video upload failed.';
      setToast({ type: 'err', text: msg });
    } finally {
      setUploadingTarget(null);
    }
  }

  async function uploadImageToCloudinary(
    targetKey: string,
    file: File,
    buildNextData: (uploadedUrl: string) => PortfolioData
  ) {
    setUploadingTarget({ id: targetKey, progress: 0 });
    setToast(null);
    try {
      const signRes = await fetch('/api/cloudinary/sign', { method: 'POST' });
      const signJson = (await signRes.json()) as {
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        signature?: string;
        folder?: string;
        error?: string;
      };
      if (!signRes.ok || !signJson.cloudName || !signJson.apiKey || !signJson.signature) {
        setToast({
          type: 'err',
          text: signJson.error || 'Connect Cloudinary keys or paste an image URL instead.',
        });
        return;
      }

      const form = new FormData();
      form.append('file', file);
      form.append('api_key', signJson.apiKey);
      form.append('timestamp', String(signJson.timestamp));
      form.append('signature', signJson.signature);
      form.append('folder', signJson.folder || 'sayn-edits-portfolio');

      const uploadedUrl = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(
          'POST',
          `https://api.cloudinary.com/v1_1/${signJson.cloudName}/image/upload`
        );
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setUploadingTarget({
              id: targetKey,
              progress: Math.round((ev.loaded / ev.total) * 100),
            });
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const parsed = JSON.parse(xhr.responseText) as { secure_url?: string };
            if (parsed.secure_url) resolve(parsed.secure_url);
            else reject(new Error('Image URL missing in response.'));
          } else {
            reject(new Error('Image upload failed.'));
          }
        };
        xhr.onerror = () => reject(new Error('Network error uploading image.'));
        xhr.send(form);
      });

      const nextData = buildNextData(uploadedUrl);
      setData(nextData);
      await savePortfolio(nextData);
      setToast({ type: 'ok', text: 'Image uploaded and saved live!' });
    } catch (err) {
      setToast({
        type: 'err',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploadingTarget(null);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  function addNewWork() {
    const nextNum = String(data.works.length + 1).padStart(3, '0');
    const targetCat =
      catFilter !== 'all' ? catFilter : data.categories[0]?.id || 'cat-head-talking';
    const isVert =
      targetCat === 'cat-head-talking' || targetCat === 'cat-real-estate';
    const created: VideoWork = {
      id: `work-${Date.now()}`,
      indexLabel: nextNum,
      categoryId: targetCat,
      title: 'New Video Project',
      year: String(new Date().getFullYear()),
      description: 'Add a short editing breakdown here.',
      videoUrl: '',
      posterUrl: '',
      aspectRatio: isVert ? '9:16' : '16:9',
      durationLabel: '0:45 REEL',
      isPlaceholder: false,
      published: true,
      displayOrder: data.works.length + 1,
    };
    setData((prev) => ({ ...prev, works: [...prev.works, created] }));
  }

  function updateWork(id: string, patch: Partial<VideoWork>) {
    setData((prev) => ({
      ...prev,
      works: prev.works.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  }

  function removeWork(id: string) {
    setData((prev) => ({
      ...prev,
      works: prev.works.filter((w) => w.id !== id),
    }));
  }

  function addNewCategory() {
    const count = data.categories.length + 1;
    const newId = `cat-${Date.now()}`;
    const slug = `category-${count}`;
    const newCat: Category = {
      id: newId,
      slug: slug,
      name: `NEW CATEGORY ${count}`,
      shortTitle: `Category ${count}`,
      tagline: 'High-impact edits crafted for maximum audience retention.',
      iconKey: 'head-talking',
      displayOrder: count,
      published: true,
      packages: [],
    };
    setData((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
    setToast({
      type: 'ok',
      text: 'New category created! Fill details and click "Save Changes".',
    });
  }

  function updateCategory(id: string, patch: Partial<Category>) {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  }

  function removeCategory(id: string) {
    if (data.categories.length <= 1) {
      alert('You must have at least one category.');
      return;
    }
    const hasWorks = data.works.some((w) => w.categoryId === id);
    if (
      hasWorks &&
      !confirm(
        'Some videos are assigned to this category. Deleting it will reassign those videos to the first category. Continue?'
      )
    ) {
      return;
    }
    setData((prev) => {
      const remaining = prev.categories.filter((c) => c.id !== id);
      const fallbackId = remaining[0]?.id || '';
      return {
        ...prev,
        categories: remaining,
        works: prev.works.map((w) =>
          w.categoryId === id ? { ...w, categoryId: fallbackId } : w
        ),
      };
    });
    setToast({ type: 'ok', text: 'Category removed. Remember to Save Changes!' });
  }

  async function toggleInquiryRead(id: string, read: boolean) {
    const res = await fetch('/api/inquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, read }),
    });
    if (res.ok) setInquiries(await res.json());
  }

  async function deleteInquiry(id: string) {
    const res = await fetch('/api/inquiries', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setInquiries(await res.json());
  }

  async function handleSecurityUpdate(e: React.FormEvent) {
    e.preventDefault();
    setUpdatingAuth(true);
    setToast(null);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newEmail, newPassword }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setToast({ type: 'err', text: json.error || 'Could not update login.' });
      } else {
        setCurrentPassword('');
        setNewPassword('');
        setToast({ type: 'ok', text: 'Admin login credentials updated!' });
      }
    } catch {
      setToast({ type: 'err', text: 'Error updating credentials.' });
    } finally {
      setUpdatingAuth(false);
    }
  }

  const tabs: { key: TabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'videos', label: 'Videos', icon: <Film className="w-4 h-4" />, badge: data.works.length },
    { key: 'categories', label: 'Categories', icon: <FolderKanban className="w-4 h-4" />, badge: data.categories.length },
    { key: 'profile', label: 'Profile & Site', icon: <User className="w-4 h-4" /> },
    { key: 'contact', label: 'Contact & Clients', icon: <Phone className="w-4 h-4" /> },
    {
      key: 'inquiries',
      label: 'Inquiries',
      icon: <Inbox className="w-4 h-4" />,
      badge: inquiries.filter((i) => !i.read).length || undefined,
    },
    { key: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> },
  ];

  const visibleWorks = data.works.filter((w) =>
    catFilter === 'all' ? true : w.categoryId === catFilter
  );

  return (
    <div className="min-h-screen bg-[#06060a] text-[#f8fafc] pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0b0b12]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-lg bg-[#10b981] font-display font-black text-xs tracking-wider">
              {data.profile.monogram}
            </span>
            <div>
              <h1 className="font-display font-extrabold text-sm sm:text-base uppercase tracking-tight">
                Portfolio Management
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Signed in as {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 hover:border-[#10b981] text-xs font-bold text-slate-200 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#4ade80]" />
              <span className="hidden sm:inline">View Live Site</span>
            </Link>

            <button
              type="button"
              onClick={() => savePortfolio()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white text-xs font-bold transition-colors disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/15 hover:border-rose-500/60 text-slate-300 hover:text-rose-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        {/* Toast Feedback */}
        {toast && (
          <div
            className={`mb-5 flex items-center gap-2 px-4 py-3 rounded-2xl text-xs sm:text-sm font-medium ${
              toast.type === 'ok'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                : 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast.text}</span>
          </div>
        )}

        {/* Storage Persistence Notice if on Vercel with local mode */}
        {storageMode === 'local' && isVercel && (
          <div className="mb-6 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-indigo-100">
                <strong className="font-bold">Vercel Read-Only Notice:</strong>{' '}
                Vercel serverless file system is read-only, so changes cannot be written to disk. To save changes live from this dashboard, connect free <strong>Upstash Redis</strong> (or Supabase) in Vercel Storage / Environment Variables, then click <strong>Redeploy</strong>.
              </div>
            </div>
          </div>
        )}

        {/* Helpful Setup Reminder Banner */}
        {(placeholderCount > 0 || needsContactSetup) && (
          <div className="mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-amber-100">
                <strong className="font-bold">Ready for your real links:</strong>{' '}
                {placeholderCount > 0 && (
                  <span>{placeholderCount} sample placeholder reels active. </span>
                )}
                {needsContactSetup && (
                  <span>
                    Paste your exact WhatsApp QR URL and Instagram handle in the{' '}
                    <strong>Contact &amp; Clients</strong> tab.
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab(needsContactSetup ? 'contact' : 'videos')}
              className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg bg-amber-400 text-black text-xs font-bold shrink-0"
            >
              Update Now
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-7">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-colors border ${
                tab === item.key
                  ? 'bg-[#10b981] text-white border-[#10b981]'
                  : 'bg-[#111118] text-slate-300 border-white/10 hover:border-[#10b981]/50'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full bg-black/30 text-[10px]">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: VIDEOS */}
        {tab === 'videos' && (
          <div className="space-y-6">
            {/* Cloudinary Direct Video Upload Status Banner */}
            {cloudinaryConfigured ? (
              <div className="rounded-2xl bg-emerald-500/10 border border-[#10b981]/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-xs text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span>
                    <strong className="text-[#4ade80]">Direct Video Upload Connected:</strong>{' '}
                    Click <strong>Upload Video</strong> on any slot below to upload <code>.mp4</code> / <code>.mov</code> straight to Cloudinary (zero YouTube buttons).
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-4 py-3.5 text-xs text-amber-100 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-300">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>Connect Your Cloudinary Keys to Enable 1-Click Direct Video Upload</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Add your 3 keys from Cloudinary Dashboard inside <code className="text-[#86efac]">.env.local</code> (local) or <strong>Vercel &rarr; Settings &rarr; Environment Variables</strong> (live site):
                  <span className="block mt-1 font-mono text-[11px] text-[#86efac]">
                    CLOUDINARY_CLOUD_NAME • CLOUDINARY_API_KEY • CLOUDINARY_API_SECRET
                  </span>
                  <span className="block mt-1 text-slate-300">
                    Or host videos in GitHub under <code className="text-[#86efac]">public/videos/your-edit.mp4</code> (&le; 50MB/file recommended) and enter <code className="text-[#86efac]">/videos/your-edit.mp4</code> below.
                  </span>
                </p>
              </div>
            )}

            {/* 16:9 Intro Showreel Editor */}
            <div className="rounded-2xl bg-[#111118] border border-[#10b981]/40 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#4ade80]">
                    HOMEPAGE FEATURED PLAYER
                  </span>
                  <h2 className="font-display font-bold text-lg text-white">
                    Intro Showreel (16:9)
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.showreel?.enabled ?? true}
                      onChange={(e) =>
                        setData({
                          ...data,
                          showreel: {
                            ...data.showreel,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#10b981]"
                    />
                    <span>Show 16:9 Showreel</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setPreviewWorkId(
                        previewWorkId === '__showreel__' ? null : '__showreel__'
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-[#10b981] text-xs font-bold"
                  >
                    <Play className="w-3 h-3" />
                    <span>
                      {previewWorkId === '__showreel__' ? 'Hide Preview' : 'Preview 16:9'}
                    </span>
                  </button>
                </div>
              </div>

              {previewWorkId === '__showreel__' && (
                <div className="max-w-xl">
                  <VideoEmbed
                    videoUrl={data.showreel.videoUrl}
                    posterUrl={data.showreel.posterUrl}
                    title={data.showreel.title}
                    aspectRatio="16:9"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Showreel Title
                  </label>
                  <input
                    type="text"
                    value={data.showreel?.title || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        showreel: { ...data.showreel, title: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    value={data.showreel?.badge || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        showreel: { ...data.showreel, badge: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#86efac] mb-1">
                    16:9 Video Link (MP4, Cloudinary, YouTube, Vimeo)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={data.showreel?.videoUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          showreel: { ...data.showreel, videoUrl: e.target.value },
                        })
                      }
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/50 border border-[#10b981]/40 text-xs text-white"
                    />
                    <label
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-extrabold shrink-0 cursor-pointer transition-colors ${
                        uploadingTarget?.id === '__showreel__'
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#10b981] hover:bg-[#059669] text-black'
                      }`}
                    >
                      {uploadingTarget?.id === '__showreel__' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{uploadingTarget.progress}%</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="video/mp4,video/quicktime,video/webm,video/*"
                        disabled={Boolean(uploadingTarget)}
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) uploadVideoToCloudinary('__showreel__', f);
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Poster Image URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={data.showreel?.posterUrl || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        showreel: { ...data.showreel, posterUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCatFilter('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                    catFilter === 'all'
                      ? 'bg-white text-black border-white'
                      : 'border-white/15 text-slate-300'
                  }`}
                >
                  All Categories
                </button>
                {data.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCatFilter(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                      catFilter === cat.id
                        ? 'bg-white text-black border-white'
                        : 'border-white/15 text-slate-300'
                    }`}
                  >
                    {cat.shortTitle}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={addNewWork}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-black font-bold text-xs self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add Video Project</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {visibleWorks.map((work) => (
                <div
                  key={work.id}
                  className="rounded-2xl bg-[#111118] border border-white/10 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-[#4ade80]">
                        ID {work.indexLabel}
                      </span>
                      {work.isPlaceholder && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                          PLACEHOLDER
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewWorkId(previewWorkId === work.id ? null : work.id)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-[#10b981] text-[11px] font-bold"
                      >
                        <Play className="w-3 h-3" />
                        <span>{previewWorkId === work.id ? 'Hide' : 'Preview'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeWork(work.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                        title="Delete video"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {previewWorkId === work.id && (
                    <VideoEmbed
                      videoUrl={work.videoUrl}
                      posterUrl={work.posterUrl}
                      title={work.title}
                      aspectRatio={work.aspectRatio}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={work.title}
                        onChange={(e) => updateWork(work.id, { title: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Category
                      </label>
                      <select
                        value={work.categoryId}
                        onChange={(e) =>
                          updateWork(work.id, { categoryId: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                      >
                        {data.categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.shortTitle}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#86efac] mb-1">
                      Video Link or Upload Video (.mp4 / .mov)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={work.videoUrl}
                        onChange={(e) =>
                          updateWork(work.id, {
                            videoUrl: e.target.value,
                            isPlaceholder: e.target.value.startsWith('/videos/')
                              ? work.isPlaceholder
                              : false,
                          })
                        }
                        placeholder="https://res.cloudinary.com/.../video.mp4 or click Upload"
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/50 border border-[#10b981]/40 focus:border-[#10b981] text-xs text-white focus:outline-none"
                      />
                      <label
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[11px] font-extrabold shrink-0 cursor-pointer transition-colors ${
                          uploadingTarget?.id === work.id
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#10b981] hover:bg-[#059669] text-black'
                        }`}
                      >
                        {uploadingTarget?.id === work.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>{uploadingTarget.progress}%</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Video</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="video/mp4,video/quicktime,video/webm,video/*"
                          disabled={Boolean(uploadingTarget)}
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f) uploadVideoToCloudinary(work.id, f);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Thumbnail / Poster URL (Recommended for Instagram &amp; Drive links)
                    </label>
                    <input
                      type="text"
                      value={work.posterUrl}
                      onChange={(e) =>
                        updateWork(work.id, { posterUrl: e.target.value })
                      }
                      placeholder="https://... or /posters/head-talking.jpg"
                      className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Ratio
                      </label>
                      <select
                        value={work.aspectRatio}
                        onChange={(e) =>
                          updateWork(work.id, {
                            aspectRatio: e.target.value as AspectRatio,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                      >
                        <option value="9:16">9:16 Vertical</option>
                        <option value="16:9">16:9 Widescreen</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Year
                      </label>
                      <input
                        type="text"
                        value={work.year}
                        onChange={(e) => updateWork(work.id, { year: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Badge Label
                      </label>
                      <input
                        type="text"
                        value={work.durationLabel}
                        onChange={(e) =>
                          updateWork(work.id, { durationLabel: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={work.description}
                      onChange={(e) =>
                        updateWork(work.id, { description: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={work.published}
                        onChange={(e) =>
                          updateWork(work.id, { published: e.target.checked })
                        }
                        className="accent-[#10b981]"
                      />
                      <span>Published on Site</span>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={work.isPlaceholder}
                        onChange={(e) =>
                          updateWork(work.id, { isPlaceholder: e.target.checked })
                        }
                        className="accent-[#10b981]"
                      />
                      <span>Mark as Sample Reel</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORIES */}
        {tab === 'categories' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111118] border border-white/10 rounded-2xl p-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#4ade80]">
                  PORTFOLIO STRUCTURE
                </span>
                <h2 className="font-display font-bold text-lg text-white">
                  Categories ({data.categories.length})
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Create custom categories (e.g. 3D VFX, Gaming, Podcasts, Real Estate).
                  Videos can be assigned to any category.
                </p>
              </div>

              <button
                type="button"
                onClick={addNewCategory}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-black text-xs font-extrabold uppercase tracking-wider transition-all shadow-[0_4px_16px_rgba(16,185,129,0.35)] hover:scale-105"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.categories.map((cat, idx) => {
                const catWorksCount = data.works.filter((w) => w.categoryId === cat.id).length;
                return (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-[#111118] border border-white/10 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-[#10b981]/20 border border-[#10b981]/40 text-[#4ade80] text-xs font-extrabold flex items-center justify-center">
                          0{idx + 1}
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-sm text-white">
                            {cat.shortTitle || cat.name}
                          </h3>
                          <span className="text-[10px] text-slate-400">
                            {catWorksCount} {catWorksCount === 1 ? 'Video' : 'Videos'} assigned
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCategory(cat.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          Full Title (Uppercase)
                        </label>
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) =>
                            updateCategory(cat.id, { name: e.target.value })
                          }
                          placeholder="e.g. PODCAST REELS"
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          Short Label (Tabs &amp; Badges)
                        </label>
                        <input
                          type="text"
                          value={cat.shortTitle}
                          onChange={(e) =>
                            updateCategory(cat.id, { shortTitle: e.target.value })
                          }
                          placeholder="e.g. Podcasts"
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          URL Slug
                        </label>
                        <input
                          type="text"
                          value={cat.slug}
                          onChange={(e) =>
                            updateCategory(cat.id, {
                              slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                            })
                          }
                          placeholder="e.g. podcasts"
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          Icon Graphic
                        </label>
                        <select
                          value={cat.iconKey}
                          onChange={(e) =>
                            updateCategory(cat.id, { iconKey: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                        >
                          <option value="head-talking">Head Talking</option>
                          <option value="motion-graphics">Motion Graphics</option>
                          <option value="real-estate">Real Estate</option>
                          <option value="saas-animations">SaaS Animations</option>
                          <option value="film">Film &amp; Cinema</option>
                          <option value="sparkles">Visual Effects</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          Display Order
                        </label>
                        <input
                          type="number"
                          value={cat.displayOrder}
                          onChange={(e) =>
                            updateCategory(cat.id, {
                              displayOrder: Number(e.target.value) || 1,
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Hero Tagline / Description
                      </label>
                      <input
                        type="text"
                        value={cat.tagline}
                        onChange={(e) =>
                          updateCategory(cat.id, { tagline: e.target.value })
                        }
                        placeholder="Tagline shown under category cards"
                        className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                      />
                    </div>

                    <div className="pt-1 flex items-center justify-between text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cat.published}
                          onChange={(e) =>
                            updateCategory(cat.id, { published: e.target.checked })
                          }
                          className="accent-[#10b981]"
                        />
                        <span>Show on Website</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setCatFilter(cat.id);
                          setTab('videos');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4ade80] hover:underline"
                      >
                        <span>View {catWorksCount} Videos &rarr;</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PROFILE & HERO */}
        {tab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#4ade80]">
                Hero Section &amp; Brand Identity
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Brand Part 1
                  </label>
                  <input
                    type="text"
                    value={data.profile.line1}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, line1: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Brand Part 2
                  </label>
                  <input
                    type="text"
                    value={data.profile.line2}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, line2: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Monogram
                  </label>
                  <input
                    type="text"
                    value={data.profile.monogram}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, monogram: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Hero Availability Pill
                </label>
                <input
                  type="text"
                  value={data.profile.heroAvailabilityText ?? 'Hurry, only 3 spots left.'}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, heroAvailabilityText: e.target.value },
                    })
                  }
                  placeholder="Hurry, only 3 spots left."
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Hero Headline (White)
                  </label>
                  <input
                    type="text"
                    value={data.profile.heroHeadlineLine1 ?? 'Editing That'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, heroHeadlineLine1: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#4ade80] mb-1">
                    Hero Headline (Green Accent)
                  </label>
                  <input
                    type="text"
                    value={data.profile.heroHeadlineAccent ?? 'Grows Channels.'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, heroHeadlineAccent: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Clients Badge
                  </label>
                  <input
                    type="text"
                    value={data.profile.heroClientsBadge ?? '20+'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, heroClientsBadge: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm font-bold"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Clients Proof Text
                  </label>
                  <input
                    type="text"
                    value={data.profile.heroClientsLabel ?? 'Worked with 20+ Creators'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, heroClientsLabel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Hero &amp; About Bio
                </label>
                <textarea
                  rows={3}
                  value={data.profile.bio}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, bio: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  About Portrait Image URL
                </label>
                <input
                  type="text"
                  value={data.profile.portraitUrl}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, portraitUrl: e.target.value },
                    })
                  }
                  placeholder="/images/portrait.png or https://..."
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.profile.showPhoto}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, showPhoto: e.target.checked },
                      })
                    }
                    className="accent-[#10b981]"
                  />
                  <span>Show Face / Portrait Photo</span>
                </label>
              </div>
            </div>

            <div className="rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#4ade80]">
                    Numbers Section &amp; Service Taglines
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Customize &ldquo;Numbers That Speak Volumes&rdquo; metrics and Service cards.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const created = {
                      id: `st-${Date.now()}`,
                      value: '100+',
                      label: 'New Metric',
                      icon: 'sparkles' as const,
                    };
                    setData({
                      ...data,
                      profile: {
                        ...data.profile,
                        stats: [...data.profile.stats, created],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10b981] hover:bg-[#059669] text-black text-[11px] font-extrabold shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Metric</span>
                </button>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Numbers Section Heading
                </label>
                <input
                  type="text"
                  value={data.profile.numbersHeading ?? 'Numbers That Speak Volumes'}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, numbersHeading: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {data.profile.stats.map((st, idx) => (
                  <div
                    key={st.id}
                    className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2 relative"
                  >
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) => {
                          const stats = [...data.profile.stats];
                          stats[idx] = { ...st, value: e.target.value };
                          setData({ ...data, profile: { ...data.profile, stats } });
                        }}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-sm font-bold"
                      />
                      {data.profile.stats.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const stats = data.profile.stats.filter((s) => s.id !== st.id);
                            setData({ ...data, profile: { ...data.profile, stats } });
                          }}
                          className="p-1.5 rounded bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                          aria-label="Remove metric"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={st.label}
                      onChange={(e) => {
                        const stats = [...data.profile.stats];
                        stats[idx] = { ...st, label: e.target.value };
                        setData({ ...data, profile: { ...data.profile, stats } });
                      }}
                      className="w-full px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <label className="block text-[11px] font-bold text-slate-400">
                  Category Taglines (Shown in Hero Cards)
                </label>
                {data.categories.map((cat, idx) => (
                  <div key={cat.id} className="space-y-1">
                    <span className="text-[11px] font-bold text-[#4ade80]">
                      {cat.shortTitle}
                    </span>
                    <input
                      type="text"
                      value={cat.tagline}
                      onChange={(e) => {
                        const categories = [...data.categories];
                        categories[idx] = { ...cat, tagline: e.target.value };
                        setData({ ...data, categories });
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Why Me & Process Section Editors */}
            <div className="rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#4ade80]">
                Why Me Section (3 Cards)
              </h2>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={data.profile.whyMeHeading ?? 'More than just "cutting" footage.'}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, whyMeHeading: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Section Subheading
                </label>
                <textarea
                  rows={2}
                  value={
                    data.profile.whyMeSubheading ??
                    'Every frame is shaped with intention — from clean cuts and motion to balanced color and sound.'
                  }
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, whyMeSubheading: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                />
              </div>
              <div className="space-y-3 pt-1">
                {(data.profile.whyMeCards || []).map((card, idx) => (
                  <div
                    key={card.id}
                    className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2"
                  >
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => {
                        const next = [...(data.profile.whyMeCards || [])];
                        next[idx] = { ...card, title: e.target.value };
                        setData({ ...data, profile: { ...data.profile, whyMeCards: next } });
                      }}
                      className="w-full px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-xs font-bold text-[#4ade80]"
                    />
                    <textarea
                      rows={2}
                      value={card.desc}
                      onChange={(e) => {
                        const next = [...(data.profile.whyMeCards || [])];
                        next[idx] = { ...card, desc: e.target.value };
                        setData({ ...data, profile: { ...data.profile, whyMeCards: next } });
                      }}
                      className="w-full px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#4ade80]">
                Process Steps (01 – 04)
              </h2>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Process Heading
                </label>
                <input
                  type="text"
                  value={data.profile.processHeading ?? 'From Raw File to Render.'}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, processHeading: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>
              <div className="space-y-2.5">
                {(data.profile.processSteps || []).map((step, idx) => (
                  <div
                    key={step.id}
                    className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#4ade80]">
                        {step.num}
                      </span>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => {
                          const next = [...(data.profile.processSteps || [])];
                          next[idx] = { ...step, title: e.target.value };
                          setData({
                            ...data,
                            profile: { ...data.profile, processSteps: next },
                          });
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-xs font-bold"
                      />
                    </div>
                    <input
                      type="text"
                      value={step.desc}
                      onChange={(e) => {
                        const next = [...(data.profile.processSteps || [])];
                        next[idx] = { ...step, desc: e.target.value };
                        setData({
                          ...data,
                          profile: { ...data.profile, processSteps: next },
                        });
                      }}
                      className="w-full px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Creators Worked With & Brand Logos Editor */}
            <div className="lg:col-span-2 rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#4ade80]">
                    Creators Worked With &amp; Logos
                  </h2>
                  <p className="text-xs text-slate-400">
                    Customize creator logos (used in the Creators Strip and Hero proof badges). Choose a built-in logo icon or paste/upload a custom logo URL.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const created = {
                      id: `cr-${Date.now()}`,
                      name: 'New Creator',
                      initials: 'NC',
                      logoUrl: '',
                      iconKey: 'aperture',
                    };
                    setData({
                      ...data,
                      profile: {
                        ...data.profile,
                        creatorLogos: [...(data.profile.creatorLogos || []), created],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-black text-xs font-extrabold self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Creator Logo</span>
                </button>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Strip Label
                </label>
                <input
                  type="text"
                  value={data.profile.creatorsStripHeading ?? 'Creators Worked With'}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, creatorsStripHeading: e.target.value },
                    })
                  }
                  className="w-full max-w-sm px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {(data.profile.creatorLogos || []).map((creator, idx) => (
                  <div
                    key={creator.id}
                    className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-black border border-[#10b981]/40 flex items-center justify-center text-white shrink-0 overflow-hidden">
                        <CreatorLogoMark
                          name={creator.name}
                          initials={creator.initials}
                          logoUrl={creator.logoUrl}
                          iconKey={creator.iconKey}
                          size="md"
                        />
                      </div>
                      <input
                        type="text"
                        value={creator.name}
                        onChange={(e) => {
                          const next = [...(data.profile.creatorLogos || [])];
                          next[idx] = { ...creator, name: e.target.value };
                          setData({
                            ...data,
                            profile: { ...data.profile, creatorLogos: next },
                          });
                        }}
                        placeholder="Creator Name"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={creator.initials}
                        maxLength={4}
                        onChange={(e) => {
                          const next = [...(data.profile.creatorLogos || [])];
                          next[idx] = { ...creator, initials: e.target.value.toUpperCase() };
                          setData({
                            ...data,
                            profile: { ...data.profile, creatorLogos: next },
                          });
                        }}
                        placeholder="AM"
                        className="w-14 px-2 py-1.5 rounded bg-black/60 border border-white/15 text-xs font-extrabold text-center text-[#4ade80]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (data.profile.creatorLogos || []).filter(
                            (x) => x.id !== creator.id
                          );
                          setData({
                            ...data,
                            profile: { ...data.profile, creatorLogos: next },
                          });
                        }}
                        aria-label="Remove creator"
                        className="p-1.5 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={creator.iconKey || 'aperture'}
                        onChange={(e) => {
                          const next = [...(data.profile.creatorLogos || [])];
                          next[idx] = { ...creator, iconKey: e.target.value };
                          setData({
                            ...data,
                            profile: { ...data.profile, creatorLogos: next },
                          });
                        }}
                        className="px-2 py-1.5 rounded bg-black/60 border border-white/15 text-[11px] text-slate-200"
                      >
                        {CREATOR_ICON_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key} className="bg-[#111]">
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <label className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded bg-[#10b981]/20 hover:bg-[#10b981]/35 border border-[#10b981]/50 text-[#4ade80] text-[11px] font-bold cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>
                          {uploadingTarget?.id === creator.id
                            ? `${uploadingTarget.progress}%`
                            : 'Upload Logo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (!f) return;
                            uploadImageToCloudinary(creator.id, f, (url) => {
                              const next = [...(data.profile.creatorLogos || [])];
                              next[idx] = { ...creator, logoUrl: url };
                              return {
                                ...data,
                                profile: { ...data.profile, creatorLogos: next },
                              };
                            });
                          }}
                        />
                      </label>
                    </div>

                    <input
                      type="text"
                      value={creator.logoUrl}
                      onChange={(e) => {
                        const next = [...(data.profile.creatorLogos || [])];
                        next[idx] = { ...creator, logoUrl: e.target.value };
                        setData({
                          ...data,
                          profile: { ...data.profile, creatorLogos: next },
                        });
                      }}
                      placeholder="Custom Logo URL (/images/... or https://...)"
                      className="w-full px-2.5 py-1.5 rounded bg-black/60 border border-white/15 text-[11px] text-slate-300"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials Editor */}
            <div className="lg:col-span-2 rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#4ade80]">
                    Client Testimonials
                  </h2>
                  <p className="text-xs text-slate-400">
                    Customize section badge, heading, subheading, and creator reviews.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const created = {
                      id: `test-${Date.now()}`,
                      name: 'New Client',
                      initials: 'NC',
                      avatarUrl: '',
                      quote: 'Clean editing, fast turnaround, and high retention.',
                    };
                    setData({
                      ...data,
                      profile: {
                        ...data.profile,
                        testimonials: [...(data.profile.testimonials || []), created],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-black text-xs font-extrabold self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Testimonial</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={data.profile.testimonialsBadge ?? 'Testimonials'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, testimonialsBadge: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Testimonials Heading
                  </label>
                  <input
                    type="text"
                    value={data.profile.testimonialsHeading ?? 'Trusted by Creators.'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, testimonialsHeading: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Testimonials Subheading
                  </label>
                  <input
                    type="text"
                    value={
                      data.profile.testimonialsSubheading ??
                      'Feedback from creators and brands who rely on consistent, high-quality editing and a smooth creative workflow.'
                    }
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, testimonialsSubheading: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(data.profile.testimonials || []).map((t, idx) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={4}
                        value={
                          t.initials ??
                          t.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                        }
                        onChange={(e) => {
                          const next = [...(data.profile.testimonials || [])];
                          next[idx] = { ...t, initials: e.target.value.toUpperCase() };
                          setData({
                            ...data,
                            profile: { ...data.profile, testimonials: next },
                          });
                        }}
                        placeholder="DB"
                        className="w-12 px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-extrabold text-center text-[#4ade80]"
                      />
                      <input
                        type="text"
                        value={t.name}
                        onChange={(e) => {
                          const next = [...(data.profile.testimonials || [])];
                          next[idx] = { ...t, name: e.target.value };
                          setData({
                            ...data,
                            profile: { ...data.profile, testimonials: next },
                          });
                        }}
                        placeholder="Client Name"
                        className="flex-1 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (data.profile.testimonials || []).filter(
                            (x) => x.id !== t.id
                          );
                          setData({
                            ...data,
                            profile: { ...data.profile, testimonials: next },
                          });
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25"
                        aria-label="Remove testimonial"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={t.avatarUrl || ''}
                      onChange={(e) => {
                        const next = [...(data.profile.testimonials || [])];
                        next[idx] = { ...t, avatarUrl: e.target.value };
                        setData({
                          ...data,
                          profile: { ...data.profile, testimonials: next },
                        });
                      }}
                      placeholder="Optional Creator Logo / Photo URL (https://... or /images/...)"
                      className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[11px] text-slate-300"
                    />
                    <textarea
                      rows={2}
                      value={t.quote}
                      onChange={(e) => {
                        const next = [...(data.profile.testimonials || [])];
                        next[idx] = { ...t, quote: e.target.value };
                        setData({
                          ...data,
                          profile: { ...data.profile, testimonials: next },
                        });
                      }}
                      placeholder="Client review quote"
                      className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Editor */}
            <div className="lg:col-span-2 rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#4ade80]">
                    Frequently Asked Questions (FAQ)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Customize FAQ heading, subheading, questions, and answers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const created = {
                      id: `faq-${Date.now()}`,
                      question: 'New Question?',
                      answer: 'Write your clear answer here.',
                    };
                    setData({
                      ...data,
                      profile: {
                        ...data.profile,
                        faqs: [...(data.profile.faqs || []), created],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-black text-xs font-extrabold self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add FAQ</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={data.profile.faqBadge ?? 'FAQ'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, faqBadge: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Heading (White)
                  </label>
                  <input
                    type="text"
                    value={data.profile.faqHeading ?? 'Frequently Asked'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, faqHeading: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#4ade80] mb-1">
                    Heading (Green Accent)
                  </label>
                  <input
                    type="text"
                    value={data.profile.faqHeadingAccent ?? 'Questions.'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, faqHeadingAccent: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Subheading
                  </label>
                  <input
                    type="text"
                    value={
                      data.profile.faqSubheading ??
                      'Common questions about turnaround time, revisions, and how we work together.'
                    }
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, faqSubheading: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {(data.profile.faqs || []).map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...(data.profile.faqs || [])];
                          next[idx] = { ...faq, question: e.target.value };
                          setData({
                            ...data,
                            profile: { ...data.profile, faqs: next },
                          });
                        }}
                        placeholder="Question"
                        className="flex-1 px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (data.profile.faqs || []).filter(
                            (x) => x.id !== faq.id
                          );
                          setData({
                            ...data,
                            profile: { ...data.profile, faqs: next },
                          });
                        }}
                        className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25"
                        aria-label="Remove FAQ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...(data.profile.faqs || [])];
                        next[idx] = { ...faq, answer: e.target.value };
                        setData({
                          ...data,
                          profile: { ...data.profile, faqs: next },
                        });
                      }}
                      placeholder="Answer"
                      className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* About Me Section Editor */}
            <div className="lg:col-span-2 rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#4ade80]">
                    About Me Section (Bottom of Portfolio)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Edit your headline, workflow accordion points, and bottom footer copyright.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextIndex = (data.profile.aboutItems || []).length + 1;
                    const nextNum = String(nextIndex).padStart(2, '0');
                    const created = {
                      id: `about-${Date.now()}`,
                      number: nextNum,
                      title: `${nextNum}. New Highlight`,
                      content: 'Describe your editing workflow, software, or client turnaround here.',
                    };
                    setData({
                      ...data,
                      profile: {
                        ...data.profile,
                        aboutItems: [...(data.profile.aboutItems || []), created],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-black text-xs font-extrabold self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add About Item</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={data.profile.aboutSectionTitle ?? 'About Me'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, aboutSectionTitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={data.profile.aboutCtaLabel ?? 'Get In Touch'}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, aboutCtaLabel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Footer Brand Copyright
                  </label>
                  <input
                    type="text"
                    value={data.profile.footerCopyright}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, footerCopyright: e.target.value },
                      })
                    }
                    placeholder="SAYN EDITS"
                    className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#86efac] mb-1">
                    About Me Headline
                  </label>
                  <input
                    type="text"
                    value={data.profile.aboutHeadline}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, aboutHeadline: e.target.value },
                      })
                    }
                    placeholder="I CUT FOR RETENTION, ANIMATE WITH PRECISION..."
                    className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Footer Tagline Description
                  </label>
                  <input
                    type="text"
                    value={
                      data.profile.footerDescription ??
                      'High-retention Head Talking reels, dynamic Motion Graphics, luxury Real Estate tours & SaaS Animations.'
                    }
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, footerDescription: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  About Me Bio Paragraph
                </label>
                <textarea
                  rows={2}
                  value={data.profile.aboutBio ?? data.profile.bio}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, aboutBio: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                />
              </div>

              <div className="space-y-3">
                <label className="block text-[11px] font-bold text-slate-400">
                  About Me Accordion Items ({(data.profile.aboutItems || []).length})
                </label>

                {(data.profile.aboutItems || []).map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-black/40 border border-white/10 p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="w-24">
                        <label className="block text-[10px] text-slate-400 mb-1">
                          Number
                        </label>
                        <input
                          type="text"
                          value={item.number}
                          onChange={(e) => {
                            const nextItems = [...(data.profile.aboutItems || [])];
                            nextItems[idx] = { ...item, number: e.target.value };
                            setData({
                              ...data,
                              profile: { ...data.profile, aboutItems: nextItems },
                            });
                          }}
                          className="w-full px-2.5 py-2 rounded-lg bg-black/60 border border-white/15 text-xs font-bold text-[#4ade80]"
                        />
                      </div>

                      <div className="flex-1">
                        <label className="block text-[10px] text-slate-400 mb-1">
                          Heading Title
                        </label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const nextItems = [...(data.profile.aboutItems || [])];
                            nextItems[idx] = { ...item, title: e.target.value };
                            setData({
                              ...data,
                              profile: { ...data.profile, aboutItems: nextItems },
                            });
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-sm font-semibold"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextItems = (data.profile.aboutItems || []).filter(
                            (a) => a.id !== item.id
                          );
                          setData({
                            ...data,
                            profile: { ...data.profile, aboutItems: nextItems },
                          });
                        }}
                        aria-label="Delete about item"
                        className="self-end sm:self-center inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-xs font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        Description Content
                      </label>
                      <textarea
                        rows={2}
                        value={item.content}
                        onChange={(e) => {
                          const nextItems = [...(data.profile.aboutItems || [])];
                          nextItems[idx] = { ...item, content: e.target.value };
                          setData({
                            ...data,
                            profile: { ...data.profile, aboutItems: nextItems },
                          });
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-xs leading-relaxed"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONTACT & CLIENTS */}
        {tab === 'contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">
                WhatsApp &amp; Instagram Contact Links
              </h2>

              <div>
                <label className="block text-[11px] font-bold text-[#86efac] mb-1">
                  WhatsApp Link / QR URL (e.g. https://wa.me/qr/...)
                </label>
                <input
                  type="url"
                  value={data.contact.whatsappUrl}
                  onChange={(e) =>
                    setData({
                      ...data,
                      contact: { ...data.contact, whatsappUrl: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  WhatsApp Button Text
                </label>
                <input
                  type="text"
                  value={data.contact.whatsappLabel}
                  onChange={(e) =>
                    setData({
                      ...data,
                      contact: { ...data.contact, whatsappLabel: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#86efac] mb-1">
                  Instagram Profile URL
                </label>
                <input
                  type="url"
                  value={data.contact.instagramUrl}
                  onChange={(e) =>
                    setData({
                      ...data,
                      contact: { ...data.contact, instagramUrl: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Instagram Handle / Button Label
                </label>
                <input
                  type="text"
                  value={data.contact.instagramHandle}
                  onChange={(e) =>
                    setData({
                      ...data,
                      contact: { ...data.contact, instagramHandle: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Optional Email
                  </label>
                  <input
                    type="email"
                    value={data.contact.email}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, email: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.contact.showEmail}
                      onChange={(e) =>
                        setData({
                          ...data,
                          contact: {
                            ...data.contact,
                            showEmail: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#10b981]"
                    />
                    <span>Show Email in Footer Bar</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg">
                  Previous Clients (Optional)
                </h2>
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.showClientsSection}
                    onChange={(e) =>
                      setData({ ...data, showClientsSection: e.target.checked })
                    }
                    className="accent-[#10b981]"
                  />
                  <span>Show Section</span>
                </label>
              </div>
              <p className="text-xs text-slate-400">
                Disabled by default because you selected no prior famous brands on the form. Add clients anytime when ready.
              </p>

              <div className="space-y-3">
                {data.clients.map((client, idx) => (
                  <div key={client.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={client.name}
                      placeholder="Creator / Brand Name"
                      onChange={(e) => {
                        const clients = [...data.clients];
                        clients[idx] = { ...client, name: e.target.value };
                        setData({ ...data, clients });
                      }}
                      className="flex-1 px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                    />
                    <input
                      type="text"
                      value={client.link}
                      placeholder="Profile URL (optional)"
                      onChange={(e) => {
                        const clients = [...data.clients];
                        clients[idx] = { ...client, link: e.target.value };
                        setData({ ...data, clients });
                      }}
                      className="flex-1 px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          clients: data.clients.filter((c) => c.id !== client.id),
                        })
                      }
                      className="p-2 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    clients: [
                      ...data.clients,
                      { id: `cl-${Date.now()}`, name: '', link: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 hover:border-[#10b981] text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Client</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: INQUIRIES */}
        {tab === 'inquiries' && (
          <div className="rounded-2xl bg-[#111118] border border-white/10 p-6">
            <h2 className="font-display font-bold text-lg mb-4">
              Client Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-sm text-slate-400">
                No inquiries submitted from the contact form yet.
              </p>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      inq.read
                        ? 'bg-black/30 border-white/10'
                        : 'bg-[#10b981]/10 border-[#10b981]/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{inq.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-[#86efac]">
                          {inq.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        {inq.email} {inq.contactNumber && `• ${inq.contactNumber}`}
                      </p>
                      {inq.message && (
                        <p className="text-xs text-slate-400">{inq.message}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleInquiryRead(inq.id, !inq.read)}
                        className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-semibold"
                      >
                        {inq.read ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteInquiry(inq.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: SECURITY */}
        {tab === 'security' && (
          <form
            onSubmit={handleSecurityUpdate}
            className="max-w-lg rounded-2xl bg-[#111118] border border-white/10 p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg">
              Update Admin Credentials
            </h2>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                New Password (min 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={updatingAuth}
              className="px-6 py-3 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white text-xs font-bold uppercase tracking-wider"
            >
              {updatingAuth ? 'Updating...' : 'Update Login'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
