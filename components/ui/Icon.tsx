"use client";
import { motion, useReducedMotion, type Variants } from "framer-motion";

export type IconName =
  | "book"
  | "elder"
  | "home"
  | "bowl"
  | "heart"
  | "cow"
  | "target"
  | "eye"
  | "shield"
  | "phone"
  | "mail"
  | "pin"
  | "clock"
  | "receipt"
  | "search"
  | "lock"
  | "pause"
  | "send"
  | "check";

const ease = [0.22, 1, 0.36, 1] as const;

/** Stroke draw animation (pathLength) — lines "draw" themselves in. */
const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 0.55, ease } },
};

/** Dots/small details — simple fade. */
const pop: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4, ease } },
};

const paths: Record<IconName, React.ReactNode> = {
  book: (
    <>
      <motion.path
        variants={draw}
        d="M12 6.9C10.4 5.4 8.3 4.8 4.2 5.1v12.3c4.1-.3 6.2.3 7.8 1.8 1.6-1.5 3.7-2.1 7.8-1.8V5.1c-4.1-.3-6.2.3-7.8 1.8z"
      />
      <motion.path variants={draw} d="M12 6.9v12.3" />
    </>
  ),
  elder: (
    <>
      <motion.circle variants={draw} cx="10.5" cy="5.2" r="2.4" />
      <motion.path variants={draw} d="M6 20.5c0-3.1 2-5.4 4.5-5.4s4.5 2.3 4.5 5.4" />
      <motion.path variants={draw} d="M17 8.8v11.7" />
      <motion.path variants={draw} d="M17 8.8c0-1.4 1.1-2.5 2.5-2.5" />
    </>
  ),
  home: (
    <>
      <motion.path variants={draw} d="M3.8 11.3 12 4.2l8.2 7.1" />
      <motion.path variants={draw} d="M6.2 10v9.6h11.6V10" />
      <motion.path variants={draw} d="M10 19.6v-4.3h4v4.3" />
    </>
  ),
  bowl: (
    <>
      <motion.path variants={draw} d="M3.5 11.5h17c0 4.4-3.8 8-8.5 8s-8.5-3.6-8.5-8z" />
      <motion.path variants={draw} d="M9.3 7.8c0-1.3 1-1.7 1-3" />
      <motion.path variants={draw} d="M13.7 7.8c0-1.3 1-1.7 1-3" />
    </>
  ),
  heart: (
    <motion.path
      variants={draw}
      d="M12 20.3C5.6 15.7 3.6 12.9 3.6 9.8A4.55 4.55 0 0 1 12 7.7a4.55 4.55 0 0 1 8.4 2.1c0 3.1-2 5.9-8.4 10.5z"
    />
  ),
  cow: (
    <>
      <motion.path
        variants={draw}
        d="M7 9.8c0-2.4 2.2-4.3 5-4.3s5 1.9 5 4.3v3.4c0 3-2.2 5.5-5 5.5s-5-2.5-5-5.5z"
      />
      <motion.path variants={draw} d="M7.4 8.6C6 7.6 5.3 6.1 5.6 4.5" />
      <motion.path variants={draw} d="M16.6 8.6c1.4-1 2.1-2.5 1.8-4.1" />
      <motion.path variants={draw} d="M7 10.8 4.3 9.6" />
      <motion.path variants={draw} d="M17 10.8l2.7-1.2" />
      <motion.circle variants={pop} cx="10.2" cy="11.6" r="0.75" fill="currentColor" stroke="none" />
      <motion.circle variants={pop} cx="13.8" cy="11.6" r="0.75" fill="currentColor" stroke="none" />
      <motion.circle variants={pop} cx="10.9" cy="15.4" r="0.7" fill="currentColor" stroke="none" />
      <motion.circle variants={pop} cx="13.1" cy="15.4" r="0.7" fill="currentColor" stroke="none" />
    </>
  ),
  target: (
    <>
      <motion.circle variants={draw} cx="12" cy="12" r="8.4" />
      <motion.circle variants={draw} cx="12" cy="12" r="4.6" />
      <motion.circle variants={pop} cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
    </>
  ),
  eye: (
    <>
      <motion.path
        variants={draw}
        d="M2.6 12s3.7-6.4 9.4-6.4S21.4 12 21.4 12s-3.7 6.4-9.4 6.4S2.6 12 2.6 12z"
      />
      <motion.circle variants={draw} cx="12" cy="12" r="2.8" />
    </>
  ),
  shield: (
    <>
      <motion.path variants={draw} d="M12 3.6 5.2 6.2v5.1c0 4.1 2.8 7.4 6.8 9.1 4-1.7 6.8-5 6.8-9.1V6.2z" />
      <motion.path variants={draw} d="m9 11.8 2.3 2.3 4.4-4.6" />
    </>
  ),
  phone: (
    <motion.path
      variants={draw}
      d="M6.4 3.6h3.1l1.5 3.8-1.9 1.4a12.6 12.6 0 0 0 5.5 5.5l1.4-1.9 3.8 1.5v3.1a2 2 0 0 1-2.2 2A17.6 17.6 0 0 1 4.4 5.8a2 2 0 0 1 2-2.2z"
    />
  ),
  mail: (
    <>
      <motion.path variants={draw} d="M3.5 6.4h17v11.2h-17z" />
      <motion.path variants={draw} d="m3.9 7 8.1 5.5L20.1 7" />
    </>
  ),
  pin: (
    <>
      <motion.path variants={draw} d="M12 21.2s6.6-6.1 6.6-10.7a6.6 6.6 0 1 0-13.2 0C5.4 15.1 12 21.2 12 21.2z" />
      <motion.circle variants={draw} cx="12" cy="10.4" r="2.4" />
    </>
  ),
  clock: (
    <>
      <motion.circle variants={draw} cx="12" cy="12" r="8.4" />
      <motion.path variants={draw} d="M12 7.2V12l3.2 2" />
    </>
  ),
  receipt: (
    <>
      <motion.path variants={draw} d="M6 3.6h12v16.8l-2.4-1.6-2.4 1.6-2.4-1.6L8.4 20.4 6 18.8z" />
      <motion.path variants={draw} d="M9 8.6h6" />
      <motion.path variants={draw} d="M9 12.2h6" />
    </>
  ),
  search: (
    <>
      <motion.circle variants={draw} cx="10.8" cy="10.8" r="6.4" />
      <motion.path variants={draw} d="m15.6 15.6 4.6 4.6" />
    </>
  ),
  lock: (
    <>
      <motion.path variants={draw} d="M7.4 10.4V8.2a4.6 4.6 0 0 1 9.2 0v2.2" />
      <motion.rect variants={draw} x="5.4" y="10.4" width="13.2" height="9.6" rx="2" />
      <motion.path variants={draw} d="M12 14.2v2.4" />
    </>
  ),
  pause: (
    <>
      <motion.path variants={draw} d="M9.6 7.4v9.2" />
      <motion.path variants={draw} d="M14.4 7.4v9.2" />
    </>
  ),
  send: (
    <>
      <motion.path variants={draw} d="M21 3 10.4 13.6" />
      <motion.path variants={draw} d="M21 3 14.4 21l-4-7.4L3 9.6z" />
    </>
  ),
  check: <motion.path variants={draw} d="m5.2 12.6 4.6 4.6L18.8 7.2" />,
};

type Props = {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  /** hover par wiggle/scale — false for buttons jahan sirf draw chahiye. */
  hover?: boolean;
};

/** Animated line icon (emoji ki jagah) — mount par draw-in, hover par micro-motion. */
export default function Icon({ name, size = 20, className = "", strokeWidth = 1.7, hover = true }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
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
      className={className}
      initial={reduce ? "show" : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
      whileHover={hover && !reduce ? { scale: 1.15, rotate: 6 } : undefined}
      transition={{ type: "spring", stiffness: 280, damping: 16 }}
    >
      {paths[name]}
    </motion.svg>
  );
}
