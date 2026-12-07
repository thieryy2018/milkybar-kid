"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Phone, CalendarCheck } from "lucide-react";

export default function FloatingCTA() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToBooking = () => {
    document.querySelector("#book")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          <button
            type="button"
            onClick={scrollToBooking}
            aria-label="Book now"
            className="flex min-h-[48px] items-center gap-2 rounded-full bg-brand-gold px-5 py-3 text-sm font-bold uppercase tracking-wide text-brand-black shadow-lg shadow-black/40 transition-transform hover:scale-105"
          >
            <CalendarCheck className="h-5 w-5" />
            Book Now
          </button>

          <a
            href="tel:07756790528"
            aria-label="Call 07756 790 528"
            className="relative flex min-h-[48px] min-w-[48px] items-center gap-2 rounded-full bg-brand-red px-5 py-3 text-sm font-bold uppercase tracking-wide text-brand-cream shadow-lg shadow-black/40 transition-transform hover:scale-105"
          >
            <span className="absolute inset-0 rounded-full bg-brand-red animate-ping opacity-60" />
            <Phone className="relative z-10 h-5 w-5" />
            <span className="relative z-10">07756 790 528</span>
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
