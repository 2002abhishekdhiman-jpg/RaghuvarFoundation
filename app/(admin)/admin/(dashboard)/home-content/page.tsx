"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { crudService } from "@/lib/services/admin.service";
import { ApiError } from "@/lib/api-client";
import { qk } from "@/lib/query/keys";
import { Button, ErrorState } from "@/components/admin/ui";
import { ImageUrlField, ImageUploadButton } from "@/components/admin/ImageUploadField";
import { toast } from "@/components/admin/ui/Toast";

/**
 * Site Content — saare site copy ka dedicated form.
 * Settings key-value store par likhta hai (site.* / hero.* / about.* /
 * donate.* / home.* / page.* keys), jo public /home endpoint serve karta hai.
 * Save ke baad site ~60 s me update. Tabs: Home | About | Events | Blog.
 */

type TabId = "home" | "about" | "events" | "blog";

const TABS: { id: TabId; label: string; hint: string; href: string }[] = [
  { id: "home", label: "Home", hint: "Navbar, hero carousel, about, donate, partners", href: "/" },
  { id: "about", label: "About", hint: "About page header aur mission / vision / values", href: "/about" },
  { id: "events", label: "Events", hint: "Events page header aur bottom CTA band", href: "/events" },
  { id: "blog", label: "Blog", hint: "Blog page header aur bottom CTA band", href: "/blog" },
];

type FieldDef = {
  key: string;
  setting: string;
  group: "site" | "home" | "about" | "events" | "blog";
  tab: TabId;
  type: "text" | "json";
  label: string;
  textarea?: boolean;
  rows?: number;
  placeholder?: string;
  hint?: string;
  /** URL input ke saath "Upload file" (Cloudinary) button dikhao. */
  image?: boolean;
};

