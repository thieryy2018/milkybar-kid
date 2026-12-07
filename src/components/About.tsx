import Image from "next/image";
import { Phone } from "lucide-react";

const STATS = [
  { label: "30+ Years Experience" },
  { label: "500+ Events" },
  { label: "All Occasions" },
];

export default function About() {
  return (
    <section id="about" className="bg-black px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        {/* Photo */}
        <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-xl border border-brand-gold/30 shadow-xl shadow-black/50">
          <Image
            src="/images/gallery/jimbo.jpg"
            alt="DJ Jimbo, The Mighty Milkybar Kid"
            fill
            sizes="(min-width: 1024px) 384px, 100vw"
            className="object-cover"
          />
        </div>

        {/* Text */}
        <div>
          <h2 className="font-display text-4xl text-brand-cream sm:text-5xl">
            ABOUT <span className="text-brand-gold">DJ JIMBO</span>
          </h2>
          <span className="mt-3 block h-1 w-20 rounded-full bg-brand-red" />

          <p className="mt-6 text-lg leading-relaxed text-brand-cream/85">
            DJ Jimbo (Jim Myers) plays the best of 80s, 90s &amp; 00s.
            Available for weddings, parties, corporate events and all
            occasions.
          </p>

          <p className="mt-4 text-base leading-relaxed text-brand-cream/70">
            A familiar face on the Exeter events scene, Jimbo regularly hosts
            local quiz nights and themed parties, 80s nights included, and
            is a proud supporter of the Exeter Leukaemia Fund (ELF), DJing at
            charity fundraisers throughout the year. He's also occasionally
            on the tunes for Exeter Chiefs fans, bringing the music to events
            with the Fez Army.
          </p>

          <a
            href="tel:07756790528"
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-brand-gold px-6 py-3 text-lg font-bold text-brand-black transition-transform hover:scale-105"
          >
            <Phone className="h-5 w-5" />
            07756 790 528
          </a>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-brand-navy/40 bg-brand-navy/10 px-4 py-5 text-center"
              >
                <span className="text-sm font-semibold uppercase tracking-wide text-brand-cream/90">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
