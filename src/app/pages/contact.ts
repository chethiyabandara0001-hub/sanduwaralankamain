import {isPlatformBrowser} from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BUSINESS_INFO, MaterialSlug} from '../data/catalog';
import {
  BLUEPRINT_LIMITS,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatInquiryWhatsAppMessage,
  formatMaterialLabels,
  QuotationValidationErrors,
  resolveMaterialBySlug,
  SubmittedQuotation,
  validateQuotationInquiry,
} from '../utils/inquiry';
import {splitPipeParts} from '../utils/admin';
import {FirebaseClient} from '../services/firebase';
import {GsapMotion} from '../services/gsap-motion';

@Component({
  selector: 'app-contact-page',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Full-Width Asymmetric Contact & Quotation Section -->
    <section
      aria-labelledby="contact-page-heading"
      class="w-full bg-[#FAF9F5] py-10 sm:py-14 lg:py-22"
    >
      <div class="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div class="grid grid-cols-1 items-start gap-9 sm:gap-12 lg:grid-cols-12 lg:gap-14">
          <!-- Left Column: Direct Business Communication & Visual -->
          <div class="lg:col-span-5">
            <div data-gsap="hero-item" class="flex items-center gap-2.5">
              <span class="h-[2px] w-6 bg-[#1E5E2F]" aria-hidden="true"></span>
              <span class="text-xs font-bold tracking-[0.04em] text-[#1E5E2F]">
                {{ siteImages()['contact-sidebar-photo'].kicker }}
              </span>
            </div>

            <h1
              id="contact-page-heading"
              data-gsap="hero-item"
              class="mt-4 font-[var(--font-display)] text-[clamp(2rem,6vw,3.2rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[#1A241B]"
            >
              {{ contactHeadlineParts()[0] }}
              <span class="italic font-semibold text-[#1E5E2F]">{{ contactHeadlineParts()[1] }}</span>
              {{ contactHeadlineParts()[2] }}
            </h1>

            <p data-gsap="hero-item" class="mt-4 text-[15px] leading-relaxed text-[#4A554B]">
              {{ siteImages()['contact-sidebar-photo'].subtitle }}
            </p>

            <!-- Direct Contact Details in Sage-Cream Container -->
            <div data-gsap="hero-item" class="mt-7 space-y-5 rounded-3xl bg-[#F1F4EC] p-5 sm:mt-8 sm:p-7">
              <div class="flex items-start gap-3.5">
                <span
                  class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E1EAD8] text-[#1E5E2F]"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                    mail_outline
                  </mat-icon>
                </span>
                <div>
                  <p class="text-xs font-bold text-[#4A554B]">Email</p>
                  <a
                    [href]="'mailto:' + business.email"
                    class="mt-0.5 inline-block text-sm font-bold text-[#1A241B] transition-colors hover:text-[#1E5E2F] break-all"
                  >
                    {{ business.email }}
                  </a>
                </div>
              </div>

              <div class="flex items-start gap-3.5">
                <span
                  class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E1EAD8] text-[#1E5E2F]"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                    call
                  </mat-icon>
                </span>
                <div>
                  <p class="text-xs font-bold text-[#4A554B]">Contact</p>
                  <a
                    [href]="'tel:+' + business.phoneE164"
                    class="mt-0.5 inline-block text-sm font-bold text-[#1A241B] tabular-nums transition-colors hover:text-[#1E5E2F]"
                  >
                    {{ business.phoneDisplay }}
                  </a>
                </div>
              </div>

              <div class="flex items-start gap-3.5">
                <span
                  class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E1EAD8] text-[#1E5E2F]"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                    chat
                  </mat-icon>
                </span>
                <div>
                  <p class="text-xs font-bold text-[#4A554B]">WhatsApp</p>
                  <a
                    [href]="directWhatsAppHref"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="mt-0.5 inline-block text-sm font-bold text-[#1A241B] tabular-nums transition-colors hover:text-[#1E5E2F]"
                  >
                    {{ business.whatsappDisplay }}
                  </a>
                </div>
              </div>

              <div class="flex items-start gap-3.5">
                <span
                  class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E1EAD8] text-[#1E5E2F]"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                    location_on
                  </mat-icon>
                </span>
                <div>
                  <p class="text-xs font-bold text-[#4A554B]">Address</p>
                  <a
                    [href]="business.googleMapsUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="mt-0.5 inline-block text-sm font-bold leading-snug text-[#1A241B] transition-colors hover:text-[#1E5E2F]"
                  >
                    {{ business.address }}
                  </a>
                </div>
              </div>

              <div class="pt-1">
                <a
                  [href]="directWhatsAppHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-6 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#154922] whitespace-nowrap sm:w-auto"
                >
                  <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">chat</mat-icon>
                  <span>Chat Directly on WhatsApp</span>
                </a>
              </div>
            </div>

            <div data-gsap="hero-media" class="relative mt-7 hidden pb-4 lg:block">
              <div class="aspect-[16/10] w-full overflow-hidden rounded-3xl bg-[#E5ECE0] shadow-xs">
                @if (siteImagesReady()) {
                  <img
                    [src]="siteImages()['contact-sidebar-photo'].imageUrl"
                    [alt]="siteImages()['contact-sidebar-photo'].imageAlt"
                    referrerpolicy="no-referrer"
                    class="h-full w-full object-cover object-center"
                  />
                }
              </div>

              <div
                data-gsap="badge"
                class="absolute right-4 -bottom-1 flex items-center gap-3 rounded-2xl border border-[#1A241B]/8 bg-white px-4 py-3 shadow-md"
              >
                <span
                  class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F4EC] text-[#1E5E2F]"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                    location_on
                  </mat-icon>
                </span>
                <div>
                  <p class="font-[var(--font-display)] text-sm font-bold text-[#1A241B]">
                    {{ contactBadgeParts()[0] }}
                  </p>
                  <p class="text-[11px] font-semibold text-[#1E5E2F]">
                    {{ contactBadgeParts()[1] }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Editorial Quotation Form Card -->
          <div
            data-gsap="hero-item"
            class="rounded-3xl border border-[#1A241B]/8 bg-white p-5 shadow-xs sm:p-8 lg:col-span-7 lg:p-10"
          >
            @if (submittedQuotation(); as summary) {
              <!-- Confirmed Submission State -->
              <div role="status" aria-live="polite" class="py-2">
                <div class="inline-flex items-center gap-2.5 text-[#1E5E2F]">
                  <mat-icon class="!h-6 !w-6 !text-[24px] !text-[#1E5E2F]" aria-hidden="true">
                    check_circle
                  </mat-icon>
                  <span class="text-xs font-bold tracking-[0.06em] uppercase">
                    Quotation Request Saved
                  </span>
                </div>

                <h2 class="mt-3 font-[var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1A241B]">
                  Thank you, {{ summary.fullName }}.
                </h2>

                <p class="mt-3 text-sm leading-relaxed text-[#4A554B] sm:text-[15px]">
                  Your inquiry has been saved to Sanduwara Lanka under reference
                  <strong class="font-bold text-[#1A241B] tabular-nums">{{ summary.reference }}</strong>.
                  You can also reach our team directly right away via WhatsApp or email with your
                  formatted summary below.
                </p>

                <dl
                  class="mt-7 grid grid-cols-1 gap-5 border-y border-[#1A241B]/10 py-6 text-sm sm:grid-cols-2"
                >
                  <div>
                    <dt class="text-xs font-semibold text-[#4A554B]">Selected Materials</dt>
                    <dd class="mt-1 font-bold text-[#1A241B]">
                      {{ formattedSubmittedMaterials() }}
                    </dd>
                  </div>
                  <div>
                    <dt class="text-xs font-semibold text-[#4A554B]">Reference Number</dt>
                    <dd class="mt-1 font-mono font-bold text-[#1A241B] tabular-nums">
                      {{ summary.reference }}
                    </dd>
                  </div>
                  <div>
                    <dt class="text-xs font-semibold text-[#4A554B]">Contact Email</dt>
                    <dd class="mt-1 text-[#1A241B]">{{ summary.email }}</dd>
                  </div>
                  <div>
                    <dt class="text-xs font-semibold text-[#4A554B]">Phone / WhatsApp</dt>
                    <dd class="mt-1 text-[#1A241B] tabular-nums">{{ summary.phone }}</dd>
                  </div>
                  @if (summary.companyName) {
                    <div>
                      <dt class="text-xs font-semibold text-[#4A554B]">Business Name</dt>
                      <dd class="mt-1 text-[#1A241B]">{{ summary.companyName }}</dd>
                    </div>
                  }
                  @if (summary.quantityNotes) {
                    <div>
                      <dt class="text-xs font-semibold text-[#4A554B]">Estimated Quantity / Timing</dt>
                      <dd class="mt-1 text-[#1A241B]">{{ summary.quantityNotes }}</dd>
                    </div>
                  }
                </dl>

                <div class="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                  <a
                    [href]="submittedWhatsAppUrl()"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#154922] whitespace-nowrap sm:w-auto"
                  >
                    <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">chat</mat-icon>
                    <span>Send Inquiry on WhatsApp</span>
                  </a>

                  <a
                    [href]="submittedMailtoUrl()"
                    class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#1A241B]/20 bg-white px-5 py-2.5 text-xs font-bold text-[#1A241B] transition-colors hover:border-[#1E5E2F] hover:text-[#1E5E2F] whitespace-nowrap sm:w-auto"
                  >
                    <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">mail_outline</mat-icon>
                    <span>Open in Email</span>
                  </a>
                </div>

                <div class="mt-7 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    (click)="resetForm()"
                    class="inline-flex min-h-[40px] items-center gap-2 text-xs font-bold text-[#4A554B] underline underline-offset-4 transition-colors hover:text-[#1A241B]"
                  >
                    <span>Submit another quotation inquiry</span>
                  </button>

                  @if (firebase.user()) {
                    <a
                      routerLink="/inquiries"
                      class="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[#1E5E2F] underline underline-offset-4 transition-colors hover:text-[#154922]"
                    >
                      <span>View inquiry status in portal</span>
                    </a>
                  }
                </div>
              </div>
            } @else {
              <!-- Quotation Request Form -->
              <form
                [formGroup]="inquiryForm"
                (ngSubmit)="onSubmit()"
                novalidate
                aria-label="Quotation inquiry form"
                class="space-y-6"
              >
                <div class="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#1A241B]/8 pb-4">
                  <div>
                    <h2 class="font-[var(--font-display)] text-2xl font-bold text-[#1A241B]">
                      Quotation Inquiry Form
                    </h2>
                    <p class="mt-1 text-xs text-[#4A554B]">
                      Fields marked with <span class="font-bold text-[#1E5E2F]">*</span> are required.
                    </p>
                  </div>

                  @if (firebase.user(); as currentUser) {
                    <p class="text-xs font-medium text-[#4A554B]">
                      Signed in as <span class="font-bold text-[#1A241B]">{{ currentUser.email }}</span>
                    </p>
                  } @else {
                    <button
                      type="button"
                      (click)="signInToTrack()"
                      class="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-[#1E5E2F] underline underline-offset-4 transition-colors hover:text-[#154922]"
                    >
                      <span>Sign in with Google to track inquiries</span>
                    </button>
                  }
                </div>

                @if (hasErrors()) {
                  <div
                    role="alert"
                    class="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-xs font-medium text-red-900"
                  >
                    <mat-icon class="mt-0.5 !h-4 !w-4 !text-[16px] !text-red-700 shrink-0" aria-hidden="true">
                      error_outline
                    </mat-icon>
                    <span>Please review the highlighted fields below before submitting your quotation request.</span>
                  </div>
                }

                @if (submitError(); as cloudErr) {
                  <div
                    role="alert"
                    class="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-xs font-medium text-red-900"
                  >
                    <mat-icon class="mt-0.5 !h-4 !w-4 !text-[16px] !text-red-700 shrink-0" aria-hidden="true">
                      warning_amber
                    </mat-icon>
                    <span>{{ cloudErr }}</span>
                  </div>
                }

                <!-- Materials Multi-Select -->
                <fieldset>
                  <legend class="text-xs font-bold tracking-[0.04em] text-[#1A241B] uppercase">
                    Materials of Interest <span class="text-[#1E5E2F]">*</span>
                  </legend>
                  <p class="mt-1 text-xs text-[#4A554B]">
                    Select one or more coconut raw materials you would like quoted.
                  </p>

                  <div class="mt-3.5 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                    @for (item of materials(); track item.slug) {
                      <button
                        type="button"
                        (click)="toggleMaterial(item.slug)"
                        [attr.aria-pressed]="isMaterialSelected(item.slug)"
                        class="inline-flex min-h-[42px] items-center justify-start gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-200 whitespace-nowrap sm:min-h-[40px]"
                        [class]="
                          isMaterialSelected(item.slug)
                            ? 'border-[#1E5E2F] bg-[#1E5E2F] text-white'
                            : 'border-[#1A241B]/15 bg-[#FAF9F5] text-[#1A241B] hover:border-[#1E5E2F]'
                        "
                      >
                        <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                          {{ isMaterialSelected(item.slug) ? 'check' : 'add' }}
                        </mat-icon>
                        <span>{{ item.name }}</span>
                      </button>
                    }
                  </div>

                  @if (validationErrors().materials; as err) {
                    <p class="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-700">
                      <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">error_outline</mat-icon>
                      <span>{{ err }}</span>
                    </p>
                  }
                </fieldset>

                <!-- Name & Business -->
                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label for="fullName" class="block text-xs font-bold text-[#1A241B]">
                      Full Name <span class="text-[#1E5E2F]">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      formControlName="fullName"
                      [attr.maxlength]="limits.fullNameMax"
                      autocomplete="name"
                      placeholder="Your full name"
                      [attr.aria-invalid]="validationErrors().fullName ? 'true' : null"
                      class="mt-1.5 block min-h-[42px] w-full rounded-xl border border-[#1A241B]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1A241B] placeholder:text-[#4A554B]/70 focus:border-[#1E5E2F] focus:bg-white focus:outline-none"
                    />
                    @if (validationErrors().fullName; as err) {
                      <p class="mt-1 text-xs font-semibold text-red-700">{{ err }}</p>
                    }
                  </div>

                  <div>
                    <label for="companyName" class="block text-xs font-bold text-[#1A241B]">
                      Company / Business Name
                    </label>
                    <input
                      id="companyName"
                      type="text"
                      formControlName="companyName"
                      [attr.maxlength]="limits.companyNameMax"
                      autocomplete="organization"
                      placeholder="Optional business name"
                      class="mt-1.5 block min-h-[42px] w-full rounded-xl border border-[#1A241B]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1A241B] placeholder:text-[#4A554B]/70 focus:border-[#1E5E2F] focus:bg-white focus:outline-none"
                    />
                    @if (validationErrors().companyName; as err) {
                      <p class="mt-1 text-xs font-semibold text-red-700">{{ err }}</p>
                    }
                  </div>
                </div>

                <!-- Email & Phone -->
                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label for="email" class="block text-xs font-bold text-[#1A241B]">
                      Email Address <span class="text-[#1E5E2F]">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      formControlName="email"
                      [attr.maxlength]="limits.emailMax"
                      autocomplete="email"
                      placeholder="name@company.com"
                      [attr.aria-invalid]="validationErrors().email ? 'true' : null"
                      class="mt-1.5 block min-h-[42px] w-full rounded-xl border border-[#1A241B]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1A241B] placeholder:text-[#4A554B]/70 focus:border-[#1E5E2F] focus:bg-white focus:outline-none"
                    />
                    @if (validationErrors().email; as err) {
                      <p class="mt-1 text-xs font-semibold text-red-700">{{ err }}</p>
                    }
                  </div>

                  <div>
                    <label for="phone" class="block text-xs font-bold text-[#1A241B]">
                      Phone / WhatsApp Number <span class="text-[#1E5E2F]">*</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      formControlName="phone"
                      [attr.maxlength]="limits.phoneMax"
                      autocomplete="tel"
                      placeholder="+94 7X XXX XXXX"
                      [attr.aria-invalid]="validationErrors().phone ? 'true' : null"
                      class="mt-1.5 block min-h-[42px] w-full rounded-xl border border-[#1A241B]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1A241B] placeholder:text-[#4A554B]/70 focus:border-[#1E5E2F] focus:bg-white focus:outline-none"
                    />
                    @if (validationErrors().phone; as err) {
                      <p class="mt-1 text-xs font-semibold text-red-700">{{ err }}</p>
                    }
                  </div>
                </div>

                <!-- Quantity / Schedule -->
                <div>
                  <label for="quantityNotes" class="block text-xs font-bold text-[#1A241B]">
                    Estimated Quantity & Delivery Location
                  </label>
                  <input
                    id="quantityNotes"
                    type="text"
                    formControlName="quantityNotes"
                    [attr.maxlength]="limits.quantityNotesMax"
                    placeholder="e.g., Approximate order size, one-time or recurring supply, delivery area"
                    class="mt-1.5 block min-h-[42px] w-full rounded-xl border border-[#1A241B]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1A241B] placeholder:text-[#4A554B]/70 focus:border-[#1E5E2F] focus:bg-white focus:outline-none"
                  />
                </div>

                <!-- Requirements Message -->
                <div>
                  <label for="message" class="block text-xs font-bold text-[#1A241B]">
                    Inquiry Details <span class="text-[#1E5E2F]">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows="4"
                    formControlName="message"
                    [attr.maxlength]="limits.messageMax"
                    placeholder="Share your intended application, preferred timeline, or questions about seasonal availability."
                    [attr.aria-invalid]="validationErrors().message ? 'true' : null"
                    class="mt-1.5 block w-full rounded-xl border border-[#1A241B]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#1A241B] placeholder:text-[#4A554B]/70 focus:border-[#1E5E2F] focus:bg-white focus:outline-none"
                  ></textarea>
                  @if (validationErrors().message; as err) {
                    <p class="mt-1 text-xs font-semibold text-red-700">{{ err }}</p>
                  }
                </div>

                <div class="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
                  <button
                    type="submit"
                    [disabled]="isSubmitting()"
                    class="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-7 py-3 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#154922] disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap sm:w-auto"
                  >
                    @if (isSubmitting()) {
                      <span>Saving Quotation Request...</span>
                    } @else {
                      <span>{{ siteImages()['contact-sidebar-photo'].ctaLabel }}</span>
                      <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                        arrow_forward
                      </mat-icon>
                    }
                  </button>

                  <p class="text-center text-xs text-[#4A554B] sm:text-left">
                    By submitting, you agree to our
                    <a routerLink="/privacy-policy" class="underline hover:text-[#1A241B]">
                      Privacy Policy
                    </a>.
                  </p>
                </div>
              </form>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly gsapMotion = inject(GsapMotion);
  protected readonly firebase = inject(FirebaseClient);

  protected readonly business = BUSINESS_INFO;
  protected readonly materials = this.firebase.liveCatalogMaterials;
  protected readonly siteImagesReady = this.firebase.siteImagesReady;
  protected readonly siteImages = this.firebase.liveSiteImages;
  protected readonly limits = BLUEPRINT_LIMITS;

  protected readonly contactHeadlineParts = computed(() =>
    splitPipeParts(this.siteImages()['contact-sidebar-photo'].title, [
      'Let’s Discuss Your',
      'Supply',
      'Needs',
    ]),
  );

  protected readonly contactBadgeParts = computed(() =>
    splitPipeParts(this.siteImages()['contact-sidebar-photo'].badgeText, [
      'Sri Lanka',
      'Direct Commercial Supply & Quotations',
    ]),
  );

  protected readonly directWhatsAppHref = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappE164,
    'Hello Sanduwara Lanka, I would like to request a quotation for coconut raw materials.',
  );

  protected readonly selectedMaterials = signal<MaterialSlug[]>([]);
  protected readonly validationErrors = signal<QuotationValidationErrors>({});
  protected readonly submitError = signal<string | null>(null);
  protected readonly isSubmitting = signal<boolean>(false);
  protected readonly submittedQuotation = signal<SubmittedQuotation | null>(null);

  protected readonly inquiryForm = new FormGroup({
    fullName: new FormControl('', {nonNullable: true}),
    companyName: new FormControl('', {nonNullable: true}),
    email: new FormControl('', {nonNullable: true}),
    phone: new FormControl('', {nonNullable: true}),
    quantityNotes: new FormControl('', {nonNullable: true}),
    message: new FormControl('', {nonNullable: true}),
  });

  protected readonly hasErrors = computed(
    () => Object.keys(this.validationErrors()).length > 0,
  );

  protected readonly formattedSubmittedMaterials = computed(() => {
    const summary = this.submittedQuotation();
    return summary ? formatMaterialLabels(summary.materials, this.materials()) : '';
  });

  protected readonly submittedWhatsAppUrl = computed(() => {
    const summary = this.submittedQuotation();
    if (!summary) {
      return this.directWhatsAppHref;
    }
    return buildWhatsAppUrl(
      BUSINESS_INFO.whatsappE164,
      formatInquiryWhatsAppMessage(summary),
    );
  });

  protected readonly submittedMailtoUrl = computed(() => {
    const summary = this.submittedQuotation();
    return summary ? buildMailtoUrl(summary) : `mailto:${BUSINESS_INFO.email}`;
  });

  constructor() {
    afterNextRender(() => {
      this.gsapMotion.animatePage(this.host.nativeElement, this.destroyRef);
    });
  }

  ngOnInit(): void {
    const preselectedParam = this.route.snapshot.queryParamMap.get('product');
    const resolved = resolveMaterialBySlug(preselectedParam, this.materials());
    if (resolved) {
      this.selectedMaterials.set([resolved.slug]);
    } else if (preselectedParam && /^[a-z0-9-]{2,80}$/.test(preselectedParam.trim().toLowerCase())) {
      this.selectedMaterials.set([preselectedParam.trim().toLowerCase()]);
    }
  }

  protected isMaterialSelected(slug: MaterialSlug): boolean {
    return this.selectedMaterials().includes(slug);
  }

  protected toggleMaterial(slug: MaterialSlug): void {
    this.selectedMaterials.update((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
    if (this.validationErrors().materials) {
      this.validationErrors.update((errs) => {
        const next = {...errs};
        delete next.materials;
        return next;
      });
    }
  }

  protected async signInToTrack(): Promise<void> {
    this.submitError.set(null);
    try {
      const user = await this.firebase.signInWithGoogle();
      if (user) {
        if (user.displayName && !this.inquiryForm.controls.fullName.value) {
          this.inquiryForm.controls.fullName.setValue(user.displayName);
        }
        if (user.email && !this.inquiryForm.controls.email.value) {
          this.inquiryForm.controls.email.setValue(user.email);
        }
      }
    } catch {
      this.submitError.set('Google sign-in was cancelled or unavailable. You can still submit your quotation inquiry directly.');
    }
  }

  protected async onSubmit(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    const raw = this.inquiryForm.getRawValue();
    const payload = {
      fullName: raw.fullName,
      companyName: raw.companyName,
      email: raw.email,
      phone: raw.phone,
      materials: this.selectedMaterials(),
      quantityNotes: raw.quantityNotes,
      message: raw.message,
    };

    const result = validateQuotationInquiry(payload);
    if (!result.valid) {
      this.validationErrors.set(result.errors);
      return;
    }

    this.validationErrors.set({});
    this.submitError.set(null);
    this.isSubmitting.set(true);

    try {
      const saved = await this.firebase.submitQuotationInquiry(payload);
      this.submittedQuotation.set(saved);
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (message.includes('Quota exceeded')) {
        this.submitError.set(
          'Daily database quota reached. Please reach our team directly on WhatsApp or email while quota resets.',
        );
      } else {
        this.submitError.set(
          'We could not save your inquiry online right now. Please try again or contact us directly via WhatsApp.',
        );
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  protected resetForm(): void {
    this.inquiryForm.reset();
    this.selectedMaterials.set([]);
    this.validationErrors.set({});
    this.submitError.set(null);
    this.submittedQuotation.set(null);
  }
}
