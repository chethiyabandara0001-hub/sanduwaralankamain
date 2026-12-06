export type MaterialSlug = string;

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
  brandLogo: '/assets/logo/sanduwara-lanka-logo.png',
  heroHusks: '/assets/images/hero_coconut_husks_1796486806787.jpg',
  coirFibre: '/assets/images/product_coir_fibre_1796486815558.jpg',
  huskChips: '/assets/images/product_husk_chips_1796486806805.jpg',
  preparationYard: '/assets/images/process_preparation_yard_1796486843303.jpg',
  supplyBales: '/assets/images/process_coir_bales_supply_1796486830024.jpg',
  plantationLandscape: '/assets/images/plantation_landscape_banner_1796486828764.jpg',
} as const;

export type SiteImagePageId = 'global' | 'home' | 'products' | 'about' | 'process' | 'contact';

export type SiteImageSlotId =
  | 'brand-logo'
  | 'home-hero'
  | 'home-process-01'
  | 'home-process-02'
  | 'home-process-03'
  | 'home-sustainability-main'
  | 'home-sustainability-step-01'
  | 'home-sustainability-step-02'
  | 'home-sustainability-step-03'
  | 'home-cta-banner'
  | 'products-cta-banner'
  | 'about-hero'
  | 'about-resource-feature'
  | 'about-cta-banner'
  | 'process-stage-01'
  | 'process-stage-02'
  | 'process-stage-03'
  | 'process-cta-banner'
  | 'contact-sidebar-photo';

export interface SiteImageSlotDefinition {
  slotId: SiteImageSlotId;
  page: SiteImagePageId;
  pageLabel: string;
  sectionLabel: string;
  description: string;
  defaultUrl: string;
  defaultAlt: string;
}

