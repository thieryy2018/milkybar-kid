"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Phone } from "lucide-react";

export default function Hero() {
  const [showButtons, setShowButtons] = useState(true);

  useEffect(() => {
    const onScroll = () =>
      setShowButtons(window.scrollY < window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToBooking = () => {
    document.querySelector("#book")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative mt-16 aspect-[3/2] w-full overflow-hidden bg-black lg:mt-0 lg:aspect-auto lg:h-screen"
    >
      {/* Disco light beams, desktop gutters only */}
      <div className="absolute inset-0 hidden lg:block">
        <motion.div
          className="absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, rgba(245,197,0,0.25) 15deg, transparent 40deg, transparent 180deg, rgba(204,31,31,0.25) 195deg, transparent 220deg, transparent 360deg)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              "conic-gradient(from 90deg, transparent 0deg, rgba(26,35,126,0.3) 20deg, transparent 50deg, transparent 360deg)",
          }}
          animate={{ rotate: -360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute left-[8%] top-1/4 h-40 w-40 rounded-full bg-brand-gold/20 blur-3xl"
          animate={{ opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-[8%] top-2/3 h-48 w-48 rounded-full bg-brand-red/20 blur-3xl"
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        />
      </div>

      {/* Flyer image, padded on desktop */}
      <div className="absolute inset-0 lg:p-10 xl:p-16">
        <div className="relative h-full w-full">
          <Image
            src="/images/gallery/hero.jpg"
            alt="The Mighty Milkybar Kid"
            fill
            priority
            sizes="100vw"
            className="object-cover lg:rounded-2xl lg:object-contain"
          />
        </div>
      </div>

      <div className="absolute inset-0 bg-black/20" />

      <AnimatePresence>
        {showButtons && (
          <>
            {/* Mobile: phone-only bar, sticky full-width to bottom */}
            <motion.a
              href="tel:07756790528"
              className="fixed inset-x-0 bottom-0 z-10 flex w-full items-center justify-center gap-2 bg-brand-red px-6 py-4 text-base font-bold text-brand-gold shadow-lg shadow-black/50 sm:hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
            >
              <Phone className="relative z-10 h-5 w-5" />
              <span className="relative z-10">07756 790 528</span>
            </motion.a>

            {/* Desktop: pill phone button + Book Now button */}
            <motion.a
              href="tel:07756790528"
              className="fixed bottom-10 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full bg-brand-red px-6 py-3 text-base font-bold text-brand-gold shadow-lg shadow-black/50 sm:flex"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
            >
              <motion.span
                className="absolute inset-0 rounded-full bg-brand-red"
                animate={{ opacity: [0.6, 0, 0.6], scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              <Phone className="relative z-10 h-5 w-5" />
              <span className="relative z-10">07756 790 528</span>
            </motion.a>

            <motion.button
              type="button"
              onClick={scrollToBooking}
              className="fixed bottom-10 right-10 z-10 hidden rounded-full bg-brand-red px-7 py-3 text-sm font-bold uppercase tracking-wide text-brand-cream shadow-lg shadow-black/50 transition-transform hover:scale-105 sm:block"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
            >
              Book Now
            </motion.button>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
