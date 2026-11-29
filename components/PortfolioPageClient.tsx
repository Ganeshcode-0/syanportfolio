'use client';

import React, { useState } from 'react';
import { PortfolioData } from '@/types/portfolio';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { IntroShowreelSection } from './IntroShowreelSection';
import { WorksSection } from './WorksSection';
import { ClientsSection } from './ClientsSection';
import { ContactSection } from './ContactSection';
import { CategoryVideosModal } from './CategoryVideosModal';
import { SmoothScroll } from './SmoothScroll';

export function PortfolioPageClient({ data }: { data: PortfolioData }) {
  const [modalCategoryId, setModalCategoryId] = useState<string | null>(null);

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
            onOpenCategory={(catId) => setModalCategoryId(catId)}
          />

          <IntroShowreelSection showreel={data.showreel} />

          <WorksSection
            categories={data.categories}
            works={data.works}
            onOpenCategory={(catId) => setModalCategoryId(catId)}
          />

          <ClientsSection
            visible={data.showClientsSection}
            clients={data.clients}
          />

          <ContactSection
            contact={data.contact}
            categories={data.categories}
          />
        </main>

        <CategoryVideosModal
          categories={data.categories}
          works={data.works}
          activeCategoryId={modalCategoryId}
          onSelectCategory={(catId) => setModalCategoryId(catId)}
          onClose={() => setModalCategoryId(null)}
        />
      </div>
    </SmoothScroll>
  );
}