export const SITE_IMAGE_SLOTS: readonly SiteImageSlotDefinition[] = [
  {
    slotId: 'brand-logo',
    page: 'global',
    pageLabel: 'Global Brand & Navigation',
    sectionLabel: 'Brand Mark Logo (Header, Footer & Admin)',
    description: 'Primary circular brand emblem shown in the top navigation bar, footer, and admin header.',
    defaultUrl: SITE_IMAGES.brandLogo,
    defaultAlt: 'Sanduwara Lanka logo',
  },
  {
    slotId: 'home-hero',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 1 · Hero Split-Screen Main Photograph',
    description: 'Right-hand organic masked hero photograph at the top of the Home page.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt:
      'Freshly collected raw Sri Lankan coconut husks gathered at an agricultural collection yard with palm trees',
  },
  {
    slotId: 'home-process-01',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 4 · Our Process — Step 01 (Collection)',
    description: 'Documentary photograph for Step 01 (Collection) on the Home page process section.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Raw coconut husks collected in a Sri Lankan agricultural yard beneath palm trees',
  },
  {
    slotId: 'home-process-02',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 4 · Our Process — Step 02 (Preparation)',
    description: 'Documentary photograph for Step 02 (Preparation) on the Home page process section.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt:
      'Sri Lankan coconut husk sorting and coir fibre preparation yard under natural daylight',
  },
  {
    slotId: 'home-process-03',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 4 · Our Process — Step 03 (Supply)',
    description: 'Documentary photograph for Step 03 (Supply) on the Home page process section.',
    defaultUrl: SITE_IMAGES.supplyBales,
    defaultAlt:
      'Stacked compressed bales of natural coconut coir fibre ready for commercial supply',
  },
  {
    slotId: 'home-sustainability-main',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Sustainability — Featured Left Photograph',
    description: 'Main organic-masked photograph in the Resource Utilization / Sustainability band.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt: 'Natural coconut coir fibre preparation and drying in warm Sri Lankan daylight',
  },
  {
    slotId: 'home-sustainability-step-01',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Sustainability Sequence 01 (Coconut Husk)',
    description: 'First circular thumbnail in the Home page resource utilization sequence.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Raw Sri Lankan coconut husks',
  },
  {
    slotId: 'home-sustainability-step-02',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Sustainability Sequence 02 (Coir Fibre / Husk Chips)',
    description: 'Second circular thumbnail in the Home page resource utilization sequence.',
    defaultUrl: SITE_IMAGES.coirFibre,
    defaultAlt: 'Extracted natural coconut coir fibre',
  },
  {
    slotId: 'home-sustainability-step-03',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Sustainability Sequence 03 (Applications)',
    description: 'Third circular thumbnail in the Home page resource utilization sequence.',
    defaultUrl: SITE_IMAGES.huskChips,
    defaultAlt: 'Prepared coconut husk chips for horticulture and agriculture',
  },
  {
    slotId: 'home-cta-banner',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 6 · Home Contact CTA Banner Background',
    description: 'Full-width background photograph behind the bottom Contact CTA banner on the Home page.',
    defaultUrl: SITE_IMAGES.plantationLandscape,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
  },
  {
    slotId: 'products-cta-banner',
    page: 'products',
    pageLabel: 'Products Page',
    sectionLabel: 'Bottom Section · Products Contact CTA Banner Background',
    description: 'Full-width background photograph behind the bottom Contact CTA banner on the Products page.',
    defaultUrl: SITE_IMAGES.plantationLandscape,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
  },
  {
    slotId: 'about-hero',
    page: 'about',
    pageLabel: 'About Us Page',
    sectionLabel: 'Section 1 · About Editorial Split Hero Photograph',
    description: 'Right-hand plantation photograph in the About Us page hero section.',
    defaultUrl: SITE_IMAGES.plantationLandscape,
    defaultAlt:
      'Sri Lankan coconut palm plantation estate with freshly gathered brown coconut husks',
  },
  {
    slotId: 'about-resource-feature',
    page: 'about',
    pageLabel: 'About Us Page',
    sectionLabel: 'Section 3 · Natural Resource Value Feature Photograph',
    description: 'Left-hand coir fibre photograph in the Making More of Nature’s Resources section.',
    defaultUrl: SITE_IMAGES.coirFibre,
    defaultAlt: 'Natural golden-brown coconut coir fibres drying in daylight in Sri Lanka',
  },
  {
    slotId: 'about-cta-banner',
    page: 'about',
    pageLabel: 'About Us Page',
    sectionLabel: 'Section 4 · About Contact CTA Banner Background',
    description: 'Full-width background photograph behind the bottom Contact CTA banner on the About Us page.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
  },
  {
    slotId: 'process-stage-01',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Stage 01 · Collection Photograph',
    description: 'Feature photograph for Stage 01 (Collection) on the Our Process page.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Raw coconut husks collected in a Sri Lankan agricultural yard beneath palm trees',
  },
  {
    slotId: 'process-stage-02',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Stage 02 · Preparation Photograph',
    description: 'Feature photograph for Stage 02 (Preparation) on the Our Process page.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt:
      'Sri Lankan coconut husk sorting and coir fibre preparation yard under natural daylight',
  },
  {
    slotId: 'process-stage-03',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Stage 03 · Supply Photograph',
    description: 'Feature photograph for Stage 03 (Supply) on the Our Process page.',
    defaultUrl: SITE_IMAGES.supplyBales,
    defaultAlt:
      'Stacked compressed bales of natural coconut coir fibre ready for commercial supply',
  },
  {
    slotId: 'process-cta-banner',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Bottom Section · Process Contact CTA Banner Background',
    description: 'Full-width background photograph behind the bottom Contact CTA banner on the Our Process page.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
  },
  {
    slotId: 'contact-sidebar-photo',
    page: 'contact',
    pageLabel: 'Contact Page',
    sectionLabel: 'Left Column · Contact & Quotations Feature Photograph',
    description: 'Organic-masked photograph displayed in the left contact details column on the Contact page.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt:
      'Freshly collected Sri Lankan coconut husks at an outdoor agricultural collection site',
  },
] as const;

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
