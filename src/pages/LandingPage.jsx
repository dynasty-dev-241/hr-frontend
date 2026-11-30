import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Services from "../components/Services";
import CTA from "../components/CTA";
import Footer from "../components/Footer";
import Testimonials from "../components/Testimonials";
import PricingPreview from "../components/Pricing/PricingPreview";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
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