"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  YoutubeIcon,
  TikTokIcon,
} from "@/components/icons/SocialIcons";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Videos", href: "#videos" },
  { label: "Book Now", href: "#book" },
];

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://www.facebook.com/p/DJ-JIMBO-61566030866425/", Icon: FacebookIcon },
  { label: "Instagram", href: "https://www.instagram.com/jimmyers001/?googsrc=ai-uk", Icon: InstagramIcon },
  { label: "YouTube", href: "https://youtube.com", Icon: YoutubeIcon },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setIsMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        isScrolled ? "bg-black/95 shadow-lg shadow-black/40" : "bg-black/40"
      } backdrop-blur-sm`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, "#home")}
          className="font-display text-xl sm:text-2xl text-brand-gold tracking-wide"
        >
          The Mighty Milkybar Kid
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.filter((link) => link.label !== "Book Now").map(
            (link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-sm font-medium text-brand-cream/90 transition-colors hover:text-brand-gold"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <div className="flex items-center gap-3 text-brand-cream/80">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="transition-colors hover:text-brand-gold"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
            <a
              href="https://www.tiktok.com/@jimbo4138"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="transition-colors hover:text-brand-gold"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
          </div>
          <a
            href="#book"
            onClick={(e) => handleNavClick(e, "#book")}
            className="rounded-full bg-brand-red px-5 py-2 text-sm font-bold uppercase tracking-wide text-brand-cream transition-colors hover:bg-brand-red/80"
          >
            Book Now
          </a>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="text-brand-cream lg:hidden"
        >
          {isMenuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </div>

      {isMenuOpen && (
        <div className="border-t border-brand-cream/10 bg-black/95 px-4 pb-6 pt-4 lg:hidden">
          <nav className="flex flex-col gap-4">
            {NAV_LINKS.filter((link) => link.label !== "Book Now").map(
              (link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="text-base font-medium text-brand-cream/90 transition-colors hover:text-brand-gold"
                >
                  {link.label}
                </a>
              )
            )}
            <a
              href="#book"
              onClick={(e) => handleNavClick(e, "#book")}
              className="mt-2 rounded-full bg-brand-red px-5 py-3 text-center text-sm font-bold uppercase tracking-wide text-brand-cream transition-colors hover:bg-brand-red/80"
            >
              Book Now
            </a>
          </nav>

          <div className="mt-6 flex items-center gap-4 text-brand-cream/80">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="transition-colors hover:text-brand-gold"
              >
                <Icon className="h-6 w-6" />
              </a>
            ))}
            <a
              href="https://www.tiktok.com/@jimbo4138"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="transition-colors hover:text-brand-gold"
            >
              <TikTokIcon className="h-6 w-6" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
