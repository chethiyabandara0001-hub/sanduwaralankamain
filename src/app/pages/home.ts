import {DatePipe} from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {
  PROCESS_STEPS,
  SUSTAINABILITY_SEQUENCE,
  WHY_CHOOSE_US,
} from '../data/catalog';
import {
  formatSupplyScopeLabel,
  getAvailabilityMeta,
  MaterialAvailabilityStatus,
  SupplyUpdateScope,
} from '../utils/admin';
import {FirebaseClient} from '../services/firebase';
import {OrganicPhoto} from '../components/organic-photo';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {LineIcon} from '../components/line-icon';
import {GsapMotion} from '../services/gsap-motion';

@Component({
  selector: 'app-home-page',
  imports: [DatePipe, RouterLink, MatIconModule, OrganicPhoto, ContactCtaBanner, LineIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Asymmetrical Split-Screen Hero -->
    <section
      aria-labelledby="hero-headline"
      class="hero-atmosphere relative w-full overflow-hidden"
    >
      <div class="mx-auto max-w-[1440px]">
        <div class="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <!-- Left Editorial Column -->
          <div
            class="flex flex-col justify-center px-6 pb-10 pt-12 sm:px-10 lg:col-span-6 lg:py-20 lg:pl-16 lg:pr-12 xl:pl-24"
          >
            <div data-gsap="hero-item" class="flex items-center gap-3">
              <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
                Sri Lankan Coconut Raw Materials
              </span>
              <span class="h-px w-12 bg-[#16864A]/45" aria-hidden="true"></span>
            </div>

            <h1
              id="hero-headline"
              data-gsap="hero-item"
              class="mt-5 max-w-xl text-[clamp(2.35rem,4.1vw,3.75rem)] font-extrabold leading-[1.08] tracking-[-0.028em] text-[#102C3F]"
            >
              From Coconut Husks to
              <span class="text-[#16864A]">Valuable Natural Materials.</span>
            </h1>

            <p data-gsap="hero-item" class="mt-6 max-w-lg text-base leading-relaxed text-[#29526D] sm:text-[17px]">
              We collect and process coconut husks from Sri Lanka’s coconut-growing regions,
              supplying quality coconut coir fibre, husks, and husk chips to businesses across the
              island and beyond.
            </p>

            <div data-gsap="hero-item" class="mt-9 flex flex-wrap items-center gap-4">
              <a
                routerLink="/contact"
                class="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#16864A] px-7 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] whitespace-nowrap"
              >
                <span>Request a Quotation</span>
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">arrow_forward</mat-icon>
              </a>

              <a
                routerLink="/products"
                class="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#102C3F]/25 bg-white/80 px-7 py-3 text-[15px] font-semibold text-[#102C3F] transition-colors duration-200 hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
              >
                <span>Explore Our Products</span>
              </a>
            </div>
          </div>

          <!-- Right Organic Masked Agricultural Photography -->
          <div class="relative px-6 pb-12 lg:col-span-6 lg:px-0 lg:pb-0">
            <div data-gsap="hero-media" class="relative h-[320px] sm:h-[420px] lg:h-full lg:min-h-[580px]">
              <div
                class="pointer-events-none absolute -left-6 bottom-6 hidden h-4/5 w-4/5 rounded-[45%_0_0_55%/55%_0_0_45%] bg-[#EAF4E9] lg:block"
                aria-hidden="true"
              ></div>
              <app-organic-photo
                [src]="siteImages()['home-hero'].imageUrl"
                [alt]="siteImages()['home-hero'].imageAlt"
                containerClass="organic-hero-mask h-full w-full"
                imageClass="hover:scale-[1.02]"
                [eager]="true"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Horizontal Trust Strip -->
      <div class="w-full border-y border-[#102C3F]/8 bg-white">
        <div class="mx-auto max-w-7xl px-6 py-7 lg:px-10">
          <ul
            data-gsap="stagger-group"
            class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#102C3F]/10"
          >
            @for (pillar of whyChooseUs; track pillar.id) {
              <li data-gsap="stagger-item" class="flex items-center gap-3.5 lg:justify-center lg:px-6">
                <app-line-icon [name]="pillar.id" [size]="26" />
                <span class="text-[15px] font-semibold text-[#102C3F]">
                  {{ pillar.shortLabel }}
                </span>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>

    <!-- 2. Our Materials Section (Live Firestore Catalog & Uploaded Images) -->
    <section aria-labelledby="materials-heading" class="w-full bg-white py-20 lg:py-28">
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div data-gsap="reveal" class="mx-auto max-w-2xl text-center">
          <div class="inline-flex items-center gap-3">
            <span class="h-px w-8 bg-[#16864A]/45" aria-hidden="true"></span>
            <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
              Our Materials
            </span>
            <span class="h-px w-8 bg-[#16864A]/45" aria-hidden="true"></span>
          </div>

          <h2
            id="materials-heading"
            class="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl lg:text-[2.75rem]"
          >
            Natural Materials. Multiple Possibilities.
          </h2>

          <p class="mt-4 text-base leading-relaxed text-[#29526D] sm:text-lg">
            Discover coconut-based raw materials collected and supplied for businesses across Sri
            Lanka and beyond.
          </p>
        </div>

        @if (featuredMaterial(); as primary) {
          <!-- Featured Primary Material: Full Asymmetric Horizontal Feature -->
          <article
            class="mt-16 grid grid-cols-1 items-center gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-16"
          >
            <div data-gsap="photo" class="lg:col-span-7">
              <div class="relative">
                <div
                  class="pointer-events-none absolute -bottom-4 -left-4 hidden h-full w-full rounded-[5.5rem_2.25rem_6.5rem_2.25rem] bg-[#EAF4E9] lg:block"
                  aria-hidden="true"
                ></div>
                <app-organic-photo
                  [src]="primary.image"
                  [alt]="primary.imageAlt"
                  containerClass="organic-shape-husks relative aspect-[16/10] w-full"
                  imageClass="hover:scale-[1.03]"
                />
              </div>
            </div>

            <div data-gsap="reveal" class="lg:col-span-5">
              <span class="font-[var(--font-display)] text-sm font-bold tracking-[0.12em] text-[#16864A] tabular-nums">
                {{ primary.index }}
                @if (primary.publishedRecord; as pub) {
                  · {{ availabilityLabel(pub.availability) }}
                }
              </span>
              <h3 class="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#102C3F] sm:text-3xl">
                {{ primary.name }}
              </h3>
              <p class="mt-4 text-base leading-relaxed text-[#29526D]">
                {{ primary.shortDescription }}
              </p>
              <div class="mt-6">
                <a
                  routerLink="/products"
                  [fragment]="primary.slug"
                  class="group inline-flex min-h-[40px] items-center gap-2 text-[15px] font-semibold text-[#16864A] transition-colors hover:text-[#116D3B]"
                >
                  <span>Learn More</span>
                  <mat-icon
                    class="!h-[18px] !w-[18px] !text-[18px] transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </mat-icon>
                </a>
              </div>
            </div>
          </article>
        }

        <!-- Remaining Catalog Materials: Staggered Asymmetric Editorial Spread -->
        @if (secondaryMaterials().length > 0) {
          <div
            class="mt-20 grid grid-cols-1 items-start gap-16 lg:mt-28 lg:grid-cols-12 lg:gap-14"
          >
            @for (item of secondaryMaterials(); track item.slug; let idx = $index) {
              <article
                [class]="
                  idx % 2 === 0
                    ? 'lg:col-span-7'
                    : 'lg:col-span-5 lg:mt-20'
                "
              >
                <div data-gsap="photo" class="relative">
                  <div
                    class="pointer-events-none absolute hidden h-full w-full lg:block"
                    [class]="
                      idx % 2 === 0
                        ? '-bottom-3 -right-3 rounded-[2.25rem_6rem_2.75rem_5.5rem] bg-[#DDF3FA]/75'
                        : '-bottom-3 -left-3 rounded-[5rem_2.5rem_2.5rem_6rem] bg-[#EAF4E9]'
                    "
                    aria-hidden="true"
                  ></div>
                  <app-organic-photo
                    [src]="item.image"
                    [alt]="item.imageAlt"
                    [containerClass]="
                      (idx % 2 === 0 ? 'organic-shape-fibre' : 'organic-shape-chips') +
                      ' relative aspect-[4/3] w-full'
                    "
                    imageClass="hover:scale-[1.03]"
                  />
                </div>

                <div data-gsap="reveal" class="mt-8 max-w-lg">
                  <span class="font-[var(--font-display)] text-sm font-bold tracking-[0.12em] text-[#16864A] tabular-nums">
                    {{ item.index }}
                    @if (item.publishedRecord; as pub) {
                      · {{ availabilityLabel(pub.availability) }}
                    }
                  </span>
                  <h3 class="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#102C3F] sm:text-3xl">
                    {{ item.name }}
                  </h3>
                  <p class="mt-3 text-base leading-relaxed text-[#29526D]">
                    {{ item.shortDescription }}
                  </p>
                  <div class="mt-5">
                    <a
                      routerLink="/products"
                      [fragment]="item.slug"
                      class="group inline-flex min-h-[40px] items-center gap-2 text-[15px] font-semibold text-[#16864A] transition-colors hover:text-[#116D3B]"
                    >
                      <span>Learn More</span>
                      <mat-icon
                        class="!h-[18px] !w-[18px] !text-[18px] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </mat-icon>
                    </a>
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </div>
    </section>

    <!-- 3. Why Choose Us Section (Full-Width Pale Sky-Blue Open Columns) -->
    <section aria-labelledby="why-choose-heading" class="relative w-full">
      <div class="w-full overflow-hidden leading-none text-[#DDF3FA]" aria-hidden="true">
        <svg viewBox="0 0 1440 56" fill="none" preserveAspectRatio="none" class="h-10 w-full sm:h-14">
          <path
            d="M0 56H1440V22C1180 54 960 0 680 18C400 36 180 4 0 28V56Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div class="sky-band-gradient w-full py-16 lg:py-24">
        <div class="mx-auto max-w-7xl px-6 lg:px-10">
          <div data-gsap="reveal" class="mx-auto max-w-2xl text-center">
            <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
              Why Choose Us
            </span>
            <h2
              id="why-choose-heading"
              class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl lg:text-[2.65rem]"
            >
              Rooted in Nature. Built on Reliability.
            </h2>
            <p class="mt-4 text-base leading-relaxed text-[#29526D] sm:text-lg">
              We connect Sri Lanka’s coconut-growing regions with businesses that depend on quality
              natural raw materials.
            </p>
          </div>

          <div
            data-gsap="stagger-group"
            class="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#102C3F]/12"
          >
            @for (item of whyChooseUs; track item.id) {
              <div data-gsap="stagger-item" class="flex flex-col items-start lg:px-8 first:lg:pl-0 last:lg:pr-0">
                <app-line-icon [name]="item.id" [size]="34" />
                <h3 class="mt-5 text-lg font-bold text-[#102C3F]">
                  {{ item.title }}
                </h3>
                <p class="mt-2.5 text-[15px] leading-relaxed text-[#29526D]">
                  {{ item.description }}
                </p>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="w-full overflow-hidden leading-none text-[#F4FBFE]" aria-hidden="true">
        <svg viewBox="0 0 1440 56" fill="none" preserveAspectRatio="none" class="h-10 w-full sm:h-14">
          <path
            d="M0 0H1440V28C1220 4 980 48 690 26C420 6 200 44 0 18V0Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>

    <!-- 4. Our Process Section (Horizontal 3-Step Flow + Documentary Photography) -->
    <section aria-labelledby="process-heading" class="w-full bg-white py-20 lg:py-28">
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div data-gsap="reveal" class="mx-auto max-w-2xl text-center">
          <div class="inline-flex items-center gap-3">
            <span class="h-px w-8 bg-[#16864A]/45" aria-hidden="true"></span>
            <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
              Our Process
            </span>
            <span class="h-px w-8 bg-[#16864A]/45" aria-hidden="true"></span>
          </div>
          <h2
            id="process-heading"
            class="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl lg:text-[2.65rem]"
          >
            From Coconut Plantation to Your Business.
          </h2>
        </div>

        <ol
          data-gsap="stagger-group"
          class="relative mt-16 grid grid-cols-1 gap-12 border-l-2 border-[#DDF3FA] pl-7 lg:mt-20 lg:grid-cols-3 lg:gap-12 lg:border-l-0 lg:pl-0"
        >
          @for (step of homeProcessSteps(); track step.stepNumber; let isLast = $last) {
            <li data-gsap="stagger-item" class="relative flex flex-col">
              <span
                class="absolute -left-[35px] top-3 h-3.5 w-3.5 rounded-full border-2 border-[#16864A] bg-white lg:hidden"
                aria-hidden="true"
              ></span>

              <div class="flex items-center gap-4">
                <span
                  class="font-[var(--font-display)] text-5xl font-extrabold leading-none tracking-[-0.03em] text-[#BEE6F4] tabular-nums sm:text-6xl"
                >
                  {{ step.stepNumber }}
                </span>
                @if (!isLast) {
                  <span
                    class="hidden h-[2px] flex-1 bg-gradient-to-r from-[#BEE6F4] via-[#16864A]/35 to-[#BEE6F4] lg:block"
                    aria-hidden="true"
                  ></span>
                  <mat-icon
                    class="hidden !h-5 !w-5 !text-[20px] !text-[#16864A] lg:inline-flex"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </mat-icon>
                } @else {
                  <span
                    class="hidden h-[2px] flex-1 bg-gradient-to-r from-[#BEE6F4] to-transparent lg:block"
                    aria-hidden="true"
                  ></span>
                }
              </div>

              <h3 class="mt-5 text-2xl font-bold text-[#102C3F]">
                {{ step.title }}
              </h3>
              <p class="mt-2.5 text-[15px] leading-relaxed text-[#29526D]">
                {{ step.summary }}
              </p>

              <div class="mt-7">
                <app-organic-photo
                  [src]="step.image"
                  [alt]="step.imageAlt"
                  [objectPosition]="step.imageObjectPosition ?? 'center center'"
                  containerClass="organic-shape-process aspect-[16/10] w-full"
                  imageClass="hover:scale-[1.03]"
                />
              </div>
            </li>
          }
        </ol>

        <div class="mt-14 text-center">
          <a
            routerLink="/process"
            class="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[#16864A] transition-colors hover:text-[#116D3B]"
          >
            <span>Explore Our Supply Process in Detail</span>
            <mat-icon
              class="!h-[18px] !w-[18px] !text-[18px] transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            >
              arrow_forward
            </mat-icon>
          </a>
        </div>
      </div>
    </section>

    <!-- 5. Sustainability Section (Full-Width Soft Green & Sky-Blue Visual Band) -->
    <section
      aria-labelledby="sustainability-heading"
      class="sustainability-band-gradient w-full overflow-hidden py-20 lg:py-28"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-gsap="photo" class="lg:col-span-5">
            <app-organic-photo
              [src]="siteImages()['home-sustainability-main'].imageUrl"
              [alt]="siteImages()['home-sustainability-main'].imageAlt"
              containerClass="organic-shape-husks aspect-[4/3] w-full"
              imageClass="hover:scale-[1.02]"
            />
          </div>

          <div data-gsap="reveal" class="lg:col-span-7">
            <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
              Resource Utilization
            </span>
            <h2
              id="sustainability-heading"
              class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl lg:text-[2.6rem]"
            >
              Making More of Nature’s Resources.
            </h2>
            <p class="mt-4 max-w-2xl text-base leading-relaxed text-[#29526D] sm:text-[17px]">
              Coconut husks and coir are valuable natural materials. Through responsible collection
              and appropriate processing, these resources can support agricultural, horticultural,
              and industrial applications.
            </p>

            <div
              class="mt-10 grid grid-cols-1 gap-6 border-t border-[#102C3F]/10 pt-8 sm:grid-cols-3 sm:gap-4"
            >
              @for (stage of homeSustainabilitySequence(); track stage.step; let isLast = $last) {
                <div class="relative flex items-start gap-4 sm:flex-col sm:gap-3">
                  <div class="flex items-center gap-3 sm:w-full">
                    <div
                      class="h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-white"
                    >
                      <img
                        [src]="stage.image"
                        [alt]="stage.imageAlt"
                        referrerpolicy="no-referrer"
                        loading="lazy"
                        class="h-full w-full object-cover"
                      />
                    </div>
                    @if (!isLast) {
                      <span
                        class="hidden h-px flex-1 bg-[#16864A]/35 sm:block"
                        aria-hidden="true"
                      ></span>
                      <mat-icon
                        class="hidden !h-5 !w-5 !text-[20px] !text-[#16864A] sm:inline-flex"
                        aria-hidden="true"
                      >
                        chevron_right
                      </mat-icon>
                    }
                  </div>
                  <div>
                    <h3 class="text-[15px] font-bold text-[#102C3F]">
                      {{ stage.label }}
                    </h3>
                    <p class="mt-1 text-sm leading-snug text-[#29526D]">
                      {{ stage.caption }}
                    </p>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5b. Live Admin-Published Supply Notices & Uploaded Images (Synced from Firestore) -->
    @if (latestUpdates().length > 0) {
      <section
        aria-labelledby="home-supply-updates-heading"
        class="w-full border-t border-[#102C3F]/8 bg-white py-16 lg:py-20"
      >
        <div class="mx-auto max-w-7xl px-6 lg:px-10">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
                Supply Updates
              </span>
              <h2
                id="home-supply-updates-heading"
                class="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-[#102C3F] sm:text-3xl"
              >
                Current Commercial Supply Notices.
              </h2>
            </div>
            <a
              routerLink="/products"
              class="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#16864A] transition-colors hover:text-[#116D3B]"
            >
              <span>View Materials & Availability</span>
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
            </a>
          </div>

          <div class="mt-10 grid grid-cols-1 gap-8 border-t border-[#102C3F]/10 pt-8 md:grid-cols-3">
            @for (notice of latestUpdates(); track notice.id) {
              <article class="flex flex-col border-l-2 border-[#16864A]/45 pl-5">
                @if (notice.imageUrl) {
                  <div class="mb-4 overflow-hidden rounded-2xl aspect-[16/10] bg-[#EAF4E9]">
                    <img
                      [src]="notice.imageUrl"
                      [alt]="notice.imageAlt || notice.title"
                      referrerpolicy="no-referrer"
                      loading="lazy"
                      class="h-full w-full object-cover"
                    />
                  </div>
                }
                <p class="text-xs font-bold tracking-[0.08em] text-[#16864A] uppercase">
                  {{ scopeLabel(notice.materialSlug) }}
                </p>
                <h3 class="mt-2 text-lg font-bold text-[#102C3F]">{{ notice.title }}</h3>
                <p class="mt-2 text-sm leading-relaxed text-[#29526D]">{{ notice.summary }}</p>
                <p class="mt-3 text-xs text-[#4A687C] tabular-nums">
                  {{ notice.updatedAtIso | date: 'MMM d, y' }}
                </p>
              </article>
            }
          </div>
        </div>
      </section>
    }

    <!-- 6. Full-Width Contact CTA Banner -->
    <app-contact-cta-banner
      [backgroundImage]="siteImages()['home-cta-banner'].imageUrl"
      [backgroundAlt]="siteImages()['home-cta-banner'].imageAlt"
    />
  `,
})
export class HomePage {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);
  private readonly firebase = inject(FirebaseClient);

  protected readonly whyChooseUs = WHY_CHOOSE_US;
  protected readonly siteImages = this.firebase.liveSiteImages;
  protected readonly liveMaterials = this.firebase.liveCatalogMaterials;

  protected readonly featuredMaterial = computed(() => this.liveMaterials()[0] ?? null);

  protected readonly secondaryMaterials = computed(() => this.liveMaterials().slice(1));

  protected readonly homeProcessSteps = computed(() => {
    const imgs = this.siteImages();
    const slotIds = ['home-process-01', 'home-process-02', 'home-process-03'] as const;
    return PROCESS_STEPS.map((step, index) => {
      const slot = imgs[slotIds[index]];
      return {
        ...step,
        image: slot?.imageUrl || step.image,
        imageAlt: slot?.imageAlt || step.imageAlt,
      };
    });
  });

  protected readonly homeSustainabilitySequence = computed(() => {
    const imgs = this.siteImages();
    const slotIds = [
      'home-sustainability-step-01',
      'home-sustainability-step-02',
      'home-sustainability-step-03',
    ] as const;
    return SUSTAINABILITY_SEQUENCE.map((stage, index) => {
      const slot = imgs[slotIds[index]];
      return {
        ...stage,
        image: slot?.imageUrl || stage.image,
        imageAlt: slot?.imageAlt || stage.imageAlt,
      };
    });
  });

  protected readonly latestUpdates = computed(() => this.firebase.publishedUpdates().slice(0, 3));

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }

  protected availabilityLabel(status: MaterialAvailabilityStatus): string {
    return getAvailabilityMeta(status).shortLabel;
  }

  protected scopeLabel(scope: SupplyUpdateScope): string {
    return formatSupplyScopeLabel(scope, this.liveMaterials());
  }
}
