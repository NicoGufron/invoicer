import type { Metadata } from "next";
import NavbarLanding from "./components/navbar_landing";
import HeroSection from "./components/hero_section";
import FeatureSection from "./components/feature_section";
import HowToSection from "./components/how_to_section";
import GetStartedSection from "./components/get_started_section";
import FaqSection from "./components/faq_section";
import DemoInvoiceSection from "./components/demo_invoice_section";
// import PainSection from "./components/pain_section";

export const metadata: Metadata = {
  title: "Invoicer: get paid for the work you already did",
  description: "Free invoicing for freelancers and small studios. PDF invoices with PPN and PPh 23, tracked from draft to paid.",
};

export default function Home() {

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--paper)] text-[var(--ink)]">
      <NavbarLanding />
      <HeroSection />
      {/* <PainSection /> */}
      <HowToSection />
      <FeatureSection />
      <DemoInvoiceSection />
      <FaqSection />
      <GetStartedSection />
    </div>
  );
}
