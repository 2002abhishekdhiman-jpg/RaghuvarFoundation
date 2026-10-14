import type {
  CauseProgram,
  HomeContent,
  Article,
  Asset,
  Cause,
  EventItem,
  GalleryItem,
  PageCopy,
  Stat,
  Testimonial,
  Volunteer,
} from "./types";
import type {
  ApiBlogPost,
  ApiCause,
  ApiEvent,
  ApiGalleryImage,
  ApiImpactStat,
  ApiTeamMember,
  ApiTestimonial,
} from "./types/backend";
import { publicService } from "./services/dashboard.service";
import { causeLinks, type NavChild } from "./nav";
import type { IconName } from "../components/ui/Icon";

/**
 * Content source: Laravel API (public endpoints) with STATIC fallback.
 * Backend down ya build-time par site phir bhi zinda rehti hai — sections
 * fallback content dikhate hain.
 *   Component → getHomeContent/getEvents/getBlogPosts → publicService
 *   → apiClient → Laravel (data flow rule).
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** Admin image field (absolute URL ya relative storage path) → UI Asset. */
export function toAsset(url: string | null | undefined, alt = ""): Asset {
  if (!url) return null;
  return { url: /^https?:\/\//i.test(url) ? url : `${API_URL}/${url.replace(/^\/+/, "")}`, alt };
}

const ACCENTS = ["brand", "teal", "rose"] as const;

function causeFromApi(c: ApiCause, i: number): Cause {
  return {
    id: String(c.id),
    slug: c.slug,
    title: c.title,
    image: toAsset(c.image, c.title),
    raised: Math.round(c.raised ?? 0),
    goal: Math.round(c.goal ?? 0),
    accent: ACCENTS[i % ACCENTS.length],
  };
}

function eventFromApi(e: ApiEvent): EventItem {
  const start = e.start_at ? new Date(e.start_at) : null;
  return {
    id: String(e.id),
    slug: e.slug,
    title: e.title,
    image: toAsset(e.image, e.title),
    day: start ? String(start.getDate()) : "",
    month: start ? start.toLocaleString("en-IN", { month: "short" }) : "",
    location: e.venue || e.address || "To be announced",
    time: start
      ? start.toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
      : "",
    badge: e.badge || "Event",
  };
}

function articleFromApi(p: ApiBlogPost): Article {
  return {
    id: String(p.id),
    slug: p.slug,
    title: p.title,
    image: toAsset(p.cover_image, p.title),
    author: p.author?.name ?? "Raghuvar Foundation",
    date: p.published_at
      ? new Date(p.published_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "",
    excerpt: p.excerpt ?? undefined,
  };
}

/* ------------------------------------------------------------------ *
 * Baaki dynamic sections — stats, gallery, testimonials, team, copy
 * ------------------------------------------------------------------ */

/** Setting value missing/empty ho to static fallback. */
const pick = (v: string | null | undefined, fallback: string): string =>
  v && v.trim() !== "" ? v : fallback;

const mapStat = (s: ApiImpactStat): Stat => ({
  id: String(s.id),
  label: s.title,
  value: s.value,
  prefix: s.prefix ?? undefined,
  suffix: s.suffix ?? undefined,
});

const mapGallery = (g: ApiGalleryImage): GalleryItem => ({
  id: String(g.id),
  image: toAsset(g.file_path, g.alt_text ?? g.caption ?? "Gallery"),
});

const mapTestimonial = (t: ApiTestimonial): Testimonial => ({
  id: String(t.id),
  quote: t.content,
  name: t.name,
  role: t.designation ?? "",
  avatar: toAsset(t.image, t.name),
});

const mapVolunteer = (m: ApiTeamMember): Volunteer => ({
  id: String(m.id),
  name: m.name,
  role: m.designation ?? "Volunteer",
  image: toAsset(m.image, m.name),
});

/* ------------------------------------------------------------------ *
 * Program pages (/causes/[slug]) + Causes nav dropdown (DB se)
 * ------------------------------------------------------------------ */

const ACCENT_LIST = ["brand", "teal", "rose", "forest"] as const;

/** DB cause → program page (nav label, points, stats). Null fields → sensible defaults. */
function programFromApi(c: ApiCause): CauseProgram {
  return {
    slug: c.slug,
    navLabel: c.nav_label || c.title,
    eyebrow: c.eyebrow || c.short_description || "Our Program",
    title: c.meta_title || c.title,
    intro: c.description || c.short_description || c.title,
    image: toAsset(c.image, c.title),
    accent: (ACCENT_LIST as readonly string[]).includes(c.accent ?? "")
      ? (c.accent as CauseProgram["accent"])
      : "brand",
    points: (c.points ?? []).map((p, i) => ({ id: `p${i + 1}`, title: p.title, text: p.text })),
    stats: (c.stats ?? []).map((s, i) => ({
      id: `ps${i + 1}`,
      label: s.label,
      value: s.value,
      suffix: s.suffix ?? undefined,
    })),
  };
}

/** Nav dropdown icon — known slug se, warna heart. */
const ICON_BY_SLUG: Record<string, IconName> = {
  education: "book",
  "old-age-home": "elder",
  orphanage: "home",
  food: "bowl",
  donation: "heart",
  gaushala: "cow",
};
/**
 * Dropdown causes — education, old age home, orphanage, food, donation, gaushala.
 * Har program ka apna route: /causes/[slug]
 */
export async function getCausePrograms(): Promise<CauseProgram[]> {
  return [
    {
      slug: "education",
      navLabel: "Education",
      eyebrow: "School & Learning",
      title: "Give Every Child the Gift of Education.",
      intro: "A child who can read can write their own future. We work with village schools, teachers and parents to keep children in class — from the first alphabet to graduation day.",
      image: null,
      accent: "brand",
      points: [
        { id: "e1", title: "Books, Bags & Uniforms", text: "Every enrolled child gets a complete school kit so nothing stands between them and the classroom." },
        { id: "e2", title: "Fee & Exam Support", text: "We cover school fees, exam charges and transport for families who cannot afford them." },
        { id: "e3", title: "Digital Classrooms", text: "Refurbished labs, projectors and solar-powered tablets bring interactive learning to remote villages." },
        { id: "e4", title: "Scholarships & Mentoring", text: "Top students receive college scholarships and a mentor who guides them through every next step." },
      ],
      stats: [
        { id: "es1", label: "Children Supported", value: 2400 },
        { id: "es2", label: "Village Schools", value: 35 },
        { id: "es3", label: "Years in Education", value: 12 },
      ],
    },
    {
      slug: "old-age-home",
      navLabel: "Old Age Home",
      eyebrow: "Care for Elders",
      title: "A Warm Home and Dignity for Our Elders.",
      intro: "They spent their lives building ours. Our old age home gives abandoned and lonely elders a safe room, hot meals, medicine and the company they deserve.",
      image: null,
      accent: "teal",
      points: [
        { id: "o1", title: "Safe, Comfortable Shelter", text: "Clean rooms, round-the-clock security and a wheelchair-friendly campus for every resident." },
        { id: "o2", title: "Meals & Daily Medicine", text: "Nutritious home-cooked food three times a day with scheduled check-ups and free medicine." },
        { id: "o3", title: "Companionship & Activities", text: "Yoga, bhajan, gardening and festival celebrations keep every day warm and social." },
        { id: "o4", title: "Medical Camps", text: "Monthly camps with visiting doctors for eye, heart, diabetes and physiotherapy care." },
      ],
      stats: [
        { id: "os1", label: "Elders Housed", value: 140 },
        { id: "os2", label: "Meals Served / Year", value: 150000 },
        { id: "os3", label: "Medical Camps", value: 48 },
      ],
    },
    {
      slug: "orphanage",
      navLabel: "Orphanage",
      eyebrow: "Shelter & Love",
      title: "A Family for Every Orphaned Child.",
      intro: "No child should grow up without a hand to hold. Our residential home gives orphaned children a family, an education and a childhood they can look back on with a smile.",
      image: null,
      accent: "rose",
      points: [
        { id: "r1", title: "Loving Residential Care", text: "Family-style dormitories, house parents and a routine that feels like home, not an institution." },
        { id: "r2", title: "Nutrition & Health", text: "Balanced meals, regular growth monitoring and immediate medical support when a child falls sick." },
        { id: "r3", title: "Counselling & Skill Building", text: "Trusted counsellors help children heal, while art, sport and vocational classes build confidence." },
        { id: "r4", title: "Education & Career Support", text: "From school admission to college and job placement, we stay with them until they stand on their own feet." },
      ],
      stats: [
        { id: "rs1", label: "Children in Care", value: 220 },
        { id: "rs2", label: "Reunited / Adopted", value: 65 },
        { id: "rs3", label: "Volunteer Hours", value: 9800 },
      ],
    },
    {
      slug: "food",
      navLabel: "Food",
      eyebrow: "Hunger Relief",
      title: "No One Should Go to Bed Hungry.",
      intro: "Hunger is the easiest problem to solve — it only takes a meal. Our kitchens, ration kits and food drives put hot food in the hands of families who need it most.",
      image: null,
      accent: "brand",
      points: [
        { id: "f1", title: "Community Kitchens", text: "Fresh, hot meals served every evening to daily wage workers, homeless families and street children." },
        { id: "f2", title: "Mid-Day Meals in Schools", text: "Nutritious lunches that bring children back to class and keep them focused through the day." },
        { id: "f3", title: "Ration Kits for Families", text: "A month's worth of staples — rice, dal, oil and spices — delivered to vulnerable households." },
        { id: "f4", title: "Festival & Disaster Drives", text: "Fast response kitchens during floods, heatwaves and festivals so no one is left waiting." },
      ],
      stats: [
        { id: "fs1", label: "Meals Served", value: 1200000 },
        { id: "fs2", label: "Families Fed Weekly", value: 900 },
        { id: "fs3", label: "City Kitchens", value: 8 },
      ],
    },
    {
      slug: "donation",
      navLabel: "Donation",
      eyebrow: "Give With Confidence",
      title: "Your Donation Becomes Someone's Tomorrow.",
      intro: "Donating to Raghuvar is simple, secure and completely transparent. Here is exactly where your money goes — and how it comes back to you as proof of impact.",
      image: null,
      accent: "teal",
      points: [
        { id: "d1", title: "100% Transparent Usage", text: "Every rupee is tracked against a program, and quarterly reports show exactly how it was spent." },
        { id: "d2", title: "Tax Exemption (80G)", text: "All Indian donations receive an 80G certificate so your generosity also reduces your tax bill." },
        { id: "d3", title: "Give Once or Monthly", text: "One-time gifts fund emergencies; monthly giving keeps our kitchens, classrooms and shelters running." },
        { id: "d4", title: "Corporate & In-Kind Giving", text: "Match-giving, sponsorship and material donations — our team will structure it with you." },
      ],
      stats: [
        { id: "ds1", label: "Donors Trust Us", value: 8500 },
        { id: "ds2", label: "Goes to Programs", value: 88, suffix: "%" },
        { id: "ds3", label: "Years of Audits", value: 12 },
      ],
    },
    {
      slug: "gaushala",
      navLabel: "Gaushala",
      eyebrow: "Cow Care & Seva",
      title: "Shelter and Care for Our Gentle Cows.",
      intro: "Rescued, injured and abandoned cows deserve a peaceful home. Our gaushala feeds, shelters and treats them — and lets you seva a cow for a month.",
      image: null,
      accent: "forest",
      points: [
        { id: "g1", title: "Rescue & Safe Shelter", text: "Stray and injured cows are rescued from roads and highways and brought to a safe, fenced shelter." },
        { id: "g2", title: "Fodder & Veterinary Care", text: "Fresh fodder daily, regular check-ups, vaccinations and surgery for animals that need it." },
        { id: "g3", title: "Seva & Adoption Program", text: "Adopt a cow, name her and receive monthly photo updates — or sponsor fodder for the whole shed." },
        { id: "g4", title: "Gobar-Gas & Organic Manure", text: "Waste becomes clean cooking gas and compost for farmers, making the gaushala self-sustaining." },
      ],
      stats: [
        { id: "gs1", label: "Cows Sheltered", value: 320 },
        { id: "gs2", label: "Kg Fodder / Day", value: 1800 },
        { id: "gs3", label: "Farmers Supplied", value: 140 },
      ],
    },
  ];
}

export async function getCauseProgram(slug: string): Promise<CauseProgram | undefined> {
  const programs = await getCausePrograms();
  return programs.find((p) => p.slug === slug);
}

/**
 * Static fallback — API fail hone par (ya build ke waqt backend band ho).
 */
function fallbackHomeContent(): HomeContent {
  return {
    site: { name: "Raghuvar Foundation", phone: "+91 98765 43210", email: "info@raghuvarfoundation.org", address: "Your address line, City, State - 000000", logo: null },
    hero: {
      eyebrow: "Give them a chance.",
      title: "Give The Child The Gift Of Education.",
      ctaLabel: "Join Our Team", ctaHref: "#volunteers", image: null,
      images: [],
      team: [1, 2, 3, 4].map((n) => ({ id: `t${n}`, image: null })),
    },
    about: {
      eyebrow: "Welcome To Raghuvar", title: "You're the Hope of Others.",
      text: "Raghuvar Foundation works with families and communities to make sure every child has food on the table, a school to go to and someone who believes in them. Every rupee you give goes directly into programs on the ground, and every volunteer hour multiplies that impact.",
      ctaLabel: "Discover More", image: null,
    },
    stats: [
      { id: "s1", label: "Total Campaigns", value: 120 },
      { id: "s2", label: "Total Fund Raised", value: 25, prefix: "₹", suffix: "L" },
      { id: "s3", label: "Happy Volunteers", value: 850 },
      { id: "s4", label: "Years of Fund Raising", value: 12 },
    ],
    causes: [
      { id: "c1", slug: "clean-water", title: "The Thirsty are Waiting For Your Help.", image: null, raised: 38000, goal: 47000, accent: "brand" },
      { id: "c2", slug: "meal-a-day", title: "Changing a lives one meal at a time.", image: null, raised: 41000, goal: 96000, accent: "teal" },
      { id: "c3", slug: "one-community", title: "Let's be one community in this cause.", image: null, raised: 29000, goal: 310000, accent: "rose" },
    ],
    gallery: Array.from({ length: 6 }, (_, i) => ({ id: `g${i}`, image: null })),
    testimonials: [
      { id: "r1", quote: "This is the best agency for non-profit activities. I love their work so much. I wish one day they would remove all the poverty from the world.", name: "Sunita Joshi", role: "Founder, Asha Trust", avatar: null },
      { id: "r2", quote: "Transparent, warm and always on the ground. Raghuvar made it easy for our team to volunteer and see exactly where our help went.", name: "Amit Deshmukh", role: "Web Designer", avatar: null },
      { id: "r3", quote: "I have donated three times and got a detailed update each time. That trust is rare, and it keeps me coming back.", name: "Ritu Sharma", role: "President, Sales", avatar: null },
      { id: "r4", quote: "The education drive changed my village school. Children now have books, uniforms and teachers who show up.", name: "Manoj Patil", role: "Village Sarpanch", avatar: null },
    ],
    events: [
      { id: "e1", slug: "help-children", title: "Solves For Where Poor Children", image: null, day: "12", month: "Jan", location: "Pune, Maharashtra", time: "10:00 AM", badge: "Education" },
      { id: "e2", slug: "water-crisis", title: "Solve the Water Problem of World", image: null, day: "25", month: "Feb", location: "Nashik, Maharashtra", time: "9:00 AM", badge: "Water" },
      { id: "e3", slug: "clothes-drive", title: "Give Old Clothes on Their Happiness", image: null, day: "28", month: "Mar", location: "Mumbai, Maharashtra", time: "11:00 AM", badge: "Care" },
    ],
    volunteers: [
      { id: "v1", name: "Name Surname", role: "Volunteer", image: null },
      { id: "v2", name: "Name Surname", role: "Volunteer", image: null },
      { id: "v3", name: "Name Surname", role: "Volunteer", image: null },
      { id: "v4", name: "Name Surname", role: "Volunteer", image: null },
    ],
    donate: { title: "Your donation means a lot to them. Donate what you can.", ctaLabel: "Donate Now" },
    news: [
      { id: "n1", slug: "your-donation", title: "Your dunhas give them a warm hug.", image: null, author: "Admin", date: "12 Jan 2026", comments: 3 },
      { id: "n2", slug: "education-deserve", title: "They are deserve proper education as you.", image: null, author: "Admin", date: "20 Jan 2026", comments: 5 },
      { id: "n3", slug: "help-make", title: "Help make their dreams come true.", image: null, author: "Admin", date: "02 Feb 2026", comments: 1 },
    ],
    partners: ["Partner One", "Partner Two", "Partner Three", "Partner Four", "Partner Five"],
    pages: {
      about: {
        eyebrow: "Who We Are",
        title: "About Raghuvar Foundation",
        pillars: [
          {
            title: "Our Mission",
            text: "To reach every family that is one meal, one fee or one illness away from losing hope — and to stand with them until the crisis passes.",
          },
          {
            title: "Our Vision",
            text: "An India where a child's future is decided by their dreams, not by their bank balance, and where elders live their last years with dignity.",
          },
          {
            title: "Our Values",
            text: "Radical transparency, local leadership and respectful service. We publish our accounts, and communities decide what we build first.",
          },
        ],
      },
      events: {
        eyebrow: "Let's Help Together",
        title: "Our Upcoming Events",
        ctaTitle: "Want to host a drive with us?",
        ctaText: "Schools, offices and colony groups can partner with Raghuvar for food, book or cloth drives. Tell us your idea and we will plan it with you.",
        ctaPrimaryLabel: "Partner With Us",
        ctaPrimaryHref: "/contact",
        ctaSecondaryLabel: "Donate Instead",
        ctaSecondaryHref: "/donations",
      },
      blog: {
        eyebrow: "Our Blog",
        title: "News, Stories & Impact",
        ctaTitle: "Stories are better when you are in one.",
        ctaText: "Read enough? Come see the work on the ground — volunteer a Saturday, or start giving monthly and watch the impact grow.",
        ctaPrimaryLabel: "Become a Volunteer",
        ctaPrimaryHref: "/contact",
        ctaSecondaryLabel: "Start Donating",
        ctaSecondaryHref: "/donations",
      },
    },
  };
}

/** PageCopy: API map se (same keys), warna static fallback. */
function pageCopy(api: Record<string, string | null> | undefined, base: PageCopy): PageCopy {
  return {
    eyebrow: pick(api?.eyebrow, base.eyebrow),
    title: pick(api?.title, base.title),
    ctaTitle: pick(api?.cta_title, base.ctaTitle),
    ctaText: pick(api?.cta_text, base.ctaText),
    ctaPrimaryLabel: pick(api?.cta_primary_label, base.ctaPrimaryLabel),
    ctaPrimaryHref: pick(api?.cta_primary_href, base.ctaPrimaryHref),
    ctaSecondaryLabel: pick(api?.cta_secondary_label, base.ctaSecondaryLabel),
    ctaSecondaryHref: pick(api?.cta_secondary_href, base.ctaSecondaryHref),
  };
}

/**
 * Homepage content — SAARE sections API se (site copy, hero, about, stats,
 * causes, gallery, testimonials, events, team, donate, news, partners),
 * har section ka apna static fallback hai.
 */
export async function getHomeContent(): Promise<HomeContent> {
  const base = fallbackHomeContent();
  try {
    const res = await publicService.home();
    const d = res.data ?? {};
    const team = d.team ?? [];

    return {
      site: {
        ...base.site,
        name: pick(d.site?.name, base.site.name),
        phone: pick(d.site?.phone, base.site.phone),
        email: pick(d.site?.email, base.site.email),
        address: pick(d.site?.address, base.site.address),
      },
      hero: {
        eyebrow: pick(d.hero?.eyebrow, base.hero.eyebrow),
        title: pick(d.hero?.title, base.hero.title),
        ctaLabel: pick(d.hero?.cta_label, base.hero.ctaLabel),
        ctaHref: pick(d.hero?.cta_href, base.hero.ctaHref),
        image: d.hero?.image ? toAsset(d.hero.image, "Hero") : base.hero.image,
        // Carousel slides — sirf valid URLs. Khali ho to Hero single image fallback use karega.
        images: Array.isArray(d.hero?.images)
          ? (d.hero.images as (string | null)[])
              .filter((u): u is string => Boolean(u))
              .map((u, i) => toAsset(u, `Slide ${i + 1}`))
              .filter((a): a is Asset => a !== null)
          : [],
        // Hero ke round avatars = pehle 4 active team members
        team:
          team.length > 0
            ? team.slice(0, 4).map((m) => ({ id: String(m.id), image: toAsset(m.image, m.name) }))
            : base.hero.team,
      },
      about: {
        eyebrow: pick(d.about?.eyebrow, base.about.eyebrow),
        title: pick(d.about?.title, base.about.title),
        text: pick(d.about?.text, base.about.text),
        ctaLabel: pick(d.about?.cta_label, base.about.ctaLabel),
        image: d.about?.image ? toAsset(d.about.image, "About") : base.about.image,
      },
      stats: d.impact_statistics?.length ? d.impact_statistics.map(mapStat) : base.stats,
      causes: d.causes?.length ? d.causes.map(causeFromApi) : base.causes,
      gallery: d.gallery?.length ? d.gallery.map(mapGallery) : base.gallery,
      testimonials: d.testimonials?.length ? d.testimonials.map(mapTestimonial) : base.testimonials,
      events: d.events?.length ? d.events.map(eventFromApi) : base.events,
      volunteers: team.length > 0 ? team.slice(0, 4).map(mapVolunteer) : base.volunteers,
      donate: {
        title: pick(d.donate?.title, base.donate.title),
        ctaLabel: pick(d.donate?.cta_label, base.donate.ctaLabel),
      },
      news: d.blog_posts?.length ? d.blog_posts.map(articleFromApi) : base.news,
      partners: d.partners?.length ? d.partners : base.partners,
      pages: {
        about: {
          eyebrow: pick(d.pages?.about?.eyebrow, base.pages.about.eyebrow),
          title: pick(d.pages?.about?.title, base.pages.about.title),
          // Har pillar khali ho to static fallback ka wahi pillar reh jaye.
          pillars: [1, 2, 3].map((n) => {
            const fb = base.pages.about.pillars[n - 1] ?? { title: "", text: "" };
            return {
              title: pick(d.pages?.about?.[`pillar${n}_title`], fb.title),
              text: pick(d.pages?.about?.[`pillar${n}_text`], fb.text),
            };
          }),
        },
        events: pageCopy(d.pages?.events, base.pages.events),
        blog: pageCopy(d.pages?.blog, base.pages.blog),
      },
    };
  } catch {
    return base;
  }
}

/** Upcoming published events — /events listing page. */
export async function getEvents(limit = 12): Promise<EventItem[]> {
  try {
    const res = await publicService.events();
    const items = res.data ?? [];
    if (items.length > 0) return items.slice(0, limit).map(eventFromApi);
  } catch {
    // fallback
  }
  return fallbackHomeContent().events;
}

/** Published blog posts — /blog listing page. */
export async function getBlogPosts(limit = 12): Promise<Article[]> {
  try {
    const res = await publicService.blog();
    const items = res.data ?? [];
    if (items.length > 0) return items.slice(0, limit).map(articleFromApi);
  } catch {
    // fallback
  }
  return fallbackHomeContent().news;
}

/**
 * Program pages + Causes dropdown — sirf jis cause ka nav_label set hai.
 * Backend down/empty → static 6 programs (fallback).
 */
export async function getPrograms(): Promise<CauseProgram[]> {
  try {
    const res = await publicService.causes();
    const withNav = (res.data ?? []).filter((c) => c.nav_label);
    if (withNav.length > 0) return withNav.map(programFromApi);
  } catch {
    // fallback
  }
  return getCausePrograms();
}

/** Program detail (/causes/[slug]) — DB first, warna static fallback. */
export async function getProgram(slug: string): Promise<CauseProgram | undefined> {
  try {
    const res = await publicService.cause(slug);
    if (res.data) return programFromApi(res.data);
  } catch {
    // 404 ya backend down → static fallback
  }
  return getCauseProgram(slug);
}

/** Navbar/Footer ka Causes dropdown — DB se (nav_label wali causes). */
export async function getCauseNavLinks(): Promise<NavChild[]> {
  try {
    const res = await publicService.causes();
    const links = (res.data ?? [])
      .filter((c) => c.nav_label)
      .map((c) => ({
        label: c.nav_label as string,
        href: `/causes/${c.slug}`,
        desc: c.short_description ?? "",
        icon: ICON_BY_SLUG[c.slug] ?? "heart",
      }));
    if (links.length > 0) return links;
  } catch {
    // fallback
  }
  return causeLinks;
}
