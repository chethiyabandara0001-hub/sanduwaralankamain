import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BrandMark} from './brand-mark';
import {BUSINESS_INFO} from '../data/catalog';
import {FirebaseClient} from '../services/firebase';
import {buildWhatsAppUrl} from '../utils/inquiry';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, RouterLinkActive, MatIconModule, BrandMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="w-full border-t border-[#1A241B]/10 bg-[#FAF9F5] text-[#1A241B]">
      <!-- Main 4-Column Editorial & B2B Supplier Directory -->
      <div class="mx-auto w-full max-w-[1560px] px-5 pt-12 pb-10 sm:px-8 sm:pt-14 sm:pb-12 lg:px-12 lg:pt-16 lg:pb-14 xl:px-16">
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-12 lg:gap-8">
          <!-- Column 1 (4 cols): Brand Identity, Mission & Direct Action Icons -->
          <div class="lg:col-span-4 lg:pr-6">
            <a routerLink="/" aria-label="Sanduwara Lanka Home" class="inline-flex">
              <app-brand-mark [showTagline]="true" size="lg" />
            </a>

            <p class="mt-4 max-w-sm text-sm leading-relaxed text-[#4A554B]">
              Sri Lankan collector and commercial supplier of natural coconut husks, coconut coir
              fibre, and coconut husk chips—prepared with care for horticultural, agricultural, and
              industrial buyers.
            </p>

            <div class="mt-6 flex items-center gap-2.5">
              <a
                [href]="whatsAppHref"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Sanduwara Lanka on WhatsApp"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1A241B] text-white transition-colors duration-200 hover:bg-[#1E5E2F]"
              >
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  chat
                </mat-icon>
              </a>
              <a
                [href]="'mailto:' + business.email"
                aria-label="Email Sanduwara Lanka"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1A241B] text-white transition-colors duration-200 hover:bg-[#1E5E2F]"
              >
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  mail_outline
                </mat-icon>
              </a>
              <a
                [href]="'tel:' + business.phoneE164"
                aria-label="Call Sanduwara Lanka"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1A241B] text-white transition-colors duration-200 hover:bg-[#1E5E2F]"
              >
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
                  call
                </mat-icon>
              </a>
            </div>
          </div>

          <!-- Column 2 (2 cols): Navigation -->
          <div class="lg:col-span-2">
            <h2 class="font-[var(--font-display)] text-sm font-bold tracking-[0.02em] text-[#1A241B]">
              Navigation
            </h2>
            <nav aria-label="Footer primary links" class="mt-4 flex flex-col space-y-2.5 text-sm">
              <a
                routerLink="/"
                routerLinkActive="text-[#1E5E2F] font-semibold"
                [routerLinkActiveOptions]="{exact: true}"
                class="text-[#4A554B] transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
              >
                Home
              </a>
              <a
                routerLink="/about"
                routerLinkActive="text-[#1E5E2F] font-semibold"
                class="text-[#4A554B] transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
              >
                About Us
              </a>
              <a
                routerLink="/products"
                routerLinkActive="text-[#1E5E2F] font-semibold"
                class="text-[#4A554B] transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
              >
                Our Products
              </a>
              <a
                routerLink="/process"
                routerLinkActive="text-[#1E5E2F] font-semibold"
                class="text-[#4A554B] transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
              >
                Our Process
              </a>
              <a
                routerLink="/contact"
                routerLinkActive="text-[#1E5E2F] font-semibold"
                class="text-[#4A554B] transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
              >
                Contact & Quote
              </a>
              <a
                routerLink="/inquiries"
                routerLinkActive="text-[#1E5E2F] font-semibold"
                class="text-[#4A554B] transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
              >
                Inquiries Portal
              </a>
            </nav>
          </div>

          <!-- Column 3 (3 cols): Live Coconut Raw Materials (Synced with Firestore) -->
          <div class="lg:col-span-3">
            <h2 class="font-[var(--font-display)] text-sm font-bold tracking-[0.02em] text-[#1A241B]">
              Coconut Materials
            </h2>
            <ul class="mt-4 flex flex-col space-y-2.5 text-sm">
              @for (item of materials(); track item.slug) {
                <li>
                  <a
                    routerLink="/products"
                    [fragment]="item.slug"
                    class="text-[#4A554B] transition-colors hover:text-[#1E5E2F]"
                  >
                    {{ item.name }}
                  </a>
                </li>
              }
              <li>
                <a
                  routerLink="/contact"
                  class="font-medium text-[#1E5E2F] transition-colors hover:text-[#154922]"
                >
                  Custom Bulk Supply →
                </a>
              </li>
            </ul>
          </div>

          <!-- Column 4 (3 cols): Direct Commercial Contact -->
          <div class="lg:col-span-3">
            <h2 class="font-[var(--font-display)] text-sm font-bold tracking-[0.02em] text-[#1A241B]">
              Direct Supply Contact
            </h2>

            <ul class="mt-4 space-y-3 text-sm text-[#4A554B]">
              <li class="flex items-start gap-2.5">
                <mat-icon
                  class="mt-0.5 !h-[17px] !w-[17px] !text-[17px] !text-[#1E5E2F] shrink-0"
                  aria-hidden="true"
                >
                  call
                </mat-icon>
                <div>
                  <span class="block text-xs text-[#5C6B5E]">Contact</span>
                  <a
                    [href]="'tel:+' + business.phoneE164"
                    class="font-semibold text-[#1A241B] tabular-nums transition-colors hover:text-[#1E5E2F]"
                  >
                    {{ business.phoneDisplay }}
                  </a>
                </div>
              </li>

              <li class="flex items-start gap-2.5">
                <mat-icon
                  class="mt-0.5 !h-[17px] !w-[17px] !text-[17px] !text-[#1E5E2F] shrink-0"
                  aria-hidden="true"
                >
                  chat
                </mat-icon>
                <div>
                  <span class="block text-xs text-[#5C6B5E]">WhatsApp</span>
                  <a
                    [href]="whatsAppHref"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="font-semibold text-[#1A241B] tabular-nums transition-colors hover:text-[#1E5E2F]"
                  >
                    {{ business.whatsappDisplay }}
                  </a>
                </div>
              </li>

              <li class="flex items-start gap-2.5">
                <mat-icon
                  class="mt-0.5 !h-[17px] !w-[17px] !text-[17px] !text-[#1E5E2F] shrink-0"
                  aria-hidden="true"
                >
                  mail_outline
                </mat-icon>
                <div>
                  <span class="block text-xs text-[#5C6B5E]">Commercial Inquiries</span>
                  <a
                    [href]="'mailto:' + business.email"
                    class="font-semibold text-[#1A241B] transition-colors hover:text-[#1E5E2F] break-all"
                  >
                    {{ business.email }}
                  </a>
                </div>
              </li>

              <li class="flex items-start gap-2.5">
                <mat-icon
                  class="mt-0.5 !h-[17px] !w-[17px] !text-[17px] !text-[#1E5E2F] shrink-0"
                  aria-hidden="true"
                >
                  location_on
                </mat-icon>
                <div>
                  <span class="block text-xs text-[#5C6B5E]">Address</span>
                  <a
                    [href]="business.googleMapsUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="block font-semibold leading-snug text-[#1A241B] transition-colors hover:text-[#1E5E2F]"
                  >
                    {{ business.address }}
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Bottom Copyright & Legal Bar -->
      <div class="border-t border-[#1A241B]/8 bg-[#F1F4EC]/75">
        <div
          class="mx-auto flex w-full max-w-[1560px] flex-col items-center justify-between gap-4 px-5 pt-5 pb-24 text-xs text-[#4A554B] sm:flex-row sm:px-8 sm:py-5 lg:px-12 xl:px-16"
        >
          <p class="tabular-nums">
            © {{ business.copyrightYear }} {{ business.brandName }}. All rights reserved.
          </p>

          <div class="flex flex-wrap items-center gap-4">
            <a
              routerLink="/privacy-policy"
              class="transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true" class="text-[#1A241B]/25">·</span>
            <a
              routerLink="/terms-of-service"
              class="transition-colors hover:text-[#1E5E2F] whitespace-nowrap"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  private readonly firebase = inject(FirebaseClient);

  protected readonly business = BUSINESS_INFO;
  protected readonly materials = this.firebase.liveCatalogMaterials;
  protected readonly whatsAppHref = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappE164,
    'Hello Sanduwara Lanka, I would like to discuss coconut raw-material supply.',
  );
}
