import Link from "next/link";
import Logo from "../ui/Logo";
import { causeLinks, donateHref, type NavChild } from "@/lib/nav";
import type { HomeContent } from "@/lib/types";

const col = "text-sm font-bold text-white";
const li = "text-xs text-white/70 transition hover:text-brand";

const quick: { label: string; href: string }[] = [
  { label: "About Us", href: "/about" },
  { label: "All Causes", href: "/causes" },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Contact", href: "/contact" },
];

export default function Footer({ site, causes }: { site: HomeContent["site"]; causes?: NavChild[] }) {
  const links = causes ?? causeLinks;
  return (
    <footer id="contact" className="bg-ink pt-14 text-white">
      <div className="wrap grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" aria-label="Raghuvar Foundation home">
            <Logo light />
          </Link>
          <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/70">
            Giving every child a chance through education, nutrition and care.
          </p>
          <div className="mt-4 flex gap-2">
            {["f", "t", "in", "ig"].map((s) => (
              <a
                key={s}
                href="#"
                aria-label={s}
                className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-[10px] font-bold transition hover:bg-brand"
              >
                {s}
              </a>
            ))}
          </div>
          <Link href={donateHref} className="btn-brand mt-6">
            Donate Now
          </Link>
        </div>

        <div>
          <h4 className={col}>Quick Links</h4>
          <ul className="mt-4 space-y-2">
            {quick.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={li}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={col}>Our Causes</h4>
          <ul className="mt-4 space-y-2">
            {links.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className={li}>
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={col}>Contact Us</h4>
          <ul className="mt-4 space-y-2 text-xs text-white/70">
            <li>{site.address}</li>
            <li>
              <a href={`tel:${site.phone}`} className="transition hover:text-brand">
                {site.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="transition hover:text-brand">
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-[11px] text-white/50">
        © {new Date().getFullYear()} Raghuvar Foundation. All rights reserved.
      </div>
    </footer>
  );
}
