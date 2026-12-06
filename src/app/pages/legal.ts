import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BUSINESS_INFO} from '../data/catalog';

@Component({
  selector: 'app-legal-page',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero-atmosphere w-full border-b border-[#102C3F]/8 py-14 lg:py-20">
      <div class="mx-auto max-w-4xl px-6 lg:px-10">
        <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
          Legal Information
        </span>
        <h1 class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl">
          {{ isPrivacy ? 'Privacy Policy' : 'Terms of Service' }}
        </h1>
        <p class="mt-3 text-sm text-[#4A687C]">
          {{ business.brandName }} · Effective {{ business.copyrightYear }}
        </p>
      </div>
    </section>

    <section class="w-full bg-white py-14 lg:py-20">
      <div class="mx-auto max-w-4xl space-y-10 px-6 text-[15px] leading-relaxed text-[#29526D] lg:px-10">
        @if (isPrivacy) {
          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">1. Information You Provide</h2>
            <p class="mt-3">
              When you submit a quotation inquiry or communicate with {{ business.brandName }} via
              email or WhatsApp, we receive the contact and business details you choose to share,
              such as your name, company name, email address, phone number, and material
              requirements.
            </p>
          </div>

          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">2. How We Use Your Details</h2>
            <p class="mt-3">
              We use the information you provide solely to respond to product inquiries, review
              material availability, prepare commercial quotations, and coordinate agreed supply
              arrangements. We do not sell or rent customer contact information to third parties.
            </p>
          </div>

          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">3. Interactive Maps</h2>
            <p class="mt-3">
              This website integrates Google Maps Platform features to display our facility location.
              Use of interactive map features is subject to the
              <a
                href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-[#16864A] underline underline-offset-4"
              >
                Google Privacy Policy
              </a>
              and the
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-[#16864A] underline underline-offset-4"
              >
                Google Maps/Google Earth Additional Terms of Service
              </a>.
            </p>
          </div>

          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">4. Direct Communication & Requests</h2>
            <p class="mt-3">
              If you have questions about how your inquiry details are handled or would like us to
              update or remove your contact details from our correspondence records, please contact
              us directly at
              <a
                [href]="'mailto:' + business.email"
                class="font-semibold text-[#16864A] underline underline-offset-4"
              >
                {{ business.email }}
              </a>,
              contact <span class="tabular-nums">{{ business.phoneDisplay }}</span>, or WhatsApp
              <span class="tabular-nums">{{ business.whatsappDisplay }}</span>.
            </p>
          </div>
        } @else {
          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">1. Website Information</h2>
            <p class="mt-3">
              This website provides general information about {{ business.brandName }} and the
              coconut-based raw materials we collect and supply, including coconut husks, coconut
              coir fibre, and coconut husk chips.
            </p>
          </div>

          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">2. Quotations and Seasonal Availability</h2>
            <p class="mt-3">
              All product availability, pricing, supply quantities, and delivery timelines are
              confirmed individually through direct quotation and depend on seasonal coconut harvest
              availability and collection capacity. Submitting an inquiry through this website does
              not create a binding purchase contract until both parties confirm written supply
              terms.
            </p>
          </div>

          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">3. Google Maps Integration</h2>
            <p class="mt-3">
              Location maps on this site are powered by Google Maps Platform. By using the map
              features, you agree to be bound by the
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-[#16864A] underline underline-offset-4"
              >
                Google Maps/Google Earth Additional Terms of Service
              </a>
              and
              <a
                href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-[#16864A] underline underline-offset-4"
              >
                Google Privacy Policy
              </a>.
            </p>
          </div>

          <div>
            <h2 class="text-xl font-bold text-[#102C3F]">4. Contact</h2>
            <p class="mt-3">
              For questions regarding these terms or commercial supply arrangements, please contact
              {{ business.brandName }} at
              <a
                [href]="'mailto:' + business.email"
                class="font-semibold text-[#16864A] underline underline-offset-4"
              >
                {{ business.email }}
              </a>,
              contact <span class="tabular-nums">{{ business.phoneDisplay }}</span>, or WhatsApp
              <span class="tabular-nums">{{ business.whatsappDisplay }}</span>, or visit us at
              {{ business.address }}.
            </p>
          </div>
        }

        <div class="border-t border-[#102C3F]/10 pt-8">
          <a
            routerLink="/"
            class="inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-[#16864A] transition-colors hover:text-[#116D3B]"
          >
            <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_back</mat-icon>
            <span>Return to Homepage</span>
          </a>
        </div>
      </div>
    </section>
  `,
})
export class LegalPage {
  private readonly route = inject(ActivatedRoute);

  protected readonly business = BUSINESS_INFO;
  protected readonly isPrivacy = this.route.snapshot.data['legalType'] === 'privacy';
}
