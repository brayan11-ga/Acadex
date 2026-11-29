
import { useRef } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { PublicNavbar } from '../components/public-navigation/PublicNavbar';
import Hero from '../components/landing/Hero';
import { Problem } from '../components/landing/Problem';
import Features from '../components/landing/Features';
import Workflow from '../components/landing/Workflow';
import Benefits from '../components/landing/Benefits';
import CtaSection from '../components/landing/CtaSection';
import Footer from '../components/landing/Footer';
import { BackToTopButton } from '../components/landing/BackToTopButton';
import { useLandingNavigation } from '../components/landing/useLandingNavigation';
import '../styles/landing.css';

export const LandingPage = () => {
  const landingRef = useRef<HTMLDivElement>(null);
  const { activeSection, showBackToTop } =
    useLandingNavigation(landingRef);

  return (
    <div className="landing-container" ref={landingRef}>
      <PublicNavbar activeSection={activeSection} />
      <main>
        <Hero />
        <Problem />
        <Features />
        <Workflow />
        <Benefits />
        <CtaSection />
      </main>
      <Footer isLandingPage />
      <BackToTopButton visible={showBackToTop} />
    </div>
  );
};

export default LandingPage;
