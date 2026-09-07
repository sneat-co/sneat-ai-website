/**
 * Every image slot on sneat.ai, in one list.
 *
 * The site has one real photograph (the hero). Every other slot renders an
 * `ImagePlaceholder` showing the generation prompt in full, so the prompts
 * are reviewable on the page itself rather than buried in a brief.
 *
 * The prompt recipe is locked: one spine sentence, reused verbatim for every
 * frame, and only the subject clause varies. That is what keeps a generated
 * set reading as one shoot rather than a stock collage. Rules that go with
 * it: no legible text in a generated image, no generated UI screen, no
 * people, one plant, one mug, one pen across the whole set.
 */
export const PROMPT_SPINE =
  'editorial product photograph, off-white desk surface, soft morning window light with leaf shadows, shallow depth of field 50mm, muted warm neutrals, one small green plant, no people, no text overlays, natural imperfections';

const prompt = (subject: string) => `${PROMPT_SPINE}, ${subject}`;

export interface ImageSlot {
  id: string;
  page: '/' | '/for-families/' | '/for-work/' | '/for-developers/';
  aspect: string;
  alt: string;
  prompt: string;
  /** Set once a real file exists; the placeholder is then no longer used. */
  real?: string;
}

export const IMAGES: ImageSlot[] = [
  {
    id: 'home-hero',
    page: '/',
    aspect: '3/2',
    real: '/img/hero-desk.jpg',
    alt: "A notebook with handwritten asks such as 'Plan our weekend?' beside a mug, a phone showing Sneat AI, and books labelled Health, Family, Work, Adventures",
    prompt: prompt(
      'a lined notebook with a real handwritten checklist composited in, a ceramic mug with a ring, a fountain pen laid slightly askew, and a short stack of cloth-bound books',
    ),
  },
  {
    id: 'home-confirm',
    page: '/',
    aspect: '1736/373',
    real: '/img/screens/confirm-card.png',
    alt: 'The confirm card in Sneat Chat: three messages proposed, nothing sent yet, with Confirm, Edit and Cancel',
    prompt: prompt(
      'not generated — a real screenshot of the confirm card captured from Sneat Chat, cropped tight with no window chrome; never draw a user interface',
    ),
  },
  {
    id: 'home-cta',
    page: '/',
    aspect: '21/9',
    alt: 'An evening kitchen counter with a phone face down beside car keys and a half-read letter',
    prompt: prompt(
      'an evening kitchen counter under one warm lamp, a phone face down beside car keys, a half-read letter and a cooling mug, the room quiet after dinner',
    ),
  },
  {
    id: 'families-hero',
    page: '/for-families/',
    aspect: '3/2',
    alt: 'A kitchen counter in evening lamp light with a school letter and a phone showing one confirm card',
    prompt: prompt(
      'a kitchen counter in evening lamp light rather than morning light, an opened school letter, car keys, and a phone propped against a mug showing a single confirm card',
    ),
  },
  {
    id: 'families-pinboard',
    page: '/for-families/',
    aspect: '4/5',
    alt: 'A hallway pinboard with a match schedule, a swim-club note and a set of keys hanging below it',
    prompt: prompt(
      'a cork hallway pinboard with a pinned match schedule and a swim-club note curling at one corner, keys on a hook below, coats just out of focus',
    ),
  },
  {
    id: 'work-desk',
    page: '/for-work/',
    aspect: '3/2',
    alt: "The same person's tidier work desk: the edge of a second monitor, a printed sprint board and a cup of tea gone cold",
    prompt: prompt(
      "the same person's other room — a tidier, cooler desk with the edge of a second monitor, a printed sprint board face up, and a cup of tea gone cold",
    ),
  },
  {
    id: 'developers-terminal',
    page: '/for-developers/',
    aspect: '16/9',
    alt: 'A terminal showing the output of sneat convo actions --json',
    prompt: prompt(
      'not generated — a real terminal capture of `sneat convo actions --json`, sharply cropped, real output, no window chrome; replace with a real terminal screenshot, never generate code',
    ),
  },
];

export const imageById = (id: string): ImageSlot | undefined => IMAGES.find((i) => i.id === id);
