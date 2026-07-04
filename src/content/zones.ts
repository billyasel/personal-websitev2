// Typed content for every zone and interactable in the scene.
// Swapping in content is a pure edit to this file — no component or
// interaction changes required.

export type ZoneId = 'gate' | 'workshop' | 'gym' | 'community' | 'study'

export interface ZoneInfo {
  id: ZoneId
  name: string
  /** Camera preset used by the Nav zone-jump menu. */
  camera: {
    position: [number, number, number]
    target: [number, number, number]
  }
}

export interface ContentLink {
  label: string
  href: string
}

export interface InteractableContent {
  id: string
  zone: ZoneId
  /** Short label shown on hover tooltip. */
  label: string
  title: string
  /** Paragraphs of body copy. Each string renders as one paragraph. */
  body: string[]
  links?: ContentLink[]
}

export const ZONES: Record<ZoneId, ZoneInfo> = {
  gate: {
    id: 'gate',
    name: 'Front Gate',
    camera: { position: [7, 7, 22], target: [0, 2, 11] },
  },
  workshop: {
    id: 'workshop',
    name: 'Workshop',
    // Aimed through the open south/east faces (the roof hides the interior
    // from above).
    camera: { position: [-4.5, 3.6, 0.5], target: [-9.8, 1.8, -8] },
  },
  gym: {
    id: 'gym',
    name: 'Gym Corner',
    camera: { position: [3, 8, 3], target: [10, 2, -7] },
  },
  community: {
    id: 'community',
    name: 'Community Hall',
    camera: { position: [1, 7, 10], target: [-10, 3, 4] },
  },
  study: {
    id: 'study',
    name: 'Study',
    // Aimed through the open west/south faces (the roof hides the interior
    // from above).
    camera: { position: [2.5, 3.8, 8.5], target: [10.5, 1.8, 3.5] },
  },
}

export const ZONE_ORDER: ZoneId[] = ['gate', 'workshop', 'gym', 'community', 'study']

export const LINKS = {
  liftingInstagram: 'https://www.instagram.com/billalifts/',
  personalInstagram: 'https://www.instagram.com/billyasel/',
  github: 'https://github.com/Billyasel',
  linkedin: 'https://www.linkedin.com/in/william-asel/',
  x: 'https://x.com/billyasel',
  strava: 'https://www.strava.com/athletes/33188316',
  email: 'mailto:bma2@williams.edu',
} as const

