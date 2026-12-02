import crypto from 'crypto';

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

/**
 * Resolves Cloudinary server credentials from environment variables.
 * Supports either separate keys or a single CLOUDINARY_URL connection string.
 */
export function getCloudinaryConfig(): CloudinaryConfig | null {
  const directCloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const directKey = process.env.CLOUDINARY_API_KEY?.trim();
  const directSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (directCloud && directKey && directSecret) {
    return {
      cloudName: directCloud,
      apiKey: directKey,
      apiSecret: directSecret,
    };
  }

  const rawUrl = process.env.CLOUDINARY_URL?.trim();
  if (rawUrl) {
    const match = rawUrl.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/i);
    if (match) {
      return {
        apiKey: match[1].trim(),
        apiSecret: match[2].trim(),
        cloudName: match[3].trim(),
      };
    }
  }

  return null;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(getCloudinaryConfig());
}

export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  return crypto
    .createHash('sha1')
    .update(`${sorted}${apiSecret}`)
    .digest('hex');
}
