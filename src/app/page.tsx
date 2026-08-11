import HomeExtras from "@/components/home/Extras";
import FeaturedTours from "@/components/home/FeaturedTours";
import Hero from "@/components/home/Hero";
import Services from "@/components/home/Services";
import CTABanner from "@/components/layout/CtaBanner";

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <FeaturedTours />
      <HomeExtras />
      <CTABanner />
    </>
  );
}
