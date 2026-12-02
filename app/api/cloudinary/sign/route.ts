import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getCloudinaryConfig, signCloudinaryParams } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

export async function POST() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const config = getCloudinaryConfig();
  if (!config) {
    return NextResponse.json(
      {
        error:
          'Cloudinary keys not set yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local or Vercel Environment Variables.',
      },
      { status: 400 }
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'sayn-edits-portfolio';
  const signature = signCloudinaryParams({ folder, timestamp }, config.apiSecret);

  return NextResponse.json({
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    signature,
    folder,
  });
}
