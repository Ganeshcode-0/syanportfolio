export type AspectRatio = '9:16' | '16:9';

export interface HeroStat {
  id: string;
  value: string;
  label: string;
  icon: 'film' | 'sparkles' | 'clock' | 'layers';
}

export interface AboutAccordionItem {
  id: string;
  number: string;
  title: string;
  content: string;
}

export interface ServicePackageTier {
  id: string;
  name: string;
  badge: string;
  priceLabel: string;
  subLabel: string;
  popular: boolean;
  ctaLabel: string;
  features: string[];
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  tagline: string;
  iconKey: 'head-talking' | 'motion-graphics' | 'real-estate' | 'saas-animations' | 'film' | 'sparkles' | 'layers' | string;
  displayOrder: number;
  published: boolean;
  packages: ServicePackageTier[];
}

export interface VideoWork {
  id: string;
  indexLabel: string;
  categoryId: string;
  title: string;
  year: string;
  description: string;
  videoUrl: string;
  posterUrl: string;
  aspectRatio: AspectRatio;
  durationLabel: string;
  isPlaceholder: boolean;
  published: boolean;
  displayOrder: number;
}

export interface IntroShowreelConfig {
  enabled: boolean;
  title: string;
  badge: string;
  videoUrl: string;
  posterUrl: string;
}

export interface ContactSettings {
  whatsappUrl: string;
  whatsappLabel: string;
  instagramUrl: string;
  instagramHandle: string;
  email: string;
  showEmail: boolean;
  contactFormEnabled: boolean;
}

export interface ClientItem {
  id: string;
  name: string;
  link: string;
}

export interface ProfileConfig {
  line1: string;
  line2: string;
  monogram: string;
  greeting: string;
  roles: string[];
  bio: string;
  quote: string;
  portraitUrl: string;
  showPhoto: boolean;
  aboutHeadline: string;
  aboutItems: AboutAccordionItem[];
  marqueeItems: string[];
  stats: HeroStat[];
  footerCopyright: string;
}

export interface PortfolioData {
  profile: ProfileConfig;
  showreel: IntroShowreelConfig;
  categories: Category[];
  works: VideoWork[];
  contact: ContactSettings;
  showClientsSection: boolean;
  clients: ClientItem[];
  updatedAt: string;
}

export interface InquirySubmission {
  id: string;
  name: string;
  email: string;
  contactNumber: string;
  category: string;
  message: string;
  createdAt: string;
  read: boolean;
}
