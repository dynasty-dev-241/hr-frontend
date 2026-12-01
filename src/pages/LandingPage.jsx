import PromoBar from "../components/PromoBar";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Services from "../components/Services";
import PricingPreview from "../components/Pricing/PricingPreview";
import Testimonials from "../components/Testimonials";
import CTA from "../components/CTA";
import Footer from "../components/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen scroll-smooth bg-white">
      <PromoBar />
      <Navbar />
      <Hero />
      <Services />
      <PricingPreview />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
}