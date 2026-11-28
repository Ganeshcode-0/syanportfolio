import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { addInquiry, readInquiries, updateInquiries } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const items = await readInquiries();
  return NextResponse.json(items, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`inquiry:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      contactNumber?: string;
      category?: string;
      message?: string;
    };

    if (!body.name?.trim() || (!body.email?.trim() && !body.contactNumber?.trim())) {
      return NextResponse.json(
        { error: 'Please enter your name and an email or WhatsApp/contact number.' },
        { status: 400 }
      );
    }

    const created = await addInquiry({
      name: body.name,
      email: body.email || '',
      contactNumber: body.contactNumber || '',
      category: body.category || 'General',
      message: body.message || '',
    });

    return NextResponse.json({ ok: true, inquiry: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit inquiry.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id, read } = (await req.json()) as { id?: string; read?: boolean };
  const list = await readInquiries();
  const updated = list.map((item) =>
    item.id === id ? { ...item, read: Boolean(read) } : item
  );
  await updateInquiries(updated);
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = (await req.json()) as { id?: string };
  const list = await readInquiries();
  const updated = list.filter((item) => item.id !== id);
  await updateInquiries(updated);
  return NextResponse.json(updated);
}
