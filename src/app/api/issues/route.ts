import { NextRequest, NextResponse } from 'next/server';
import Airtable, { FieldSet } from 'airtable';
import { getCurrentUser } from '@/lib/auth';

const BASE_ID = process.env.AIRTABLE_BASE_ID || 'appS0SeEmjrtNYcIG';
const TABLE_ID = 'tblxFyA3AN92yHTct';

// Field IDs from Airtable schema
const F = {
  NAME: 'fld7ios0niPROXB44',
  NOTES: 'fldB490a4NS2l7X8E',
  STATUS: 'fldqJAsKm7AyMXzHr',
  ATTACHMENTS: 'fldwmVRBabUodjkRv',
  REPORTED_BY: 'fldnJIrtY9sLsA3JO',
};

let _base: ReturnType<InstanceType<typeof Airtable>['base']> | null = null;
function getBase() {
  if (!_base) _base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(BASE_ID);
  return _base;
}
function issuesTable() {
  return getBase()(TABLE_ID);
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const records = await issuesTable().select({
      returnFieldsByFieldId: true,
      sort: [{ field: F.STATUS, direction: 'asc' }],
    } as Airtable.SelectOptions<FieldSet>).all();

    const issues = records.map((r) => ({
      id: r.id,
      name: (r.get(F.NAME) as string) || '',
      notes: (r.get(F.NOTES) as string) || '',
      status: (r.get(F.STATUS) as string) || 'Todo',
      reportedBy: (r.get(F.REPORTED_BY) as string) || '',
      attachments: (r.get(F.ATTACHMENTS) as unknown as Array<{ url: string; filename: string; type: string; thumbnails?: { small?: { url: string }; large?: { url: string } } }>) || [],
    }));

    return NextResponse.json({ issues });
  } catch (error) {
    console.error('Issues fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch issues' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { name, notes, screenshotUrl } = await req.json();

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const fields: Partial<FieldSet> = {
      [F.NAME]: name,
      [F.NOTES]: notes || '',
      [F.STATUS]: 'Todo',
      [F.REPORTED_BY]: user.name,
    };

    // Airtable attachments accept an array of {url} objects
    if (screenshotUrl) {
      fields[F.ATTACHMENTS] = [{ url: screenshotUrl }] as unknown as FieldSet[keyof FieldSet];
    }

    await issuesTable().create([{ fields }]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Issue create error:', error);
    const msg = error instanceof Error ? error.message : 'Failed to create issue';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { id, status } = await req.json();
    if (!id) return NextResponse.json({ error: 'Missing issue id' }, { status: 400 });

    const fields: Partial<FieldSet> = {};
    if (status) fields[F.STATUS] = status;

    await issuesTable().update(id, fields);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Issue update error:', error);
    return NextResponse.json({ error: 'Failed to update issue' }, { status: 500 });
  }
}