export const INTERACTABLES: InteractableContent[] = [
  {
    id: 'gate-sign',
    zone: 'gate',
    label: 'Welcome sign',
    title: "Hey, I'm Billy!",
    body: [
      "My name is Billy Asel. I'm a second-year Economics and Computer Science student at Williams College. I love to create interesting things and learn about new topics.",
      'I love systems and building them. At the beginning of 2026, I set out on a journey to become the best version of myself. To do this, I created a Google Sheet that tracked 14 daily habits, which I titled “The Perfect Day”. Since then, I’ve been dedicated to achieving goals and pursuing excellence.',
      "I'm a creative person, so I thought the best way to introduce myself would be to make it interesting. Hence, this cool little 3D experience where you can walk around and learn a little more about me!",
    ],
    links: [
      { label: 'GitHub', href: LINKS.github },
      { label: 'LinkedIn', href: LINKS.linkedin },
      { label: 'X / Twitter', href: LINKS.x },
      { label: 'Instagram', href: LINKS.personalInstagram },
      { label: 'Email me', href: LINKS.email },
    ],
  },
  {
    id: 'workshop-terminal',
    zone: 'workshop',
    label: 'Terminal',
    title: 'Current Build',
    body: [
      "Being a computer science major without an initial technical background can be daunting. I have learned to love Claude Code — its ability to both teach me and be an avenue for my creativity is wonderful.",
      "If you can't tell, this entire personal website was built solely with my plain English and Claude Code. I look forward to building new things and sharing them here!",
    ],
    links: [{ label: 'GitHub', href: LINKS.github }],
  },
  {
    id: 'workshop-oven',
    zone: 'workshop',
    label: 'Oven',
    title: 'Cooking',
    body: [
      "I have always been a fan of cooking, but only recently began to experiment with making my own foods. I've taken my passion for health and combined it with my insatiable appetite to create delicious foods that also align with my health goals. My love for cooking comes from my mom, who is an unbelievable cook.",
      "I'm also a sucker for any kind of diet soda — my favorites include Fresca, A&W Root Beer, Sunkist, and any cream soda.",
    ],
  },
  {
    id: 'workshop-bookshelf',
    zone: 'workshop',
    label: 'Technical shelf',
    title: 'Writing & Technical Interests',
    body: ['Coming soon…'],
  },
  {
    id: 'gym-barbell',
    zone: 'gym',
    label: 'Bench press',
    title: 'Lifting & Training',
    body: [
      'I started lifting in my sophomore year of high school, and it quickly ballooned into my favorite hobby. For me, lifting is a gold mine of objectivity and an opportunity to build systems.',
      "Over the last 4 years, I've spent countless hours in the gym, learning as much as I can about building muscle and nutrition.",
      "It's a never-ending process, but my goal is to compete in a bodybuilding show in 2028!",
    ],
    links: [{ label: 'Lifting Instagram — @billalifts', href: LINKS.liftingInstagram }],
  },
  {
    id: 'gym-trophy',
    zone: 'gym',
    label: 'Trophy shelf',
    title: 'Running & Sports',
    body: [
      'For the longest time, I was a vehement denier of running, but in September of 2024 I committed to running a 10-mile race with my dad. In 2026, I renewed this hobby with a plan to run a marathon in the fall of 2026.',
      'Despite my initial objections, running has grown on me, and I often look forward to my opportunity to be out on the trail. It’s a perfect chance to listen to a book or podcast, or just to enjoy your own thoughts.',
      'Before running, I spent a lot of my time playing basketball, and I still consider it to be a part of my identity. My high school team won championships, and was even featured in the Washington Post!',
    ],
    links: [{ label: 'Strava', href: LINKS.strava }],
  },
  {
    id: 'community-signpost',
    zone: 'community',
    label: 'Signpost',
    title: 'All My Links',
    body: [
      "One signpost, every direction — here's where to find me around the internet. (Philosophy Instagram coming soon…)",
    ],
    links: [
      { label: 'Personal Instagram — @billyasel', href: LINKS.personalInstagram },
      { label: 'Lifting Instagram — @billalifts', href: LINKS.liftingInstagram },
      { label: 'GitHub', href: LINKS.github },
      { label: 'LinkedIn', href: LINKS.linkedin },
      { label: 'X / Twitter', href: LINKS.x },
      { label: 'Strava', href: LINKS.strava },
      { label: 'Email — bma2@williams.edu', href: LINKS.email },
    ],
  },
  {
    id: 'community-chalkboard',
    zone: 'community',
    label: 'Chalkboard',
    title: 'Coming Soon…',
    body: [
      'This chalkboard is saved for future stories — talks, projects, and community things will land here. Check back!',
    ],
  },
  {
    id: 'study-bookshelf',
    zone: 'study',
    label: 'Bookshelf',
    title: 'Books',
    body: [
      'In the beginning of 2026, I set a goal to start reading again, and ever since I have become obsessed.',
      'My personal philosophy is that books are the best amalgamation of knowledge, and an opportunity to peer into the brains of people much smarter than you — especially to learn all that they have learned in their 30+ year careers.',
      'I listen to all my books through Audible. A shelf of favorites is coming soon!',
    ],
  },
  {
    id: 'study-desk',
    zone: 'study',
    label: 'Writing desk',
    title: 'Film & Content Creation',
    body: [
      'In high school I took my first film studies class and was immediately enamored with the idea of creation. I always tried to find a way to weave creativity or narrative into other video projects.',
      "Recently, I decided to start posting on social media, both as an avenue for expressing my creativity and to build a personal brand. It's always a work in progress, but I find it to be very rewarding — a way to learn more about myself while connecting with friends.",
    ],
    links: [
      { label: 'Instagram — @billyasel', href: LINKS.personalInstagram },
      { label: 'X / Twitter', href: LINKS.x },
    ],
  },
]

export function getContent(id: string): InteractableContent | undefined {
  return INTERACTABLES.find((c) => c.id === id)
}
