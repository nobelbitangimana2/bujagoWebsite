import type { SiteLocale } from "@/i18n/routing";

export type LocalizedText = Record<SiteLocale, string>;

export interface ContentItem {
  title: string;
  description: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface SiteCopy {
  hero: {
    eyebrow: string;
    headline: string;
    highlight: string;
    subtitle: string;
    downloadLabel: string;
    learnMoreLabel: string;
    roleNote: string;
  };
  about: {
    title: string;
    body: string;
    mission: ContentItem;
    vision: ContentItem;
    stats: Array<{ label: string; value: number }>;
  };
  ride: {
    title: string;
    intro: string;
    steps: ContentItem[];
    benefits: ContentItem[];
  };
  drive: {
    title: string;
    intro: string;
    benefits: ContentItem[];
    steps: string[];
    requirements: string[];
    roleNote: string;
  };
  safety: {
    title: string;
    intro: string;
    features: ContentItem[];
    faq: FAQItem[];
  };
  contact: {
    title: string;
    intro: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    messageLabel: string;
    submitLabel: string;
  };
  cta: { title: string; subtitle: string };
  footer: { tagline: string; copyright: string };
}

export interface PageContentRecord {
  locale: SiteLocale;
  content: SiteCopy;
  published: boolean;
}
