/**
 * ADMIN-READY CONTENT SCHEMA
 * Har image field `Asset` type ka hai. Admin panel se upload hone par
 * { url, alt } aayega; jab tak null hai, UI placeholder dikhata hai.
 */
export type Asset = { url: string; alt: string } | null;

export interface Stat { id: string; label: string; value: number; prefix?: string; suffix?: string }
export interface Cause { id: string; slug: string; title: string; image: Asset; raised: number; goal: number; accent: "brand" | "teal" | "rose" }

export type Accent = "brand" | "teal" | "rose" | "forest";

/** Har cause/program ka apna route page (dropdown nav ke liye). */
export interface CauseProgram {
  slug: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  intro: string;
  image: Asset;
  accent: Accent;
  points: { id: string; title: string; text: string }[];
  stats: Stat[];
}
export interface EventItem { id: string; slug: string; title: string; image: Asset; day: string; month: string; location: string; time: string; badge: string }
export interface Volunteer { id: string; name: string; role: string; image: Asset }
export interface Testimonial { id: string; quote: string; name: string; role: string; avatar: Asset }
export interface Article { id: string; slug: string; title: string; image: Asset; author: string; date: string; comments?: number; excerpt?: string }
export interface GalleryItem { id: string; image: Asset }

export interface HomeContent {
  site: { name: string; phone: string; email: string; address: string; logo: Asset };
  hero: {
    eyebrow: string;
    title: string;
    ctaLabel: string;
    ctaHref: string;
    image: Asset;
    /** Carousel slides — khali ho to single `image` (ya placeholder) dikhao. */
    images: Asset[];
    team: { id: string; image: Asset }[];
  };
  about: { eyebrow: string; title: string; text: string; ctaLabel: string; image: Asset };
  stats: Stat[];
  causes: Cause[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  events: EventItem[];
  volunteers: Volunteer[];
  donate: { title: string; ctaLabel: string };
  news: Article[];
  partners: string[];
  /** Inner pages ka copy — Admin → Site Content ke tabs se. */
  pages: {
    about: {
      eyebrow: string;
      title: string;
      pillars: { title: string; text: string }[];
    };
    events: PageCopy;
    blog: PageCopy;
  };
}

/** PageHero (eyebrow/title) + CtaBand (title/text/dono buttons) ka copy. */
export interface PageCopy {
  eyebrow: string;
  title: string;
  ctaTitle: string;
  ctaText: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
}
