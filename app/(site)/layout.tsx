import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import { getCauseNavLinks, getHomeContent } from "@/lib/content";

/** Shared shell: Navbar + animated route transition + Footer. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [c, causeLinks] = await Promise.all([getHomeContent(), getCauseNavLinks()]);
  return (
    <>
      <Navbar phone={c.site.phone} address={c.site.address} causes={causeLinks} />
      <PageTransition>
        <main>{children}</main>
      </PageTransition>
      <Footer site={c.site} causes={causeLinks} />
    </>
  );
}
