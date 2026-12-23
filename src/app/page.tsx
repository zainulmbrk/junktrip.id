import HomeExtras from "@/components/home/Extras";
import FeaturedTours from "@/components/home/FeaturedTours";
import Services from "@/components/home/Services";
import CTABanner from "@/components/layout/CtaBanner";
import HeroSection from "@/components/home/HeroSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <Services />
      <FeaturedTours />
      <HomeExtras />
      <CTABanner />
    </>
  );
}
