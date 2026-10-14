"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";

/**
 * Har route change par page transition + scroll-to-top.
 * Navbar/Footer layout me rehte hain, sirf page content animate hota hai.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      {/* Enter-only animation — exit ka wait nahi, navigation instantly lagti hai */}
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
