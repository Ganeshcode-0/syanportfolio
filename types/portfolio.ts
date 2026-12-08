export type AspectRatio = '9:16' | '16:9';

export interface HeroStat {
  id: string;
  value: string;
  label: string;
  icon: 'film' | 'sparkles' | 'clock' | 'layers';
}

export interface WhyMeCardItem {
  id: string;
  title: string;
  desc: string;
}

export interface ProcessStepItem {
  id: string;
  num: string;
  title: string;
  desc: string;
}

export interface CreatorLogoItem {
  id: string;
  name: string;
  initials: string;
  logoUrl: string;
  iconKey?: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  initials?: string;
  avatarUrl?: string;
  quote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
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
  heroAvailabilityText?: string;
  heroHeadlineLine1?: string;
  heroHeadlineAccent?: string;
  heroClientsBadge?: string;
  heroClientsLabel?: string;
  roles: string[];
  bio: string;
  quote: string;
  portraitUrl: string;
  showPhoto: boolean;
  whyMeHeading?: string;
  whyMeSubheading?: string;
  whyMeCards?: WhyMeCardItem[];
  processHeading?: string;
  processSubheading?: string;
  processSteps?: ProcessStepItem[];
  creatorsStripHeading?: string;
  creatorLogos?: CreatorLogoItem[];
  numbersHeading?: string;
  testimonialsBadge?: string;
  testimonialsHeading?: string;
  testimonialsSubheading?: string;
  testimonials?: TestimonialItem[];
  faqBadge?: string;
  faqHeading?: string;
  faqHeadingAccent?: string;
  faqSubheading?: string;
  faqs?: FaqItem[];
  aboutSectionTitle?: string;
  aboutHeadline: string;
  aboutBio?: string;
  aboutCtaLabel?: string;
  aboutItems: AboutAccordionItem[];
  marqueeItems: string[];
  stats: HeroStat[];
  footerCopyright: string;
  footerDescription?: string;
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
