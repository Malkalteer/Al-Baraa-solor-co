import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import StatsStrip from '../components/StatsStrip';
import Services from '../components/Services';
import Packages from '../components/Packages';
import Calculator from '../components/Calculator';
import ProjectsMarquee from '../components/ProjectsMarquee';
import Features from '../components/Features';
import Testimonials from '../components/Testimonials';
import FaqSection from '../components/FaqSection';
import AIChat from '../components/AIChat';
import CtaBanner from '../components/CtaBanner';
import { useSeo } from '../lib/useSeo';

const Home: React.FC = () => {
  useSeo();
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 80);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <>
      <Hero />
      <StatsStrip />
      <Services />
      <Packages />
      <Calculator />
      <ProjectsMarquee />
      <Features />
      <Testimonials />
      <AIChat />
      <FaqSection />
      <CtaBanner />
    </>
  );
};

export default Home;
