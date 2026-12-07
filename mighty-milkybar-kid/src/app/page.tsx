import type { Metadata } from "next";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Gallery from "@/components/Gallery";
import Videos from "@/components/Videos";
import BookingForm from "@/components/BookingForm";
import Footer from "@/components/Footer";
import FloatingCTA from "@/components/FloatingCTA";

export const metadata: Metadata = {
  title: "DJ Jimbo - The Mighty Milkybar Kid | Wedding & Party DJ",
  description:
    "DJ Jimbo (The Mighty Milkybar Kid) plays the best of 80s, 90s & 00s. Available for weddings, parties, corporate events and all occasions. Call 07756 790 528.",
  metadataBase: new URL("https://mightymilkybarkid.co.uk"),
  openGraph: {
    title: "DJ Jimbo - The Mighty Milkybar Kid",
    description:
      "Best of 80s, 90s & 00s. DJ Jimbo, a source of fantastic music for weddings, parties and all occasions.",
    url: "https://mightymilkybarkid.co.uk",
    siteName: "The Mighty Milkybar Kid",
    locale: "en_GB",
    type: "website",
  },
};

export default function Home() {
  return (
    <>
      <Header />
      <main>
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
