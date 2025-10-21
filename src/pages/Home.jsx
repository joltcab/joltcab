import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Header from "../components/landing/Header";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import PassengerSection from "../components/landing/PassengerSection";
import DriverSection from "../components/landing/DriverSection";
import BusinessSection from "../components/landing/BusinessSection";
import HotelSection from "../components/landing/HotelSection";
import DispatcherSection from "../components/landing/DispatcherSection";
import WhatsAppSection from "../components/landing/WhatsAppSection";
import Testimonials from "../components/landing/Testimonials";
import CoverageMap from "../components/landing/CoverageMap";
import Footer from "../components/landing/Footer";

export default function Home() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <PassengerSection />
        <DriverSection />
        <BusinessSection />
        <HotelSection />
        <DispatcherSection />
        <WhatsAppSection />
        <Testimonials />
        <CoverageMap />
      </main>
      <Footer />
    </div>
  );
}