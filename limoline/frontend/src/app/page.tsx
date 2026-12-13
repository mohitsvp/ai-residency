import { Categories } from "@/components/site/categories";
import { Footer } from "@/components/site/footer";
import { HeroCarousel } from "@/components/site/hero-carousel";
import { Marquee } from "@/components/site/marquee";
import { Navbar } from "@/components/site/navbar";
import { OrderPlacedBanner } from "@/components/site/order-placed-banner";
import { Trending } from "@/components/site/trending";

export default function Home() {
  return (
    <div className="overflow-x-hidden">
      <Marquee />
      <Navbar />
      <OrderPlacedBanner />
      <main>
        <HeroCarousel />
        <Categories />
        <Trending />
      </main>
      <Footer />
    </div>
  );
}
