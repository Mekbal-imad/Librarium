import HeroSection from "@/components/landing/hero-section";
import { About3 } from "@/components/about3";

export default function Home() {
  return (
    <>
      <HeroSection />
      <div className="h-52">
        <About3 />
      </div>
    </>
  );
}
