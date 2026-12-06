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
import {OrganicPhoto} from '../components/organic-photo';
import {FirebaseClient} from '../services/firebase';
import {GsapMotion} from '../services/gsap-motion';

@Component({
  selector: 'app-contact-page',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, OrganicPhoto],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Full-Width Asymmetric Contact & Quotation Section -->
    <section
      aria-labelledby="contact-page-heading"
      class="hero-atmosphere w-full py-16 lg:py-24"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          <!-- Left Column: Direct Business Communication & Visual -->
          <div class="lg:col-span-5">
            <div data-gsap="hero-item" class="flex items-center gap-3">
              <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
                Contact & Quotations
              </span>
              <span class="h-px w-12 bg-[#16864A]/45" aria-hidden="true"></span>
            </div>

            <h1
              id="contact-page-heading"
              data-gsap="hero-item"
              class="mt-4 text-[clamp(2.1rem,3.6vw,3.1rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#102C3F]"
            >
              Request a Quotation or
              <span class="text-[#16864A]">Speak With Our Team.</span>
            </h1>

            <p data-gsap="hero-item" class="mt-5 text-base leading-relaxed text-[#29526D]">
              Tell us which coconut raw materials your business needs. Every inquiry is stored
              securely for our supply team to review availability, quantities, pricing, and
              delivery arrangements.
            </p>

            <!-- Direct Contact Details -->
            <div data-gsap="hero-item" class="mt-10 space-y-5 border-y border-[#102C3F]/10 py-8">
              <div>
                <p class="text-xs font-bold tracking-[0.1em] text-[#4A687C] uppercase">Email</p>
                <a
                  [href]="'mailto:' + business.email"
                  class="mt-1 inline-flex items-center gap-2.5 text-base font-semibold text-[#102C3F] transition-colors hover:text-[#16864A]"
                >
                  <mat-icon class="!h-5 !w-5 !text-[20px] !text-[#16864A]" aria-hidden="true">mail_outline</mat-icon>
                  <span class="break-all">{{ business.email }}</span>
                </a>
              </div>

              <div>
                <p class="text-xs font-bold tracking-[0.1em] text-[#4A687C] uppercase">
                  Phone & WhatsApp
                </p>
                <a
                  [href]="'tel:' + business.phoneE164"
                  class="mt-1 inline-flex items-center gap-2.5 text-base font-semibold text-[#102C3F] tabular-nums transition-colors hover:text-[#16864A]"
                >
                  <mat-icon class="!h-5 !w-5 !text-[20px] !text-[#16864A]" aria-hidden="true">call</mat-icon>
                  <span>{{ business.phoneDisplay }}</span>
                </a>
              </div>

              <div class="pt-2">
                <a
                  [href]="directWhatsAppHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#16864A] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] whitespace-nowrap"
                >
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">chat</mat-icon>
                  <span>Chat Directly on WhatsApp</span>
                </a>
              </div>
            </div>

            <div data-gsap="hero-media" class="mt-10 hidden lg:block">
              <app-organic-photo
                [src]="siteImages()['contact-sidebar-photo'].imageUrl"
                [alt]="siteImages()['contact-sidebar-photo'].imageAlt"
                containerClass="organic-shape-husks aspect-[16/10] w-full"
                [eager]="true"
              />
            </div>
          </div>

          <!-- Right Column: Open Editorial Quotation Form -->
          <div class="lg:col-span-7 lg:border-l lg:border-[#102C3F]/10 lg:pl-14">
            @if (submittedQuotation(); as summary) {
              <!-- Confirmed Submission State -->
              <div role="status" aria-live="polite" class="py-4">
                <div class="inline-flex items-center gap-2.5 text-[#16864A]">
                  <mat-icon class="!h-7 !w-7 !text-[28px] !text-[#16864A]" aria-hidden="true">check_circle</mat-icon>
                  <span class="text-sm font-bold tracking-[0.08em] uppercase">
                    Quotation Request Saved
                  </span>
                </div>

                <h2 class="mt-4 text-3xl font-extrabold tracking-[-0.02em] text-[#102C3F]">
                  Thank you, {{ summary.fullName }}.
                </h2>

                <p class="mt-3 text-base leading-relaxed text-[#29526D]">
                  Your inquiry has been saved to Sanduwara Lanka under reference
                  <strong class="font-bold text-[#102C3F] tabular-nums">{{ summary.reference }}</strong>.
                  You can also reach our team directly right away via WhatsApp or email with your
                  formatted summary below.
                </p>

                <dl
                  class="mt-8 grid grid-cols-1 gap-5 border-y border-[#102C3F]/10 py-6 text-sm sm:grid-cols-2"
                >
                  <div>
                    <dt class="font-semibold text-[#4A687C]">Selected Materials</dt>
                    <dd class="mt-1 text-base font-semibold text-[#102C3F]">
                      {{ formattedSubmittedMaterials() }}
                    </dd>
                  </div>
                  <div>
                    <dt class="font-semibold text-[#4A687C]">Reference Number</dt>
                    <dd class="mt-1 font-mono text-base font-semibold text-[#102C3F] tabular-nums">
                      {{ summary.reference }}
                    </dd>
                  </div>
                  <div>
                    <dt class="font-semibold text-[#4A687C]">Contact Email</dt>
                    <dd class="mt-1 text-base text-[#102C3F]">{{ summary.email }}</dd>
                  </div>
                  <div>
                    <dt class="font-semibold text-[#4A687C]">Phone / WhatsApp</dt>
                    <dd class="mt-1 text-base text-[#102C3F] tabular-nums">{{ summary.phone }}</dd>
                  </div>
                  @if (summary.companyName) {
                    <div>
                      <dt class="font-semibold text-[#4A687C]">Business Name</dt>
                      <dd class="mt-1 text-base text-[#102C3F]">{{ summary.companyName }}</dd>
                    </div>
                  }
                  @if (summary.quantityNotes) {
                    <div>
                      <dt class="font-semibold text-[#4A687C]">Estimated Quantity / Timing</dt>
                      <dd class="mt-1 text-base text-[#102C3F]">{{ summary.quantityNotes }}</dd>
                    </div>
                  }
                </dl>

                <div class="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    [href]="submittedWhatsAppUrl()"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#16864A] px-7 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#116D3B] whitespace-nowrap"
                  >
                    <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">chat</mat-icon>
                    <span>Send Inquiry on WhatsApp</span>
                  </a>

                  <a
                    [href]="submittedMailtoUrl()"
                    class="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#102C3F]/25 bg-white px-6 py-3 text-[15px] font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
                  >
                    <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">mail_outline</mat-icon>
                    <span>Open in Email</span>
                  </a>
                </div>

                <div class="mt-8 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    (click)="resetForm()"
                    class="inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-[#29526D] underline underline-offset-4 transition-colors hover:text-[#102C3F]"
                  >
                    <span>Submit another quotation inquiry</span>
                  </button>

                  @if (firebase.user()) {
                    <a
                      routerLink="/inquiries"
                      class="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-[#16864A] underline underline-offset-4 transition-colors hover:text-[#116D3B]"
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
                class="space-y-8"
              >
                <div class="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <h2 class="text-2xl font-bold tracking-[-0.02em] text-[#102C3F]">
                      Quotation Inquiry Form
                    </h2>
                    <p class="mt-1.5 text-sm text-[#4A687C]">
                      Fields marked with <span class="font-semibold text-[#16864A]">*</span> are required.
                    </p>
                  </div>

                  @if (firebase.user(); as currentUser) {
                    <p class="text-xs font-medium text-[#29526D]">
                      Signed in as <span class="font-semibold text-[#102C3F]">{{ currentUser.email }}</span>
                    </p>
                  } @else {
                    <button
                      type="button"
                      (click)="signInToTrack()"
                      class="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#16864A] underline underline-offset-4 transition-colors hover:text-[#116D3B]"
                    >
                      <span>Sign in with Google to track inquiries</span>
                    </button>
                  }
                </div>

                @if (hasErrors()) {
                  <div
                    role="alert"
                    class="flex items-start gap-3 border-y border-red-700/25 bg-red-50/80 px-4 py-3.5 text-sm text-red-900"
                  >
                    <mat-icon class="mt-0.5 !h-5 !w-5 !text-[20px] !text-red-700 shrink-0" aria-hidden="true">error_outline</mat-icon>
                    <span>Please review the highlighted fields below before submitting your quotation request.</span>
                  </div>
                }

                @if (submitError(); as cloudErr) {
                  <div
                    role="alert"
                    class="flex items-start gap-3 border-y border-red-700/25 bg-red-50/80 px-4 py-3.5 text-sm text-red-900"
                  >
                    <mat-icon class="mt-0.5 !h-5 !w-5 !text-[20px] !text-red-700 shrink-0" aria-hidden="true">warning_amber</mat-icon>
                    <span>{{ cloudErr }}</span>
                  </div>
                }

                <!-- Materials Multi-Select -->
                <fieldset>
                  <legend class="text-sm font-bold text-[#102C3F]">
                    Materials of Interest <span class="text-[#16864A]">*</span>
                  </legend>
                  <p class="mt-1 text-sm text-[#4A687C]">
                    Select one or more coconut raw materials you would like quoted.
                  </p>

                  <div class="mt-4 flex flex-wrap gap-3">
                    @for (item of materials(); track item.slug) {
                      <button
                        type="button"
                        (click)="toggleMaterial(item.slug)"
                        [attr.aria-pressed]="isMaterialSelected(item.slug)"
                        class="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors duration-200 whitespace-nowrap"
                        [class]="
                          isMaterialSelected(item.slug)
                            ? 'border-[#16864A] bg-[#16864A] text-white'
                            : 'border-[#102C3F]/20 bg-white text-[#102C3F] hover:border-[#16864A]'
                        "
                      >
                        <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                          {{ isMaterialSelected(item.slug) ? 'check' : 'add' }}
                        </mat-icon>
                        <span>{{ item.name }}</span>
                      </button>
                    }
                  </div>

                  @if (validationErrors().materials; as err) {
                    <p class="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-700">
                      <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">error_outline</mat-icon>
                      <span>{{ err }}</span>
                    </p>
                  }
                </fieldset>

                <!-- Name & Business -->
                <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label for="fullName" class="block text-sm font-semibold text-[#102C3F]">
                      Full Name <span class="text-[#16864A]">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      formControlName="fullName"
                      [attr.maxlength]="limits.fullNameMax"
                      autocomplete="name"
                      placeholder="Your full name"
                      [attr.aria-invalid]="validationErrors().fullName ? 'true' : null"
                      class="mt-2 block w-full border-b border-[#102C3F]/25 bg-transparent px-1 py-3 text-[15px] text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:outline-none"
                    />
                    @if (validationErrors().fullName; as err) {
                      <p class="mt-1.5 text-sm font-medium text-red-700">{{ err }}</p>
                    }
                  </div>

                  <div>
                    <label for="companyName" class="block text-sm font-semibold text-[#102C3F]">
                      Company / Business Name
                    </label>
                    <input
                      id="companyName"
                      type="text"
                      formControlName="companyName"
                      [attr.maxlength]="limits.companyNameMax"
                      autocomplete="organization"
                      placeholder="Optional business name"
                      class="mt-2 block w-full border-b border-[#102C3F]/25 bg-transparent px-1 py-3 text-[15px] text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:outline-none"
                    />
                    @if (validationErrors().companyName; as err) {
                      <p class="mt-1.5 text-sm font-medium text-red-700">{{ err }}</p>
                    }
                  </div>
                </div>

                <!-- Email & Phone -->
                <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label for="email" class="block text-sm font-semibold text-[#102C3F]">
                      Email Address <span class="text-[#16864A]">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      formControlName="email"
                      [attr.maxlength]="limits.emailMax"
                      autocomplete="email"
                      placeholder="name@company.com"
                      [attr.aria-invalid]="validationErrors().email ? 'true' : null"
                      class="mt-2 block w-full border-b border-[#102C3F]/25 bg-transparent px-1 py-3 text-[15px] text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:outline-none"
                    />
                    @if (validationErrors().email; as err) {
                      <p class="mt-1.5 text-sm font-medium text-red-700">{{ err }}</p>
                    }
                  </div>

                  <div>
                    <label for="phone" class="block text-sm font-semibold text-[#102C3F]">
                      Phone / WhatsApp Number <span class="text-[#16864A]">*</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      formControlName="phone"
                      [attr.maxlength]="limits.phoneMax"
                      autocomplete="tel"
                      placeholder="+94 7X XXX XXXX"
                      [attr.aria-invalid]="validationErrors().phone ? 'true' : null"
                      class="mt-2 block w-full border-b border-[#102C3F]/25 bg-transparent px-1 py-3 text-[15px] text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:outline-none"
                    />
                    @if (validationErrors().phone; as err) {
                      <p class="mt-1.5 text-sm font-medium text-red-700">{{ err }}</p>
                    }
                  </div>
                </div>

                <!-- Quantity / Schedule -->
                <div>
                  <label for="quantityNotes" class="block text-sm font-semibold text-[#102C3F]">
                    Estimated Quantity & Delivery Location
                  </label>
                  <input
                    id="quantityNotes"
                    type="text"
                    formControlName="quantityNotes"
                    [attr.maxlength]="limits.quantityNotesMax"
                    placeholder="e.g., Approximate order size, one-time or recurring supply, delivery area"
                    class="mt-2 block w-full border-b border-[#102C3F]/25 bg-transparent px-1 py-3 text-[15px] text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:outline-none"
                  />
                </div>

                <!-- Requirements Message -->
                <div>
                  <label for="message" class="block text-sm font-semibold text-[#102C3F]">
                    Inquiry Details <span class="text-[#16864A]">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows="4"
                    formControlName="message"
                    [attr.maxlength]="limits.messageMax"
                    placeholder="Share your intended application, preferred timeline, or questions about seasonal availability."
                    [attr.aria-invalid]="validationErrors().message ? 'true' : null"
                    class="mt-2 block w-full border-b border-[#102C3F]/25 bg-transparent px-1 py-3 text-[15px] leading-relaxed text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:outline-none"
                  ></textarea>
                  @if (validationErrors().message; as err) {
                    <p class="mt-1.5 text-sm font-medium text-red-700">{{ err }}</p>
                  }
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    [disabled]="isSubmitting()"
                    class="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#16864A] px-8 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap"
                  >
                    @if (isSubmitting()) {
                      <span>Saving Quotation Request...</span>
                    } @else {
                      <span>Request a Quotation</span>
                      <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
                    }
                  </button>

                  <p class="text-xs text-[#4A687C]">
                    By submitting, you agree to our
                    <a routerLink="/privacy-policy" class="underline hover:text-[#102C3F]">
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
  protected readonly siteImages = this.firebase.liveSiteImages;
  protected readonly limits = BLUEPRINT_LIMITS;

  protected readonly directWhatsAppHref = buildWhatsAppUrl(
    BUSINESS_INFO.phoneE164,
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
      BUSINESS_INFO.phoneE164,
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
