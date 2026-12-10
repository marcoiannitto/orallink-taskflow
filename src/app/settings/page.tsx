'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import NavBar from '@/components/NavBar';
import { useCurrentUser } from '@/hooks/useCurrentUser';

interface TeamMember {
  name: string;
  role: string;
  permission: string;
  email: string;
}

function TeamTable() {
  const [members, setMembers] = useState<TeamMember[]>([]);

  useEffect(() => {
    fetch('/api/auth/team')
      .then((r) => r.ok ? r.json() : { members: [] })
      .then((d) => setMembers(d.members || []))
      .catch(() => null);
  }, []);

  const permColor: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-700',
    member: 'bg-blue-100 text-blue-700',
    intern: 'bg-gray-100 text-gray-500',
  };

  return (
    <div className="space-y-1.5">
      {members.map((m) => (
        <div key={m.email} className="flex items-center gap-3 py-2 border-b border-[#D1D5DB]/30 last:border-0">
          <div className="w-8 h-8 rounded-full bg-[#153543]/10 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-[#153543]/50">{m.name[0]}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#153543]">{m.name}</p>
            <p className="text-[11px] text-[#153543]/40">{m.email}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] text-[#153543]/40 font-medium">{m.role}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${permColor[m.permission] || 'bg-gray-100 text-gray-500'}`}>
              {m.permission}
            </span>
          </div>
        </div>
      ))}
      {members.length === 0 && (
        <p className="text-xs text-[#153543]/40 italic py-2">Loading...</p>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const { user, loading, hasPermission } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || !hasPermission('admin'))) {
      router.push('/dashboard');
    }
  }, [loading, user, hasPermission, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#F7F7F7]">
        <NavBar />
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-[#49A3CC] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!hasPermission('admin')) return null;

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-lg font-bold text-[#153543] mb-5">Settings</h1>

        <div className="bg-white rounded-xl border border-[#D1D5DB]/60 p-5">
          <h2 className="text-sm font-semibold text-[#153543] mb-3">Team Members</h2>
          <p className="text-xs text-[#153543]/50">
            Team management will be available here in a future update (FR-005).
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#D1D5DB]/60 p-5 mt-3">
          <h2 className="text-sm font-semibold text-[#153543] mb-3">Team</h2>
          <TeamTable />
        </div>
      </main>
    </div>
  );
}
