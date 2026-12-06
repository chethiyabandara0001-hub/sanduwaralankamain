import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {SITE_IMAGES} from '../data/catalog';
import {FirebaseClient} from '../services/firebase';
import {splitPipeParts} from '../utils/admin';

@Component({
  selector: 'app-contact-cta-banner',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-labelledby="contact-cta-heading"
      class="relative w-full overflow-hidden bg-[#122618]"
    >
      <div class="grid grid-cols-1 lg:grid-cols-12">
        <!-- Left 8-Column Dark Forest & Plantation Backdrop with Serif CTA -->
        <div class="relative flex items-center overflow-hidden px-5 py-12 sm:px-8 sm:py-16 lg:col-span-8 lg:px-12 lg:py-20 xl:px-16">
          @if (siteImagesReady()) {
            <img
              data-gsap="parallax-img"
              [src]="backgroundImage()"
              [alt]="backgroundAlt()"
              referrerpolicy="no-referrer"
              class="absolute inset-0 h-full w-full object-cover object-center"
            />
          }
          <div
            class="absolute inset-0 bg-gradient-to-r from-[#0F2618]/78 via-[#143320]/58 to-[#193D27]/34"
            aria-hidden="true"
          ></div>

          <div data-gsap="reveal" class="relative z-10 max-w-2xl">
            <h2
              id="contact-cta-heading"
              class="font-[var(--font-display)] text-[1.85rem] font-bold leading-tight tracking-[-0.015em] !text-white sm:text-4xl lg:text-[2.6rem]"
            >
              {{ headlineParts()[0] }}
              @if (resolvedKicker()) {
                <span class="font-semibold italic text-[#76C84D]">{{ resolvedKicker() }}</span>
              }
              {{ headlineParts()[1] }}
            </h2>
            <p class="mt-3 max-w-xl text-sm leading-relaxed text-white/95 sm:text-[17px]">
              {{ resolvedSubtitle() }}
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-4">
              <a
                routerLink="/contact"
                class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-2.5 text-sm font-bold text-[#1A241B] shadow-sm transition-colors duration-200 hover:bg-[#F1F4EC] sm:w-auto whitespace-nowrap"
              >
                <span>{{ resolvedCtaLabel() }}</span>
                <mat-icon class="!h-[17px] !w-[17px] !text-[17px] !leading-[17px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </a>
            </div>
          </div>
        </div>

        <!-- Right 4-Column Botanical / Coconut Resource Detail Frame (Visible & Responsive on Mobile + Desktop) -->
        <div
          class="relative h-44 overflow-hidden bg-[#122618] border-t border-white/25 sm:h-56 lg:col-span-4 lg:h-auto lg:min-h-[260px] lg:border-t-0 lg:border-l lg:border-white/30"
        >
          @if (siteImagesReady()) {
            <img
              [src]="accentImage()"
              [alt]="accentAlt()"
              referrerpolicy="no-referrer"
              class="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
            />
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactCtaBanner {
  private readonly firebase = inject(FirebaseClient);

  readonly backgroundImage = input<string>(SITE_IMAGES.plantationLandscape);
  readonly backgroundAlt = input<string>(
    'Sri Lankan coconut husks and natural agricultural landscape',
  );
  readonly accentImageUrl = input<string>('');
  readonly accentImageAlt = input<string>('');
  readonly title = input<string>('');
  readonly kicker = input<string>('');
  readonly subtitle = input<string>('');
  readonly ctaLabel = input<string>('');

  protected readonly siteImagesReady = this.firebase.siteImagesReady;

  protected readonly defaultBannerSlot = computed(
    () => this.firebase.liveSiteImages()['home-cta-banner'],
  );

  protected readonly accentSlot = computed(
    () => this.firebase.liveSiteImages()['home-cta-accent'],
  );

  protected readonly resolvedTitle = computed(
    () => this.title().trim() || this.defaultBannerSlot().title,
  );

  protected readonly resolvedKicker = computed(
    () => this.kicker().trim() || this.defaultBannerSlot().kicker,
  );

  protected readonly resolvedSubtitle = computed(
    () => this.subtitle().trim() || this.defaultBannerSlot().subtitle,
  );

  protected readonly resolvedCtaLabel = computed(
    () => this.ctaLabel().trim() || this.defaultBannerSlot().ctaLabel,
  );

  protected readonly headlineParts = computed(() =>
    splitPipeParts(this.resolvedTitle(), ['Let’s Build Something', 'Together']),
  );

  protected readonly accentImage = computed(
    () => this.accentImageUrl().trim() || this.accentSlot()?.imageUrl || this.backgroundImage(),
  );

  protected readonly accentAlt = computed(
    () => this.accentImageAlt().trim() || this.accentSlot()?.imageAlt || this.backgroundAlt(),
  );
}
