/**
 * Admin ke liye lightweight stroke icon set (emoji nahi).
 * components/ui/Icon.tsx (animated, public site) se independent —
 * admin me icons static hain taaki har row/hover par animation na chale.
 */
export type AdminIconName =
  | "dashboard"
  | "users"
  | "roles"
  | "key"
  | "branch"
  | "settings"
  | "logs"
  | "cause"
  | "campaign"
  | "blog"
  | "calendar"
  | "story"
  | "gallery"
  | "grid"
  | "team"
  | "quote"
  | "faq"
  | "document"
  | "media"
  | "donation"
  | "transaction"
  | "fundraiser"
  | "volunteer"
  | "support"
  | "beneficiary"
  | "mail"
  | "newsletter"
  | "chart"
  | "megaphone"
  | "bell"
  | "search"
  | "menu"
  | "logout"
  | "refresh"
  | "chevron";

const P: Record<AdminIconName, React.ReactNode> = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <path d="M16 5.4a3.2 3.2 0 0 1 0 5.2" />
      <path d="M17.5 14.8c1.8.7 3 2.4 3 4.7" />
    </>
  ),
  roles: (
    <>
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4.5 20.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="14.5" r="4" />
      <path d="M11 11.5 20 3" />
      <path d="M16.5 6.5 19 9" />
      <path d="M19 4l2 2" />
    </>
  ),
  branch: (
    <>
      <path d="M12 3.5v17" />
      <path d="M12 7c-3 0-5-1.5-6.5-3C4 2.5 3 2 2 2c0 4 1.5 7 4.5 7 2 0 4-1 5.5-2" />
      <path d="M12 12c3 0 5-1.5 6.5-3C20 7.5 21 7 22 7c0 4-1.5 7-4.5 7-2 0-4-1-5.5-2" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1z" />
    </>
  ),
  logs: (
    <>
      <path d="M5 4.5h14" />
      <path d="M5 9.5h14" />
      <path d="M5 14.5h9" />
      <path d="M5 19.5h6" />
    </>
  ),
  cause: (
    <>
      <path d="M12 21.5C6.5 17.5 3.5 14 3.5 10a4.7 4.7 0 0 1 8.5-2.8A4.7 4.7 0 0 1 20.5 10c0 4-3 7.5-8.5 11.5z" />
    </>
  ),
  campaign: (
    <>
      <path d="M3.5 10.5v3a1.5 1.5 0 0 0 1.5 1.5h2l6 4V5l-6 4H5a1.5 1.5 0 0 0-1.5 1.5z" />
      <path d="M17 9.5a4 4 0 0 1 0 5" />
      <path d="M19.5 7a7.5 7.5 0 0 1 0 10" />
    </>
  ),
  blog: (
    <>
      <path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z" />
      <path d="M8 8.5h7" />
      <path d="M8 12.5h7" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </>
  ),
  story: (
    <>
      <path d="M4.5 5.5A2 2 0 0 1 6.5 3.5H19v15H6.5a2 2 0 0 0-2 2z" />
      <path d="M8 8h7" />
      <path d="M8 11.5h5" />
    </>
  ),
  gallery: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <circle cx="9" cy="9.5" r="1.6" />
      <path d="M4 17l4.5-4.5 3.5 3.5 3-3L20 17" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  team: (
    <>
      <circle cx="12" cy="7" r="3.2" />
      <path d="M6 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
    </>
  ),
  quote: (
    <>
      <path d="M9.5 6.5C7 7.5 5.5 9.8 5.5 13v4.5H11V13H8.2c.1-1.8.9-3 2.3-3.7z" />
      <path d="M18.5 6.5C16 7.5 14.5 9.8 14.5 13v4.5H20V13h-2.8c.1-1.8.9-3 2.3-3.7z" />
    </>
  ),
  faq: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.4" />
      <path d="M12 16.8h.01" />
    </>
  ),
  document: (
    <>
      <path d="M6 3.5h7l5 5v12H6z" />
      <path d="M13 3.5v5h5" />
      <path d="M9 13h6" />
      <path d="M9 16.5h6" />
    </>
  ),
  media: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="M10 9.5l5 2.5-5 2.5z" />
    </>
  ),
  donation: (
    <>
      <path d="M3.5 7.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  transaction: (
    <>
      <path d="M4 8.5h13" />
      <path d="M14 5.5l3 3-3 3" />
      <path d="M20 15.5H7" />
      <path d="M10 12.5l-3 3 3 3" />
    </>
  ),
  fundraiser: (
    <>
      <path d="M12 3.5v17" />
      <path d="M7 7.5h7a2.5 2.5 0 0 1 0 5H7" />
      <path d="M7 7.5v5" />
    </>
  ),
  volunteer: (
    <>
      <path d="M12 20.5s-7-4.3-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 3.2c0 5-7 9.3-7 9.3z" />
      <path d="M12 8V3.5" />
      <path d="M9 5.5h6" />
    </>
  ),
  support: (
    <>
      <path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
    </>
  ),
  beneficiary: (
    <>
      <circle cx="12" cy="7.5" r="3" />
      <path d="M6.5 20c0-3 2.4-5 5.5-5s5.5 2 5.5 5" />
      <path d="M12 10.5v4" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M4 7l8 5.5L20 7" />
    </>
  ),
  newsletter: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M7 10h6" />
      <path d="M7 13.5h4" />
      <path d="M16 9.5l2 2-2 2" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-5" />
      <path d="M12.5 16V7" />
      <path d="M17 16v-3" />
    </>
  ),
  megaphone: (
    <>
      <path d="M4 10.5v3a1.5 1.5 0 0 0 1.5 1.5H8l7 4V5L8 9H5.5A1.5 1.5 0 0 0 4 10.5z" />
      <path d="M18.5 9.5a4 4 0 0 1 0 5" />
    </>
  ),
  bell: (
    <>
      <path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10z" />
      <path d="M10 19a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h10" />
    </>
  ),
  logout: (
    <>
      <path d="M14 5.5H6.5A1.5 1.5 0 0 0 5 7v10a1.5 1.5 0 0 0 1.5 1.5H14" />
      <path d="M16 8.5 19.5 12 16 15.5" />
      <path d="M19 12H9.5" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  refresh: (
    <>
      <path d="M20 11.5a8 8 0 1 0-2.3 6.1" />
      <path d="M20 5.5v6h-6" />
    </>
  ),
};

export default function AdminIcon({
  name,
  size = 18,
  className = "",
  strokeWidth = 1.8,
}: {
  name: AdminIconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      {P[name]}
    </svg>
  );
}
