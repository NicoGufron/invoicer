import NavbarLanding from "./components/navbar_landing";
import HeroSection from "./components/hero_section";
import FeatureSection from "./components/feature_section";
import HowToSection from "./components/how_to_section";
import GetStartedSection from "./components/get_started_section";
import FaqSection from "./components/faq_section";
import DemoInvoiceSection from "./components/demo_invoice_section";

export default function Home() {

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <NavbarLanding />
      <HeroSection />
      <FeatureSection />
      <DemoInvoiceSection />
      <HowToSection />
      <FaqSection />
      <GetStartedSection />
    </div>
  );
}
