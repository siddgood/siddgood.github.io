// Everything personal lives here (and in projects.ts / the blog folder).
export const site = {
  name: 'Sidd Kumaran',
  shortName: 'Sidd',
  description: 'Personal website: about, projects & research, and a blog.',
  cv: '/cv.pdf', // drop your CV into public/cv.pdf
  navbox: (process.env.NAVBOX ?? 'bottom') as 'bottom' | 'top', // where the floating nav box sits
  links: [
    { label: 'Email', href: 'mailto:sidd.kumaran@berkeley.edu' },
    { label: 'GitHub', href: 'https://github.com/siddgood' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/siddkumaran/' },
  ],
};

// Dated updates shown on the home page, newest first.
export const updates: { when: string; html: string }[] = [
  { when: 'December 2026', html: 'Launched this website. Hello, world!' },
  { when: 'October 2026', html: 'Shipped <a href="/work">Project Two</a>, a placeholder for something you built.' },
  { when: 'June 2026', html: 'Started a new role at <a href="#">Somewhere Interesting</a>.' },
  { when: 'May 2025', html: 'Graduated with a degree in a field you care about.' },
];
