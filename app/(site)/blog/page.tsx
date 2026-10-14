import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import News from "@/components/sections/News";
import CtaBand from "@/components/ui/CtaBand";
import { getBlogPosts, getHomeContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Blog | Raghuvar Foundation",
  description: "Stories from the field, impact reports and ideas — read the latest from Raghuvar Foundation.",
};

export default async function BlogPage() {
  const [c, posts] = await Promise.all([getHomeContent(), getBlogPosts(12)]);
  const p = c.pages.blog;
  return (
    <>
      <PageHero
        eyebrow={p.eyebrow}
        title={p.title}
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
      />
      <News items={posts} partners={c.partners} />
      <CtaBand
        title={p.ctaTitle}
        text={p.ctaText}
        primary={{ label: p.ctaPrimaryLabel, href: p.ctaPrimaryHref }}
        secondary={{ label: p.ctaSecondaryLabel, href: p.ctaSecondaryHref }}
      />
    </>
  );
}
