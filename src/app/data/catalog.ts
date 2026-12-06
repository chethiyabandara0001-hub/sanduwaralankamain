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
  email: 'cnishamal@gmail.com',
  phoneDisplay: '078 949 5130',
  phoneE164: '94789495130',
  whatsappDisplay: '077 355 5007',
  whatsappE164: '94773555007',
  address: 'Senanayaka Janapadaya, Kallanchiya, Rasnayakapura, Nikawaratiya',
  coordinates: {
    lat: 7.7506757,
    lng: 80.0084763,
  },
  coordinatesDms: `7°45'02.4"N 80°00'30.5"E`,
  googleMapsUrl:
    "https://www.google.com/maps/place/7%C2%B045'02.4%22N+80%C2%B000'30.5%22E/@7.7506757,80.0059014,17z/data=!3m1!4b1!4m4!3m3!8m2!3d7.7506757!4d80.0084763!5m1!1e4?hl=en&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
  region: 'Sri Lanka',
  copyrightYear: 2026,
} as const;

export const SITE_IMAGES = {
  brandLogo: '/assets/logo/sanduwara-lanka-logo.png',
  heroHusks: '/assets/images/bright_hero_husks_1796530132682.jpg',
  coirFibre: '/assets/images/bright_coir_fibre_1796530134782.jpg',
  huskChips: '/assets/images/bright_husk_chips_1796530136257.jpg',
  preparationYard: '/assets/images/bright_preparation_yard_1796530176877.jpg',
  supplyBales: '/assets/images/bright_supply_bales_1796530175815.jpg',
  plantationLandscape: '/assets/images/bright_plantation_banner_1796530140043.jpg',
} as const;

export type SiteImagePageId = 'global' | 'home' | 'products' | 'about' | 'process' | 'contact';

export type SiteImageSlotId =
  | 'brand-logo'
  | 'home-hero'
  | 'home-pillars-strip'
  | 'home-products-intro'
  | 'home-process-01'
  | 'home-process-02'
  | 'home-process-03'
  | 'home-sustainability-main'
  | 'home-sustainability-step-01'
  | 'home-sustainability-step-02'
  | 'home-sustainability-step-03'
  | 'home-cta-banner'
  | 'home-cta-accent'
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
  defaultKicker: string;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultCtaLabel: string;
  defaultBadgeText: string;
  allowOptionalImage?: boolean;
}

