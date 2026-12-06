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
import {PROCESS_STEPS} from '../data/catalog';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {FirebaseClient} from '../services/firebase';
import {GsapMotion} from '../services/gsap-motion';
import {splitPipeList, splitPipeParts} from '../utils/admin';

@Component({
  selector: 'app-process-page',
  imports: [RouterLink, MatIconModule, ContactCtaBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Opening Header -->
    <section
      aria-labelledby="process-hero-heading"
      class="w-full border-b border-[#1A241B]/8 bg-[#FAF9F5] py-10 sm:py-14 lg:py-22"
    >
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="max-w-3xl">
          <div data-gsap="hero-item" class="flex items-center gap-2.5">
            <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
            <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
              {{ siteImages()['process-cta-banner'].kicker }}
            </span>
          </div>

          <h1
            id="process-hero-heading"
            data-gsap="hero-item"
            class="mt-4 font-[var(--font-display)] text-[clamp(2rem,6vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[#1A241B]"
          >
            {{ heroHeadlineParts()[0] }}
            <span class="italic font-semibold text-[#1E5E2F]">{{ heroHeadlineParts()[1] }}</span>
            {{ heroHeadlineParts()[2] }}
          </h1>

          <p data-gsap="hero-item" class="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4A554B] sm:mt-5 sm:text-base">
            {{ siteImages()['process-cta-banner'].subtitle }}
          </p>
        </div>
      </div>
    </section>

    <!-- Full-Width Alternating Process Stages -->
    <div class="w-full bg-[#FAF9F5]">
      @for (stage of liveSteps(); track stage.stepNumber; let i = $index) {
        <section
          class="w-full py-12 sm:py-16 lg:py-24"
          [class]="i % 2 === 1 ? 'bg-[#F1F4EC]' : 'bg-[#FAF9F5]'"
        >
          <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
            <div class="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-14">
              <div data-gsap="reveal" class="lg:col-span-6" [class.lg:order-2]="i % 2 === 1">
                <div class="flex items-center gap-3">
                  <span
                    class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E1EAD8] font-[var(--font-display)] text-base font-bold text-[#1E5E2F] tabular-nums"
                  >
                    {{ stage.stepNumber }}
                  </span>
                  <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F] uppercase">
                    {{ stage.kicker }}
                  </span>
                  <span class="h-px flex-1 bg-[#1A241B]/12" aria-hidden="true"></span>
                </div>

                <h2
                  class="mt-4 font-[var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1A241B] sm:mt-5 sm:text-4xl"
                >
                  {{ stage.title }}
                </h2>

                <p class="mt-4 text-[15px] leading-relaxed text-[#4A554B] sm:text-base">
                  {{ stage.description }}
                </p>

                <ul class="mt-6 space-y-2.5 border-t border-[#1A241B]/10 pt-6 text-sm font-medium text-[#1A241B]">
                  @for (point of stage.highlights; track point) {
                    <li class="flex items-start gap-2.5">
                      <mat-icon
                        class="mt-0.5 !h-[18px] !w-[18px] !text-[18px] !text-[#1E5E2F] shrink-0"
                        aria-hidden="true"
                      >
                        check_circle
                      </mat-icon>
                      <span>{{ point }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div data-gsap="photo" class="lg:col-span-6" [class.lg:order-1]="i % 2 === 1">
                <div class="aspect-[16/10] w-full overflow-hidden rounded-3xl bg-[#E5ECE0] shadow-sm">
                  @if (siteImagesReady()) {
                    <img
                      [src]="stage.image"
                      [alt]="stage.imageAlt"
                      referrerpolicy="no-referrer"
                      [attr.loading]="i === 0 ? 'eager' : 'lazy'"
                      class="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                    />
                  }
                </div>
              </div>
            </div>
          </div>
        </section>
      }
    </div>

    <!-- Quotation Workflow Expectations Band -->
    <section
      aria-labelledby="quotation-flow-heading"
      class="w-full bg-[#FAF9F5] py-10 sm:py-14 lg:py-20"
    >
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="rounded-3xl bg-[#F1F4EC] p-6 sm:p-10 lg:p-14">
          <div data-gsap="reveal" class="max-w-2xl">
            <div class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                Quotation Process
              </span>
            </div>
            <h2
              id="quotation-flow-heading"
              class="mt-3 font-[var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1A241B] sm:text-4xl"
            >
              How Commercial Orders Move Forward
            </h2>
          </div>

          <ol
            data-gsap="stagger-group"
            class="mt-8 grid grid-cols-1 gap-5 border-t border-[#1A241B]/10 pt-7 sm:mt-10 sm:gap-8 sm:pt-9 md:grid-cols-3 md:gap-10"
          >
            <li data-gsap="stagger-item" class="rounded-2xl bg-white p-5 sm:p-6">
              <span class="font-[var(--font-display)] text-sm font-bold text-[#1E5E2F] tabular-nums">
                Step 01
              </span>
              <h3 class="mt-2 font-[var(--font-display)] text-lg font-bold text-[#1A241B]">
                Share Your Material Requirements
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-[#4A554B]">
                Let us know whether you need coconut husks, coconut coir fibre, or coconut husk
                chips, along with your approximate quantities and timing.
              </p>
            </li>

            <li data-gsap="stagger-item" class="rounded-2xl bg-white p-5 sm:p-6">
              <span class="font-[var(--font-display)] text-sm font-bold text-[#1E5E2F] tabular-nums">
                Step 02
              </span>
              <h3 class="mt-2 font-[var(--font-display)] text-lg font-bold text-[#1A241B]">
                Availability & Quotation Review
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-[#4A554B]">
                Our team confirms current collection capacity and seasonal availability, then
                prepares a clear quotation with pricing and supply details.
              </p>
            </li>

            <li data-gsap="stagger-item" class="rounded-2xl bg-white p-5 sm:p-6">
              <span class="font-[var(--font-display)] text-sm font-bold text-[#1E5E2F] tabular-nums">
                Step 03
              </span>
              <h3 class="mt-2 font-[var(--font-display)] text-lg font-bold text-[#1A241B]">
                Preparation & Coordinated Supply
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-[#4A554B]">
                Once terms are confirmed, materials are sorted, prepared, and arranged according to
                the agreed delivery schedule.
              </p>
            </li>
          </ol>

          <div data-gsap="reveal" class="mt-7 sm:mt-9">
            <a
              routerLink="/contact"
              class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-7 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#154922] whitespace-nowrap sm:w-auto"
            >
              <span>{{ siteImages()['process-cta-banner'].ctaLabel }}</span>
              <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                arrow_forward
              </mat-icon>
            </a>
          </div>
        </div>
      </div>
    </section>

    <app-contact-cta-banner
      [backgroundImage]="siteImages()['process-cta-banner'].imageUrl"
      [backgroundAlt]="siteImages()['process-cta-banner'].imageAlt"
      [title]="bottomBannerParts()[0]"
      [kicker]="''"
      [subtitle]="bottomBannerParts()[1]"
      [ctaLabel]="siteImages()['process-cta-banner'].ctaLabel"
    />
  `,
})
export class ProcessPage {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);
  private readonly firebase = inject(FirebaseClient);

  protected readonly siteImagesReady = this.firebase.siteImagesReady;
  protected readonly siteImages = this.firebase.liveSiteImages;

  protected readonly heroHeadlineParts = computed(() =>
    splitPipeParts(this.siteImages()['process-cta-banner'].title, [
      'From Local Harvest to',
      'Commercial',
      'Supply',
    ]),
  );

  protected readonly bottomBannerParts = computed(() =>
    splitPipeParts(this.siteImages()['process-cta-banner'].badgeText, [
      'Ready to Discuss Your Material Requirements?',
      'Contact us with your target product, volume, and schedule for a clear commercial quotation.',
    ]),
  );

  protected readonly liveSteps = computed(() => {
    const imgs = this.siteImages();
    const slotIds = ['process-stage-01', 'process-stage-02', 'process-stage-03'] as const;
    return PROCESS_STEPS.map((stage, index) => {
      const slot = imgs[slotIds[index]];
      return {
        stepNumber: stage.stepNumber,
        kicker: slot?.kicker || `Stage ${stage.stepNumber}`,
        title: slot?.title || stage.title,
        description: slot?.subtitle || `${stage.summary} ${stage.detail}`,
        highlights: slot?.badgeText
          ? splitPipeList(slot.badgeText, stage.highlights)
          : stage.highlights,
        image: slot?.imageUrl || stage.image,
        imageAlt: slot?.imageAlt || stage.imageAlt,
      };
    });
  });

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }
}
