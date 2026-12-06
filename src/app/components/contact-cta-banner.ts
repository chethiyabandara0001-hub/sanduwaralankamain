import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BUSINESS_INFO, SITE_IMAGES} from '../data/catalog';
import {buildWhatsAppUrl} from '../utils/inquiry';

@Component({
  selector: 'app-contact-cta-banner',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-labelledby="contact-cta-heading"
      class="relative w-full overflow-hidden bg-[#102C3F]"
    >
      <img
        [src]="backgroundImage()"
        [alt]="backgroundAlt()"
        referrerpolicy="no-referrer"
        class="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        class="absolute inset-0 bg-gradient-to-r from-[#0B2333]/92 via-[#0F2F42]/72 to-[#16864A]/22"
        aria-hidden="true"
      ></div>

      <div class="relative mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
        <div class="max-w-2xl">
          <h2
            id="contact-cta-heading"
            class="text-3xl font-bold leading-tight tracking-[-0.02em] !text-white sm:text-4xl lg:text-[2.65rem]"
          >
            Looking for a Dependable Coconut Raw-Material Supplier?
          </h2>
          <p class="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
            Tell us what you need. We’ll help you understand product availability, quantities, and
            pricing.
          </p>

          <div class="mt-9 flex flex-wrap items-center gap-4">
            <a
              routerLink="/contact"
              class="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#16864A] px-7 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] whitespace-nowrap"
            >
              <span>Contact Our Team</span>
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">arrow_forward</mat-icon>
            </a>

            <a
              [href]="whatsAppHref"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-white/75 bg-[#102C3F]/35 px-7 py-3 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white hover:text-[#102C3F] whitespace-nowrap"
            >
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">chat</mat-icon>
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactCtaBanner {
  readonly backgroundImage = input<string>(SITE_IMAGES.plantationLandscape);
  readonly backgroundAlt = input<string>(
    'Sri Lankan coconut husks and natural agricultural landscape',
  );

  protected readonly whatsAppHref = buildWhatsAppUrl(
    BUSINESS_INFO.phoneE164,
    'Hello Sanduwara Lanka, I would like to request availability and pricing for coconut raw materials.',
  );
}
