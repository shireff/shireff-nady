import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Senior frontend work in React, Next.js and TypeScript: a fixed-price frontend review, a two-week build sprint, a monthly retainer, and Arabic / RTL interfaces.',
  alternates: { canonical: '/services' },
};

const offers = [
  {
    n: '01',
    title: 'Frontend review',
    lead: 'One week, fixed price. A senior read of your React or Next.js app before you spend on a rebuild.',
    points: [
      'A written report of the top 10 issues, each with its cause, its impact and the fix',
      'A 60-minute walkthrough of the report with your team',
      'A fix plan split by week, so you can hand it to whoever does the work',
    ],
    fit: 'Your app is slow, tangled, or hard to extend, and nobody can say where the time goes.',
    price: 'From $900',
  },
  {
    n: '02',
    title: 'Build sprint',
    lead: 'Two weeks, one defined outcome, agreed before we start.',
    points: [
      'A dashboard, a component library, a large Next.js feature, or a rescue of a stalled project',
      'Pull requests in your repo, reviewable as they land',
      'A status note twice a week and a written handover at the end',
    ],
    fit: 'You know what you need built and you need a senior to build it properly, now.',
    price: 'From $3,600 per sprint',
  },
  {
    n: '03',
    title: 'Retainer',
    lead: 'Three days a week, senior frontend embedded in your product team.',
    points: [
      'Architecture decisions: rendering strategy, state, tooling and code standards',
      'Code review that keeps the codebase readable as the team grows',
      'Features shipped in your team rhythm, not in a queue',
    ],
    fit: 'You have a product team and no senior frontend to own the decisions.',
    price: '$4,800 a month',
  },
  {
    n: '04',
    title: 'Arabic and RTL interfaces',
    lead: 'For products that serve Arabic users and need the Arabic version done properly, not translated and patched.',
    points: [
      'Right-to-left layout, mirrored icons, numbers and dates, Arabic typography',
      'Forms, validation and error states that read correctly in both languages',
      'Tested in Arabic and English before handover',
    ],
    fit: 'You are shipping to Egypt, the Gulf or any Arabic-speaking market, and the current Arabic version feels like an afterthought.',
    price: '+15% on any offer',
  },
];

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

export default function ServicesPage() {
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
          <div key={offer.n} className="glass-card p-6 md:p-10 rounded-2xl border border-glass-border space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-blue-400 text-xs font-black tracking-[0.3em]">{offer.n}</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">{offer.price}</span>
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