export const SITE_IMAGE_SLOTS: readonly SiteImageSlotDefinition[] = [
  {
    slotId: 'brand-logo',
    page: 'global',
    pageLabel: 'Global Brand & Navigation',
    sectionLabel: 'Brand Mark Logo, Name, Tagline & Header CTA',
    description:
      'Primary circular brand emblem, brand name, tagline, and top navigation button shown in the header, footer, and admin panel.',
    defaultUrl: SITE_IMAGES.brandLogo,
    defaultAlt: 'Sanduwara Lanka logo',
    defaultKicker: 'Sri Lanka · Coconut Raw Materials',
    defaultTitle: 'Sanduwara Lanka',
    defaultSubtitle: 'Natural Resources. Greater Value.',
    defaultCtaLabel: 'Get a Quote',
    defaultBadgeText: 'cnishamal@gmail.com | Contact: 078 949 5130 | WhatsApp: 077 355 5007',
  },
  {
    slotId: 'home-hero',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 1 · Hero Banner Headline, Copy & Main Photograph',
    description:
      'Top hero headline, italic green accent word (Kicker), subtitle, CTA buttons, trust strip badges, and right-hand organic hero photograph.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt:
      'Freshly collected raw Sri Lankan coconut husks gathered at an agricultural collection yard with palm trees',
    defaultKicker: 'Better',
    defaultTitle: 'Natural Coconut Materials | for a | Tomorrow',
    defaultSubtitle:
      'From Sri Lankan coconut plantations to your facility — dependable coconut husks, coir fibre, and husk chips prepared for agricultural and industrial buyers.',
    defaultCtaLabel: 'Explore Our Products | Learn More',
    defaultBadgeText: 'Natural & Eco-Friendly | Direct Local Sourcing | Flexible Supply',
  },
  {
    slotId: 'home-pillars-strip',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 2 · 4-Column Feature Strip & Partner Quote',
    description:
      ' controls the 4 feature strip pillars (pipe-separated in Badge/Highlights) plus the Section 6 "What Our Partners Say" quote card text.',
    defaultUrl: SITE_IMAGES.brandLogo,
    defaultAlt: 'Sanduwara Lanka partner emblem',
    defaultKicker: 'What Our Partners Say',
    defaultTitle: 'Trusted by Growers and Processors Alike',
    defaultSubtitle:
      'Sanduwara Lanka delivered clean, well-sorted coconut husks and husk chips with clear quotation terms and dependable communication from inquiry to dispatch.',
    defaultCtaLabel: 'Nimal Perera | Horticultural Substrate Producer · Kurunegala',
    defaultBadgeText:
      'Direct Sourcing:Responsible collection from Sri Lankan coconut regions. | Natural Preparation:Careful sorting and drying in every batch. | Reliable Supply:Clear availability and commercial scheduling. | Direct Support:Fast responses via email and WhatsApp.',
  },
  {
    slotId: 'home-products-intro',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 3 · Our Products Background Image, Header & CTA',
    description:
      'Optional full-bleed background image for Section 3 plus the left editorial headline, subtitle, CTA button, and 4th card caption on the Home page.',
    defaultUrl: '',
    defaultAlt: '',
    defaultKicker: 'Our Products',
    defaultTitle: 'Discover Our Natural Range',
    defaultSubtitle:
      'From raw coconut husks to extracted coir fibre and cut husk chips, find the right natural material for your operation.',
    defaultCtaLabel: 'Browse All Products',
    defaultBadgeText: 'Custom Inquiry | Request a tailored volume & delivery quotation',
    allowOptionalImage: true,
  },
  {
    slotId: 'home-sustainability-main',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 4 · Why Choose Sanduwara Lanka — Feature Photo, Badge & Copy',
    description:
      'Left organic-masked photograph, floating "100% Natural & Eco-Friendly" card, center headline/checklist, and right metrics column.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt: 'Natural coconut coir fibre preparation and drying in warm Sri Lankan daylight',
    defaultKicker: 'Why Choose Sanduwara Lanka?',
    defaultTitle: 'Nature’s Best. Our Promise.',
    defaultSubtitle:
      'We are committed to supplying clean, dependable coconut husks, coir fibre, and husk chips with a focus on practical preparation, transparency, and commercial reliability.',
    defaultCtaLabel: 'About Us',
    defaultBadgeText:
      '100% | Natural & Eco-Friendly | Direct Sri Lankan Coconut Husk Collection | Careful Sorting, Cleaning & Natural Preparation | Clear Quotations & Direct Buyer Support',
  },
  {
    slotId: 'home-process-01',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Our Process Showcase Header & Step 01 (Collection)',
    description:
      'Controls the Section 5 "From Husk to Commercial Supply" left intro text (Badge Text) AND Step 01 (Collection) photo & label.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Raw coconut husks collected in a Sri Lankan agricultural yard beneath palm trees',
    defaultKicker: 'Step 01',
    defaultTitle: 'Collection',
    defaultSubtitle:
      'Coconut husks are collected from relevant local sources in Sri Lanka’s coconut-growing regions.',
    defaultCtaLabel: 'View Full Process',
    defaultBadgeText:
      'Our Process | From Husk to Commercial Supply | Explore how we collect, prepare, and supply Sri Lankan coconut materials with care in every stage.',
  },
  {
    slotId: 'home-process-02',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Our Process — Step 02 (Preparation)',
    description: 'Documentary photograph and caption for Step 02 (Preparation) on the Home page.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt:
      'Sri Lankan coconut husk sorting and coir fibre preparation yard under natural daylight',
    defaultKicker: 'Step 02',
    defaultTitle: 'Preparation',
    defaultSubtitle:
      'Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.',
    defaultCtaLabel: 'View Preparation',
    defaultBadgeText: 'Manual sorting and natural outdoor drying in daylight',
  },
  {
    slotId: 'home-process-03',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Our Process — Step 03 (Supply)',
    description: 'Documentary photograph and caption for Step 03 (Supply) on the Home page.',
    defaultUrl: SITE_IMAGES.supplyBales,
    defaultAlt:
      'Stacked compressed bales of natural coconut coir fibre ready for commercial supply',
    defaultKicker: 'Step 03',
    defaultTitle: 'Supply',
    defaultSubtitle:
      'Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.',
    defaultCtaLabel: 'Request Quote',
    defaultBadgeText: 'Clear quotations reflecting current availability and volumes',
  },
  {
    slotId: 'home-sustainability-step-01',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 5 · Card 04 (Resource Value) & Sequence 01 (Coconut Husk)',
    description:
      'Fourth gallery card in Section 5 on the Home page and first resource sequence item.',
    defaultUrl: SITE_IMAGES.huskChips,
    defaultAlt: 'Raw Sri Lankan coconut husks and prepared husk chips',
    defaultKicker: 'Value',
    defaultTitle: '100% Utilized',
    defaultSubtitle: 'Collected directly from local Sri Lankan plantations',
    defaultCtaLabel: 'Coconut Husk',
    defaultBadgeText: '01 | Coconut Husk',
  },
  {
    slotId: 'home-sustainability-step-02',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Resource Sequence 02 · Coir Fibre / Husk Chips',
    description: 'Second resource utilization sequence item used across Home and About pages.',
    defaultUrl: SITE_IMAGES.coirFibre,
    defaultAlt: 'Extracted natural coconut coir fibre',
    defaultKicker: '02',
    defaultTitle: 'Coir Fibre / Husk Chips',
    defaultSubtitle: 'Sorted and prepared into usable natural raw materials',
    defaultCtaLabel: 'Explore Materials',
    defaultBadgeText: '02 | Coir Fibre / Husk Chips',
  },
  {
    slotId: 'home-sustainability-step-03',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Resource Sequence 03 · Agricultural & Industrial Applications',
    description: 'Third resource utilization sequence item used across Home and About pages.',
    defaultUrl: SITE_IMAGES.huskChips,
    defaultAlt: 'Prepared coconut husk chips for horticulture and agriculture',
    defaultKicker: '03',
    defaultTitle: 'Agricultural & Industrial Applications',
    defaultSubtitle: 'Supporting horticulture, fibre processing, and commercial use',
    defaultCtaLabel: 'Request Quotation',
    defaultBadgeText: '03 | Agricultural & Industrial Applications',
  },
  {
    slotId: 'home-cta-banner',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 7 · Home Bottom CTA Banner Background & Headline',
    description:
      'Left atmospheric background photograph and headline/subtitle/button text for the bottom Contact CTA banner on the Home page.',
    defaultUrl: SITE_IMAGES.plantationLandscape,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
    defaultKicker: 'Better',
    defaultTitle: 'Let’s Build Something | Together',
    defaultSubtitle:
      'Get in touch for a commercial quotation or product availability inquiry.',
    defaultCtaLabel: 'Contact Us',
    defaultBadgeText: 'Direct WhatsApp & Email Response',
  },
  {
    slotId: 'home-cta-accent',
    page: 'home',
    pageLabel: 'Home Page',
    sectionLabel: 'Section 7 · Bottom CTA Banner Right Accent Photograph',
    description:
      'Right-side close-up botanical/material photograph displayed inside the Section 7 dark nature CTA banner on the Home page (also shared across Products, About, and Process bottom banners).',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Natural Sri Lankan coconut husks and tropical palm foliage',
    defaultKicker: '100% Natural',
    defaultTitle: 'Sri Lankan Coconut Feedstock',
    defaultSubtitle: 'Collected and prepared in Sri Lanka’s coconut-growing regions.',
    defaultCtaLabel: 'Request a Quote',
    defaultBadgeText: 'Coconut Husks · Coir Fibre · Husk Chips',
  },
  {
    slotId: 'products-cta-banner',
    page: 'products',
    pageLabel: 'Products Page',
    sectionLabel: 'Products Page · Hero Header & Bottom CTA Banner',
    description:
      'Controls the Products page top header text (Badge Text) plus the bottom CTA banner background photograph and text.',
    defaultUrl: SITE_IMAGES.plantationLandscape,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
    defaultKicker: 'Our Materials',
    defaultTitle: 'Natural Coconut | Products for | Commercial Supply',
    defaultSubtitle:
      'Explore our range of Sri Lankan coconut husks, natural coir fibre, and coconut husk chips. Select any product below to request a tailored quotation.',
    defaultCtaLabel: 'Request a Quote',
    defaultBadgeText:
      'Need a Custom Volume Quote? | Share your material requirements, target quantities, and delivery schedule with our team.',
  },
  {
    slotId: 'about-hero',
    page: 'about',
    pageLabel: 'About Us Page',
    sectionLabel: 'Section 1 · About Editorial Split Hero Text & Photograph',
    description:
      'Top editorial headline, intro copy, floating badge, and right-hand plantation photograph on the About Us page.',
    defaultUrl: SITE_IMAGES.plantationLandscape,
    defaultAlt:
      'Sri Lankan coconut palm plantation estate with freshly gathered brown coconut husks',
    defaultKicker: 'About Sanduwara Lanka',
    defaultTitle: 'Rooted in Sri Lanka’s | Natural | Coconut Heritage',
    defaultSubtitle:
      'Sanduwara Lanka connects agricultural and industrial buyers with dependable coconut husks, coir fibre, and coconut husk chips sourced from Sri Lanka’s primary coconut-growing regions.',
    defaultCtaLabel: 'Get in Touch',
    defaultBadgeText: '100% | Natural Raw Materials',
  },
  {
    slotId: 'about-resource-feature',
    page: 'about',
    pageLabel: 'About Us Page',
    sectionLabel: 'Section 3 · Natural Resource Value Feature Text & Photograph',
    description:
      'Left coir fibre photograph, floating badge, headline, and body copy in the "Making More of Nature’s Resources" section on the About Us page.',
    defaultUrl: SITE_IMAGES.coirFibre,
    defaultAlt: 'Natural golden-brown coconut coir fibres drying in daylight in Sri Lanka',
    defaultKicker: 'Resource Utilization',
    defaultTitle: 'Making More of Nature’s Resources.',
    defaultSubtitle:
      'Every harvested coconut yields valuable husk and fibre material. By collecting, sorting, and preparing these natural by-products with care, we support productive reuse across horticulture, agriculture, and fibre manufacturing.',
    defaultCtaLabel: 'View Our Process',
    defaultBadgeText: 'Zero-Waste | Full Husk Utilization',
  },
  {
    slotId: 'about-cta-banner',
    page: 'about',
    pageLabel: 'About Us Page',
    sectionLabel: 'Section 4 · About Bottom Contact CTA Banner',
    description:
      'Background photograph and headline/subtitle/button text for the bottom Contact CTA banner on the About Us page.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
    defaultKicker: 'Better',
    defaultTitle: 'Let’s Build a Dependable Supply | Together',
    defaultSubtitle:
      'Speak directly with our team regarding coconut husks, coir fibre, or coconut husk chips.',
    defaultCtaLabel: 'Contact Us',
    defaultBadgeText: 'Direct Commercial Inquiries',
  },
  {
    slotId: 'process-stage-01',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Stage 01 · Collection Text, Highlights & Photograph',
    description:
      'Feature photograph, title, description, and bullet highlights (pipe-separated in Badge Text) for Stage 01 (Collection) on the Our Process page.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt: 'Raw coconut husks collected in a Sri Lankan agricultural yard beneath palm trees',
    defaultKicker: 'Stage 01',
    defaultTitle: 'Collection',
    defaultSubtitle:
      'Coconut husks are collected from relevant local sources in Sri Lanka’s coconut-growing regions. We work closely with local coconut-growing areas to gather raw coconut husks steadily after harvest, keeping the material clean and ready for transport to our preparation sites.',
    defaultCtaLabel: 'Inquire About Collection',
    defaultBadgeText:
      'Direct coordination within Sri Lankan coconut-growing regions | Ongoing collection aligned with seasonal harvest cycles | Careful handling of whole coconut husks from field to yard',
  },
  {
    slotId: 'process-stage-02',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Stage 02 · Preparation Text, Highlights & Photograph',
    description:
      'Feature photograph, title, description, and bullet highlights (pipe-separated in Badge Text) for Stage 02 (Preparation) on the Our Process page.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt:
      'Sri Lankan coconut husk sorting and coir fibre preparation yard under natural daylight',
    defaultKicker: 'Stage 02',
    defaultTitle: 'Preparation',
    defaultSubtitle:
      'Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements. Collected husks are sorted and processed into natural coconut coir fibre, coconut husk chips, or prepared whole husks based on what each commercial customer needs.',
    defaultCtaLabel: 'Inquire About Preparation',
    defaultBadgeText:
      'Manual sorting and natural outdoor drying in daylight | Preparation tailored to husks, coir fibre, or husk chip orders | Practical visual checks prior to packing and dispatch',
  },
  {
    slotId: 'process-stage-03',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Stage 03 · Supply Text, Highlights & Photograph',
    description:
      'Feature photograph, title, description, and bullet highlights (pipe-separated in Badge Text) for Stage 03 (Supply) on the Our Process page.',
    defaultUrl: SITE_IMAGES.supplyBales,
    defaultAlt:
      'Stacked compressed bales of natural coconut coir fibre ready for commercial supply',
    defaultKicker: 'Stage 03',
    defaultTitle: 'Supply',
    defaultSubtitle:
      'Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements. Every order begins with a straightforward conversation. We confirm current stock and seasonal collection capacity, provide transparent quotation details, and coordinate practical supply arrangements.',
    defaultCtaLabel: 'Request Supply Quote',
    defaultBadgeText:
      'Clear quotations reflecting current availability and volumes | Direct coordination via email or WhatsApp with our team | Dependable scheduling suited to commercial business buyers',
  },
  {
    slotId: 'process-cta-banner',
    page: 'process',
    pageLabel: 'Our Process Page',
    sectionLabel: 'Process Page · Hero Header & Bottom Contact CTA Banner',
    description:
      'Controls the Our Process page top header text (Badge Text) plus the bottom CTA banner background photograph and text.',
    defaultUrl: SITE_IMAGES.preparationYard,
    defaultAlt: 'Sri Lankan coconut husks and natural agricultural landscape',
    defaultKicker: 'How We Work',
    defaultTitle: 'From Local Harvest to | Commercial | Supply',
    defaultSubtitle:
      'Our three-stage workflow focuses on dependable local collection, careful material preparation, and straightforward quotation-based supply.',
    defaultCtaLabel: 'Request a Quote',
    defaultBadgeText:
      'Ready to Discuss Your Material Requirements? | Contact us with your target product, volume, and schedule for a clear commercial quotation.',
  },
  {
    slotId: 'contact-sidebar-photo',
    page: 'contact',
    pageLabel: 'Contact Page',
    sectionLabel: 'Contact Page · Header Text, Left Feature Photo & Badge',
    description:
      'Controls the Contact page headline, subtitle, left column feature photograph, and floating badge text.',
    defaultUrl: SITE_IMAGES.heroHusks,
    defaultAlt:
      'Freshly collected Sri Lankan coconut husks at an outdoor agricultural collection site',
    defaultKicker: 'Contact & Quotations',
    defaultTitle: 'Let’s Discuss Your | Supply | Needs',
    defaultSubtitle:
      'Send us your inquiry for coconut husks, coconut coir fibre, or coconut husk chips. We respond directly with current availability and quotation details.',
    defaultCtaLabel: 'Submit Quotation Inquiry',
    defaultBadgeText: 'Sri Lanka | Direct Commercial Supply & Quotations',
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
