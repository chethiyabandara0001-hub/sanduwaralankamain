import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BrandMark} from './brand-mark';
import {BUSINESS_INFO} from '../data/catalog';
import {FirebaseClient} from '../services/firebase';
import {buildWhatsAppUrl} from '../utils/inquiry';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, MatIconModule, BrandMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer-mist-gradient w-full border-t border-[#102C3F]/8 text-[#102C3F]">
      <div class="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div class="grid grid-cols-1 gap-12 md:grid-cols-12 lg:gap-10">
          <div class="md:col-span-4 lg:col-span-4">
            <a routerLink="/" aria-label="Sanduwara Lanka Home" class="inline-flex">
              <app-brand-mark [showTagline]="true" size="lg" />
            </a>
            <p class="mt-5 max-w-xs text-[15px] leading-relaxed text-[#29526D]">
              Collecting and preparing coconut husks from Sri Lanka’s coconut-growing regions to
              supply natural coconut husks, coir fibre, and husk chips for commercial buyers.
            </p>
          </div>

          <div class="md:col-span-3 lg:col-span-2">
            <h2 class="text-sm font-bold tracking-[0.04em] text-[#102C3F]">Quick Links</h2>
            <ul class="mt-4 space-y-3 text-[15px] text-[#29526D]">
              <li>
                <a routerLink="/" class="transition-colors hover:text-[#16864A]">Home</a>
              </li>
              <li>
                <a routerLink="/products" class="transition-colors hover:text-[#16864A]">Products</a>
              </li>
              <li>
                <a routerLink="/about" class="transition-colors hover:text-[#16864A]">About Us</a>
              </li>
              <li>
                <a routerLink="/process" class="transition-colors hover:text-[#16864A]">Our Process</a>
              </li>
              <li>
                <a routerLink="/contact" class="transition-colors hover:text-[#16864A]">Contact</a>
              </li>
              <li>
                <a routerLink="/inquiries" class="transition-colors hover:text-[#16864A]">Inquiries Portal</a>
              </li>
            </ul>
          </div>

          <div class="md:col-span-2 lg:col-span-3">
            <h2 class="text-sm font-bold tracking-[0.04em] text-[#102C3F]">Our Products</h2>
            <ul class="mt-4 space-y-3 text-[15px] text-[#29526D]">
              @for (item of materials(); track item.slug) {
                <li>
                  <a
                    routerLink="/products"
                    [fragment]="item.slug"
                    class="transition-colors hover:text-[#16864A]"
                  >
                    {{ item.name }}
                  </a>
                </li>
              }
            </ul>
          </div>

          <div class="md:col-span-3 lg:col-span-3">
            <h2 class="text-sm font-bold tracking-[0.04em] text-[#102C3F]">Contact Us</h2>
            <ul class="mt-4 space-y-3.5 text-[15px] text-[#29526D]">
              <li>
                <a
                  [href]="'mailto:' + business.email"
                  class="inline-flex items-center gap-2.5 transition-colors hover:text-[#16864A]"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-[#16864A]" aria-hidden="true">mail_outline</mat-icon>
                  <span class="break-all">{{ business.email }}</span>
                </a>
              </li>
              <li>
                <a
                  [href]="'tel:' + business.phoneE164"
                  class="inline-flex items-center gap-2.5 transition-colors hover:text-[#16864A]"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-[#16864A]" aria-hidden="true">call</mat-icon>
                  <span class="tabular-nums">{{ business.phoneDisplay }}</span>
                </a>
              </li>
            </ul>
            <div class="mt-5">
              <a
                [href]="whatsAppHref"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#16864A] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] whitespace-nowrap"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">chat</mat-icon>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div
          class="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#102C3F]/10 pt-8 text-sm text-[#4A687C] sm:flex-row sm:items-center"
        >
          <p>© {{ business.copyrightYear }} {{ business.brandName }}. All rights reserved.</p>
          <div class="flex flex-wrap items-center gap-4">
            <a routerLink="/privacy-policy" class="transition-colors hover:text-[#102C3F]">
              Privacy Policy
            </a>
            <span aria-hidden="true" class="text-[#102C3F]/25">|</span>
            <a routerLink="/terms-of-service" class="transition-colors hover:text-[#102C3F]">
              Terms of Service
            </a>
            <span aria-hidden="true" class="text-[#102C3F]/25">|</span>
            <a routerLink="/admin" class="transition-colors hover:text-[#102C3F]">
              Admin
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
    BUSINESS_INFO.phoneE164,
    'Hello Sanduwara Lanka, I would like to discuss coconut raw-material supply.',
  );
}
