import { DEFAULT_PORTFOLIO_DATA } from './default-data';
import { kvGet, kvSet } from './cloud-kv';
import { InquirySubmission, PortfolioData } from '@/types/portfolio';

const PORTFOLIO_KEY = 'roxy_portfolio_data';
const INQUIRIES_KEY = 'roxy_portfolio_inquiries';

function normalizePortfolioData(parsed: Partial<PortfolioData>): PortfolioData {
  return {
    ...DEFAULT_PORTFOLIO_DATA,
    ...parsed,
    profile: {
      ...DEFAULT_PORTFOLIO_DATA.profile,
      ...(parsed.profile || {}),
      whyMeCards: Array.isArray(parsed.profile?.whyMeCards) && parsed.profile.whyMeCards.length > 0
        ? parsed.profile.whyMeCards
        : DEFAULT_PORTFOLIO_DATA.profile.whyMeCards,
      processSteps: Array.isArray(parsed.profile?.processSteps) && parsed.profile.processSteps.length > 0
        ? parsed.profile.processSteps
        : DEFAULT_PORTFOLIO_DATA.profile.processSteps,
      creatorLogos: Array.isArray(parsed.profile?.creatorLogos)
        ? parsed.profile.creatorLogos
        : DEFAULT_PORTFOLIO_DATA.profile.creatorLogos,
      testimonials: Array.isArray(parsed.profile?.testimonials)
        ? parsed.profile.testimonials
        : DEFAULT_PORTFOLIO_DATA.profile.testimonials,
      faqs: Array.isArray(parsed.profile?.faqs)
        ? parsed.profile.faqs
        : DEFAULT_PORTFOLIO_DATA.profile.faqs,
    },
    showreel: {
      ...DEFAULT_PORTFOLIO_DATA.showreel,
      ...(parsed.showreel || {}),
    },
    contact: {
      ...DEFAULT_PORTFOLIO_DATA.contact,
      ...(parsed.contact || {}),
    },
    categories: Array.isArray(parsed.categories)
      ? parsed.categories
      : DEFAULT_PORTFOLIO_DATA.categories,
    works: Array.isArray(parsed.works)
      ? parsed.works
      : DEFAULT_PORTFOLIO_DATA.works,
    clients: Array.isArray(parsed.clients) ? parsed.clients : [],
    updatedAt: parsed.updatedAt || DEFAULT_PORTFOLIO_DATA.updatedAt,
  };
}

export async function readPortfolioData(): Promise<PortfolioData> {
  try {
    const existing = await kvGet<Partial<PortfolioData>>(
      PORTFOLIO_KEY,
      'portfolio.json'
    );
    if (existing?.profile && Array.isArray(existing?.categories)) {
      return normalizePortfolioData(existing);
    }
  } catch {
    // Fall through to seed default
  }

  const seeded = structuredClone(DEFAULT_PORTFOLIO_DATA);
  try {
    await kvSet(PORTFOLIO_KEY, 'portfolio.json', seeded);
  } catch {
    // Ignore read-only environments if cloud DB is not yet configured
  }
  return seeded;
}

export async function writePortfolioData(data: PortfolioData): Promise<PortfolioData> {
  const nextData: PortfolioData = normalizePortfolioData({
    ...data,
    updatedAt: new Date().toISOString(),
  });
  await kvSet(PORTFOLIO_KEY, 'portfolio.json', nextData);
  return nextData;
}

export async function readInquiries(): Promise<InquirySubmission[]> {
  try {
    const list = await kvGet<InquirySubmission[]>(INQUIRIES_KEY, 'inquiries.json');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function addInquiry(
  payload: Omit<InquirySubmission, 'id' | 'createdAt' | 'read'>
): Promise<InquirySubmission> {
  const existing = await readInquiries();
  const entry: InquirySubmission = {
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: payload.name.trim(),
    email: payload.email.trim(),
    contactNumber: payload.contactNumber.trim(),
    category: payload.category.trim() || 'General',
    message: payload.message.trim(),
    createdAt: new Date().toISOString(),
    read: false,
  };
  const updated = [entry, ...existing].slice(0, 200);
  await kvSet(INQUIRIES_KEY, 'inquiries.json', updated);
  return entry;
}

export async function updateInquiries(
  list: InquirySubmission[]
): Promise<InquirySubmission[]> {
  await kvSet(INQUIRIES_KEY, 'inquiries.json', list);
  return list;
}