const FIELDS: FieldDef[] = [
  // ---------------- Home tab ----------------
  // Site identity (navbar + footer contact)
  { key: "site_name", setting: "site.name", group: "site", tab: "home", type: "text", label: "Site Name" },
  { key: "site_phone", setting: "site.phone", group: "site", tab: "home", type: "text", label: "Phone" },
  { key: "site_email", setting: "site.email", group: "site", tab: "home", type: "text", label: "Email" },
  { key: "site_address", setting: "site.address", group: "site", tab: "home", type: "text", label: "Address", textarea: true, rows: 2 },
  // Hero
  { key: "hero_eyebrow", setting: "hero.eyebrow", group: "home", tab: "home", type: "text", label: "Eyebrow (chhota text)" },
  { key: "hero_title", setting: "hero.title", group: "home", tab: "home", type: "text", label: "Hero Title", textarea: true, rows: 2 },
  { key: "hero_cta_label", setting: "hero.cta_label", group: "home", tab: "home", type: "text", label: "CTA Button Label" },
  { key: "hero_cta_href", setting: "hero.cta_href", group: "home", tab: "home", type: "text", label: "CTA Link", placeholder: "/donations ya #volunteers" },
  { key: "hero_image", setting: "hero.image", group: "home", tab: "home", type: "text", label: "Hero Fallback Image URL", placeholder: "https://…/hero.jpg", hint: "Carousel khali ho to yahi single image dikhegi.", image: true },
  // About
  { key: "about_eyebrow", setting: "about.eyebrow", group: "home", tab: "home", type: "text", label: "About Eyebrow" },
  { key: "about_title", setting: "about.title", group: "home", tab: "home", type: "text", label: "About Title", textarea: true, rows: 2 },
  { key: "about_text", setting: "about.text", group: "home", tab: "home", type: "text", label: "About Text", textarea: true, rows: 4 },
  { key: "about_cta_label", setting: "about.cta_label", group: "home", tab: "home", type: "text", label: "About CTA Label" },
  { key: "about_image", setting: "about.image", group: "home", tab: "home", type: "text", label: "About Image URL", placeholder: "https://…/about.jpg", image: true },
  // Donate banner
  { key: "donate_title", setting: "donate.title", group: "home", tab: "home", type: "text", label: "Banner Text", textarea: true, rows: 2 },
  { key: "donate_cta_label", setting: "donate.cta_label", group: "home", tab: "home", type: "text", label: "CTA Button Label" },
  // Partners
  {
    key: "partners",
    setting: "home.partners",
    group: "home",
    tab: "home",
    type: "json",
    label: "Partners (ek naam per line)",
    textarea: true,
    rows: 5,
    hint: "Footer me dikhne wali partner strip — har line ek partner.",
  },

  // ---------------- About tab ----------------
  { key: "page_about_eyebrow", setting: "page.about.eyebrow", group: "about", tab: "about", type: "text", label: "Page Eyebrow" },
  { key: "page_about_title", setting: "page.about.title", group: "about", tab: "about", type: "text", label: "Page Title", textarea: true, rows: 2 },
  { key: "pillar1_title", setting: "page.about.pillar1_title", group: "about", tab: "about", type: "text", label: "Card 1 Title" },
  { key: "pillar1_text", setting: "page.about.pillar1_text", group: "about", tab: "about", type: "text", label: "Card 1 Text", textarea: true, rows: 4 },
  { key: "pillar2_title", setting: "page.about.pillar2_title", group: "about", tab: "about", type: "text", label: "Card 2 Title" },
  { key: "pillar2_text", setting: "page.about.pillar2_text", group: "about", tab: "about", type: "text", label: "Card 2 Text", textarea: true, rows: 4 },
  { key: "pillar3_title", setting: "page.about.pillar3_title", group: "about", tab: "about", type: "text", label: "Card 3 Title" },
  { key: "pillar3_text", setting: "page.about.pillar3_text", group: "about", tab: "about", type: "text", label: "Card 3 Text", textarea: true, rows: 4 },

  // ---------------- Events tab ----------------
  { key: "page_events_eyebrow", setting: "page.events.eyebrow", group: "events", tab: "events", type: "text", label: "Page Eyebrow" },
  { key: "page_events_title", setting: "page.events.title", group: "events", tab: "events", type: "text", label: "Page Title", textarea: true, rows: 2 },
  { key: "events_cta_title", setting: "page.events.cta_title", group: "events", tab: "events", type: "text", label: "CTA Band Title", textarea: true, rows: 2 },
  { key: "events_cta_text", setting: "page.events.cta_text", group: "events", tab: "events", type: "text", label: "CTA Band Text", textarea: true, rows: 3 },
  { key: "events_cta_primary_label", setting: "page.events.cta_primary_label", group: "events", tab: "events", type: "text", label: "Primary Button Label" },
  { key: "events_cta_primary_href", setting: "page.events.cta_primary_href", group: "events", tab: "events", type: "text", label: "Primary Button Link", placeholder: "/contact" },
  { key: "events_cta_secondary_label", setting: "page.events.cta_secondary_label", group: "events", tab: "events", type: "text", label: "Secondary Button Label" },
  { key: "events_cta_secondary_href", setting: "page.events.cta_secondary_href", group: "events", tab: "events", type: "text", label: "Secondary Button Link", placeholder: "/donations" },

  // ---------------- Blog tab ----------------
  { key: "page_blog_eyebrow", setting: "page.blog.eyebrow", group: "blog", tab: "blog", type: "text", label: "Page Eyebrow" },
  { key: "page_blog_title", setting: "page.blog.title", group: "blog", tab: "blog", type: "text", label: "Page Title", textarea: true, rows: 2 },
  { key: "blog_cta_title", setting: "page.blog.cta_title", group: "blog", tab: "blog", type: "text", label: "CTA Band Title", textarea: true, rows: 2 },
  { key: "blog_cta_text", setting: "page.blog.cta_text", group: "blog", tab: "blog", type: "text", label: "CTA Band Text", textarea: true, rows: 3 },
  { key: "blog_cta_primary_label", setting: "page.blog.cta_primary_label", group: "blog", tab: "blog", type: "text", label: "Primary Button Label" },
  { key: "blog_cta_primary_href", setting: "page.blog.cta_primary_href", group: "blog", tab: "blog", type: "text", label: "Primary Button Link", placeholder: "/contact" },
  { key: "blog_cta_secondary_label", setting: "page.blog.cta_secondary_label", group: "blog", tab: "blog", type: "text", label: "Secondary Button Label" },
  { key: "blog_cta_secondary_href", setting: "page.blog.cta_secondary_href", group: "blog", tab: "blog", type: "text", label: "Secondary Button Link", placeholder: "/donations" },
];

