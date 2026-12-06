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
import {WHY_CHOOSE_US} from '../data/catalog';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {FirebaseClient} from '../services/firebase';
import {GsapMotion} from '../services/gsap-motion';
import {splitPipeParts} from '../utils/admin';

@Component({
  selector: 'app-about-page',
  imports: [RouterLink, MatIconModule, ContactCtaBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Editorial Split Hero -->
    <section
      aria-labelledby="about-hero-heading"
      class="w-full overflow-hidden bg-[#FAF9F5] py-10 sm:py-14 lg:py-22"
    >
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="grid grid-cols-1 items-center gap-9 sm:gap-12 lg:grid-cols-12 lg:gap-14">
          <div class="lg:col-span-6">
            <div data-gsap="hero-item" class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                {{ siteImages()['about-hero'].kicker }}
              </span>
            </div>

            <h1
              id="about-hero-heading"
              data-gsap="hero-item"
              class="mt-4 font-[var(--font-display)] text-[clamp(2rem,6vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[#1A241B]"
            >
              {{ aboutHeroHeadlineParts()[0] }}
              <span class="italic font-semibold text-[#1E5E2F]">{{ aboutHeroHeadlineParts()[1] }}</span>
              {{ aboutHeroHeadlineParts()[2] }}
            </h1>

            <p data-gsap="hero-item" class="mt-4 text-[15px] leading-relaxed text-[#4A554B] sm:mt-5 sm:text-base">
              {{ siteImages()['about-hero'].subtitle }}
            </p>

            <div
              data-gsap="hero-item"
              class="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <a
                routerLink="/contact"
                class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#154922] whitespace-nowrap sm:w-auto"
              >
                <span>{{ siteImages()['about-hero'].ctaLabel }}</span>
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </a>
              <a
                routerLink="/products"
                class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#1E5E2F]/45 bg-white px-6 py-2.5 text-xs font-bold text-[#1A241B] transition-colors hover:bg-[#1E5E2F] hover:text-white whitespace-nowrap sm:w-auto"
              >
                <span>Explore Our Products</span>
              </a>
            </div>
          </div>

          <div data-gsap="hero-media" class="relative pb-5 lg:col-span-6">
            <div class="aspect-[16/11] w-full overflow-hidden rounded-3xl bg-[#E5ECE0] shadow-sm">
              @if (siteImagesReady()) {
                <img
                  [src]="siteImages()['about-hero'].imageUrl"
                  [alt]="siteImages()['about-hero'].imageAlt"
                  referrerpolicy="no-referrer"
                  fetchpriority="high"
                  class="h-full w-full object-cover object-center"
                />
              }
            </div>

            <div
              data-gsap="badge"
              class="absolute right-2 -bottom-1 flex items-center gap-3 rounded-2xl border border-[#1A241B]/8 bg-white px-4 py-3 shadow-md sm:right-6 sm:gap-3.5 sm:px-5 sm:py-3.5"
            >
              <span
                class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
              >
                <mat-icon class="!h-[20px] !w-[20px] !text-[20px] !leading-[20px]" aria-hidden="true">
                  eco
                </mat-icon>
              </span>
              <div>
                <p class="font-[var(--font-display)] text-lg font-bold leading-none text-[#1A241B]">
                  {{ aboutHeroBadgeParts()[0] }}
                </p>
                <p class="mt-1 text-xs font-semibold text-[#4A554B]">
                  {{ aboutHeroBadgeParts()[1] }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- What Guides Our Supply (Rounded Sage-Cream Feature Container) -->
    <section aria-labelledby="pillars-heading" class="w-full bg-[#FAF9F5] py-10 sm:py-14 lg:py-20">
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="rounded-3xl bg-[#F1F4EC] p-6 sm:p-10 lg:p-14">
          <div data-gsap="reveal" class="max-w-2xl">
            <div class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                How We Work
              </span>
            </div>
            <h2
              id="pillars-heading"
              class="mt-3 font-[var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1A241B] sm:text-4xl"
            >
              Built on Direct Sourcing and Straightforward Communication
            </h2>
            <p class="mt-4 text-sm leading-relaxed text-[#4A554B] sm:text-[15px]">
              Commercial buyers rely on honest timelines, consistent natural materials, and direct
              contact with their supplier. Every part of our model is structured around clarity.
            </p>
          </div>

          <div
            data-gsap="stagger-group"
            class="mt-9 grid grid-cols-1 gap-6 divide-y divide-[#1A241B]/10 border-t border-[#1A241B]/10 pt-8 sm:grid-cols-2 sm:gap-8 sm:divide-y-0 lg:mt-12 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#1A241B]/10 lg:pt-10"
          >
            @for (item of pillars; track item.id) {
              <div data-gsap="stagger-item" class="pt-6 first:pt-0 sm:pt-0 lg:px-6 first:lg:pl-0 last:lg:pr-0">
                <span
                  class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E1EAD8] text-[#1E5E2F]"
                >
                  <mat-icon class="!h-[20px] !w-[20px] !text-[20px] !leading-[20px]" aria-hidden="true">
                    verified
                  </mat-icon>
                </span>
                <h3 class="mt-4 font-[var(--font-display)] text-lg font-bold text-[#1A241B]">
                  {{ item.title }}
                </h3>
                <p class="mt-2 text-xs leading-relaxed text-[#4A554B] sm:text-sm">
                  {{ item.description }}
                </p>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- Resource Utilization Editorial Band -->
    <section aria-labelledby="about-sustainability-heading" class="w-full bg-[#FAF9F5] py-12 sm:py-14 lg:py-22">
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="grid grid-cols-1 items-center gap-9 sm:gap-12 lg:grid-cols-12 lg:gap-14">
          <div data-gsap="photo" class="relative pb-5 lg:col-span-5">
            <div class="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#E5ECE0] shadow-sm">
              @if (siteImagesReady()) {
                <img
                  [src]="siteImages()['about-resource-feature'].imageUrl"
                  [alt]="siteImages()['about-resource-feature'].imageAlt"
                  referrerpolicy="no-referrer"
                  class="h-full w-full object-cover object-center"
                />
              }
            </div>

            <div
              data-gsap="badge"
              class="absolute right-2 -bottom-1 flex items-center gap-3 rounded-2xl border border-[#1A241B]/8 bg-white px-4 py-3 shadow-md sm:right-6"
            >
              <span
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                  recycling
                </mat-icon>
              </span>
              <div>
                <p class="font-[var(--font-display)] text-sm font-bold text-[#1A241B]">
                  {{ resourceBadgeParts()[0] }}
                </p>
                <p class="text-[11px] font-semibold text-[#1E5E2F]">
                  {{ resourceBadgeParts()[1] }}
                </p>
              </div>
            </div>
          </div>

          <div data-gsap="reveal" class="lg:col-span-7">
            <div class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                {{ siteImages()['about-resource-feature'].kicker }}
              </span>
            </div>
            <h2
              id="about-sustainability-heading"
              class="mt-3 font-[var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1A241B] sm:text-4xl"
            >
              {{ siteImages()['about-resource-feature'].title }}
            </h2>
            <p class="mt-4 text-[15px] leading-relaxed text-[#4A554B] sm:text-base">
              {{ siteImages()['about-resource-feature'].subtitle }}
            </p>

            <div
              data-gsap="stagger-group"
              class="mt-8 grid grid-cols-1 gap-4 border-t border-[#1A241B]/10 pt-7 sm:mt-9 sm:grid-cols-3 sm:gap-6 sm:pt-8"
            >
              @for (stage of liveSequence(); track stage.step) {
                <div
                  data-gsap="stagger-item"
                  data-gsap-hover="true"
                  class="rounded-2xl bg-[#F1F4EC] p-5"
                >
                  <span class="font-[var(--font-display)] text-sm font-bold text-[#1E5E2F] tabular-nums">
                    {{ stage.step }}
                  </span>
                  <h3 class="mt-1.5 font-[var(--font-display)] text-base font-bold text-[#1A241B]">
                    {{ stage.label }}
                  </h3>
                  <p class="mt-1.5 text-xs leading-relaxed text-[#4A554B]">{{ stage.caption }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <app-contact-cta-banner
      [backgroundImage]="siteImages()['about-cta-banner'].imageUrl"
      [backgroundAlt]="siteImages()['about-cta-banner'].imageAlt"
      [title]="siteImages()['about-cta-banner'].title"
      [kicker]="siteImages()['about-cta-banner'].kicker"
      [subtitle]="siteImages()['about-cta-banner'].subtitle"
      [ctaLabel]="siteImages()['about-cta-banner'].ctaLabel"
    />
  `,
})
export class AboutPage {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);
  private readonly firebase = inject(FirebaseClient);

  protected readonly siteImagesReady = this.firebase.siteImagesReady;
  protected readonly siteImages = this.firebase.liveSiteImages;
  protected readonly pillars = WHY_CHOOSE_US;

  protected readonly aboutHeroHeadlineParts = computed(() =>
    splitPipeParts(this.siteImages()['about-hero'].title, [
      'Rooted in Sri Lanka’s',
      'Natural',
      'Coconut Heritage',
    ]),
  );

  protected readonly aboutHeroBadgeParts = computed(() =>
    splitPipeParts(this.siteImages()['about-hero'].badgeText, [
      '100%',
      'Natural Raw Materials',
    ]),
  );

  protected readonly resourceBadgeParts = computed(() =>
    splitPipeParts(this.siteImages()['about-resource-feature'].badgeText, [
      'Zero-Waste',
      'Full Husk Utilization',
    ]),
  );

  protected readonly liveSequence = computed(() => {
    const imgs = this.siteImages();
    return [
      {
        step: '01',
        label: imgs['home-sustainability-step-01'].ctaLabel || 'Coconut Husk',
        caption: imgs['home-sustainability-step-01'].subtitle,
      },
      {
        step: '02',
        label: imgs['home-sustainability-step-02'].title,
        caption: imgs['home-sustainability-step-02'].subtitle,
      },
      {
        step: '03',
        label: imgs['home-sustainability-step-03'].title,
        caption: imgs['home-sustainability-step-03'].subtitle,
      },
    ];
  });

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }
}
