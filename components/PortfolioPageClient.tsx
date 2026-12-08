'use client';

import React, { useState } from 'react';
import { PortfolioData } from '@/types/portfolio';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { ServicesSection, WhyMeSection } from './ServicesWhyMeSection';
import { WorksSection } from './WorksSection';
import { ProcessProofSection } from './ProcessProofSection';
import { PackagesSection, FaqSection } from './PackagesFaqSection';
import { ClientsSection } from './ClientsSection';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { SmoothScroll } from './SmoothScroll';

export function PortfolioPageClient({ data }: { data: PortfolioData }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const handleOpenCategory = (catId: string) => {
    setSelectedCategoryId(catId);
    if (typeof window !== 'undefined') {
      const worksEl = document.getElementById('works');
      if (worksEl) {
        worksEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <SmoothScroll>
      <div className="min-h-screen flex flex-col w-full">
        <Navbar
          monogram={data.profile.monogram}
          brandName={`${data.profile.line1} ${data.profile.line2}`}
          whatsappUrl={data.contact.whatsappUrl}
        />

        <main className="flex-1">
          {/* 1. Hero (Exact CreatorCut 2-column Hero + Emerald Glow + Showcase Player) */}
          <HeroSection
            profile={data.profile}
            showreel={data.showreel}
            contact={data.contact}
          />

          {/* 2. Services (CreatorCut Stacked Horizontal Cards + Grading Slider) */}
          <ServicesSection
            categories={data.categories}
            works={data.works}
            contact={data.contact}
            onSelectCategory={handleOpenCategory}
          />

          {/* 3. Selected Editing Work (Single Category At A Time + Orange Tabs) */}
          <WorksSection
            categories={data.categories}
            works={data.works}
            activeCategoryId={selectedCategoryId}
            onSelectCategory={(id) => setSelectedCategoryId(id)}
          />

          {/* 4. Why Me (CreatorCut 3-Card Asymmetric Bento) */}
          <WhyMeSection profile={data.profile} />

          {/* 5. Process + Clients Strip + Numbers + Testimonials */}
          <ProcessProofSection
            contact={data.contact}
            stats={data.profile.stats}
            profile={data.profile}
          />

          {/* 6. Simple Pricing / Packages */}
          <PackagesSection
            categories={data.categories}
            contact={data.contact}
          />

          <ClientsSection
            visible={data.showClientsSection}
            clients={data.clients}
          />

          {/* 7. Book a Call / Direct WhatsApp Form */}
          <ContactSection
            contact={data.contact}
            categories={data.categories}
            showBookSection={true}
          />

          {/* 8. Frequently Asked Questions */}
          <FaqSection faqs={data.profile.faqs} profile={data.profile} />

          {/* 9. About Me (At Last) + Diagonal Emerald Footer */}
          <AboutSection
            profile={data.profile}
            contact={data.contact}
          />
        </main>
      </div>
    </SmoothScroll>
  );
}