const FIELD_BY_KEY = Object.fromEntries(FIELDS.map((f) => [f.key, f])) as Record<string, FieldDef>;

const SECTIONS: { title: string; desc: string; tab: TabId; keys: string[] }[] = [
  { title: "Site Identity", desc: "Navbar aur footer me dikhne wala contact info.", tab: "home", keys: ["site_name", "site_phone", "site_email", "site_address"] },
  { title: "Homepage Hero", desc: "Sabse upar wala bada banner — title, CTA aur fallback image.", tab: "home", keys: ["hero_eyebrow", "hero_title", "hero_cta_label", "hero_cta_href", "hero_image"] },
  { title: "About Section", desc: "Homepage ka about block (\"You're the Hope of Others\").", tab: "home", keys: ["about_eyebrow", "about_title", "about_text", "about_cta_label", "about_image"] },
  { title: "Donate Banner", desc: "Homepage ke end wala donate CTA band.", tab: "home", keys: ["donate_title", "donate_cta_label"] },
  { title: "Partners", desc: "Footer partner strip.", tab: "home", keys: ["partners"] },
  { title: "Page Header", desc: "About page ke upar wala banner.", tab: "about", keys: ["page_about_eyebrow", "page_about_title"] },
  { title: "Mission / Vision / Values", desc: "About page ki teen cards — icon fixed (target, eye, shield), text aapka.", tab: "about", keys: ["pillar1_title", "pillar1_text", "pillar2_title", "pillar2_text", "pillar3_title", "pillar3_text"] },
  { title: "Page Header", desc: "Events page ke upar wala banner.", tab: "events", keys: ["page_events_eyebrow", "page_events_title"] },
  { title: "Bottom CTA Band", desc: "Events page ke end wala green CTA band.", tab: "events", keys: ["events_cta_title", "events_cta_text", "events_cta_primary_label", "events_cta_primary_href", "events_cta_secondary_label", "events_cta_secondary_href"] },
  { title: "Page Header", desc: "Blog page ke upar wala banner.", tab: "blog", keys: ["page_blog_eyebrow", "page_blog_title"] },
  { title: "Bottom CTA Band", desc: "Blog page ke end wala green CTA band.", tab: "blog", keys: ["blog_cta_title", "blog_cta_text", "blog_cta_primary_label", "blog_cta_primary_href", "blog_cta_secondary_label", "blog_cta_secondary_href"] },
];

const inputCls =
  "w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand";

type SettingRow = { id: number; key: string; value: string | null };

function normalizeRows(data: { data?: unknown } | undefined): SettingRow[] {
  const rows = Array.isArray(data?.data) ? data.data : [];
  return (rows as Record<string, unknown>[]).map((r) => ({
    id: Number(r.id ?? 0),
    key: String(r.key ?? ""),
    value: r.value == null ? null : String(r.value),
  }));
}

const emptyForm = (): Record<string, string> => Object.fromEntries(FIELDS.map((f) => [f.key, ""]));

