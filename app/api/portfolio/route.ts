import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { readPortfolioData, writePortfolioData } from '@/lib/server-store';
import { isSafeMediaOrWebUrl } from '@/lib/url-safety';
import { PortfolioData } from '@/types/portfolio';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await readPortfolioData();
  return NextResponse.json(data, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as PortfolioData;
    if (!body?.profile || !Array.isArray(body?.categories) || !Array.isArray(body?.works)) {
      return NextResponse.json({ error: 'Invalid portfolio payload' }, { status: 400 });
    }

    const urlsToCheck = [
      body.profile.portraitUrl,
      body.showreel?.videoUrl || '',
      body.showreel?.posterUrl || '',
      body.contact?.whatsappUrl || '',
      body.contact?.instagramUrl || '',
      ...body.works.flatMap((w) => [w.videoUrl, w.posterUrl]),
      ...(body.profile?.creatorLogos || []).map((c) => c.logoUrl || ''),
      ...(body.profile?.testimonials || []).map((t) => t.avatarUrl || ''),
      ...(body.clients || []).map((c) => c.link),
    ];

    if (urlsToCheck.some((u) => !isSafeMediaOrWebUrl(u))) {
      return NextResponse.json(
        { error: 'All URLs must use https://, http://, or a local / path.' },
        { status: 400 }
      );
    }

    const saved = await writePortfolioData(body);
    return NextResponse.json(saved);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save portfolio data';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
