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
import {BUSINESS_INFO, MaterialSlug} from '../data/catalog';
import {buildWhatsAppUrl} from '../utils/inquiry';
import {
  formatSupplyScopeLabel,
  getAvailabilityMeta,
  LiveMaterialView,
  MaterialAvailabilityStatus,
  splitPipeParts,
  SupplyUpdateScope,
} from '../utils/admin';
import {FirebaseClient} from '../services/firebase';
import {ContactCtaBanner} from '../components/contact-cta-banner';
import {GsapMotion} from '../services/gsap-motion';

type ProductFilter = 'all' | MaterialSlug;

@Component({
  selector: 'app-products-page',
  imports: [DatePipe, RouterLink, MatIconModule, ContactCtaBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Opening Editorial Header Band -->
    <section
      aria-labelledby="products-hero-heading"
      class="w-full border-b border-[#1A241B]/8 bg-[#FAF9F5] py-10 sm:py-14 lg:py-22"
    >
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="max-w-3xl">
          <div data-gsap="hero-item" class="flex items-center gap-2.5">
            <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
            <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
              {{ siteImages()['products-cta-banner'].kicker }}
            </span>
          </div>

          <h1
            id="products-hero-heading"
            data-gsap="hero-item"
            class="mt-4 font-[var(--font-display)] text-[clamp(2rem,6vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[#1A241B]"
          >
            {{ heroHeadlineParts()[0] }}
            <span class="italic font-semibold text-[#1E5E2F]">{{ heroHeadlineParts()[1] }}</span>
            {{ heroHeadlineParts()[2] }}
          </h1>

          <p
            data-gsap="hero-item"
            class="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4A554B] sm:mt-5 sm:text-base"
          >
            {{ siteImages()['products-cta-banner'].subtitle }}
          </p>
        </div>

        <!-- Functional Filter Bar (Swipeable on Phone, Wrapped on Desktop) -->
        <div
          data-gsap="hero-item"
          role="group"
          aria-label="Filter materials"
          class="mt-7 flex gap-2 overflow-x-auto border-t border-[#1A241B]/10 pt-5 pb-1 sm:mt-9 sm:flex-wrap sm:items-center sm:gap-2.5 sm:overflow-visible sm:pt-6 sm:pb-0"
        >
          @for (tab of filterTabs(); track tab.value) {
            <button
              type="button"
              (click)="selectFilter(tab.value)"
              [attr.aria-pressed]="activeFilter() === tab.value"
              class="min-h-[40px] shrink-0 rounded-full px-5 py-2 text-xs font-bold transition-colors duration-200 whitespace-nowrap"
              [class]="
                activeFilter() === tab.value
                  ? 'bg-[#1E5E2F] text-white shadow-xs'
                  : 'border border-[#1A241B]/12 bg-white text-[#1A241B] hover:border-[#1E5E2F] hover:text-[#1E5E2F]'
              "
            >
              {{ tab.label }}
            </button>
          }
        </div>
      </div>
    </section>

    <!-- Full-Width Alternating Product Showcases (Live Firestore Synced) -->
    <div #materialsListEl class="w-full bg-[#FAF9F5]">
      @for (material of visibleMaterials(); track material.slug; let i = $index) {
        <section
          data-gsap-filter-item
          [id]="material.slug"
          class="w-full py-12 sm:py-16 lg:py-24"
          [class]="i % 2 === 1 ? 'bg-[#F1F4EC]' : 'bg-[#FAF9F5]'"
        >
          <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
            <div class="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
              <!-- Image Column (Renders Device-Uploaded Firestore Image or Asset) -->
              <div
                data-gsap="photo"
                class="relative pb-4 lg:col-span-6"
                [class.lg:order-2]="i % 2 === 1"
              >
                <div class="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#E5ECE0] shadow-sm">
                  @if (publicSyncReady()) {
                    <img
                      [src]="material.image"
                      [alt]="material.imageAlt"
                      referrerpolicy="no-referrer"
                      [attr.loading]="i === 0 ? 'eager' : 'lazy'"
                      class="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                    />
                  }
                </div>

                <!-- Floating Badge Card Overlapping Corner (Matching Mockup Card Motif) -->
                <div
                  data-gsap="badge"
                  class="absolute right-2 -bottom-1 flex items-center gap-3 rounded-2xl border border-[#1A241B]/8 bg-white px-4 py-3 shadow-md sm:right-6"
                >
                  <span
                    class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
                  >
                    <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">
                      eco
                    </mat-icon>
                  </span>
                  <div>
                    <p class="font-[var(--font-display)] text-sm font-bold text-[#1A241B] tabular-nums">
                      Item {{ material.index }}
                    </p>
                    <p class="text-[11px] font-semibold text-[#1E5E2F]">
                      @if (material.publishedRecord; as liveRec) {
                        {{ availabilityLabel(liveRec.availability) }}
                      } @else {
                        100% Natural Sri Lankan
                      }
                    </p>
                  </div>
                </div>
              </div>

              <!-- Editorial Copy Column -->
              <div
                data-gsap="reveal"
                class="lg:col-span-6"
                [class.lg:order-1]="i % 2 === 1"
              >
                <div class="flex items-center gap-2.5">
                  <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
                  <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F] tabular-nums">
                    {{ material.index }} · Sri Lankan Raw Material
                  </span>
                </div>

                <h2
                  class="mt-3 font-[var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1A241B] sm:text-4xl"
                >
                  {{ material.name }}
                </h2>

                <p class="mt-4 text-[15px] leading-relaxed text-[#4A554B] sm:text-base">
                  {{ material.fullDescription }}
                </p>

                <div class="mt-7 border-t border-[#1A241B]/10 pt-6">
                  <h3 class="font-[var(--font-sans)] text-xs font-bold tracking-[0.06em] text-[#1A241B] uppercase">
                    Typical Commercial Applications
                  </h3>
                  <ul class="mt-3.5 space-y-2.5 text-sm font-medium text-[#1A241B]">
                    @for (app of material.applications; track app) {
                      <li class="flex items-start gap-2.5">
                        <mat-icon
                          class="mt-0.5 !h-[18px] !w-[18px] !text-[18px] !text-[#1E5E2F] shrink-0"
                          aria-hidden="true"
                        >
                          check_circle
                        </mat-icon>
                        <span>{{ app }}</span>
                      </li>
                    }
                  </ul>
                </div>

                @if (material.publishedRecord; as liveAvailability) {
                  <div class="mt-6 rounded-2xl border border-[#1A241B]/8 bg-white p-4">
                    <p class="text-xs font-bold text-[#1E5E2F]">
                      {{ availabilityLabel(liveAvailability.availability) }}
                    </p>
                    <p class="mt-1 text-xs leading-relaxed text-[#4A554B]">
                      {{ liveAvailability.note || material.supplyContext }}
                    </p>
                  </div>
                } @else {
                  <p class="mt-6 text-xs leading-relaxed text-[#4A554B]">
                    {{ material.supplyContext }}
                  </p>
                }

                <div class="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                  <a
                    routerLink="/contact"
                    [queryParams]="{product: material.slug}"
                    class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-6 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#154922] whitespace-nowrap sm:w-auto"
                  >
                    <span>{{ siteImages()['products-cta-banner'].ctaLabel }} · {{ material.name }}</span>
                    <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                      arrow_forward
                    </mat-icon>
                  </a>

                  <a
                    [href]="whatsAppForMaterial(material.name)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#1E5E2F]/45 bg-white px-5 py-2.5 text-xs font-bold text-[#1A241B] transition-colors duration-200 hover:bg-[#1E5E2F] hover:text-white whitespace-nowrap sm:w-auto"
                  >
                    <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                      chat
                    </mat-icon>
                    <span>Ask on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      }
    </div>

    <!-- Live Admin-Published Supply Updates & Device-Uploaded Photos -->
    @if (visibleUpdates().length > 0) {
      <section
        aria-labelledby="live-supply-updates-heading"
        class="w-full border-t border-[#1A241B]/8 bg-[#FAF9F5] py-12 sm:py-16 lg:py-20"
      >
        <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
          <div class="max-w-2xl">
            <div class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                Current Supply Notices
              </span>
            </div>
            <h2
              id="live-supply-updates-heading"
              class="mt-3 font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#1A241B] sm:text-3xl"
            >
              Latest Seasonal Availability & Supply Updates
            </h2>
          </div>

          <div class="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            @for (notice of visibleUpdates(); track notice.id) {
              <article class="rounded-2xl border border-[#1A241B]/8 bg-white p-6">
                @if (notice.imageUrl) {
                  <div class="mb-4 aspect-[16/10] overflow-hidden rounded-xl bg-[#F1F4EC]">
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
                  <span class="tabular-nums">
                    Updated {{ notice.updatedAtIso | date: 'MMM d, y' }}
                  </span>
                </div>
                <h3 class="mt-2 font-[var(--font-display)] text-lg font-bold text-[#1A241B]">
                  {{ notice.title }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-[#4A554B]">
                  {{ notice.summary }}
                </p>
              </article>
            }
          </div>
        </div>
      </section>
    }

    <!-- Sage-Cream Supply Clarity Band -->
    <section
      aria-labelledby="supply-clarity-heading"
      class="w-full bg-[#FAF9F5] py-10 sm:py-12 lg:py-16"
    >
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div data-gsap="reveal" class="rounded-3xl bg-[#F1F4EC] px-5 py-8 sm:px-10 sm:py-10 lg:px-14">
          <div class="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12">
            <div class="lg:col-span-8">
              <div class="flex items-center gap-2.5">
                <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
                <span class="text-xs font-bold text-[#1E5E2F]">
                  Seasonal Supply Coordination
                </span>
              </div>
              <h2
                id="supply-clarity-heading"
                class="mt-3 font-[var(--font-display)] text-2xl font-bold text-[#1A241B] sm:text-3xl"
              >
                {{ bottomBannerParts()[0] }}
              </h2>
              <p class="mt-3 text-sm leading-relaxed text-[#4A554B] sm:text-[15px]">
                {{ bottomBannerParts()[1] }}
              </p>
            </div>
            <div class="flex flex-wrap gap-4 lg:col-span-4 lg:justify-end">
              <a
                routerLink="/process"
                class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#1E5E2F]/55 bg-white px-6 py-2.5 text-xs font-bold text-[#1A241B] transition-colors hover:bg-[#1E5E2F] hover:text-white whitespace-nowrap sm:w-auto"
              >
                <span>See Our Process</span>
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  arrow_forward
                </mat-icon>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <app-contact-cta-banner
      [backgroundImage]="siteImages()['products-cta-banner'].imageUrl"
      [backgroundAlt]="siteImages()['products-cta-banner'].imageAlt"
      [title]="bottomBannerParts()[0]"
      [kicker]="''"
      [subtitle]="bottomBannerParts()[1]"
      [ctaLabel]="siteImages()['products-cta-banner'].ctaLabel"
    />
  `,
})
export class ProductsPage {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);
  private readonly firebase = inject(FirebaseClient);

  protected readonly publicSyncReady = this.firebase.publicSyncReady;
  protected readonly siteImages = this.firebase.liveSiteImages;
  protected readonly activeFilter = signal<ProductFilter>('all');

  protected readonly liveMaterials = this.firebase.liveCatalogMaterials;

  protected readonly heroHeadlineParts = computed(() =>
    splitPipeParts(this.siteImages()['products-cta-banner'].title, [
      'Natural Coconut',
      'Products for',
      'Commercial Supply',
    ]),
  );

  protected readonly bottomBannerParts = computed(() =>
    splitPipeParts(this.siteImages()['products-cta-banner'].badgeText, [
      'Need a Custom Volume Quote?',
      'Share your material requirements, target quantities, and delivery schedule with our team.',
    ]),
  );

  protected readonly filterTabs = computed<{label: string; value: ProductFilter}[]>(() => [
    {label: 'All Materials', value: 'all'},
    ...this.liveMaterials().map((item) => ({
      label: item.name,
      value: item.slug,
    })),
  ]);

  protected readonly visibleMaterials = computed<LiveMaterialView[]>(() => {
    const current = this.activeFilter();
    const list = this.liveMaterials();
    if (current === 'all') {
      return list;
    }
    const filtered = list.filter((item) => item.slug === current);
    return filtered.length > 0 ? filtered : list;
  });

  protected readonly visibleUpdates = computed(() => {
    const current = this.activeFilter();
    const updates = this.firebase.publishedUpdates();
    if (current === 'all') {
      return updates;
    }
    return updates.filter(
      (notice) => notice.materialSlug === 'all' || notice.materialSlug === current,
    );
  });

  private readonly materialsListEl = viewChild<ElementRef<HTMLElement>>('materialsListEl');

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }

  protected availabilityLabel(status: MaterialAvailabilityStatus): string {
    return getAvailabilityMeta(status).label;
  }

  protected scopeLabel(scope: SupplyUpdateScope): string {
    return formatSupplyScopeLabel(scope, this.liveMaterials());
  }

  protected selectFilter(filter: ProductFilter): void {
    this.activeFilter.set(filter);
    setTimeout(() => {
      this.gsapMotion.animateFilterTransition(this.materialsListEl()?.nativeElement);
    }, 0);
  }

  protected whatsAppForMaterial(materialName: string): string {
    return buildWhatsAppUrl(
      BUSINESS_INFO.whatsappE164,
      `Hello ${BUSINESS_INFO.brandName}, I would like to inquire about availability and pricing for ${materialName}.`,
    );
  }
}
