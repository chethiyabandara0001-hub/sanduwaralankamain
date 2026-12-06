import {DatePipe} from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {WHY_CHOOSE_US} from '../data/catalog';
import {
  formatSupplyScopeLabel,
  getAvailabilityMeta,
  MaterialAvailabilityStatus,
  splitPipeList,
  splitPipeParts,
  SupplyUpdateScope,
} from '../utils/admin';
import {FirebaseClient} from '../services/firebase';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {GsapMotion} from '../services/gsap-motion';

interface PartnerFeedbackItem {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

@Component({
  selector: 'app-home-page',
  imports: [DatePipe, RouterLink, MatIconModule, ContactCtaBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Full-Bleed Split-Blend Hero Section (Matching Mockup Section 1) -->
    <section
      aria-labelledby="hero-headline"
      class="relative w-full overflow-hidden bg-[#FAF9F5]"
    >
      <!-- Right-Side Full-Bleed Hero Image (Full-Screen Underneath Transparent Header on Mobile, Split-Blend on Desktop) -->
      <div class="relative w-full min-h-svh md:min-h-[640px] lg:min-h-[645px]">
        <div
          data-gsap="hero-media"
          class="absolute inset-y-0 right-0 left-0 w-full overflow-hidden lg:left-auto lg:w-[64%] xl:w-[62%]"
        >
          <img
            #heroSlideImgEl
            [src]="activeHeroSlide().imageUrl"
            [alt]="activeHeroSlide().imageAlt"
            referrerpolicy="no-referrer"
            fetchpriority="high"
            class="h-full w-full object-cover object-center"
          />
          <!-- Mobile Subtle Dark Botanical Gradient Scrim (Keeps Hero Image Rich & Header White Text Crisp) -->
          <div
            class="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B160E]/72 via-[#0B160E]/36 to-[#0B160E]/15 lg:hidden"
            aria-hidden="true"
          ></div>
          <!-- Clean Left-Edge Fade & Subtle Bottom Rim Only (No Smoky Haze) -->
          <div
            class="pointer-events-none absolute inset-y-0 left-0 hidden w-[32%] bg-gradient-to-r from-[#FAF9F5] via-[#FAF9F5]/80 to-transparent lg:block"
            aria-hidden="true"
          ></div>
          <div
            class="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#FAF9F5] to-transparent lg:h-10"
            aria-hidden="true"
          ></div>
        </div>

        <!-- Subtle Botanical Leaf Motif Accent -->
        <svg
          data-gsap="float"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
          class="pointer-events-none absolute left-[34%] top-12 hidden h-28 w-28 text-[#1E5E2F]/12 lg:block"
        >
          <path
            d="M98 18C52 18 20 50 20 98C68 98 98 66 98 18Z"
            fill="currentColor"
          />
          <path
            d="M22 96C46 72 68 50 96 20"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
          />
        </svg>

        <!-- Hero Content Container -->
        <div
          class="relative z-10 mx-auto flex min-h-svh w-full max-w-[1560px] flex-col justify-between px-5 pt-[96px] pb-14 sm:px-8 sm:pt-[108px] sm:pb-16 md:min-h-[640px] md:pt-12 lg:min-h-[645px] lg:px-12 lg:pt-16 lg:pb-24 xl:px-16"
        >
          <div class="max-w-xl pt-1 text-left lg:max-w-[540px] lg:pt-8 xl:max-w-xl">
            <h1
              id="hero-headline"
              data-gsap="hero-item"
              class="font-[var(--font-display)] text-[clamp(2.05rem,6.2vw,3.85rem)] font-bold leading-[1.08] tracking-[-0.02em] !text-white drop-shadow-xs lg:!text-[#1A241B] lg:drop-shadow-none"
            >
              {{ heroTitleParts()[0] }}
              <span class="block">
                {{ heroTitleParts()[1] }}
                <span class="italic font-semibold !text-[#A8ECC0] lg:!text-[#1E5E2F]">
                  {{ siteImages()['home-hero'].kicker }}
                </span>
                {{ heroTitleParts()[2] }}
              </span>
            </h1>

            <p
              data-gsap="hero-item"
              class="mt-4 max-w-md text-[15px] font-medium leading-relaxed text-white/95 drop-shadow-xs sm:mt-5 sm:text-base lg:text-[#3E4C40] lg:drop-shadow-none"
            >
              {{ siteImages()['home-hero'].subtitle }}
            </p>

            <!-- Hero CTAs: Primary Pill + Circular Play/Arrow Secondary Action -->
            <div
              data-gsap="hero-item"
              class="mt-6 flex flex-col items-stretch gap-3.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5"
            >
              <a
                routerLink="/products"
                class="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-[#1E5E2F] px-7 py-3 text-xs font-semibold text-white shadow-sm ring-1 ring-white/25 transition-colors duration-200 hover:bg-[#154922] whitespace-nowrap sm:justify-start lg:shadow-xs lg:ring-0"
              >
                <span>{{ heroCtaParts()[0] }}</span>
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </a>

              <a
                routerLink="/process"
                class="group inline-flex min-h-[46px] items-center justify-center gap-2.5 text-xs font-bold text-white drop-shadow-xs transition-colors hover:text-[#A8ECC0] whitespace-nowrap sm:justify-start lg:text-[#1A241B] lg:drop-shadow-none lg:hover:text-[#1E5E2F]"
              >
                <span
                  class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1E5E2F]/45 bg-white/95 text-[#1E5E2F] transition-colors group-hover:bg-[#1E5E2F] group-hover:text-white"
                >
                  <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                    play_arrow
                  </mat-icon>
                </span>
                <span>{{ heroCtaParts()[1] }}</span>
              </a>
            </div>
          </div>

          <!-- Bottom Row Inside Hero: 3 Trust Badges on Left + Slide Arrows on Right -->
          <div
            data-gsap="hero-item"
            class="mt-8 flex flex-col gap-5 pt-4 sm:mt-12 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-6 sm:pt-6 lg:mt-16"
          >
            <div
              class="grid grid-cols-1 gap-3.5 rounded-2xl border border-[#1A241B]/8 bg-white px-4 py-4 shadow-sm sm:flex sm:flex-wrap sm:items-center sm:gap-0 sm:divide-x sm:divide-[#1A241B]/15 sm:px-6 sm:py-3"
            >
              <div class="flex items-center gap-2.5 sm:pr-6">
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !text-[#1E5E2F] shrink-0" aria-hidden="true">
                  eco
                </mat-icon>
                <span class="text-xs font-bold leading-tight text-[#1A241B] sm:max-w-[130px]">
                  {{ heroTrustBadges()[0] }}
                </span>
              </div>

              <div class="flex items-center gap-2.5 sm:px-6">
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !text-[#1E5E2F] shrink-0" aria-hidden="true">
                  verified_user
                </mat-icon>
                <span class="text-xs font-bold leading-tight text-[#1A241B] sm:max-w-[130px]">
                  {{ heroTrustBadges()[1] }}
                </span>
              </div>

              <div class="flex items-center gap-2.5 sm:pl-6">
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !text-[#1E5E2F] shrink-0" aria-hidden="true">
                  local_shipping
                </mat-icon>
                <span class="text-xs font-bold leading-tight text-[#1A241B] sm:max-w-[130px]">
                  {{ heroTrustBadges()[2] }}
                </span>
              </div>
            </div>

            <!-- Functional Hero Image Switcher Arrows (Bottom Right) -->
            <div class="flex items-center justify-end gap-2.5 sm:justify-start">
              <button
                type="button"
                (click)="prevHeroSlide()"
                aria-label="Previous hero photograph"
                class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1A241B]/20 bg-white/90 text-[#1A241B] shadow-xs backdrop-blur-xs transition-colors hover:border-[#1E5E2F] hover:bg-[#1E5E2F] hover:text-white"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">
                  arrow_back
                </mat-icon>
              </button>
              <button
                type="button"
                (click)="nextHeroSlide()"
                aria-label="Next hero photograph"
                class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1A241B]/20 bg-white/90 text-[#1A241B] shadow-xs backdrop-blur-xs transition-colors hover:border-[#1E5E2F] hover:bg-[#1E5E2F] hover:text-white"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Rounded Sage-Cream 4-Pillar Strip (Taller & Overlapping Hero Bottom Edge) -->
    <section aria-label="Core supply strengths" class="relative z-20 w-full bg-transparent pb-10 sm:pb-12 lg:pb-16">
      <div class="mx-auto w-full max-w-[1560px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div
          data-gsap="stagger-group"
          class="-mt-6 grid min-h-[152px] grid-cols-1 items-center gap-0 divide-y divide-[#1A241B]/10 rounded-3xl border border-white/85 bg-[#F1F4EC] px-5 py-4 shadow-lg sm:-mt-10 sm:grid-cols-2 sm:gap-7 sm:divide-y-0 sm:px-7 sm:py-10 lg:-mt-12 lg:min-h-[178px] lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#1A241B]/12 lg:px-6 lg:py-12"
        >
          @for (pillar of featureStripItems(); track $index) {
            <div
              data-gsap="stagger-item"
              class="flex items-center gap-4 py-4 first:pt-2 last:pb-2 sm:py-0 lg:px-6"
            >
              <span
                class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E1EAD8] text-[#1E5E2F] sm:h-14 sm:w-14"
              >
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !leading-[22px] sm:!h-[24px] sm:!w-[24px] sm:!text-[24px] sm:!leading-[24px]" aria-hidden="true">
                  {{ pillar.icon }}
                </mat-icon>
              </span>
              <div>
                <h2 class="font-[var(--font-display)] text-base font-bold text-[#1A241B] sm:text-lg">
                  {{ pillar.title }}
                </h2>
                <p class="mt-1 text-xs leading-relaxed text-[#4A554B] sm:mt-1.5 sm:text-[13px]">
                  {{ pillar.subtitle }}
                </p>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- 3. "Our Products — Discover Our Premium Range" Portrait Card Showcase (Matching Mockup Section 3) -->
    @let productsSection = siteImages()['home-products-intro'];
    <section
      aria-labelledby="materials-heading"
      class="relative w-full overflow-hidden py-10 sm:py-12 lg:py-20"
      [class]="productsSection.imageUrl ? 'bg-[#0B160E]' : 'bg-[#FAF9F5]'"
    >
      @if (productsSection.imageUrl) {
        <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            [src]="productsSection.imageUrl"
            [alt]="productsSection.imageAlt || productsSection.title"
            referrerpolicy="no-referrer"
            class="h-full w-full object-cover object-center"
          />
          <div
            class="absolute inset-0 bg-gradient-to-r from-[#0B160E]/82 via-[#0B160E]/58 to-[#0B160E]/36"
          ></div>
        </div>
      }

      <div class="relative z-10 mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-8">
          <!-- Left Editorial Intro Column -->
          <div data-gsap="reveal" class="lg:col-span-4 lg:pr-4">
            <div class="flex items-center gap-2.5">
              <span
                class="h-[2px] w-6"
                [class]="productsSection.imageUrl ? 'bg-[#A8ECC0]' : 'bg-[#1E5E2F]'"
                aria-hidden="true"
              ></span>
              <span
                class="text-xs font-bold tracking-[0.04em]"
                [class]="productsSection.imageUrl ? 'text-[#A8ECC0]' : 'text-[#1E5E2F]'"
              >
                {{ productsSection.kicker }}
              </span>
            </div>

            <h2
              id="materials-heading"
              class="mt-3 font-[var(--font-display)] text-3xl font-bold leading-[1.15] tracking-[-0.02em] sm:text-4xl"
              [class]="productsSection.imageUrl ? '!text-white' : 'text-[#1A241B]'"
            >
              {{ productsSection.title }}
            </h2>

            <p
              class="mt-4 text-sm leading-relaxed sm:text-[15px]"
              [class]="productsSection.imageUrl ? 'text-white/90' : 'text-[#4A554B]'"
            >
              {{ productsSection.subtitle }}
            </p>

            <div class="mt-6 sm:mt-7">
              <a
                routerLink="/products"
                class="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1E5E2F] px-6 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#154922] whitespace-nowrap"
                [class]="productsSection.imageUrl ? 'ring-1 ring-white/25' : ''"
              >
                <span>{{ productsSection.ctaLabel }}</span>
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </a>
            </div>
          </div>

          <!-- Right Portrait Cards Grid (2x2 on Mobile, Middle Two Popped Out on Desktop) -->
          <div
            data-gsap="stagger-group"
            class="grid grid-cols-2 items-center gap-3.5 py-2 sm:gap-5 sm:py-4 lg:col-span-8 lg:grid-cols-4"
          >
            @for (card of productRangeCards(); track card.slug; let slotIdx = $index) {
              <div
                [class]="
                  slotIdx === 1 || slotIdx === 2
                    ? 'relative z-10 lg:-translate-y-5 lg:scale-[1.06]'
                    : 'relative z-0 lg:translate-y-2 lg:scale-[0.95] lg:opacity-90'
                "
              >
                <a
                  data-gsap="stagger-item"
                  [attr.data-gsap-hover]="'true'"
                  [routerLink]="card.route"
                  [fragment]="card.fragment"
                  class="group relative block aspect-[3/4.1] w-full overflow-hidden rounded-2xl bg-[#1A241B] focus-visible:ring-2 focus-visible:ring-[#1E5E2F]"
                  [class]="
                    slotIdx === 1 || slotIdx === 2
                      ? productsSection.imageUrl
                        ? 'shadow-xl ring-2 ring-[#A8ECC0]/60'
                        : 'shadow-xl ring-2 ring-[#1E5E2F]/40'
                      : productsSection.imageUrl
                        ? 'shadow-md ring-1 ring-white/20'
                        : 'shadow-sm'
                  "
                >
                  <img
                    [src]="card.image"
                    [alt]="card.imageAlt"
                    referrerpolicy="no-referrer"
                    class="h-full w-full object-cover object-center"
                  />
                  <!-- Compact Bottom-Only Scrim so Top 62% of Photo is 100% Bright & Clear -->
                  <div
                    class="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/80 via-black/35 to-transparent sm:h-[38%]"
                    aria-hidden="true"
                  ></div>

                  <div class="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-5">
                    @if (card.badge) {
                      <span class="block text-[10px] font-medium text-white/80 sm:text-[11px]">
                        {{ card.badge }}
                      </span>
                    }
                    <h3
                      class="mt-0.5 font-[var(--font-display)] text-sm font-bold leading-snug !text-white sm:text-lg"
                    >
                      {{ card.title }}
                    </h3>
                    <span
                      class="mt-1.5 inline-flex items-center text-white/90 transition-transform duration-200 group-hover:translate-x-1 sm:mt-2"
                    >
                      <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px] sm:!h-[18px] sm:!w-[18px] sm:!text-[18px] sm:!leading-[18px]" aria-hidden="true">
                        arrow_forward
                      </mat-icon>
                    </span>
                  </div>
                </a>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- 4. "Why Choose Sanduwara Lanka? — Nature's Best. Our Promise." 3-Column Feature (Matching Mockup Section 4) -->
    <section aria-labelledby="why-choose-heading" class="w-full bg-[#FAF9F5] py-12 sm:py-14 lg:py-22">
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="grid grid-cols-1 items-center gap-9 sm:gap-10 lg:grid-cols-12 lg:gap-10">
          <!-- Left Column: Rounded Photo + Overlapping "100% Eco-Friendly" Floating Card -->
          <div data-gsap="photo" class="relative pb-6 lg:col-span-5">
            <div class="overflow-hidden rounded-3xl bg-[#E5ECE0] shadow-sm">
              <img
                [src]="siteImages()['home-sustainability-main'].imageUrl"
                [alt]="siteImages()['home-sustainability-main'].imageAlt"
                referrerpolicy="no-referrer"
                class="aspect-[4/3] w-full object-cover object-center"
              />
            </div>

            <!-- Floating White "100% Eco-Friendly" Badge Card -->
            <div
              data-gsap="badge"
              class="absolute right-2 -bottom-2 flex items-center gap-3 rounded-2xl border border-[#1A241B]/8 bg-white px-4 py-3 shadow-md sm:right-6 sm:gap-3.5 sm:px-5 sm:py-3.5"
            >
              <span
                class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
              >
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !leading-[22px]" aria-hidden="true">
                  eco
                </mat-icon>
              </span>
              <div>
                <p class="font-[var(--font-display)] text-lg font-bold leading-none text-[#1A241B] tabular-nums sm:text-xl">
                  {{ whyChooseBadgeParts()[0] }}
                </p>
                <p class="mt-1 text-xs font-bold text-[#1A241B]">
                  {{ whyChooseBadgeParts()[1] }}
                </p>
              </div>
            </div>
          </div>

          <!-- Center Column: Editorial Promise + Checkmarks + About Us CTA -->
          <div data-gsap="reveal" class="lg:col-span-4 lg:pl-2">
            <div class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                {{ siteImages()['home-sustainability-main'].kicker }}
              </span>
            </div>

            <h2
              id="why-choose-heading"
              class="mt-3 font-[var(--font-display)] text-3xl font-bold leading-[1.15] tracking-[-0.02em] text-[#1A241B] sm:text-[2.15rem]"
            >
              {{ siteImages()['home-sustainability-main'].title }}
            </h2>

            <p class="mt-4 text-sm leading-relaxed text-[#4A554B] sm:text-[15px]">
              {{ siteImages()['home-sustainability-main'].subtitle }}
            </p>

            <ul class="mt-5 space-y-2.5 text-sm font-medium text-[#1A241B]">
              @for (bullet of whyChooseCheckmarks(); track bullet) {
                <li class="flex items-center gap-2.5">
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-[#1E5E2F] shrink-0" aria-hidden="true">
                    check_circle
                  </mat-icon>
                  <span>{{ bullet }}</span>
                </li>
              }
            </ul>

            <div class="mt-7">
              <a
                routerLink="/about"
                class="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#1E5E2F] px-6 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#154922] whitespace-nowrap"
              >
                <span>{{ siteImages()['home-sustainability-main'].ctaLabel }}</span>
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </a>
            </div>
          </div>

          <!-- Right Column: Highlights Stack (3-across on Tablet, Vertical on Phone/Desktop) -->
          <div
            data-gsap="stagger-group"
            class="grid grid-cols-1 gap-5 border-t border-[#1A241B]/10 pt-8 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-1 lg:gap-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
          >
            <div data-gsap="stagger-item" class="flex items-center gap-4">
              <span
                class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
              >
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !leading-[22px]" aria-hidden="true">
                  park
                </mat-icon>
              </span>
              <div>
                <p class="font-[var(--font-display)] text-xl font-bold text-[#1A241B] tabular-nums">
                  {{ liveMaterials().length }}+ Core
                </p>
                <p class="text-xs text-[#4A554B]">Coconut Raw Materials</p>
              </div>
            </div>

            <div data-gsap="stagger-item" class="flex items-center gap-4">
              <span
                class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
              >
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !leading-[22px]" aria-hidden="true">
                  groups
                </mat-icon>
              </span>
              <div>
                <p class="font-[var(--font-display)] text-xl font-bold text-[#1A241B]">
                  Direct B2B
                </p>
                <p class="text-xs text-[#4A554B]">Commercial Supply Partners</p>
              </div>
            </div>

            <div data-gsap="stagger-item" class="flex items-center gap-4">
              <span
                class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
              >
                <mat-icon class="!h-[22px] !w-[22px] !text-[22px] !leading-[22px]" aria-hidden="true">
                  location_on
                </mat-icon>
              </span>
              <div>
                <p class="font-[var(--font-display)] text-xl font-bold text-[#1A241B]">
                  Island-Wide
                </p>
                <p class="text-xs text-[#4A554B]">Sourcing & Coverage</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. "Our Process — Careful Preparation, Lasting Value" 4-Image Showcase Row (Matching Mockup Section 5) -->
    <section
      aria-labelledby="process-heading"
      class="w-full bg-gradient-to-br from-[#4BA3E3] via-[#3588CC] to-[#2871B5] py-12 text-white sm:py-14 lg:py-20"
    >
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-8">
          <!-- Left Editorial Column with White Outlined Pill Button -->
          <div data-gsap="reveal" class="lg:col-span-4 lg:pr-4">
            <div class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-white/85" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-white/95">
                {{ processSectionIntroParts()[0] }}
              </span>
            </div>

            <h2
              id="process-heading"
              class="mt-3 font-[var(--font-display)] text-3xl font-bold leading-[1.15] tracking-[-0.02em] !text-white sm:text-4xl"
            >
              {{ processSectionIntroParts()[1] }}
            </h2>

            <p class="mt-4 text-sm leading-relaxed text-white/90 sm:text-[15px]">
              {{ processSectionIntroParts()[2] }}
            </p>

            <div class="mt-6 sm:mt-7">
              <a
                routerLink="/process"
                class="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/80 bg-white/10 px-6 py-2.5 text-xs font-bold text-white transition-colors duration-200 hover:bg-white hover:text-[#2367A6] whitespace-nowrap"
              >
                <span>{{ siteImages()['home-process-01'].ctaLabel }}</span>
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </a>
            </div>
          </div>

          <!-- Right 2x2 Rounded Showcase Cards Grid (Connected to Live Firestore siteImages) -->
          <div
            data-gsap="stagger-group"
            class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:col-span-8 lg:grid-cols-2"
          >
            @for (card of processGalleryCards(); track card.slotId) {
              <a
                data-gsap="stagger-item"
                [attr.data-gsap-hover]="'true'"
                routerLink="/process"
                class="group relative aspect-[16/11] min-h-[205px] w-full overflow-hidden rounded-2xl bg-[#E5ECE0] shadow-sm sm:min-h-[265px] sm:rounded-3xl"
              >
                <img
                  [src]="card.image"
                  [alt]="card.imageAlt"
                  referrerpolicy="no-referrer"
                  class="h-full w-full object-cover object-center"
                />
                <div
                  class="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/78 via-black/30 to-transparent sm:h-[38%]"
                  aria-hidden="true"
                ></div>
                <div class="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                  <span class="text-xs font-semibold text-white/85 tabular-nums">
                    {{ card.stepLabel }}
                  </span>
                  <h3 class="mt-1 font-[var(--font-display)] text-lg font-bold !text-white sm:text-xl">
                    {{ card.title }}
                  </h3>
                </div>
              </a>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Sage-Cream Client Trust & Supply Feedback Container (Matching Mockup Section 6) -->
    <section aria-labelledby="feedback-heading" class="w-full bg-[#FAF9F5] pt-8 pb-12 sm:pt-10 sm:pb-16 lg:pb-24">
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div
          data-gsap="reveal"
          class="relative overflow-hidden rounded-3xl bg-[#F1F4EC] px-5 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12"
        >
          <div class="grid grid-cols-1 items-center gap-7 sm:gap-8 lg:grid-cols-12 lg:gap-10">
            <!-- Left Heading Column -->
            <div class="lg:col-span-5">
              <div class="flex items-center gap-2.5">
                <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
                <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                  {{ siteImages()['home-pillars-strip'].kicker }}
                </span>
              </div>
              <h2
                id="feedback-heading"
                class="mt-3 font-[var(--font-display)] text-2xl font-bold leading-[1.2] text-[#1A241B] sm:text-3xl"
              >
                {{ siteImages()['home-pillars-strip'].title }}
              </h2>
            </div>

            <!-- Right Quote + Partner Attribution + Interactive Prev/Next Arrows -->
            <div class="flex flex-col justify-between gap-6 sm:flex-row sm:items-center lg:col-span-7">
              <div #feedbackQuoteEl class="relative flex-1 pl-0 sm:pl-8">
                <span
                  aria-hidden="true"
                  class="pointer-events-none hidden font-[var(--font-display)] text-5xl font-bold leading-none text-[#1E5E2F]/25 sm:absolute sm:top-0 sm:left-0 sm:block"
                >
                  “
                </span>
                <blockquote class="text-sm font-medium leading-relaxed text-[#1A241B] sm:text-[15px]">
                  “{{ activeFeedback().quote }}”
                </blockquote>

                <div class="mt-5 flex items-center gap-3.5">
                  <img
                    [src]="feedbackAvatarImage()"
                    [alt]="activeFeedback().name"
                    referrerpolicy="no-referrer"
                    class="h-11 w-11 rounded-full border-2 border-white object-cover shadow-xs"
                  />
                  <div>
                    <p class="text-sm font-bold text-[#1A241B]">
                      {{ activeFeedback().name }}
                    </p>
                    <p class="text-xs text-[#4A554B]">
                      {{ activeFeedback().role }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- Interactive Testimonial Switcher Buttons -->
              <div class="flex shrink-0 items-center justify-end gap-2.5 sm:justify-start">
                <button
                  type="button"
                  (click)="prevFeedback()"
                  aria-label="Previous partner feedback"
                  class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1A241B] shadow-xs transition-colors hover:bg-[#1E5E2F] hover:text-white"
                >
                  <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                    arrow_back
                  </mat-icon>
                </button>
                <button
                  type="button"
                  (click)="nextFeedback()"
                  aria-label="Next partner feedback"
                  class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1A241B] shadow-xs transition-colors hover:bg-[#1E5E2F] hover:text-white"
                >
                  <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                    arrow_forward
                  </mat-icon>
                </button>
              </div>
            </div>
          </div>

          <!-- Live Admin-Published Supply Notices (Synced from Firestore when published) -->
          @if (latestUpdates().length > 0) {
            <div class="mt-10 border-t border-[#1A241B]/10 pt-8">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-2">
                  <span class="h-[2px] w-5 bg-[#1E5E2F]" aria-hidden="true"></span>
                  <span class="text-xs font-bold text-[#1E5E2F]">
                    Live Firestore Supply Notices
                  </span>
                </div>
                <a
                  routerLink="/products"
                  class="inline-flex items-center gap-1 text-xs font-bold text-[#1E5E2F] hover:underline"
                >
                  <span>View All Supply Notices</span>
                  <mat-icon class="!h-[15px] !w-[15px] !text-[15px]" aria-hidden="true">
                    arrow_forward
                  </mat-icon>
                </a>
              </div>

              <div class="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
                @for (notice of latestUpdates(); track notice.id) {
                  <article class="rounded-2xl border border-[#1A241B]/8 bg-white p-5">
                    @if (notice.imageUrl) {
                      <div class="mb-3.5 aspect-[16/10] overflow-hidden rounded-xl bg-[#F1F4EC]">
                        <img
                          [src]="notice.imageUrl"
                          [alt]="notice.imageAlt || notice.title"
                          referrerpolicy="no-referrer"
                          loading="lazy"
                          class="h-full w-full object-cover"
                        />
                      </div>
                    }
                    <div class="flex items-center gap-2 text-xs text-[#4A554B]">
                      <span class="font-bold text-[#1E5E2F]">
                        {{ scopeLabel(notice.materialSlug) }}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span class="tabular-nums">{{ notice.updatedAtIso | date: 'MMM d, y' }}</span>
                    </div>
                    <h3 class="mt-1.5 font-[var(--font-display)] text-base font-bold text-[#1A241B]">
                      {{ notice.title }}
                    </h3>
                    <p class="mt-1.5 text-xs leading-relaxed text-[#4A554B]">
                      {{ notice.summary }}
                    </p>
                  </article>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- 7. Full-Width Split Dark Nature Contact CTA Banner (Matching Mockup Section 7) -->
    <app-contact-cta-banner
      [backgroundImage]="siteImages()['home-cta-banner'].imageUrl"
      [backgroundAlt]="siteImages()['home-cta-banner'].imageAlt"
      [title]="siteImages()['home-cta-banner'].title"
      [kicker]="siteImages()['home-cta-banner'].kicker"
      [subtitle]="siteImages()['home-cta-banner'].subtitle"
      [ctaLabel]="siteImages()['home-cta-banner'].ctaLabel"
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

  protected readonly heroTitleParts = computed(() =>
    splitPipeParts(this.siteImages()['home-hero'].title, [
      'Natural Coconut Materials',
      'for a',
      'Tomorrow',
    ]),
  );

  protected readonly heroCtaParts = computed(() =>
    splitPipeParts(this.siteImages()['home-hero'].ctaLabel, [
      'Explore Our Products',
      'Learn More',
    ]),
  );

  protected readonly heroTrustBadges = computed(() =>
    splitPipeParts(this.siteImages()['home-hero'].badgeText, [
      'Natural & Eco-Friendly',
      'Direct Local Sourcing',
      'Flexible Supply',
    ]),
  );

  protected readonly featureStripItems = computed(() => {
    const raw = this.siteImages()['home-pillars-strip'].badgeText;
    const icons = ['park', 'handyman', 'local_shipping', 'support_agent'];
    const entries = splitPipeList(raw, [
      'Direct Sourcing:Responsible collection from Sri Lankan coconut regions.',
      'Natural Preparation:Careful sorting and drying in every batch.',
      'Reliable Supply:Clear availability and commercial scheduling.',
      'Direct Support:Fast responses via email and WhatsApp.',
    ]);
    return entries.slice(0, 4).map((entry, idx) => {
      const colonIdx = entry.indexOf(':');
      const title = colonIdx > 0 ? entry.slice(0, colonIdx).trim() : entry.trim();
      const subtitle =
        colonIdx > 0
          ? entry.slice(colonIdx + 1).trim()
          : 'Dependable Sri Lankan coconut raw-material supply.';
      return {
        icon: icons[idx] ?? 'eco',
        title,
        subtitle,
      };
    });
  });

  protected readonly whyChooseBadgeParts = computed(() =>
    splitPipeParts(this.siteImages()['home-sustainability-main'].badgeText, [
      '100%',
      'Natural & Eco-Friendly',
    ]),
  );

  protected readonly whyChooseCheckmarks = computed(() => {
    const allParts = splitPipeList(this.siteImages()['home-sustainability-main'].badgeText, [
      '100%',
      'Natural & Eco-Friendly',
      'Direct Sri Lankan Coconut Husk Collection',
      'Careful Sorting, Cleaning & Natural Preparation',
      'Clear Quotations & Direct Buyer Support',
    ]);
    const bullets = allParts.slice(2);
    return bullets.length > 0
      ? bullets
      : [
          'Direct Sri Lankan Coconut Husk Collection',
          'Careful Sorting, Cleaning & Natural Preparation',
          'Clear Quotations & Direct Buyer Support',
        ];
  });

  protected readonly processSectionIntroParts = computed(() =>
    splitPipeParts(this.siteImages()['home-process-01'].badgeText, [
      'Our Process',
      'From Husk to Commercial Supply',
      'Explore how we collect, prepare, and supply Sri Lankan coconut materials with care in every stage.',
    ]),
  );

  protected readonly heroSlideIndex = signal<number>(0);

  protected readonly heroSlides = computed(() => {
    const imgs = this.siteImages();
    return [
      imgs['home-hero'],
      imgs['home-process-01'],
      imgs['home-process-02'],
      imgs['home-process-03'],
    ];
  });

  protected readonly activeHeroSlide = computed(() => {
    const slides = this.heroSlides();
    const idx = ((this.heroSlideIndex() % slides.length) + slides.length) % slides.length;
    return slides[idx] ?? slides[0];
  });

  protected readonly productRangeCards = computed(() => {
    const items = this.liveMaterials();
    const cards = items.map((item) => ({
      slug: item.slug,
      title: item.name,
      badge: item.publishedRecord
        ? this.availabilityLabel(item.publishedRecord.availability)
        : `Item ${item.index}`,
      image: item.image,
      imageAlt: item.imageAlt,
      route: '/products',
      fragment: item.slug,
    }));

    if (cards.length < 4) {
      const introSlot = this.siteImages()['home-products-intro'];
      const fourthParts = splitPipeParts(introSlot.badgeText, [
        'Custom Inquiry',
        'Commercial Bulk Orders',
      ]);
      const bulkSlot = this.siteImages()['home-sustainability-step-03'];
      cards.push({
        slug: 'commercial-bulk-supply',
        title: fourthParts[0],
        badge: fourthParts[1],
        image: bulkSlot.imageUrl,
        imageAlt: bulkSlot.imageAlt,
        route: '/contact',
        fragment: '',
      });
    }
    return cards;
  });

  protected readonly processGalleryCards = computed(() => {
    const imgs = this.siteImages();
    return [
      {
        slotId: 'home-process-01',
        stepLabel: imgs['home-process-01'].kicker,
        title: imgs['home-process-01'].title,
        image: imgs['home-process-01'].imageUrl,
        imageAlt: imgs['home-process-01'].imageAlt,
      },
      {
        slotId: 'home-process-02',
        stepLabel: imgs['home-process-02'].kicker,
        title: imgs['home-process-02'].title,
        image: imgs['home-process-02'].imageUrl,
        imageAlt: imgs['home-process-02'].imageAlt,
      },
      {
        slotId: 'home-process-03',
        stepLabel: imgs['home-process-03'].kicker,
        title: imgs['home-process-03'].title,
        image: imgs['home-process-03'].imageUrl,
        imageAlt: imgs['home-process-03'].imageAlt,
      },
      {
        slotId: 'home-sustainability-step-01',
        stepLabel: imgs['home-sustainability-step-01'].kicker,
        title: imgs['home-sustainability-step-01'].title,
        image: imgs['home-sustainability-step-01'].imageUrl,
        imageAlt: imgs['home-sustainability-step-01'].imageAlt,
      },
    ];
  });

  protected readonly feedbackList = computed<PartnerFeedbackItem[]>(() => {
    const pillarsSlot = this.siteImages()['home-pillars-strip'];
    const attrParts = splitPipeParts(pillarsSlot.ctaLabel, [
      'Nimal Perera',
      'Horticultural Substrate Producer · Kurunegala',
    ]);
    return [
      {
        quote: pillarsSlot.subtitle,
        name: attrParts[0],
        role: attrParts[1],
        initials: 'NP',
      },
      {
        quote:
          'Consistent natural coir fibre quality and clear seasonal availability updates allow us to plan our production batches with confidence.',
        name: 'Kasun Fernando',
        role: 'Coir Twine & Matting Manufacturer · Puttalam',
        initials: 'KF',
      },
      {
        quote:
          'Reliable raw-material grading and fast quotation responses on WhatsApp whenever we need commercial husk chip loads delivered.',
        name: 'Amaya Silva',
        role: 'Agricultural Supply Partner · Colombo',
        initials: 'AS',
      },
    ];
  });

  protected readonly feedbackIndex = signal<number>(0);

  protected readonly activeFeedback = computed(() => {
    const list = this.feedbackList();
    const idx = ((this.feedbackIndex() % list.length) + list.length) % list.length;
    return list[idx];
  });

  protected readonly feedbackAvatarImage = computed(
    () => this.siteImages()['home-pillars-strip'].imageUrl,
  );

  protected readonly latestUpdates = computed(() => this.firebase.publishedUpdates().slice(0, 3));

  private readonly heroSlideImgEl = viewChild<ElementRef<HTMLElement>>('heroSlideImgEl');
  private readonly feedbackQuoteEl = viewChild<ElementRef<HTMLElement>>('feedbackQuoteEl');

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }

  protected prevHeroSlide(): void {
    this.heroSlideIndex.update((i) => i - 1);
    this.gsapMotion.animateSwap(this.heroSlideImgEl()?.nativeElement, 'prev');
  }

  protected nextHeroSlide(): void {
    this.heroSlideIndex.update((i) => i + 1);
    this.gsapMotion.animateSwap(this.heroSlideImgEl()?.nativeElement, 'next');
  }

  protected prevFeedback(): void {
    this.feedbackIndex.update((i) => i - 1);
    this.gsapMotion.animateSwap(this.feedbackQuoteEl()?.nativeElement, 'prev');
  }

  protected nextFeedback(): void {
    this.feedbackIndex.update((i) => i + 1);
    this.gsapMotion.animateSwap(this.feedbackQuoteEl()?.nativeElement, 'next');
  }

  protected availabilityLabel(status: MaterialAvailabilityStatus): string {
    return getAvailabilityMeta(status).shortLabel;
  }

  protected scopeLabel(scope: SupplyUpdateScope): string {
    return formatSupplyScopeLabel(scope, this.liveMaterials());
  }
}
