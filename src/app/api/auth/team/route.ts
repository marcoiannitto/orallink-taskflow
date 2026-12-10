import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { TEAM_MEMBERS, hasPermission } from '@/lib/constants';
import type { PermissionLevel } from '@/lib/constants';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const userPermission: PermissionLevel = user.permission || 'member';
  if (!hasPermission(userPermission, 'admin')) {
    return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  }

  const members = TEAM_MEMBERS.map((m) => ({
    name: m.name,
    role: m.role,
    permission: m.permission,
    email: m.email,
  }));

  return NextResponse.json({ members });
}
