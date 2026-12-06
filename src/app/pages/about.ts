import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {
  SUSTAINABILITY_SEQUENCE,
  WHY_CHOOSE_US,
} from '../data/catalog';
import {OrganicPhoto} from '../components/organic-photo';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {LineIcon} from '../components/line-icon';
import {FirebaseClient} from '../services/firebase';
import {GsapMotion} from '../services/gsap-motion';

@Component({
  selector: 'app-about-page',
  imports: [RouterLink, MatIconModule, OrganicPhoto, ContactCtaBanner, LineIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Editorial Split Hero -->
    <section
      aria-labelledby="about-hero-heading"
      class="hero-atmosphere w-full overflow-hidden py-16 lg:py-24"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div class="lg:col-span-6">
            <div data-gsap="hero-item" class="flex items-center gap-3">
              <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
                About Sanduwara Lanka
              </span>
              <span class="h-px w-12 bg-[#16864A]/45" aria-hidden="true"></span>
            </div>

            <h1
              id="about-hero-heading"
              data-gsap="hero-item"
              class="mt-4 text-[clamp(2.15rem,3.8vw,3.4rem)] font-extrabold leading-[1.1] tracking-[-0.028em] text-[#102C3F]"
            >
              Rooted in Sri Lanka’s
              <span class="text-[#16864A]">Coconut-Growing Regions.</span>
            </h1>

            <p data-gsap="hero-item" class="mt-6 text-base leading-relaxed text-[#29526D] sm:text-[17px]">
              Sanduwara Lanka is a Sri Lankan agricultural raw-material supplier focused on
              collecting coconut husks from local coconut-growing areas, preparing them cleanly,
              and supplying natural coconut husks, coir fibre, and husk chips to commercial buyers.
            </p>

            <p data-gsap="hero-item" class="mt-4 text-base leading-relaxed text-[#29526D]">
              Rather than consumer food products, our entire operation is dedicated to dependable
              raw-material sourcing and practical B2B supply for agricultural, horticultural, and
              industrial customers.
            </p>

            <div data-gsap="hero-item" class="mt-8 flex flex-wrap items-center gap-4">
              <a
                routerLink="/products"
                class="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#16864A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116D3B] whitespace-nowrap"
              >
                <span>Explore Our Materials</span>
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
              </a>
              <a
                routerLink="/contact"
                class="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#102C3F]/25 bg-white/85 px-6 py-2.5 text-sm font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
              >
                <span>Contact Our Team</span>
              </a>
            </div>
          </div>

          <div data-gsap="hero-media" class="lg:col-span-6">
            <app-organic-photo
              [src]="siteImages()['about-hero'].imageUrl"
              [alt]="siteImages()['about-hero'].imageAlt"
              containerClass="organic-shape-husks aspect-[16/11] w-full"
              imageClass="hover:scale-[1.02]"
              [eager]="true"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- What Guides Our Supply (Full-Width Pale Sky-Blue Open Columns) -->
    <section aria-labelledby="pillars-heading" class="sky-band-gradient w-full py-20 lg:py-28">
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="max-w-2xl">
          <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
            How We Work
          </span>
          <h2
            id="pillars-heading"
            class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl"
          >
            Built on Direct Sourcing and Straightforward Communication.
          </h2>
          <p class="mt-4 text-base leading-relaxed text-[#29526D]">
            Commercial buyers rely on honest timelines, consistent natural materials, and direct
            contact with their supplier. Every part of our model is structured around clarity.
          </p>
        </div>

        <div
          data-gsap="stagger-group"
          class="mt-14 grid grid-cols-1 gap-10 border-t border-[#102C3F]/10 pt-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#102C3F]/10"
        >
          @for (item of pillars; track item.id) {
            <div data-gsap="stagger-item" class="lg:px-8 first:lg:pl-0 last:lg:pr-0">
              <app-line-icon [name]="item.id" [size]="34" />
              <h3 class="mt-4 text-lg font-bold text-[#102C3F]">{{ item.title }}</h3>
              <p class="mt-2.5 text-[15px] leading-relaxed text-[#29526D]">
                {{ item.description }}
              </p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Resource Utilization Editorial Band -->
    <section aria-labelledby="about-sustainability-heading" class="w-full bg-white py-20 lg:py-28">
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-gsap="photo" class="lg:col-span-5">
            <app-organic-photo
              [src]="siteImages()['about-resource-feature'].imageUrl"
              [alt]="siteImages()['about-resource-feature'].imageAlt"
              containerClass="organic-shape-fibre aspect-[4/3] w-full"
            />
          </div>

          <div data-gsap="reveal" class="lg:col-span-7">
            <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
              Natural Resource Value
            </span>
            <h2
              id="about-sustainability-heading"
              class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl"
            >
              Making More of Nature’s Resources.
            </h2>
            <p class="mt-4 text-base leading-relaxed text-[#29526D] sm:text-[17px]">
              Coconut husks and coir are valuable natural materials. Through responsible collection
              and appropriate processing, these resources can support agricultural, horticultural,
              and industrial applications across Sri Lanka and commercial supply networks.
            </p>

            <div class="mt-10 grid grid-cols-1 gap-6 border-t border-[#102C3F]/10 pt-8 sm:grid-cols-3">
              @for (stage of sequence; track stage.step) {
                <div>
                  <span class="font-[var(--font-display)] text-sm font-bold text-[#16864A] tabular-nums">
                    {{ stage.step }}
                  </span>
                  <h3 class="mt-1.5 text-base font-bold text-[#102C3F]">{{ stage.label }}</h3>
                  <p class="mt-1.5 text-sm leading-relaxed text-[#29526D]">{{ stage.caption }}</p>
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
    />
  `,
})
export class AboutPage {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);
  private readonly firebase = inject(FirebaseClient);

  protected readonly siteImages = this.firebase.liveSiteImages;
  protected readonly pillars = WHY_CHOOSE_US;
  protected readonly sequence = SUSTAINABILITY_SEQUENCE;

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }
}
