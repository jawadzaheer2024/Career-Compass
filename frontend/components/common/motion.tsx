"use client";
import { motion, type HTMLMotionProps } from "framer-motion";

/** Fade/slide-in when scrolled into view. Honors reduced motion via MotionConfig. */
export function Reveal({ children, delay = 0, y = 14, className, ...rest }: { children: React.ReactNode; delay?: number; y?: number; className?: string } & Omit<HTMLMotionProps<"div">, "children">) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }} className={className} {...rest}>
      {children}
    </motion.div>
  );
}
