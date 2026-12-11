import type { Metadata } from 'next';
import Link from 'next/link';
import { serviceService } from '@/services/services';
import type { Service } from '@/types';

// Services are managed from the dashboard; this page re-reads them every minute.
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Senior frontend work in React, Next.js and TypeScript: a fixed-price frontend review, a two-week build sprint, a monthly retainer, and Arabic / RTL interfaces.',
  alternates: { canonical: '/services' },
};

const steps = [
  {
    n: '1',
    title: 'Tell me what is broken',
    body: 'Use the contact form: what the product is, what is wrong or what you need built, and your rough budget. Two lines are enough to start.',
  },
  {
    n: '2',
    title: 'A 20-minute call',
    body: 'We look at the problem together. I tell you honestly whether it is a review, a sprint, or something you should not pay me for.',
  },
  {
    n: '3',
    title: 'A one-page proposal',
    body: 'Scope, price and dates in writing. Work starts only after you approve it, and the price does not move once it starts.',
  },
];

export default async function ServicesPage() {
  let services: Service[] = [];
  try {
    // Server-side fetch, so the services are in the first HTML the visitor gets.
    const response = await serviceService.getAll({ locale: 'en', isActive: true });
    services = response.data || [];
  } catch (error) {
    console.error('[Services] Failed to fetch services:', error);
  }

  const offers = services.map((service) => ({
    id: service.id,
    n: service.n,
    title: service.title,
    lead: service.lead,
    points: service.points,
    fit: service.fit,
  }));
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-20 space-y-16 md:space-y-24">
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">
          Services
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black italic tracking-tighter bg-gradient-to-b from-white to-zinc-800 bg-clip-text text-transparent">
          FRONTEND WORK,
          <br />
          DONE PROPERLY.
        </h1>
        <p className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">
          I am Shireff, a senior frontend engineer with 5+ years in production frontend, working in React, Next.js and TypeScript. Four kinds of work,
          each with a written scope before it starts.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/contact"
            className="px-8 py-4 rounded-xl bg-blue-500 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-400 transition-colors"
          >
            Get a free review
          </Link>
          <Link
            href="/services/ar"
            className="px-8 py-4 rounded-xl glass-card text-zinc-300 text-xs font-black uppercase tracking-[0.2em] hover:text-white transition-colors"
          >
            النسخة العربية
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {offers.map((offer) => (
          <div key={offer.id} className="glass-card p-6 md:p-10 rounded-2xl border border-glass-border space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-blue-400 text-xs font-black tracking-[0.3em]">{offer.n}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">{offer.title}</h2>
            <p className="text-zinc-500 font-medium leading-relaxed">{offer.lead}</p>
            <ul className="space-y-3">
              {offer.points.map((point) => (
                <li key={point} className="flex gap-3 text-sm text-zinc-400 leading-relaxed">
                  <span className="text-blue-400 font-black">+</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-zinc-500 border-t border-glass-border pt-4">
              <span className="text-zinc-300 font-bold">Good fit if: </span>
              {offer.fit}
            </p>
          </div>
        ))}
      </div>

      <div className="glass-card p-6 md:p-10 rounded-2xl border border-blue-500/30 space-y-4">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">Not sure which one you need?</h2>
        <p className="text-zinc-500 font-medium leading-relaxed">
          Start with a free review. I look at your repo or your live site for 20 minutes and tell you the three things
          I would fix first, and why. No charge, no obligation, one per company.
        </p>
        <Link
          href="/contact"
          className="inline-block px-6 py-3 rounded-xl bg-blue-500 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-400 transition-colors"
        >
          Ask for the free review
        </Link>
      </div>

      <div className="space-y-8">
        <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter text-foreground">HOW IT WORKS</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {steps.map((step) => (
            <div key={step.n} className="space-y-3">
              <div className="text-blue-400 text-xs font-black tracking-[0.3em]">STEP {step.n}</div>
              <h3 className="text-xl font-black text-foreground">{step.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-6 md:p-10 rounded-2xl border border-glass-border space-y-6">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">Why me</h2>
        <p className="text-zinc-500 font-medium leading-relaxed">
          Senior frontend engineer with 5+ years in production frontend. At Appy since November 2022, where I own the frontend decisions for the product:
          rendering strategy, tooling and code standards. Before that, frontend engineer and technical mentor at
          Instant, where I taught React to more than 80 developers and reviewed more than 50 projects.
        </p>
        <p className="text-zinc-500 font-medium leading-relaxed">
          Recent work includes moving a React app from client-side rendering to Next.js without breaking the product,
          building a booking and shop platform for a salon, and the frontend for a security products company in Saudi
          Arabia. I write about the architecture behind this work in English and Arabic.
        </p>
        <Link href="/projects" className="inline-block text-blue-400 text-xs font-black uppercase tracking-[0.2em] hover:text-blue-300 transition-colors">
          See the projects
        </Link>
      </div>

      <div className="text-center space-y-6">
        <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter text-foreground">START WITH A MESSAGE.</h2>
        <p className="text-zinc-500 max-w-xl mx-auto font-medium">
          Tell me what the product is and what is wrong. I reply within one working day.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/contact"
            className="px-8 py-4 rounded-xl bg-blue-500 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-400 transition-colors"
          >
            Contact me
          </Link>
          <a
            href="mailto:shireffn369@gmail.com"
            className="px-8 py-4 rounded-xl glass-card text-zinc-300 text-xs font-black uppercase tracking-[0.2em] hover:text-white transition-colors"
          >
            shireffn369@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}
