export const siteConfig = {
  name: "Shireff Nady",
  title: "Front-End Developer | Web Developer | JavaScript & React Expert",
  description:
    "Shireff Nady is a Senior Front-End Developer in Egypt who builds web applications with React, Next.js and TypeScript.",
  url: "https://www.shireff.dev",
  ogImage: "https://www.shireff.dev/og-image.jpg",
  locale: "en_US",
  alternateLocale: ["ar_EG"],
  type: "website",
  languages: {
    primary: "en",
    supported: ["en", "ar"],
    hrefLang: [
      { lang: "en", url: "https://www.shireff.dev" },
      { lang: "ar", url: "https://www.shireff.dev" },
      { lang: "x-default", url: "https://www.shireff.dev" },
    ],
  },
  author: {
    name: "Shireff Nady",
    alternateName: ["Shireff", "شريف نادي", "شريف نادى"],
    email: "shireffn369@gmail.com",
    phone: "+201274068946",
    whatsapp: "+201274068946",
    location: "Egypt",
    twitter: "@shireffnady",
    github: "https://github.com/shireff",
    linkedin: "https://www.linkedin.com/in/shireffnady",
  },
  seo: {
    keywords: [] as string[],
    structuredData: {
      foundingYear: 2020,
      experienceYears: 5,
      projectsCompleted: 50,
      jobTitle: "Front-End Developer",
      organization: "Freelance / Open Source",
      knowsAbout: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "TypeScript",
        "React.js",
        "Next.js",
        "Redux",
        "Tailwind CSS",
        "Node.js",
        "Express.js",
        "MongoDB",
        "PostgreSQL",
        "SEO Optimization",
        "Web Performance",
        "Responsive Design",
        "Accessibility",
        "Testing",
        "Git",
        "CI/CD",
      ],
      knowsLanguage: [
        {
          name: "English",
          code: "en",
        },
        {
          name: "Arabic",
          code: "ar",
        },
      ],
      serviceTypes: [
        "Web Development",
        "Front-End Development",
        "React Development",
        "Next.js Development",
        "UI/UX Implementation",
        "Web Performance Optimization",
        "SEO Optimization",
        "API Integration",
        "Responsive Design",
      ],
      priceRange: "$$",
      areaServed: "Worldwide",
    },
  },
  links: {
    twitter: "https://twitter.com/shireffnady",
    github: "https://github.com/shireff",
    linkedin: "https://www.linkedin.com/in/shireffnady",
    whatsapp: "https://wa.me/201274068946",
    heroImageUrl:
      "https://res.cloudinary.com/dhz0pkov6/image/upload/v1768223813/portfolio/photo_5992549228963630140_y_f89mhv.jpg",
    resume:
      "https://drive.google.com/file/d/1w70UwCSqgb6EuiuF46PKdkubQoRWbeGm/view?usp=sharing",
  },
  personalImages: [
    {
      url: "/personal/shireff-1.webp",
      title:
        "Shireff Nady Full-Stack Developer Professional Portrait | شريف نادي مطور فرونت اند",
      alt: "Official professional headshot of Shireff Nady (شريف نادي), a Full-Stack Developer and Web Development Expert specializing in React and Next.js",
    },
    {
      url: "/personal/shireff-2.webp",
      title:
        "Shireff Nady Software Engineer Web Development Portfolio | شريف نادي مهندس برمجيات",
      alt: "Shireff Nady (شريف نادي) software engineer portrait showcasing professional presence for tech consultancy and development",
    },
    {
      url: "/personal/shireff-3.webp",
      title: "Shireff Nady Frontend Expert | شريف نادي مطور واجهات امامية",
      alt: "Professional photo of Shireff Nady (شريف نادي), an experienced Frontend Expert focusing on modern web technologies and UI/UX",
    },
    {
      url: "/personal/shireff-4.webp",
      title:
        "Shireff Nady React and Next.js Developer Official Photo | شريف نادي مطور ريأكت",
      alt: "Shireff Nady (شريف نادي), specialized in React and Next.js development, posing for a professional portfolio image",
    },
    {
      url: "/personal/shireff-5.webp",
      title:
        "Shireff Nady Modern Web Architecture Specialist Portrait | شريف نادي مطور مواقع",
      alt: "Portrait of Shireff Nady (شريف نادي), a specialist in modern web architecture and full-stack software engineering",
    },
  ],
};

export type SiteConfig = typeof siteConfig;

