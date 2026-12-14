export type Item = {
  title: string;
  href?: string;
  people?: string; // authors / collaborators; wrap your own name in <b>
  venue?: string; // e.g. "NeurIPS 2026", "Side project", "2025"
  blurb?: string;
  links?: { label: string; href: string }[];
};

export const research: Item[] = [
  {
    title: 'A Placeholder Paper Title About Something Interesting',
    people: '<b>Sidd Placeholder</b>, Co Author, Another Author',
    venue: 'Under review',
    links: [
      { label: 'Paper', href: '#' },
      { label: 'Code', href: '#' },
    ],
  },
  {
    title: 'Another Study, With a Slightly Longer Title for Testing Wrapping',
    people: 'First Author, <b>Sidd Placeholder</b>',
    venue: 'Workshop 2026',
    links: [{ label: 'Paper', href: '#' }],
  },
];

export const projects: Item[] = [
  {
    title: 'Project One',
    href: '#',
    venue: '2026',
    blurb: 'One or two sentences on what it is, why it exists, and what was interesting about building it.',
    links: [
      { label: 'Demo', href: '#' },
      { label: 'GitHub', href: '#' },
    ],
  },
  {
    title: 'Project Two',
    href: '#',
    venue: '2025',
    blurb: 'A smaller tool or experiment. Swap in your own.',
    links: [{ label: 'GitHub', href: '#' }],
  },
];
