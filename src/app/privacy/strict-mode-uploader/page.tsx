import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - Strict Mode Uploader',
  description:
    'Privacy policy for Strict Mode Uploader, a personal tool used by the owner of the Strict Mode YouTube channels to upload videos to those channels: what it accesses, what it stores, and how to revoke access.',
  alternates: { canonical: '/privacy/strict-mode-uploader' },
};

const body = 'text-zinc-500 font-medium leading-relaxed';
const heading = 'text-xl md:text-2xl font-black tracking-tight text-foreground';
const link = 'text-blue-400 hover:text-blue-300 transition-colors break-words';

const sections = [
  {
    heading: 'What it accesses',
    text: 'With the owner\u2019s consent, it uses the YouTube Data API to upload video files and set their titles, descriptions, tags and thumbnails on the owner\u2019s own channels, and to read those videos back to confirm the upload.',
  },
  {
    heading: 'What it stores',
    text: 'The OAuth refresh token Google issues when the owner grants access, and the video files being uploaded. Both stay on the owner\u2019s own machine and are shared with nobody.',
  },
  {
    heading: 'What it does not do',
    text: 'It reads no one else\u2019s data, touches no Google account but the owner\u2019s, and sells or shares nothing with third parties. No analytics, no advertising.',
  },
];

export default function StrictModeUploaderPrivacyPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-20 space-y-12 md:space-y-16">
      <div className="space-y-6">
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.4em]">
          Privacy Policy
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black italic tracking-tighter bg-gradient-to-b from-white to-zinc-800 bg-clip-text text-transparent">
          STRICT MODE UPLOADER
        </h1>
        <p className={body}>Last updated 14 December 2026</p>
      </div>

      <div className="glass-card p-6 md:p-10 rounded-2xl border border-glass-border space-y-8 max-w-3xl">
        <p className={body}>
          Strict Mode Uploader is a personal tool used by the owner of the YouTube channels{' '}
          <a
            href="https://www.youtube.com/@strictmodets"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            youtube.com/@strictmodets
          </a>{' '}
          and{' '}
          <a
            href="https://www.youtube.com/@strictmodear"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            youtube.com/@strictmodear
          </a>{' '}
          to upload videos to those channels.
        </p>

        {sections.map((section) => (
          <div key={section.heading} className="space-y-3">
            <h2 className={heading}>{section.heading}</h2>
            <p className={body}>{section.text}</p>
          </div>
        ))}

        <div className="space-y-3">
          <h2 className={heading}>Removing access</h2>
          <p className={body}>
            Access can be revoked at any time at{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              myaccount.google.com/permissions
            </a>
            , which invalidates the stored token.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className={heading}>Contact</h2>
          <p className={body}>
            <a href="mailto:shireff.dev@gmail.com" className={link}>
              shireff.dev@gmail.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
