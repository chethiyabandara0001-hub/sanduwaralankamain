export type MaterialSlug = 'coconut-husks' | 'coconut-coir-fibre' | 'coconut-husk-chips';

export interface MaterialItem {
  slug: MaterialSlug;
  index: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  supplyContext: string;
  applications: string[];
  image: string;
  imageAlt: string;
  imageObjectPosition?: string;
}

export interface FeaturePillar {
  id: string;
  icon: string;
  title: string;
  shortLabel: string;
  description: string;
}

export interface ProcessStage {
  stepNumber: string;
  title: string;
  summary: string;
  detail: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  imageObjectPosition?: string;
}

export const BUSINESS_INFO = {
  brandName: 'Sanduwara Lanka',
  tagline: 'Natural Resources. Greater Value.',
  email: 'merlinfiverr0@gmail.com',
  phoneDisplay: '+94 70 309 0130',
  phoneE164: '94703090130',
  region: 'Sri Lanka',
  copyrightYear: 2026,
} as const;

export const SITE_IMAGES = {
  heroHusks: '/assets/images/hero_coconut_husks_1796486806787.jpg',
  coirFibre: '/assets/images/product_coir_fibre_1796486815558.jpg',
  huskChips: '/assets/images/product_husk_chips_1796486806805.jpg',
  preparationYard: '/assets/images/process_preparation_yard_1796486843303.jpg',
  supplyBales: '/assets/images/process_coir_bales_supply_1796486830024.jpg',
  plantationLandscape: '/assets/images/plantation_landscape_banner_1796486828764.jpg',
} as const;

export const MATERIALS: MaterialItem[] = [
  {
    slug: 'coconut-husks',
    index: '01',
    name: 'Coconut Husks',
    shortDescription:
      'Natural coconut husks collected from Sri Lankan coconut plantations, suitable for various agricultural and industrial applications.',
    fullDescription:
      'Sourced directly from coconut-growing areas across Sri Lanka, our natural coconut husks provide a dependable foundational raw material for processors, agricultural operators, and commercial buyers requiring consistent feedstock.',
    supplyContext:
      'Supplied in flexible commercial quantities subject to seasonal availability and local collection capacity.',
    applications: [
      'Raw feedstock for coir fibre extraction and milling',
      'Coconut husk chip cutting and agricultural substrate preparation',
      'Mulching, soil coverage, and estate land applications',
      'Commercial processing operations seeking natural husk supply',
    ],
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Freshly collected Sri Lankan coconut husks gathered at an outdoor agricultural collection yard',
    imageObjectPosition: 'center center',
  },
  {
    slug: 'coconut-coir-fibre',
    index: '02',
    name: 'Coconut Coir Fibre',
    shortDescription:
      'Natural coir fibres extracted from coconut husks, suitable for fibre processing, rope production, and horticultural applications.',
    fullDescription:
      'Extracted from collected Sri Lankan coconut husks and carefully sorted and sun-dried, our natural coir fibre serves manufacturers, fibre processors, and agricultural businesses seeking authentic plant-based fibres.',
    supplyContext:
      'Prepared and arranged according to customer inquiry requirements, seasonal availability, and agreed quotation terms.',
    applications: [
      'Secondary fibre processing and commercial manufacturing',
      'Natural rope, twine, and yarn production',
      'Horticultural growing support, liners, and erosion control materials',
      'Industrial applications utilizing strong natural coconut fibres',
    ],
    image: SITE_IMAGES.coirFibre,
    imageAlt: 'Golden-brown natural coconut coir fibre bundles drying in daylight at a Sri Lankan processing yard',
    imageObjectPosition: 'center center',
  },
  {
    slug: 'coconut-husk-chips',
    index: '03',
    name: 'Coconut Husk Chips',
    shortDescription:
      'Processed coconut husks supplied as chips for agricultural applications, growing media, horticulture, and related industries.',
    fullDescription:
      'Cleanly cut from natural Sri Lankan coconut husks, our coconut husk chips retain the natural fibrous structure valued by nurseries, growers, and horticultural substrate blenders.',
    supplyContext:
      'Available on a quotation basis aligned with order quantities, preparation schedules, and delivery arrangements.',
    applications: [
      'Commercial horticulture and nursery growing media',
      'Potting mixes and orchid or ornamental plant substrates',
      'Agricultural moisture retention and soil aeration blends',
      'Landscaping and natural ground-cover supply',
    ],
    image: SITE_IMAGES.huskChips,
    imageAlt: 'Processed natural brown coconut husk chips spread evenly on an outdoor drying rack in Sri Lanka',
    imageObjectPosition: 'center center',
  },
];

