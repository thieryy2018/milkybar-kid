"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type GalleryItem = {
  id: number;
  title: string;
  src: string;
  objectPosition?: string;
};

// Swap `src` for real files in /public/images/ as they're added.
const GALLERY_ITEMS: GalleryItem[] = [
  { id: 1, title: "Charity Night", src: "/images/gallery/charity-night.jpg" },
  { id: 2, title: "DJ Setup", src: "/images/gallery/dj-setup.jpg", objectPosition: "center" },
  { id: 3, title: "Retro Disco", src: "/images/gallery/retro-disco.jpeg", objectPosition: "center 30%" },
  { id: 4, title: "80s Night", src: "/images/gallery/dj-jimbo-001.jpeg" },
  { id: 5, title: "Fancy Dress Party", src: "/images/gallery/fancy-dress.jpg" },
  { id: 6, title: "Exeter Chiefs Rugby Club", src: "/images/gallery/exeter-chiefs.jpg", objectPosition: "center" },
  { id: 7, title: "Fez Army", src: "/images/gallery/fez-army.jpg", objectPosition: "center" },
  { id: 8, title: "New Years Eve Party", src: "/images/gallery/new-years-eve.jpg", objectPosition: "center" },
];

function PlaceholderThumb({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-navy via-brand-black to-brand-red/60">
      <span className="px-3 text-center text-xs font-semibold uppercase tracking-wide text-brand-gold/80">
        {title}
      </span>
    </div>
  );
}

const PLACEHOLDER_PREFIX = "/images/placeholder-";

function GalleryThumb({ item }: { item: GalleryItem }) {
  if (item.src.startsWith(PLACEHOLDER_PREFIX)) {
    return <PlaceholderThumb title={item.title} />;
  }
  return (
    <Image
      src={item.src}
      alt={item.title}
      fill
      sizes="(min-width: 1024px) 25vw, 50vw"
      className="object-cover"
      style={{ objectPosition: item.objectPosition ?? "top" }}
    />
  );
}

export default function Gallery() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const showNext = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length);
  };

  const showPrev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex(
      (lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  };

  const activeItem = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  return (
    <section id="gallery" className="bg-black px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="font-display text-4xl text-brand-cream sm:text-5xl">
            GALLERY
          </h2>
          <span className="mx-auto mt-3 block h-1 w-20 rounded-full bg-brand-gold" />
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-brand-cream/70">
            From weddings and birthday parties to corporate events, charity
            fundraisers and local club nights, DJ Jimbo brings the best of
            80s, 90s and 00s to every kind of celebration. Take a look at some
            of the events he's played.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {GALLERY_ITEMS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openLightbox(index)}
              className="group relative aspect-square overflow-hidden rounded-lg border border-brand-cream/10"
            >
              <div className="relative h-full w-full transition-transform duration-300 group-hover:scale-110">
                <GalleryThumb item={item} />
              </div>
              <div className="absolute inset-0 flex items-end bg-black/0 p-3 opacity-0 transition-all duration-300 group-hover:bg-black/60 group-hover:opacity-100">
                <span className="text-left text-sm font-semibold text-brand-gold">
                  {item.title}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeItem && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 px-4"
          onClick={closeLightbox}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={closeLightbox}
            className="absolute right-5 top-5 text-brand-cream transition-colors hover:text-brand-gold"
          >
            <X className="h-8 w-8" />
          </button>

          <button
            type="button"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-cream transition-colors hover:text-brand-gold sm:left-8"
          >
            <ChevronLeft className="h-9 w-9" />
          </button>

          <div
            className="relative aspect-square w-full max-w-lg overflow-hidden rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <GalleryThumb item={activeItem} />
          </div>

          <button
            type="button"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-cream transition-colors hover:text-brand-gold sm:right-8"
          >
            <ChevronRight className="h-9 w-9" />
          </button>
        </div>
      )}
    </section>
  );
}
