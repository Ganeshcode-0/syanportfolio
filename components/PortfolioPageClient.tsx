'use client';

import React, { useState } from 'react';
import { PortfolioData } from '@/types/portfolio';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { IntroShowreelSection } from './IntroShowreelSection';
import { WorksSection } from './WorksSection';
import { ServicesWhyMeSection } from './ServicesWhyMeSection';
import { ProcessProofSection } from './ProcessProofSection';
import { PackagesFaqSection } from './PackagesFaqSection';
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
        />

        <main className="flex-1">
          <HeroSection
            profile={data.profile}
            categories={data.categories}
            works={data.works}
            contact={data.contact}
            onOpenCategory={handleOpenCategory}
          />

          <IntroShowreelSection showreel={data.showreel} />

          <WorksSection
            categories={data.categories}
            works={data.works}
            activeCategoryId={selectedCategoryId}
            onSelectCategory={(id) => setSelectedCategoryId(id)}
          />

          <ServicesWhyMeSection
            categories={data.categories}
            contact={data.contact}
            onSelectCategory={handleOpenCategory}
          />

          <ProcessProofSection contact={data.contact} />

          <PackagesFaqSection
            categories={data.categories}
            contact={data.contact}
          />

          <ClientsSection
            visible={data.showClientsSection}
            clients={data.clients}
          />

          <AboutSection
            profile={data.profile}
            contact={data.contact}
          />

          <ContactSection
            contact={data.contact}
            categories={data.categories}
          />
        </main>
      </div>
    </SmoothScroll>
  );
}