export const WHY_CHOOSE_US: FeaturePillar[] = [
  {
    id: 'direct-sourcing',
    icon: 'eco',
    title: 'Direct Sourcing',
    shortLabel: 'Direct Agricultural Sourcing',
    description:
      'Direct sourcing from Sri Lankan coconut-growing regions for a dependable supply of natural materials.',
  },
  {
    id: 'natural-materials',
    icon: 'spa',
    title: 'Natural Materials',
    shortLabel: 'Natural Raw Materials',
    description:
      'Natural raw materials suitable for relevant agricultural and industrial applications.',
  },
  {
    id: 'flexible-supply',
    icon: 'inventory_2',
    title: 'Flexible Supply',
    shortLabel: 'Flexible Supply',
    description:
      'Flexible supply quantities subject to seasonal availability and collection capacity.',
  },
  {
    id: 'direct-communication',
    icon: 'forum',
    title: 'Direct Communication',
    shortLabel: 'Direct Communication',
    description:
      'Clear communication for product inquiries, quotations, and supply arrangements.',
  },
];

export const PROCESS_STEPS: ProcessStage[] = [
  {
    stepNumber: '01',
    title: 'Collection',
    summary:
      'Coconut husks are collected from relevant local sources in Sri Lanka’s coconut-growing regions.',
    detail:
      'We work closely with local coconut-growing areas to gather raw coconut husks steadily after harvest, keeping the material clean and ready for transport to our preparation sites.',
    highlights: [
      'Direct coordination within Sri Lankan coconut-growing regions',
      'Ongoing collection aligned with seasonal harvest cycles',
      'Careful handling of whole coconut husks from field to yard',
    ],
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Raw coconut husks collected in a Sri Lankan agricultural yard beneath palm trees',
    imageObjectPosition: 'center center',
  },
  {
    stepNumber: '02',
    title: 'Preparation',
    summary:
      'Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.',
    detail:
      'Collected husks are sorted and processed into natural coconut coir fibre, coconut husk chips, or prepared whole husks based on what each commercial customer needs.',
    highlights: [
      'Manual sorting and natural outdoor drying in daylight',
      'Preparation tailored to husks, coir fibre, or husk chip orders',
      'Practical visual checks prior to packing and dispatch',
    ],
    image: SITE_IMAGES.preparationYard,
    imageAlt: 'Sri Lankan coconut husk sorting and coir fibre preparation yard under natural daylight',
    imageObjectPosition: 'center center',
  },
  {
    stepNumber: '03',
    title: 'Supply',
    summary:
      'Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.',
    detail:
      'Every order begins with a straightforward conversation. We confirm current stock and seasonal collection capacity, provide transparent quotation details, and coordinate practical supply arrangements.',
    highlights: [
      'Clear quotations reflecting current availability and volumes',
      'Direct coordination via email or WhatsApp with our team',
      'Dependable scheduling suited to commercial business buyers',
    ],
    image: SITE_IMAGES.supplyBales,
    imageAlt: 'Stacked compressed bales of natural coconut coir fibre ready for commercial supply',
    imageObjectPosition: '50% 18%',
  },
];

export const SUSTAINABILITY_SEQUENCE = [
  {
    step: '01',
    label: 'Coconut Husk',
    caption: 'Collected directly from local Sri Lankan plantations',
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Raw Sri Lankan coconut husks',
  },
  {
    step: '02',
    label: 'Coir Fibre / Husk Chips',
    caption: 'Sorted and prepared into usable natural raw materials',
    image: SITE_IMAGES.coirFibre,
    imageAlt: 'Extracted natural coconut coir fibre',
  },
  {
    step: '03',
    label: 'Agricultural & Industrial Applications',
    caption: 'Supporting horticulture, fibre processing, and commercial use',
    image: SITE_IMAGES.huskChips,
    imageAlt: 'Prepared coconut husk chips for horticulture and agriculture',
  },
] as const;
