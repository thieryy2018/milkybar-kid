export default function ChristmasBanner() {
  return (
    <div className="relative mt-16 bg-brand-red px-4 py-3 text-center lg:mt-20">
      <p className="text-sm font-bold uppercase tracking-wide text-brand-cream sm:text-base">
        🎄 Book Your Christmas Party DJ — Not Many Dates Left!{" "}
        <a
          href="#book"
          className="underline decoration-brand-gold decoration-2 underline-offset-4 text-brand-gold hover:text-brand-cream"
        >
          Book Now →
        </a>
      </p>
    </div>
  );
}
