import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BUSINESS_INFO, MATERIALS, MaterialSlug, SITE_IMAGES} from '../data/catalog';
import {buildWhatsAppUrl} from '../utils/inquiry';
import {OrganicPhoto} from '../components/organic-photo';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {GsapMotion} from '../services/gsap-motion';

type ProductFilter = 'all' | MaterialSlug;

@Component({
  selector: 'app-products-page',
  imports: [RouterLink, MatIconModule, OrganicPhoto, ContactCtaBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Opening Editorial Header Band -->
    <section
      aria-labelledby="products-hero-heading"
      class="hero-atmosphere w-full border-b border-[#102C3F]/8 py-16 lg:py-24"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="max-w-3xl">
          <div data-gsap="hero-item" class="flex items-center gap-3">
            <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
              Our Materials
            </span>
            <span class="h-px w-12 bg-[#16864A]/45" aria-hidden="true"></span>
          </div>

          <h1
            id="products-hero-heading"
            data-gsap="hero-item"
            class="mt-4 text-[clamp(2.15rem,3.8vw,3.4rem)] font-extrabold leading-[1.1] tracking-[-0.028em] text-[#102C3F]"
          >
            Natural Coconut Raw Materials for
            <span class="text-[#16864A]">Commercial Supply.</span>
          </h1>

          <p data-gsap="hero-item" class="mt-5 max-w-2xl text-base leading-relaxed text-[#29526D] sm:text-lg">
            We collect coconut husks from Sri Lanka’s coconut-growing regions and supply coconut
            husks, coconut coir fibre, and coconut husk chips to agricultural operators,
            manufacturers, and commercial buyers.
          </p>
        </div>

        <!-- Functional Filter Bar -->
        <div
          role="group"
          aria-label="Filter materials"
          class="mt-10 flex flex-wrap items-center gap-2 border-t border-[#102C3F]/10 pt-7"
        >
          @for (tab of filterTabs; track tab.value) {
            <button
              type="button"
              (click)="selectFilter(tab.value)"
              [attr.aria-pressed]="activeFilter() === tab.value"
              class="min-h-[42px] rounded-full px-5 py-2 text-sm font-semibold transition-colors duration-200 whitespace-nowrap"
              [class]="
                activeFilter() === tab.value
                  ? 'bg-[#16864A] text-white'
                  : 'bg-white/85 text-[#102C3F] hover:bg-[#DDF3FA]/70'
              "
            >
              {{ tab.label }}
            </button>
          }
        </div>
      </div>
    </section>

    <!-- Full-Width Alternating Asymmetrical Product Showcases -->
    <div class="w-full">
      @for (material of visibleMaterials(); track material.slug; let i = $index) {
        <section
          [id]="material.slug"
          class="w-full py-20 lg:py-28"
          [class]="i % 2 === 1 ? 'sky-band-gradient' : 'bg-white'"
        >
          <div class="mx-auto max-w-7xl px-6 lg:px-10">
            <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <!-- Image Column -->
              <div
                data-gsap="photo"
                class="lg:col-span-6"
                [class.lg:order-2]="i % 2 === 1"
              >
                <app-organic-photo
                  [src]="material.image"
                  [alt]="material.imageAlt"
                  [objectPosition]="material.imageObjectPosition ?? 'center center'"
                  [containerClass]="photoShapeForIndex(i) + ' aspect-[4/3] w-full'"
                  imageClass="hover:scale-[1.03]"
                  [eager]="i === 0"
                />
              </div>

              <!-- Editorial Copy Column -->
              <div
                data-gsap="reveal"
                class="lg:col-span-6"
                [class.lg:order-1]="i % 2 === 1"
              >
                <span
                  class="font-[var(--font-display)] text-sm font-bold tracking-[0.14em] text-[#16864A] tabular-nums"
                >
                  {{ material.index }} · Sri Lankan Raw Material
                </span>

                <h2 class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl">
                  {{ material.name }}
                </h2>

                <p class="mt-4 text-base leading-relaxed text-[#29526D] sm:text-[17px]">
                  {{ material.fullDescription }}
                </p>

                <div class="mt-8 border-t border-[#102C3F]/10 pt-6">
                  <h3 class="text-sm font-bold tracking-[0.06em] text-[#102C3F] uppercase">
                    Typical Applications
                  </h3>
                  <ul class="mt-4 space-y-2.5 text-[15px] text-[#29526D]">
                    @for (app of material.applications; track app) {
                      <li class="flex items-start gap-3">
                        <mat-icon
                          class="mt-0.5 !h-[18px] !w-[18px] !text-[18px] !text-[#16864A] shrink-0"
                          aria-hidden="true"
                        >
                          check
                        </mat-icon>
                        <span>{{ app }}</span>
                      </li>
                    }
                  </ul>
                </div>

                <p class="mt-6 text-sm leading-relaxed text-[#4A687C]">
                  {{ material.supplyContext }}
                </p>

                <div class="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    routerLink="/contact"
                    [queryParams]="{product: material.slug}"
                    class="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#16864A] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] whitespace-nowrap"
                  >
                    <span>Request Quotation for {{ material.name }}</span>
                    <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
                  </a>

                  <a
                    [href]="whatsAppForMaterial(material.name)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#102C3F]/20 bg-white/80 px-6 py-2.5 text-sm font-semibold text-[#102C3F] transition-colors duration-200 hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
                  >
                    <mat-icon class="!h-[18px] !w-[18px] !text-[18px] text-[#16864A]" aria-hidden="true">chat</mat-icon>
                    <span>Ask on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      }
    </div>

    <!-- Supply Clarity Band -->
    <section
      aria-labelledby="supply-clarity-heading"
      class="sustainability-band-gradient w-full py-16 lg:py-20"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <h2
              id="supply-clarity-heading"
              class="text-2xl font-extrabold tracking-[-0.02em] text-[#102C3F] sm:text-3xl"
            >
              Supply Arranged Around Availability and Your Requirements.
            </h2>
            <p class="mt-3 text-base leading-relaxed text-[#29526D]">
              Because coconut husk supply follows natural agricultural harvests, we provide clear
              quotations directly based on current seasonal availability, required quantities, and
              agreed delivery arrangements.
            </p>
          </div>
          <div class="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
            <a
              routerLink="/process"
              class="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#102C3F]/25 bg-white/85 px-6 py-2.5 text-sm font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
            >
              <span>See How We Process & Supply</span>
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
            </a>
          </div>
        </div>
      </div>
    </section>

    <app-contact-cta-banner [backgroundImage]="images.plantationLandscape" />
  `,
})
export class ProductsPage {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);

  protected readonly images = SITE_IMAGES;
  protected readonly activeFilter = signal<ProductFilter>('all');

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }

  protected readonly filterTabs: {label: string; value: ProductFilter}[] = [
    {label: 'All Materials', value: 'all'},
    {label: 'Coconut Husks', value: 'coconut-husks'},
    {label: 'Coconut Coir Fibre', value: 'coconut-coir-fibre'},
    {label: 'Coconut Husk Chips', value: 'coconut-husk-chips'},
  ];

  protected readonly visibleMaterials = computed(() => {
    const current = this.activeFilter();
    if (current === 'all') {
      return MATERIALS;
    }
    return MATERIALS.filter((item) => item.slug === current);
  });

  protected selectFilter(filter: ProductFilter): void {
    this.activeFilter.set(filter);
  }

  protected photoShapeForIndex(index: number): string {
    const shapes = ['organic-shape-husks', 'organic-shape-fibre', 'organic-shape-chips'];
    return shapes[index % shapes.length];
  }

  protected whatsAppForMaterial(materialName: string): string {
    return buildWhatsAppUrl(
      BUSINESS_INFO.phoneE164,
      `Hello ${BUSINESS_INFO.brandName}, I would like to inquire about availability and pricing for ${materialName}.`,
    );
  }
}
