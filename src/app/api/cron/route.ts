import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getTasksDueSoon, getClientsDueFollowUp } from '@/lib/airtable';
import { summarizeNextSteps } from '@/lib/ai-summary';
import { dailyDigestEmail } from '@/lib/email-templates';
import { TEAM_MEMBERS } from '@/lib/constants';
import type { TaskRecord, ClientRecord } from '@/lib/airtable';

let _resend: Resend | null = null;
function getResend() {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'taskflow@orallink.health';

interface DigestItem {
  type: 'task' | 'followup';
  name: string;
  dueDate?: string;
  priority?: string;
  status?: string;
  nextSteps?: string;
}

export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [tasks, clients] = await Promise.all([
      getTasksDueSoon(),
      getClientsDueFollowUp(),
    ]);
    const results: string[] = [];

    // Group items by team member
    const digestByMember = new Map<string, { email: string; items: DigestItem[] }>();

    // Add tasks to relevant members' digests
    for (const task of tasks) {
      const responsibleNames = (task.responsible || '')
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean);
      const members = responsibleNames
        .map((name) => TEAM_MEMBERS.find((m) => m.name.toLowerCase() === name.toLowerCase()))
        .filter(Boolean);

      for (const member of members) {
        if (!member) continue;
        if (!digestByMember.has(member.name)) {
          digestByMember.set(member.name, { email: member.email, items: [] });
        }
        digestByMember.get(member.name)!.items.push({
          type: 'task',
          name: task.task,
          dueDate: task.dueDate
            ? new Date(task.dueDate).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' })
            : undefined,
          priority: task.priority,
        });
      }
    }

    // Add client follow-ups to relevant members' digests
    for (const client of clients) {
      const members = client.responsible
        .map((name) => TEAM_MEMBERS.find((m) => m.name.toLowerCase() === name.toLowerCase()))
        .filter(Boolean);
      if (members.length === 0) continue;

      // AI-summarize next steps (once per client, shared across members)
      const nextSteps = client.notes
        ? await summarizeNextSteps(client.name, client.notes, client.status)
        : 'No notes recorded. Check in with the client.';

      const followUpDate = client.nextFollowUp
        ? new Date(client.nextFollowUp).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' })
        : 'Today';

      for (const member of members) {
        if (!member) continue;
        if (!digestByMember.has(member.name)) {
          digestByMember.set(member.name, { email: member.email, items: [] });
        }
        digestByMember.get(member.name)!.items.push({
          type: 'followup',
          name: client.name,
          dueDate: followUpDate,
          status: client.status || 'Exploration',
          nextSteps,
        });
      }
    }

    // Send one digest email per member
    for (const [memberName, { email, items }] of digestByMember) {
      if (items.length === 0) continue;

      const taskItems = items.filter((i) => i.type === 'task');
      const followUpItems = items.filter((i) => i.type === 'followup');

      try {
        await getResend().emails.send({
          from: FROM_EMAIL,
          to: email,
          subject: `TaskFlow: ${items.length} item${items.length > 1 ? 's' : ''} need your attention`,
          html: dailyDigestEmail({ tasks: taskItems, followUps: followUpItems }),
        });
        results.push(`Digest sent to ${memberName} (${items.length} items)`);
      } catch (emailError) {
        console.error(`Failed to send digest to ${memberName}:`, emailError);
        results.push(`FAILED digest for ${memberName}`);
      }
    }

    return NextResponse.json({
      ok: true,
      processed: { tasks: tasks.length, clients: clients.length },
      digests: digestByMember.size,
      results,
    });
  } catch (error) {
    console.error('Cron error:', error);
    return NextResponse.json({ error: 'Cron job failed' }, { status: 500 });
  }
}