export default function AdminSiteContentPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabId>("home");
  const [form, setForm] = useState<Record<string, string>>(emptyForm);
  // Hero carousel slides — repeater rows (har row ek image URL).
  const [slides, setSlides] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  const settingsQuery = useQuery({
    queryKey: qk.crud("settings", { view: "site-content" }),
    queryFn: () => crudService.list("settings", { per_page: 100 }),
    staleTime: 60_000,
    retry: false,
  });

  // Settings → form (ek hi baar; baaki edits user ke hote hain)
  useEffect(() => {
    if (!settingsQuery.data || loaded) return;
    const next = emptyForm();
    let nextSlides: string[] = [];
    for (const row of normalizeRows(settingsQuery.data)) {
      if (row.key === "hero.images") {
        try {
          const arr = JSON.parse(row.value ?? "[]");
          if (Array.isArray(arr)) nextSlides = arr.map(String);
        } catch {
          nextSlides = [];
        }
        continue;
      }
      const f = FIELDS.find((x) => x.setting === row.key);
      if (!f) continue;
      if (f.type === "json") {
        try {
          const arr = JSON.parse(row.value ?? "[]");
          next[f.key] = Array.isArray(arr) ? arr.map(String).join("\n") : "";
        } catch {
          next[f.key] = "";
        }
      } else {
        next[f.key] = row.value ?? "";
      }
    }
    setForm(next);
    setSlides(nextSlides);
    setLoaded(true);
  }, [settingsQuery.data, loaded]);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      const current = normalizeRows(settingsQuery.data);
      const upsert = async (key: string, value: string, type: "text" | "json", group: string) => {
        const existing = current.find((r) => r.key === key);
        if (!existing) {
          if (value === "") return; // khali nayi row mat banao
          await crudService.create("settings", { key, value, type, group });
        } else if ((existing.value ?? "") !== value) {
          await crudService.update("settings", existing.id, { key, value, type, group });
        }
      };

      await Promise.all(
        FIELDS.map((f) =>
          upsert(
            f.setting,
            f.type === "json"
              ? JSON.stringify(form[f.key].split("\n").map((s) => s.trim()).filter(Boolean))
              : form[f.key],
            f.type,
            f.group,
          ),
        ),
      );
      // Hero carousel — empty rows hatao; khali list ka matlab "fallback image only".
      await upsert("hero.images", JSON.stringify(slides.map((s) => s.trim()).filter(Boolean)), "json", "home");

      await queryClient.invalidateQueries({ queryKey: ["crud", "settings"] });
      toast.success("Saved — site par ~60 second me reflect ho jayega");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];
  const tabSections = SECTIONS.filter((s) => s.tab === tab);
  const tabFields = FIELDS.filter((f) => f.tab === tab);

  const addSlide = () => setSlides((s) => [...s, ""]);
  const setSlide = (i: number, v: string) => setSlides((s) => s.map((row, idx) => (idx === i ? v : row)));
  const removeSlide = (i: number) => setSlides((s) => s.filter((_, idx) => idx !== i));
  const filledSlides = slides.filter((s) => s.trim() !== "");

  if (settingsQuery.isError) {
    return (
      <div className="space-y-5">
        <h1 className="text-xl font-extrabold">Site Content</h1>
        <ErrorState
          message={settingsQuery.error instanceof ApiError ? settingsQuery.error.message : "Failed to load settings"}
          onRetry={() => settingsQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold">Site Content</h1>
          <p className="mt-0.5 text-xs text-mute">
            Home, About, Events aur Blog — tabs switch karke page ka content badlo. Save karte hi site ~60 s me update ho jati hai.
          </p>
        </div>
        <Button loading={saving} onClick={save} className="min-w-36">
          {saving ? "Saving…" : "Save Changes"}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-black/5 bg-white p-1.5 shadow-[0_8px_30px_rgba(14,26,58,.06)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-current={t.id === tab}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              t.id === tab ? "bg-brand text-white shadow-sm" : "text-mute hover:bg-cream hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
        <a
          href={activeTab.href}
          target="_blank"
          rel="noreferrer"
          className={`ml-auto rounded-xl px-3 py-2 text-[11px] font-bold transition hover:underline ${
            tab === "home" ? "text-ink" : "text-brand"
          }`}
        >
          Preview {activeTab.label} ↗
        </a>
      </div>

      {settingsQuery.isPending && !loaded && (
        <div className="shimmer h-40 rounded-2xl bg-white" />
      )}

      <p className="text-[11px] font-semibold text-mute">{activeTab.hint}</p>

      {/* Hero carousel repeater — sirf Home tab */}
      {tab === "home" && (
        <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-[0_8px_30px_rgba(14,26,58,.06)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-ink">Hero Carousel</h2>
              <p className="mt-0.5 text-xs text-mute">
                Multiple images add karo — hero har 2 second me smooth animation ke saath next image dikhata hai.
              </p>
            </div>
            <Button tone="ghost" onClick={addSlide} type="button">
              + Add Image
            </Button>
          </div>

          <div className="mt-4 space-y-2.5">
            {slides.length === 0 && (
              <p className="rounded-xl border border-dashed border-black/10 bg-cream/50 px-4 py-5 text-center text-xs text-mute">
                Abhi koi slide nahi — carousel single fallback image (ya placeholder) dikhayega.
              </p>
            )}

            {slides.map((value, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand/12 text-[11px] font-extrabold text-brand">
                  {i + 1}
                </span>
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-cream">
                  {value.trim() ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin preview: arbitrary URL, host unknown
                    <img src={value.trim()} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-[9px] font-bold text-mute">URL</span>
                  )}
                </span>
                <input
                  value={value}
                  onChange={(e) => setSlide(i, e.target.value)}
                  placeholder="https://…/slide-1.jpg"
                  className={`${inputCls} min-w-0 flex-1`}
                />
                {/* File pick → Cloudinary → isi row ka URL field set */}
                <ImageUploadButton variant="icon" onUploaded={(url) => setSlide(i, url)} />
                <button
                  onClick={() => removeSlide(i)}
                  aria-label={`Remove slide ${i + 1}`}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e5484d]/10 text-[#c53740] transition hover:bg-[#e5484d] hover:text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[11px] text-mute">
            {filledSlides.length} image{filledSlides.length === 1 ? "" : "s"} ready — Save ke baad live.
          </p>
        </div>
      )}

      {tabSections.map((section) => (
        <div
          key={section.title}
          className="rounded-2xl border border-black/5 bg-white p-6 shadow-[0_8px_30px_rgba(14,26,58,.06)]"
        >
          <h2 className="text-sm font-extrabold text-ink">{section.title}</h2>
          <p className="mt-0.5 text-xs text-mute">{section.desc}</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {section.keys.map((k) => {
              const f = FIELD_BY_KEY[k];
              if (!f) return null;

              // Image fields — URL input + Cloudinary "Upload" button + preview
              if (f.image) {
                return (
                  <ImageUrlField
                    key={k}
                    label={f.label}
                    value={form[f.key] ?? ""}
                    onChange={(v) => set(f.key, v)}
                    placeholder={f.placeholder}
                    hint={f.hint}
                  />
                );
              }

              return (
                <div key={k} className={f.textarea ? "sm:col-span-2" : ""}>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-mute">
                    {f.label}
                  </label>
                  {f.textarea ? (
                    <textarea
                      rows={f.rows ?? 3}
                      value={form[f.key] ?? ""}
                      onChange={(e) => set(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={inputCls}
                    />
                  ) : (
                    <input
                      value={form[f.key] ?? ""}
                      onChange={(e) => set(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={inputCls}
                    />
                  )}
                  {f.hint && <p className="mt-1 text-[11px] text-mute">{f.hint}</p>}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Tab ke fields save button se hain — tabSections me jo nahi aaya (safety). */}
      {tabSections.length === 0 && tabFields.length === 0 && (
        <div className="rounded-2xl border border-dashed border-black/10 bg-white p-8 text-center text-xs text-mute">
          Is tab ke liye koi fields configure nahi hain.
        </div>
      )}
    </div>
  );
}
