import Squares from "@/components/squares"
import Navbar from "@/components/landing/navbar"
import HeroSection from "@/components/landing/hero-section"
import ProblemSolution from "@/components/landing/problem-solution"
import DemoSection from "@/components/landing/demo-section"
import PricingSection from "@/components/landing/pricing-section"
import TestimonialsSection from "@/components/landing/testimonials-section"
import FAQSection from "@/components/landing/faq-section"
import CTASection from "@/components/landing/cta-section"
import Footer from "@/components/landing/footer"

export default function LandingPage() {
  return (
    <div className="relative min-h-screen">
      {/* Animated background */}
      <div className="fixed inset-0 z-0">
        <Squares
          speed={0.3}
          squareSize={56}
          direction="diagonal"
          borderColor="rgba(112, 74, 240, 0.1)"
          hoverFillColor="rgba(112, 74, 240, 0.05)"
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        <Navbar />
        <main className="pt-16">
          <HeroSection />
          <ProblemSolution />
          <DemoSection />
          <PricingSection />
          <TestimonialsSection />
          <FAQSection />
          <CTASection />
        </main>
        <Footer />
      </div>
    </div>
  )
}


