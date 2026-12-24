/* The record's running order, in one place.

   The home page numbers its entries by position in this list, and every case
   study takes its ordinal from the same list, so the two can never disagree.
   An entry with a `slug` has a case study in src/content/projects/; the
   build fails if a slug here has no page, or a page has no place here. */

export type Link = { label: string; href: string };

/* A featured entry's evidence when it has no screenshot: a few short rows
   read off the write-up itself, never new claims. */
export type Readout = { mark: string; text: string };

export type Featured = { slug: string; readout?: Readout[] };

export type Second = {
  slug: string;
  /* the small evidence frame beside the entry; a plate of mono lines stands
     in where there is no capture that is safe to publish */
  thumb?: { src: string; alt: string; position?: string };
  plate?: string[];
};

export type LedgerEntry = {
  name: string;
  tech: string;
  blurb: string;
  links: Link[];
};

export const featured: Featured[] = [
  { slug: 'working-memory' },
  {
    slug: 'experiments',
    readout: [
      { mark: 'first test', text: 'A “learn more” path for visitors not ready to sign up' },
      { mark: 'clear win', text: 'After-hours visitors could book a call with sales' },
      { mark: 'not significant', text: 'An exit prompt on the demo flow, and what it taught' },
      { mark: 'tool', text: 'Experiment Simulator: any live variant, one click' },
    ],
  },
  { slug: 'bookwriter' },
  { slug: 'firehome' },
];

export const second: Second[] = [
  {
    slug: 'termdeck',
    thumb: {
      src: '/media/termdeck-thumb.png',
      alt: 'Termdeck on a phone, demo mode: a terminal session showing a build’s output.',
      position: 'center top',
    },
  },
  {
    slug: 'ableton-library',
    thumb: {
      src: '/media/ableton-library.jpg',
      alt: 'The Ableton Library desktop app: a 3D similarity map of projects, coloured by cluster.',
    },
  },
  {
    slug: 'spectroscope',
    thumb: {
      src: '/media/spectroscope-console-nostromo.png',
      alt: 'The Spectroscope console with six analysis instruments lit.',
      position: 'center top',
    },
  },
  {
    slug: 'op1-lab',
    plate: ['Blackfin assembly', 'byte-verified patches', 'boot regions untouched', 'stock always restorable'],
  },
  {
    slug: 'gloop',
    thumb: {
      src: '/media/gloop-thumb.png',
      alt: 'A gloop board mid-game: soft blobs piled in the tub, a blue one just formed by a merge.',
    },
  },
  {
    slug: 'clove',
    thumb: {
      src: '/media/clove-demo.png',
      alt: 'A staged iMessage thread with Clove, not a real chat: questions about a made-up repo and the assistant’s short answers.',
      position: 'center top',
    },
  },
  {
    slug: 'docket',
    thumb: {
      src: '/media/docket-phone-light.png',
      alt: 'Docket on a phone: invented conversations, each with a short list of items marked as mine or Claude’s.',
      position: 'center top',
    },
  },
];

export const ledger: LedgerEntry[] = [
  {
    name: 'armak.tech',
    tech: 'Vite, EJS, Vanilla JS, HTML Canvas',
    blurb:
      'Live production website for a Southern California low-voltage & networking firm. A static Vite + EJS build with hand-written Canvas animations — a mouse-reactive particle network and an animated SVG service-area map — lazy-loaded per viewport, a backend-less contact form, and WebP hero images that load early.',
    links: [{ label: 'live site', href: 'https://armak.tech' }],
  },
  {
    name: 'Incighder',
    tech: 'Next.js, TypeScript, Python, MySQL, Gemini 2.5 Flash',
    blurb:
      'Artist-scouting tool built around one question that turned out to be the hard part: are these accounts actually the same artist? Search-backed discovery finds candidate profiles, Gemini verifies the ambiguous ones, and patient scraping (24-hour caches, jittered backoff) turns six platforms’ metrics into growth history and one traction score.',
    links: [
      { label: 'live site', href: 'https://incighder.vercel.app' },
      { label: 'write-up', href: '/projects/incighder/' },
    ],
  },
  {
    name: 'taste',
    tech: 'Node.js (no dependencies), Vanilla JS, GitHub Actions, TMDB API',
    blurb:
      'A local-first film log: ratings, director filmography progress, influence lineages and a ranked watchlist, all kept as plain JSON. A small local server renders it and writes edits back to the files; a daily GitHub Action pulls the public Letterboxd and TMDB data and publishes a read-only copy.',
    links: [{ label: 'live site', href: 'https://carlitoswillis.github.io/taste/' }],
  },
  {
    name: 'Beatpack',
    tech: 'Electron, React, Node.js, ffmpeg',
    blurb:
      'Started as scripts for my own music workflow, grew into a desktop app that automates the release grind for beat producers: stem zipping, MP3 encoding, cover-art overlay, and ffmpeg-driven video assembly. Dropping in a folder does the export work I used to do by hand.',
    links: [{ label: 'repo', href: 'https://github.com/carlitoswillis/beatpack' }],
  },
  {
    name: 'Portboard',
    tech: 'Node.js (zero dependencies)',
    blurb:
      'A single-file dashboard that lists a Mac’s listening ports as tappable links, so a phone on the same network or tailnet can jump straight into a local dev server. LAN-only, no hosted demo.',
    links: [{ label: 'repo', href: 'https://github.com/carlitoswillis/portboard' }],
  },
  {
    name: 'Delegate',
    tech: 'Shell, Python',
    blurb:
      'A shell wrapper that hands a task to another model and keeps one readable transcript per run, with a terminal and web viewer for browsing runs and watching them live.',
    links: [{ label: 'repo', href: 'https://github.com/carlitoswillis/delegate' }],
  },
  {
    name: 'Deckhand',
    tech: 'Node.js',
    blurb:
      'Read-only collectors snapshot a Mac into files, with a small web UI and a local-model question box over the snapshot.',
    links: [{ label: 'repo', href: 'https://github.com/carlitoswillis/deckhand' }],
  },
  {
    name: 'stemdrop',
    tech: 'Python, Flask, demucs, MLX',
    blurb:
      'A small local web app around demucs: drop in a song, get vocals, drums, bass and the rest as separate WAVs, plus an instrumental. On Apple Silicon it runs an MLX port of the model on the GPU; nothing is uploaded anywhere.',
    links: [{ label: 'repo', href: 'https://github.com/carlitoswillis/stemdrop' }],
  },
];

/* Ordinal of every case study, by its place in the running order. */
const slugs = [...featured.map((f) => f.slug), ...second.map((s) => s.slug)];
const ledgerStudies = ledger.flatMap((l, i) =>
  l.links
    .filter((k) => k.href.startsWith('/projects/'))
    .map((k) => [k.href.split('/')[2], slugs.length + i] as const),
);

export const ordinals = new Map<string, number>([
  ...slugs.map((s, i) => [s, i + 1] as const),
  ...ledgerStudies.map(([s, i]) => [s, i + 1] as const),
]);

export const pad = (n: number) => String(n).padStart(2, '0');
