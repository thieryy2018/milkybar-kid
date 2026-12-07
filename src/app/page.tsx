import type { Metadata } from "next";
import Header from "@/components/Header";
import ChristmasBanner from "@/components/ChristmasBanner";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Gallery from "@/components/Gallery";
import Videos from "@/components/Videos";
import BookingForm from "@/components/BookingForm";
import Footer from "@/components/Footer";
import FloatingCTA from "@/components/FloatingCTA";

const SITE_URL = "https://mightymilkybarkid.co.uk";
const TITLE = "DJ Jimbo - The Mighty Milkybar Kid | Wedding & Party DJ";
const DESCRIPTION =
  "DJ Jimbo (The Mighty Milkybar Kid) plays the best of 80s, 90s & 00s. Available for weddings, parties, corporate events and all occasions in Exeter and Devon. Call 07756 790 528.";
const OG_IMAGE = "/images/gallery/hero.jpg";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  keywords: [
    "DJ Jimbo",
    "The Mighty Milkybar Kid",
    "wedding DJ Exeter",
    "party DJ Devon",
    "80s 90s 00s DJ",
    "corporate event DJ",
    "mobile disco Exeter",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: TITLE,
    description:
      "Best of 80s, 90s & 00s. DJ Jimbo, a source of fantastic music for weddings, parties and all occasions.",
    url: SITE_URL,
    siteName: "The Mighty Milkybar Kid",
    locale: "en_GB",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1536,
        height: 1024,
        alt: "The Mighty Milkybar Kid - DJ Jimbo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "Best of 80s, 90s & 00s. DJ Jimbo, a source of fantastic music for weddings, parties and all occasions.",
    images: [OG_IMAGE],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "EntertainmentBusiness",
  "@id": `${SITE_URL}/#business`,
  name: "The Mighty Milkybar Kid - DJ Jimbo",
  alternateName: "DJ Jimbo",
  description: DESCRIPTION,
  url: SITE_URL,
  image: `${SITE_URL}${OG_IMAGE}`,
  telephone: "+447756790528",
  priceRange: "££",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Exeter",
    addressRegion: "Devon",
    addressCountry: "GB",
  },
  areaServed: {
    "@type": "AdministrativeArea",
    name: "Devon, UK",
  },
  founder: {
    "@type": "Person",
    name: "Jim Myers",
  },
  sameAs: [
    "https://www.facebook.com/p/DJ-JIMBO-61566030866425/",
    "https://www.instagram.com/jimmyers001/?googsrc=ai-uk",
    "https://www.tiktok.com/@jimbo4138",
  ],
  makesOffer: [
    "Wedding",
    "Birthday Party",
    "Corporate Event",
    "Pub/Club Night",
    "Anniversary",
  ].map((eventType) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: `${eventType} DJ`,
    },
  })),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        <ChristmasBanner />
        <Hero />
        <About />
        <Gallery />
        <Videos />
        <BookingForm />
      </main>
      <Footer />
      <FloatingCTA />
    </>
  );
}
