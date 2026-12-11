'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import NavBar from '@/components/NavBar';

interface Issue {
  id: string;
  name: string;
  notes: string;
  status: string;
  reportedBy: string;
  attachments: Array<{ url: string; filename: string; thumbnails?: { small?: { url: string }; large?: { url: string } } }>;
}

const STATUS_OPTIONS = ['Todo', 'In progress', 'Done'];

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('active');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchIssues();
  }, []);

  async function fetchIssues() {
    setLoading(true);
    try {
      const res = await fetch('/api/issues');
      const data = await res.json();
      setIssues(data.issues || []);
    } catch {
      console.error('Failed to fetch issues');
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshot(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);

    try {
      let screenshotUrl: string | null = null;

      // Upload screenshot first if present
      if (screenshot) {
        const formData = new FormData();
        formData.append('file', screenshot);
        const uploadRes = await fetch('/api/issues/upload', { method: 'POST', body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.url) {
          screenshotUrl = uploadData.url;
        } else {
          setToast(uploadData.error || 'Screenshot upload failed');
          setSubmitting(false);
          return;
        }
      }

      // Create issue
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: title.trim(), notes: description.trim(), screenshotUrl }),
      });
      const data = await res.json();

      if (data.ok) {
        setToast('Issue reported!');
        setTitle('');
        setDescription('');
        setScreenshot(null);
        setPreviewUrl(null);
        setShowForm(false);
        await fetchIssues();
      } else {
        setToast(data.error || 'Failed to submit');
      }
    } catch {
      setToast('Failed to submit');
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(''), 3000);
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch('/api/issues', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    fetchIssues();
  }

  const filtered = issues.filter((i) => {
    if (filter === 'active') return i.status !== 'Done';
    if (filter !== 'all') return i.status === filter;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <NavBar />
      <main className="max-w-2xl mx-auto px-3 sm:px-4 py-6 pb-20 sm:pb-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-lg font-bold text-[#153543] uppercase tracking-[0.15em]">Issues</h1>
          <div className="flex items-center gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="text-xs px-3 py-1.5 rounded-lg border border-[#D1D5DB] bg-white text-[#153543] font-semibold focus:outline-none focus:ring-2 focus:ring-[#49A3CC]"
            >
              <option value="active">Active</option>
              <option value="all">All</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button
              onClick={() => setShowForm(!showForm)}
              className="w-9 h-9 bg-[#49A3CC] text-white rounded-lg flex items-center justify-center hover:bg-[#3d8fb5] transition-colors shadow-sm"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d={showForm ? 'M6 18L18 6M6 6l12 12' : 'M12 4v16m8-8H4'} />
              </svg>
            </button>
          </div>
        </div>

        {/* New issue form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#49A3CC]/30 p-4 mb-4 shadow-sm space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's the issue?"
              className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-[#D1D5DB] text-sm text-[#153543] bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#49A3CC] focus:border-transparent"
              autoFocus
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, steps to reproduce..."
              rows={4}
              className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-[#D1D5DB] text-sm text-[#153543] bg-[#F9FAFB] resize-y focus:outline-none focus:ring-2 focus:ring-[#49A3CC] focus:border-transparent"
            />

            {/* Screenshot upload */}
            <div>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
              {previewUrl ? (
                <div className="relative">
                  <img src={previewUrl} alt="Screenshot" className="w-full max-h-48 object-contain rounded-lg border border-[#D1D5DB]" />
                  <button
                    type="button"
                    onClick={() => { setScreenshot(null); setPreviewUrl(null); }}
                    className="absolute top-2 right-2 w-6 h-6 bg-[#153543]/70 text-white rounded-full flex items-center justify-center text-xs"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full py-3 border-2 border-dashed border-[#D1D5DB] rounded-lg text-sm text-[#153543]/40 hover:border-[#49A3CC] hover:text-[#49A3CC] transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Add screenshot
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !title.trim()}
              className="w-full py-2.5 bg-[#FF6F59] text-white font-bold rounded-lg text-xs uppercase tracking-wider hover:bg-[#e5634f] transition-all disabled:opacity-50 shadow-sm"
            >
              {submitting ? 'Submitting...' : 'Report Issue'}
            </button>
          </form>
        )}

        {/* Issues list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-[#49A3CC] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-[#49A3CC] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-[#49A3CC] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-[#153543]/40 text-center py-16 italic">No issues found.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((issue) => (
              <div key={issue.id} className="bg-white rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
                <div
                  onClick={() => setExpandedId(expandedId === issue.id ? null : issue.id)}
                  className="p-3.5 cursor-pointer hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                      issue.status === 'Done' ? 'bg-[#A3D9A5]' :
                      issue.status === 'In progress' ? 'bg-[#FBBF24]' :
                      'bg-[#FF6F59]'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold ${issue.status === 'Done' ? 'text-[#153543]/30 line-through' : 'text-[#153543]'}`}>
                        {issue.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          issue.status === 'Done' ? 'bg-green-100 text-green-700' :
                          issue.status === 'In progress' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>{issue.status}</span>
                        {issue.reportedBy && (
                          <span className="text-[10px] text-[#153543]/40">{issue.reportedBy}</span>
                        )}
                        {issue.attachments.length > 0 && (
                          <span className="text-[10px] text-[#153543]/30">
                            <svg className="w-3.5 h-3.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                          </span>
                        )}
                      </div>
                    </div>
                    <svg className={`w-4 h-4 text-[#153543]/20 transition-transform ${expandedId === issue.id ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Expanded details */}
                {expandedId === issue.id && (
                  <div className="px-3.5 pb-3.5 border-t border-[#E5E7EB] pt-3 space-y-3">
                    {issue.notes && (
                      <p className="text-sm text-[#153543]/60 whitespace-pre-line">{issue.notes}</p>
                    )}
                    {issue.attachments.length > 0 && (
                      <div className="space-y-2">
                        {issue.attachments.map((att, i) => (
                          <a key={i} href={att.url} target="_blank" rel="noopener noreferrer">
                            <img
                              src={att.thumbnails?.large?.url || att.url}
                              alt={att.filename}
                              className="w-full max-h-64 object-contain rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]"
                            />
                          </a>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      {STATUS_OPTIONS.filter((s) => s !== issue.status).map((s) => (
                        <button
                          key={s}
                          onClick={() => updateStatus(issue.id, s)}
                          className={`text-[11px] px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                            s === 'Done' ? 'bg-green-100 text-green-700 hover:bg-green-200' :
                            s === 'In progress' ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' :
                            'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                        >
                          {s === 'Done' ? 'Mark Fixed' : s === 'In progress' ? 'In Progress' : 'Reopen'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#153543] text-white text-sm font-medium rounded-full shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
