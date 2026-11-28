import { NextRequest, NextResponse } from 'next/server';
import {
  createSessionToken,
  getAdminSession,
  SESSION_COOKIE_NAME,
  updateAdminCredentials,
} from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { currentPassword, newEmail, newPassword } = (await req.json()) as {
      currentPassword?: string;
      newEmail?: string;
      newPassword?: string;
    };

    const result = await updateAdminCredentials(
      currentPassword || '',
      newEmail || session.email || 'admin@ryanedits.com',
      newPassword || ''
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const updatedEmail = (newEmail || session.email || 'admin@ryanedits.com')
      .trim()
      .toLowerCase();
    const token = await createSessionToken(updatedEmail);
    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' ||
      req.nextUrl.protocol === 'https:';
    const res = NextResponse.json({ ok: true, email: updatedEmail });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: 'Failed to update credentials.' },
      { status: 500 }
    );
  }
}
