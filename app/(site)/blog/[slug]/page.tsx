import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/ui/PageHero";
import CtaBand from "@/components/ui/CtaBand";
import Media from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { ApiError } from "@/lib/api-client";
import { publicService } from "@/lib/services/dashboard.service";
import { toAsset } from "@/lib/content";
import type { ApiBlogPost } from "@/lib/types/backend";

/** Blog big view — "Read More" par khulta hai. 60 s ISR. */
export const revalidate = 60;

async function getPost(slug: string): Promise<ApiBlogPost | null> {
  try {
    const res = await publicService.blogPost(slug);
    return res.data ?? null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err; // backend down → error page (fake 404 nahi)
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article Not Found | Raghuvar Foundation" };
  return {
    title: `${post.meta_title ?? post.title} | Raghuvar Foundation`,
    description: post.meta_description ?? post.excerpt ?? undefined,
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const published = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const paragraphs = (post.content ?? post.excerpt ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageHero
        eyebrow={post.category?.name ?? "Our Blog"}
        title={post.title}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: "Article" },
        ]}
      />

      <section className="py-14 md:py-16">
        <div className="wrap max-w-3xl">
          <Reveal>
            <Media
              asset={toAsset(post.cover_image, post.title)}
              className="h-56 w-full rounded-3xl md:h-80"
            />
          </Reveal>

          <p className="mt-6 text-[11px] font-bold uppercase tracking-wider text-mute">
            {post.author?.name ?? "Raghuvar Foundation"}
            {published && (
              <>
                {" "}
                &nbsp;•&nbsp; {published}
              </>
            )}
            {post.category && (
              <>
                {" "}
                &nbsp;•&nbsp; {post.category.name}
              </>
            )}
          </p>

          <div className="mt-5">
            {paragraphs.map((p, i) => (
              <p key={i} className="mt-4 text-sm leading-relaxed text-mute first:mt-0">
                {p}
              </p>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/blog"
              className="rounded-full border border-black/10 px-5 py-2.5 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
            >
              ← All Articles
            </Link>
            <Link href="/donations" className="btn-brand text-xs">
              Donate Now
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        title="Stories are better when you are in one."
        text="Read enough? Come see the work on the ground — volunteer a Saturday, or start giving monthly and watch the impact grow."
        primary={{ label: "Become a Volunteer", href: "/contact" }}
        secondary={{ label: "Start Donating", href: "/donations" }}
      />
    </>
  );
}
