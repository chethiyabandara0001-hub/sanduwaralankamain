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
import {OrganicPhoto} from '../components/organic-photo';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {FirebaseClient} from '../services/firebase';
import {GsapMotion} from '../services/gsap-motion';

@Component({
  selector: 'app-process-page',
  imports: [RouterLink, MatIconModule, OrganicPhoto, ContactCtaBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Opening Header -->
    <section
      aria-labelledby="process-hero-heading"
      class="hero-atmosphere w-full border-b border-[#102C3F]/8 py-16 lg:py-24"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="max-w-3xl">
          <div data-gsap="hero-item" class="flex items-center gap-3">
            <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
              Our Process
            </span>
            <span class="h-px w-12 bg-[#16864A]/45" aria-hidden="true"></span>
          </div>

          <h1
            id="process-hero-heading"
            data-gsap="hero-item"
            class="mt-4 text-[clamp(2.15rem,3.8vw,3.4rem)] font-extrabold leading-[1.1] tracking-[-0.028em] text-[#102C3F]"
          >
            From Coconut Plantation to
            <span class="text-[#16864A]">Your Business.</span>
          </h1>

          <p data-gsap="hero-item" class="mt-5 max-w-2xl text-base leading-relaxed text-[#29526D] sm:text-lg">
            A clear, practical three-stage supply workflow connecting Sri Lankan coconut husk
            collection with commercial raw-material buyers.
          </p>
        </div>
      </div>
    </section>

    <!-- Full-Width Alternating Process Stages -->
    <div class="w-full">
      @for (stage of liveSteps(); track stage.stepNumber; let i = $index) {
        <section
          class="w-full py-20 lg:py-28"
          [class]="i % 2 === 1 ? 'sky-band-gradient' : 'bg-white'"
        >
          <div class="mx-auto max-w-7xl px-6 lg:px-10">
            <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div data-gsap="reveal" class="lg:col-span-6" [class.lg:order-2]="i % 2 === 1">
                <div class="flex items-baseline gap-4">
                  <span
                    class="font-[var(--font-display)] text-6xl font-extrabold leading-none tracking-[-0.03em] text-[#BEE6F4] tabular-nums sm:text-7xl"
                  >
                    {{ stage.stepNumber }}
                  </span>
                  <span class="h-px flex-1 bg-[#16864A]/25" aria-hidden="true"></span>
                </div>

                <h2 class="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl">
                  {{ stage.title }}
                </h2>

                <p class="mt-4 text-base font-medium leading-relaxed text-[#102C3F] sm:text-lg">
                  {{ stage.summary }}
                </p>

                <p class="mt-4 text-base leading-relaxed text-[#29526D]">
                  {{ stage.detail }}
                </p>

                <ul class="mt-7 space-y-3 border-t border-[#102C3F]/10 pt-6 text-[15px] text-[#29526D]">
                  @for (point of stage.highlights; track point) {
                    <li class="flex items-start gap-3">
                      <mat-icon
                        class="mt-0.5 !h-[18px] !w-[18px] !text-[18px] !text-[#16864A] shrink-0"
                        aria-hidden="true"
                      >
                        check
                      </mat-icon>
                      <span>{{ point }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div data-gsap="photo" class="lg:col-span-6" [class.lg:order-1]="i % 2 === 1">
                <app-organic-photo
                  [src]="stage.image"
                  [alt]="stage.imageAlt"
                  [objectPosition]="stage.imageObjectPosition ?? 'center center'"
                  containerClass="organic-shape-process aspect-[16/10] w-full"
                  imageClass="hover:scale-[1.03]"
                  [eager]="i === 0"
                />
              </div>
            </div>
          </div>
        </section>
      }
    </div>

    <!-- Quotation Workflow Expectations Band -->
    <section
      aria-labelledby="quotation-flow-heading"
      class="sustainability-band-gradient w-full py-20 lg:py-24"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="max-w-2xl">
          <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
            Quotation Process
          </span>
          <h2
            id="quotation-flow-heading"
            class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl"
          >
            How Commercial Orders Move Forward.
          </h2>
        </div>

        <ol
          class="mt-12 grid grid-cols-1 gap-10 border-t border-[#102C3F]/10 pt-10 md:grid-cols-3 md:gap-12"
        >
          <li>
            <span class="font-[var(--font-display)] text-sm font-bold text-[#16864A] tabular-nums">
              Step 01
            </span>
            <h3 class="mt-2 text-lg font-bold text-[#102C3F]">Share Your Material Requirements</h3>
            <p class="mt-2 text-[15px] leading-relaxed text-[#29526D]">
              Let us know whether you need coconut husks, coconut coir fibre, or coconut husk chips,
              along with your approximate quantities and timing.
            </p>
          </li>

          <li>
            <span class="font-[var(--font-display)] text-sm font-bold text-[#16864A] tabular-nums">
              Step 02
            </span>
            <h3 class="mt-2 text-lg font-bold text-[#102C3F]">Availability & Quotation Review</h3>
            <p class="mt-2 text-[15px] leading-relaxed text-[#29526D]">
              Our team confirms current collection capacity and seasonal availability, then prepares
              a clear quotation with pricing and supply details.
            </p>
          </li>

          <li>
            <span class="font-[var(--font-display)] text-sm font-bold text-[#16864A] tabular-nums">
              Step 03
            </span>
            <h3 class="mt-2 text-lg font-bold text-[#102C3F]">Preparation & Coordinated Supply</h3>
            <p class="mt-2 text-[15px] leading-relaxed text-[#29526D]">
              Once terms are confirmed, materials are sorted, prepared, and arranged according to
              the agreed delivery schedule.
            </p>
          </li>
        </ol>

        <div class="mt-10">
          <a
            routerLink="/contact"
            class="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#16864A] px-7 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#116D3B] whitespace-nowrap"
          >
            <span>Start a Quotation Request</span>
            <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
          </a>
        </div>
      </div>
    </section>

    <app-contact-cta-banner
      [backgroundImage]="siteImages()['process-cta-banner'].imageUrl"
      [backgroundAlt]="siteImages()['process-cta-banner'].imageAlt"
    />
  `,
})
export class ProcessPage {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);
  private readonly firebase = inject(FirebaseClient);

  protected readonly siteImages = this.firebase.liveSiteImages;

  protected readonly liveSteps = computed(() => {
    const imgs = this.siteImages();
    const slotIds = ['process-stage-01', 'process-stage-02', 'process-stage-03'] as const;
    return PROCESS_STEPS.map((stage, index) => {
      const slot = imgs[slotIds[index]];
      return {
        ...stage,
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
