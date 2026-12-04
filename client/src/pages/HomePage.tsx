/**
 * HomePage
 *
 * Assembles the main landing page sections:
 * 1. HeroSection (background video + CTA)
 * 2. GallerySection (categories + carousel + likes/shares + upload)
 * 3. ReviewsSection (testimonials + interactive review form)
 * 4. AboutSection (chef & natural ingredients story)
 * 5. LocationSection (storefront photo + map)
 * 6. ContactSection (email/phone + event inquiry form)
 */
import React, { useEffect, useState } from "react";
import { HeroSection } from "../components/home/HeroSection";
import { PromotionsSection } from "../components/home/PromotionsSection";
import { GallerySection } from "../components/home/GallerySection";
import { ReviewsSection } from "../components/home/ReviewsSection";
import { NewsSection } from "../components/home/NewsSection";
import { AboutSection } from "../components/home/AboutSection";
import { LocationSection } from "../components/home/LocationSection";
import { ContactSection } from "../components/home/ContactSection";
import { fetchPublicSettings } from "../services/api";
import { useDocumentSeo } from "../hooks/useDocumentSeo";

export const HomePage: React.FC = () => {
  const [seoSettings, setSeoSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchPublicSettings()
      .then(setSeoSettings)
      .catch(() => {});
  }, []);

  useDocumentSeo({
    title: seoSettings.seo_default_title,
    description: seoSettings.seo_default_description,
  });

  return (
    <main>
      <HeroSection />
      <PromotionsSection />
      <GallerySection />
      <ReviewsSection />
      <NewsSection />
      <AboutSection />
      <LocationSection />
      <ContactSection />
    </main>
  );
};
