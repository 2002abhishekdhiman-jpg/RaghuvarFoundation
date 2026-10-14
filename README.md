# Raghuvar Foundation — Next.js (App Router)

Stack: Next.js (latest) · React · Tailwind v4 · Framer Motion · GSAP + ScrollTrigger

## Routes (App Router — har nav item ka apna route)
| Route | Page |
|---|---|
| `/` | Home (hero, about, causes, gallery, testimonials, events, team, blog) |
| `/about` | About — mission, vision, values, volunteers, testimonials |
| `/causes` | All causes index |
| `/causes/education` | Education (dropdown) |
| `/causes/old-age-home` | Old Age Home (dropdown) |
| `/causes/orphanage` | Orphanage (dropdown) |
| `/causes/food` | Food (dropdown) |
| `/causes/donation` | Donation (dropdown) |
| `/causes/gaushala` | Gaushala (dropdown) |
| `/events` | Upcoming events + gallery |
| `/blog` | News & articles |
| `/contact` | Contact info + form |
| `/donations` | Donation form (CTA target) |

- Navbar: desktop **Causes dropdown** (hover / chevron toggle) + mobile drawer with accordion submenu — fully responsive.
- Animation: `components/layout/PageTransition.tsx` har route change par fade/slide karta hai (scroll-top ke saath), `PageHero` har inner page ka animated breadcrumb hero, `Reveal` se har section scroll-in animate hota hai. `MotionConfig reducedMotion="user"` accessibility respect karta hai.
- Nav config ek jagah: `lib/nav.ts` (Navbar + Footer dono isi se lete hain). Cause content: `getCausePrograms()` in `lib/content.ts`.

## Components folder (divide kiya gaya structure)
```
components/
├── layout/     Navbar, Footer, PageTransition   (site shell)
├── ui/         Heading, Icon, Logo, Media, PageHero, Reveal, CtaBand  (reusable)
├── sections/   Hero, About, Causes, CauseCard, Gallery, Testimonials,
│               Events, Volunteers, DonateBanner, News  (page sections)
├── forms/      ContactForm, DonationForm        (client forms)
└── hooks/      useGsap                          (GSAP helper)
```
- Import rule: page se `@/components/<folder>/<Name>`, ke andar relative `../ui/...`, `../hooks/...`.
- `ui/Icon.tsx` = animated SVG icon set (emoji nahi), mount par draw-in + hover micro-motion.

## Run
npm install && npm run dev

## Images / Admin structure
- Har image field `Asset = { url, alt } | null` hai (lib/types.ts).
- `null` = placeholder slot; URL aate hi `<Media>` (components/ui/Media.tsx) next/image se render karta hai.
- Data ek jagah se aata hai: `getHomeContent()` in lib/content.ts. Admin API ready hone par sirf isko fetch se replace karo.
- next.config.mjs me remotePatterns set hai; production me apne host (S3/Cloudinary) se restrict karo.

### Suggested admin collections
| Collection | Fields |
|---|---|
| site_settings | name, phone, email, address, logo |
| hero | eyebrow, title, ctaLabel, ctaHref, image, team[] (image) |
| about | eyebrow, title, text, ctaLabel, image |
| stats | label, value, prefix, suffix, order |
| causes | slug, title, image, raised, goal, accent, order |
| gallery | image, order |
| testimonials | quote, name, role, avatar |
| events | slug, title, image, date, location, time, badge |
| volunteers | name, role, image |
| articles | slug, title, image, author, publishedAt, comments |
| media (uploads) | id, url, alt, width, height, mimeType |

Recommended: `revalidateTag("home")` on every admin save.
"# RaghuvarFoundation" 
"# RaghuvarFoundation" 
"# RaghuvarFoundation" 
