/**
 * Central navigation config — Navbar aur Footer dono isi se links lete hain.
 * Har nav item ka apna route hai (koi hash anchor nahi).
 */
import type { IconName } from "@/components/ui/Icon";
export interface NavChild {
  label: string;
  href: string;
  desc: string;
  icon: IconName;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChild[];
}

/** Dropdown "Causes" ke andar — har ek ka apna route page hai. */
export const causeLinks: NavChild[] = [
  { label: "Education", href: "/causes/education", desc: "Books, schools & scholarships", icon: "book" },
  { label: "Old Age Home", href: "/causes/old-age-home", desc: "Dignity & care for elders", icon: "elder" },
  { label: "Orphanage", href: "/causes/orphanage", desc: "A family for every child", icon: "home" },
  { label: "Food", href: "/causes/food", desc: "Meals for the hungry", icon: "bowl" },
  { label: "Donation", href: "/causes/donation", desc: "Give with confidence", icon: "heart" },
  { label: "Gaushala", href: "/causes/gaushala", desc: "Shelter for our cows", icon: "cow" },
];

export const mainLinks: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Causes", href: "/causes", children: causeLinks },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

/** Primary CTA route (navbar + banners dono yahin bhejte hain). */
export const donateHref = "/donations";
