import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ClientItem } from '@/types/portfolio';

export function ClientsSection({
  visible,
  clients,
}: {
  visible: boolean;
  clients: ClientItem[];
}) {
  if (!visible || clients.length === 0) return null;

  return (
    <section className="py-16 px-4 sm:px-8 max-w-[1320px] mx-auto">
      <div className="text-center mb-8">
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-[#7c3aed] mb-2">
          COLLABORATIONS
        </p>
        <h2 className="font-display font-black uppercase text-2xl sm:text-4xl text-[var(--dark)]">
          CREATORS & BRANDS
        </h2>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        {clients.map((client) => (
          <a
            key={client.id}
            href={client.link || '#contact'}
            target={client.link ? '_blank' : undefined}
            rel={client.link ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#7c3aed] font-display font-bold text-sm text-[var(--dark)] transition-colors"
          >
            <span>{client.name}</span>
            {client.link && <ArrowUpRight className="w-4 h-4 text-[#7c3aed]" />}
          </a>
        ))}
      </div>
    </section>
  );
}
