"use client";

import { Phone } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  YoutubeIcon,
  TikTokIcon,
} from "@/components/icons/SocialIcons";

const QUICK_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Gallery", href: "#gallery" },
  { label: "Videos", href: "#videos" },
  { label: "Book Now", href: "#book" },
];

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://www.facebook.com/p/DJ-JIMBO-61566030866425/", Icon: FacebookIcon },
  { label: "Instagram", href: "https://www.instagram.com/jimmyers001/?googsrc=ai-uk", Icon: InstagramIcon },
  { label: "YouTube", href: "https://youtube.com", Icon: YoutubeIcon },
];

export default function Footer() {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="border-t border-brand-cream/10 bg-black px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <div>
            <p className="font-display text-xl text-brand-gold">
              The Mighty Milkybar Kid
            </p>
            <p className="mt-2 text-sm text-brand-cream/70">
              DJ Jimbo, Best of 80s, 90s &amp; 00s
            </p>
            <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-brand-cream/60">
              For all occasions
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-gold">
              Quick Links
            </p>
            <nav className="mt-3 flex flex-col gap-2">
              {QUICK_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="text-sm text-brand-cream/70 transition-colors hover:text-brand-gold"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-gold">
              Get in Touch
            </p>
            <a
              href="tel:07756790528"
              className="mt-3 flex items-center gap-2 text-sm text-brand-cream/80 transition-colors hover:text-brand-gold"
            >
              <Phone className="h-4 w-4" />
              07756 790 528
            </a>

            <div className="mt-4 flex items-center gap-4 text-brand-cream/70">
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
          </div>
        </div>

        <div className="mt-10 border-t border-brand-cream/10 pt-6 text-center">
          <p className="text-xs text-brand-cream/50">
            © 2026 DJ Jimbo - The Mighty Milkybar Kid
          </p>
        </div>
      </div>
    </footer>
  );
}
