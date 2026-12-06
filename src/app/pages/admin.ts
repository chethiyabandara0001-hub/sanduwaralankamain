import {DatePipe, isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BrandMark} from '../components/brand-mark';
import {
  BUSINESS_INFO,
  MATERIALS,
  MaterialSlug,
  SITE_IMAGE_SLOTS,
  SITE_IMAGES,
  SiteImagePageId,
  SiteImageSlotId,
} from '../data/catalog';
import {FirebaseClient, PersistedInquiryRecord} from '../services/firebase';
import {
  AVAILABILITY_OPTIONS,
  buildAdminReplyMailtoUrl,
  buildAdminReplyWhatsAppUrl,
  buildMaterialEditorSeed,
  computeInquiryMetrics,
  exportInquiriesToCsv,
  filterInquiries,
  formatApplicationsText,
  formatSupplyScopeLabel,
  getAvailabilityMeta,
  isLegacyDataImageUrl,
  MATERIAL_AVAILABILITY_LIMITS,
  MaterialAvailabilityRecord,
  MaterialAvailabilityStatus,
  MaterialCatalogValidationErrors,
  parseApplicationsInput,
  prepareImageBlobForR2Upload,
  ResolvedSiteSectionImage,
  SITE_SECTION_TEXT_LIMITS,
  slugifyMaterialName,
  SUPPLY_UPDATE_LIMITS,
  SupplyUpdateRecord,
  SupplyUpdateScope,
  SupplyUpdateValidationErrors,
  validateMaterialCatalogInput,
  validateSupplyUpdateInput,
} from '../utils/admin';
import {formatMaterialLabels, InquiryStatus} from '../utils/inquiry';

type AdminSection = 'inquiries' | 'availability' | 'images' | 'updates';

@Component({
  selector: 'app-admin-page',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, MatIconModule, BrandMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!firebase.authReady()) {
      <!-- Auth Initialization Screen -->
      <div class="hero-atmosphere flex min-h-screen items-center justify-center px-6">
        <div class="flex flex-col items-center gap-4 text-center">
          <div
            class="h-10 w-10 animate-spin rounded-full border-2 border-[#102C3F]/15 border-t-[#16864A]"
            aria-hidden="true"
          ></div>
          <p class="text-sm font-medium text-[#29526D]">Checking administrator session…</p>
        </div>
      </div>
    } @else if (!firebase.user()) {
      <!-- Unauthenticated Admin Sign-In Gate -->
      <div class="hero-atmosphere flex min-h-screen flex-col justify-between px-6 py-10">
        <header class="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
          <a routerLink="/" aria-label="Return to Sanduwara Lanka website" class="inline-flex shrink-0">
            <app-brand-mark [showTagline]="false" size="md" />
          </a>
          <a
            routerLink="/"
            class="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#29526D] transition-colors hover:text-[#16864A]"
          >
            <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_back</mat-icon>
            <span class="sm:hidden">Website</span>
            <span class="hidden sm:inline">Return to Website</span>
          </a>
        </header>

        <main class="mx-auto my-12 w-full max-w-md">
          <div class="rounded-2xl border border-[#102C3F]/10 bg-white p-8 sm:p-10">
            <div class="flex items-center gap-2.5">
              <mat-icon
                class="!h-[20px] !w-[20px] !text-[20px] !text-[#16864A]"
                aria-hidden="true"
              >
                admin_panel_settings
              </mat-icon>
              <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
                Administrator Console
              </span>
            </div>

            <h1
              class="mt-4 text-2xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-[28px]"
            >
              Sign in to Sanduwara Lanka Admin
            </h1>

            <p class="mt-3 text-sm leading-relaxed text-[#29526D]">
              Review commercial quotation inquiries, add or edit coconut materials with device photo
              uploads, and publish supply updates synced live through Firestore.
            </p>

            @if (errorMessage()) {
              <div
                role="alert"
                class="mt-5 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-900"
              >
                {{ errorMessage() }}
              </div>
            }

            <div class="mt-7 space-y-3">
              <button
                type="button"
                (click)="signIn()"
                [disabled]="signingIn()"
                class="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-[#16864A] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">login</mat-icon>
                <span>{{ signingIn() ? 'Signing in…' : 'Continue with Google' }}</span>
              </button>

              <a
                routerLink="/inquiries"
                class="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#102C3F]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A]"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">receipt_long</mat-icon>
                <span>Buyer Inquiries Portal</span>
              </a>
            </div>

            <p class="mt-6 border-t border-[#102C3F]/10 pt-5 text-xs leading-relaxed text-[#4A687C]">
              Access is limited to verified {{ business.brandName }} administrator accounts.
            </p>
          </div>
        </main>

        <footer class="mx-auto w-full max-w-5xl text-center text-xs text-[#4A687C]">
          © {{ business.copyrightYear }} {{ business.brandName }} · Sri Lankan Coconut Raw Materials
        </footer>
      </div>
    } @else if (!firebase.isAdmin()) {
      <!-- Authenticated Non-Admin Access Restricted View -->
      <div class="hero-atmosphere flex min-h-screen flex-col justify-between px-6 py-10">
        <header class="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
          <a routerLink="/" aria-label="Return to Sanduwara Lanka website" class="inline-flex shrink-0">
            <app-brand-mark [showTagline]="false" size="md" />
          </a>
          <a
            routerLink="/"
            class="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#29526D] transition-colors hover:text-[#16864A]"
          >
            <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_back</mat-icon>
            <span class="sm:hidden">Website</span>
            <span class="hidden sm:inline">Return to Website</span>
          </a>
        </header>

        <main class="mx-auto my-12 w-full max-w-md">
          <div class="rounded-2xl border border-[#102C3F]/10 bg-white p-8 sm:p-10">
            <div class="flex items-center gap-2.5">
              <mat-icon
                class="!h-[20px] !w-[20px] !text-[20px] !text-amber-700"
                aria-hidden="true"
              >
                lock_outline
              </mat-icon>
              <span class="text-xs font-bold tracking-[0.14em] text-amber-800 uppercase">
                Access Restricted
              </span>
            </div>

            <h1 class="mt-4 text-2xl font-extrabold tracking-[-0.025em] text-[#102C3F]">
              Administrator Account Required
            </h1>

            <p class="mt-3 text-sm leading-relaxed text-[#29526D]">
              You are signed in as
              <strong class="font-semibold text-[#102C3F]">{{ firebase.user()?.email }}</strong>,
              which does not have administrator permissions for the Sanduwara Lanka console.
            </p>

            <div class="mt-7 flex flex-col gap-3">
              <a
                routerLink="/inquiries"
                class="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#16864A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116D3B]"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">receipt_long</mat-icon>
                <span>Open Your Inquiries Portal</span>
              </a>

              <button
                type="button"
                (click)="signOut()"
                class="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#102C3F]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#102C3F] transition-colors hover:border-[#102C3F]/35"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">logout</mat-icon>
                <span>Sign Out & Switch Account</span>
              </button>
            </div>
          </div>
        </main>

        <footer class="mx-auto w-full max-w-5xl text-center text-xs text-[#4A687C]">
          © {{ business.copyrightYear }} {{ business.brandName }}
        </footer>
      </div>
    } @else {
      <!-- Authenticated Full-Viewport Admin Workspace (Real-Time Firestore Sync) -->
      <div class="flex min-h-screen w-full overflow-x-hidden bg-[#F6FAFC] text-[#102C3F]">
        <!-- Mobile Sidebar Backdrop -->
        @if (mobileMenuOpen()) {
          <button
            type="button"
            aria-label="Close navigation drawer"
            (click)="mobileMenuOpen.set(false)"
            class="fixed inset-0 z-40 bg-[#102C3F]/35 backdrop-blur-[1px] lg:hidden"
          ></button>
        }

        <!-- Left Navigation Sidebar -->
        <aside
          aria-label="Administrator navigation"
          class="fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-[#102C3F]/10 bg-white transition-transform duration-200 lg:static lg:translate-x-0"
          [class]="mobileMenuOpen() ? 'translate-x-0' : '-translate-x-full'"
        >
          <div class="flex h-16 items-center justify-between border-b border-[#102C3F]/10 px-5">
            <a
              routerLink="/admin"
              (click)="selectSection('inquiries')"
              class="inline-flex items-center gap-2.5"
              aria-label="Sanduwara Lanka Admin Home"
            >
              <app-brand-mark [showTagline]="false" size="md" />
            </a>
            <button
              type="button"
              (click)="mobileMenuOpen.set(false)"
              aria-label="Close sidebar"
              class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#29526D] hover:bg-[#DDF3FA]/50 lg:hidden"
            >
              <mat-icon class="!h-[20px] !w-[20px] !text-[20px]" aria-hidden="true">close</mat-icon>
            </button>
          </div>

          <div class="px-4 pt-5 pb-2">
            <p class="px-2 text-[11px] font-bold tracking-[0.12em] text-[#4A687C] uppercase">
              Operations
            </p>
            <nav class="mt-2 space-y-1">
              <button
                type="button"
                (click)="selectSection('inquiries')"
                [attr.aria-current]="activeSection() === 'inquiries' ? 'page' : null"
                class="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors"
                [class]="
                  activeSection() === 'inquiries'
                    ? 'bg-[#EAF4E9] text-[#102C3F]'
                    : 'text-[#29526D] hover:bg-[#DDF3FA]/45 hover:text-[#102C3F]'
                "
              >
                <span class="inline-flex items-center gap-2.5">
                  <mat-icon
                    class="!h-[19px] !w-[19px] !text-[19px]"
                    [class]="activeSection() === 'inquiries' ? '!text-[#16864A]' : '!text-[#4A687C]'"
                    aria-hidden="true"
                  >
                    inbox
                  </mat-icon>
                  <span>Quotation Inquiries</span>
                </span>
                @if (metrics().newCount > 0) {
                  <span
                    class="rounded-md bg-[#16864A] px-2 py-0.5 text-xs font-bold text-white tabular-nums"
                  >
                    {{ metrics().newCount }}
                  </span>
                }
              </button>

              <button
                type="button"
                (click)="selectSection('availability')"
                [attr.aria-current]="activeSection() === 'availability' ? 'page' : null"
                class="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors"
                [class]="
                  activeSection() === 'availability'
                    ? 'bg-[#EAF4E9] text-[#102C3F]'
                    : 'text-[#29526D] hover:bg-[#DDF3FA]/45 hover:text-[#102C3F]'
                "
              >
                <span class="inline-flex items-center gap-2.5">
                  <mat-icon
                    class="!h-[19px] !w-[19px] !text-[19px]"
                    [class]="activeSection() === 'availability' ? '!text-[#16864A]' : '!text-[#4A687C]'"
                    aria-hidden="true"
                  >
                    inventory_2
                  </mat-icon>
                  <span>Material Catalog</span>
                </span>
                <span class="text-xs font-semibold text-[#4A687C] tabular-nums">
                  {{ publishedMaterialsCount() }}/{{ adminCatalogList().length }}
                </span>
              </button>

              <button
                type="button"
                (click)="selectSection('images')"
                [attr.aria-current]="activeSection() === 'images' ? 'page' : null"
                class="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors"
                [class]="
                  activeSection() === 'images'
                    ? 'bg-[#EAF4E9] text-[#102C3F]'
                    : 'text-[#29526D] hover:bg-[#DDF3FA]/45 hover:text-[#102C3F]'
                "
              >
                <span class="inline-flex items-center gap-2.5">
                  <mat-icon
                    class="!h-[19px] !w-[19px] !text-[19px]"
                    [class]="activeSection() === 'images' ? '!text-[#16864A]' : '!text-[#4A687C]'"
                    aria-hidden="true"
                  >
                    photo_library
                  </mat-icon>
                  <span>Sections: Text & Images</span>
                </span>
                <span class="text-xs font-semibold text-[#4A687C] tabular-nums">
                  {{ siteImageSlots.length + adminCatalogList().length }}
                </span>
              </button>

              <button
                type="button"
                (click)="selectSection('updates')"
                [attr.aria-current]="activeSection() === 'updates' ? 'page' : null"
                class="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors"
                [class]="
                  activeSection() === 'updates'
                    ? 'bg-[#EAF4E9] text-[#102C3F]'
                    : 'text-[#29526D] hover:bg-[#DDF3FA]/45 hover:text-[#102C3F]'
                "
              >
                <span class="inline-flex items-center gap-2.5">
                  <mat-icon
                    class="!h-[19px] !w-[19px] !text-[19px]"
                    [class]="activeSection() === 'updates' ? '!text-[#16864A]' : '!text-[#4A687C]'"
                    aria-hidden="true"
                  >
                    campaign
                  </mat-icon>
                  <span>Supply Updates</span>
                </span>
                <span class="text-xs font-semibold text-[#4A687C] tabular-nums">
                  {{ publishedUpdatesCount() }}
                </span>
              </button>
            </nav>
          </div>

          <div class="mt-4 px-4">
            <p class="px-2 text-[11px] font-bold tracking-[0.12em] text-[#4A687C] uppercase">
              Storefront
            </p>
            <div class="mt-2 space-y-1">
              <a
                routerLink="/"
                class="flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#29526D] transition-colors hover:bg-[#DDF3FA]/45 hover:text-[#102C3F]"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-[#4A687C]" aria-hidden="true">
                  open_in_new
                </mat-icon>
                <span>View Live Website</span>
              </a>
              <a
                routerLink="/products"
                class="flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#29526D] transition-colors hover:bg-[#DDF3FA]/45 hover:text-[#102C3F]"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-[#4A687C]" aria-hidden="true">
                  eco
                </mat-icon>
                <span>Products Page</span>
              </a>
              <a
                routerLink="/contact"
                class="flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#29526D] transition-colors hover:bg-[#DDF3FA]/45 hover:text-[#102C3F]"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-[#4A687C]" aria-hidden="true">
                  description
                </mat-icon>
                <span>Quotation Form</span>
              </a>
            </div>
          </div>

          <div class="mt-auto border-t border-[#102C3F]/10 p-4">
            <div class="px-2">
              <p class="text-[11px] font-bold tracking-[0.08em] text-[#16864A] uppercase">
                Signed In Admin
              </p>
              <p class="mt-0.5 truncate text-xs font-medium text-[#102C3F]">
                {{ firebase.user()?.email }}
              </p>
            </div>
            <button
              type="button"
              (click)="signOut()"
              class="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[#102C3F]/15 bg-white px-3 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#102C3F]/35 hover:bg-[#F6FAFC]"
            >
              <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">logout</mat-icon>
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <!-- Main Workspace Column -->
        <div class="flex min-w-0 flex-1 flex-col">
          <!-- Top Workspace Header Bar -->
          <header
            class="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#102C3F]/10 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8"
          >
            <div class="flex min-w-0 items-center gap-3">
              <button
                type="button"
                (click)="mobileMenuOpen.set(true)"
                aria-label="Open navigation menu"
                class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#102C3F]/15 text-[#102C3F] hover:bg-[#DDF3FA]/50 lg:hidden"
              >
                <mat-icon class="!h-[20px] !w-[20px] !text-[20px]" aria-hidden="true">menu</mat-icon>
              </button>
              <div class="min-w-0">
                <h1 class="truncate text-lg font-extrabold tracking-[-0.02em] text-[#102C3F]">
                  @switch (activeSection()) {
                    @case ('inquiries') {
                      Quotation Inquiries
                    }
                    @case ('availability') {
                      Material Catalog & Availability
                    }
                    @case ('images') {
                      Page Sections: Text & Images (Every Section Across All Pages)
                    }
                    @case ('updates') {
                      Commercial Supply Updates
                    }
                  }
                </h1>
              </div>
            </div>

            <div class="flex items-center gap-2.5">
              @if (activeSection() === 'inquiries') {
                <button
                  type="button"
                  (click)="downloadCsv()"
                  [disabled]="filteredInquiries().length === 0"
                  class="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">download</mat-icon>
                  <span class="hidden sm:inline">Export CSV</span>
                </button>
              }

              @if (activeSection() === 'availability') {
                <button
                  type="button"
                  (click)="startNewMaterial()"
                  class="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A]"
                >
                  <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">add</mat-icon>
                  <span>New Material</span>
                </button>
                <button
                  type="button"
                  (click)="publishAllCatalog()"
                  [disabled]="publishingAll()"
                  class="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#16864A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#116D3B] disabled:opacity-60"
                >
                  <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">publish</mat-icon>
                  <span>{{ publishingAll() ? 'Publishing…' : 'Sync All to Site' }}</span>
                </button>
              }
            </div>
          </header>

          <!-- Workspace Content Area -->
          <main class="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            @if (errorMessage()) {
              <div
                role="alert"
                class="mb-5 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
              >
                <div class="flex items-start gap-2.5">
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-red-700 shrink-0" aria-hidden="true">
                    error_outline
                  </mat-icon>
                  <span>{{ errorMessage() }}</span>
                </div>
                <button
                  type="button"
                  (click)="errorMessage.set(null)"
                  aria-label="Dismiss error"
                  class="text-xs font-semibold text-red-800 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            }

            @if (noticeMessage()) {
              <div
                role="status"
                aria-live="polite"
                class="mb-5 flex items-center justify-between gap-4 rounded-xl border border-[#16864A]/25 bg-[#EAF4E9] px-4 py-3 text-sm font-medium text-[#102C3F]"
              >
                <div class="flex items-center gap-2.5">
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !text-[#16864A]" aria-hidden="true">
                    check_circle
                  </mat-icon>
                  <span>{{ noticeMessage() }}</span>
                </div>
                <button
                  type="button"
                  (click)="noticeMessage.set(null)"
                  aria-label="Dismiss notice"
                  class="text-xs font-semibold text-[#16864A] hover:underline"
                >
                  Dismiss
                </button>
              </div>
            }

            @if (activeSection() !== 'inquiries' && firebase.r2Status().checked) {
              @if (!firebase.r2Status().configured) {
                <div
                  role="status"
                  class="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
                >
                  <p class="font-bold text-amber-900">
                    Cloudflare R2 Storage Setup Needed for Image Uploads
                  </p>
                  <p class="mt-1">
                    Images are no longer saved inside Firestore. To push new photos from Admin to
                    Cloudflare R2 and link them back via URL in Firestore, add
                    <code class="rounded bg-amber-100 px-1 py-0.5 font-mono">R2_ACCOUNT_ID</code>,
                    <code class="rounded bg-amber-100 px-1 py-0.5 font-mono">R2_ACCESS_KEY_ID</code>,
                    <code class="rounded bg-amber-100 px-1 py-0.5 font-mono">R2_SECRET_ACCESS_KEY</code>,
                    and
                    <code class="rounded bg-amber-100 px-1 py-0.5 font-mono">R2_BUCKET_NAME</code>
                    (plus optional
                    <code class="rounded bg-amber-100 px-1 py-0.5 font-mono">R2_PUBLIC_BASE_URL</code>)
                    in environment secrets.
                  </p>
                </div>
              } @else {
                <div
                  class="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#16864A]/20 bg-white px-4 py-2.5 text-xs text-[#29526D]"
                >
                  <div class="flex items-center gap-2">
                    <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !text-[#16864A]" aria-hidden="true">
                      cloud_done
                    </mat-icon>
                    <span>
                      <strong class="font-bold text-[#102C3F]">Cloudflare R2 Active</strong> —
                      Uploaded images push directly to R2 and only the image URL is stored in Firestore.
                    </span>
                  </div>
                  <span class="font-mono text-[11px] font-semibold text-[#16864A]">
                    {{
                      firebase.r2Status().publicBaseUrlConfigured
                        ? 'Serving via R2 Public CDN URL'
                        : 'Serving via R2 Edge Proxy'
                    }}
                  </span>
                </div>
              }
            }

            @if (activeSection() === 'inquiries') {
              <!-- KPI Metric Strip -->
              <section aria-label="Inquiry summary" class="mb-6">
                <div
                  class="grid grid-cols-2 divide-y divide-[#102C3F]/10 overflow-hidden rounded-2xl border border-[#102C3F]/10 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0"
                >
                  <div class="px-5 py-4">
                    <p class="text-xs font-semibold text-[#4A687C]">Total Inquiries</p>
                    <p class="mt-1.5 text-2xl font-extrabold text-[#102C3F] tabular-nums">
                      {{ metrics().total }}
                    </p>
                  </div>
                  <div class="px-5 py-4">
                    <p class="text-xs font-semibold text-[#4A687C]">New Requests</p>
                    <p class="mt-1.5 text-2xl font-extrabold text-[#16864A] tabular-nums">
                      {{ metrics().newCount }}
                    </p>
                  </div>
                  <div class="px-5 py-4">
                    <p class="text-xs font-semibold text-[#4A687C]">Quoted</p>
                    <p class="mt-1.5 text-2xl font-extrabold text-[#102C3F] tabular-nums">
                      {{ metrics().quotedCount }}
                    </p>
                  </div>
                  <div class="px-5 py-4">
                    <p class="text-xs font-semibold text-[#4A687C]">Closed</p>
                    <p class="mt-1.5 text-2xl font-extrabold text-[#4A687C] tabular-nums">
                      {{ metrics().closedCount }}
                    </p>
                  </div>
                </div>

                <!-- Material Demand Breakdown Row -->
                <div
                  class="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[#4A687C]"
                >
                  <div class="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                    <span class="font-semibold text-[#102C3F]">Inquiries by Material:</span>
                    @for (item of adminCatalogList(); track item.materialSlug) {
                      <span>
                        {{ item.name }}:
                        <strong class="font-bold text-[#102C3F] tabular-nums">
                          {{ metrics().byMaterial[item.materialSlug] || 0 }}
                        </strong>
                      </span>
                    }
                  </div>
                  <span class="tabular-nums">
                    Showing {{ filteredInquiries().length }} of {{ inquiries().length }}
                  </span>
                </div>
              </section>

              <!-- Search & Filter Toolbar -->
              <section
                aria-label="Filter quotation inquiries"
                class="mb-5 rounded-2xl border border-[#102C3F]/10 bg-white p-4"
              >
                <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div
                    role="group"
                    aria-label="Filter by workflow status"
                    class="flex flex-wrap items-center gap-1.5"
                  >
                    @for (tab of statusFilterTabs; track tab.value) {
                      <button
                        type="button"
                        (click)="selectedStatusFilter.set(tab.value)"
                        [attr.aria-pressed]="selectedStatusFilter() === tab.value"
                        class="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                        [class]="
                          selectedStatusFilter() === tab.value
                            ? 'bg-[#102C3F] text-white'
                            : 'bg-[#F6FAFC] text-[#29526D] hover:bg-[#DDF3FA]/70 hover:text-[#102C3F]'
                        "
                      >
                        {{ tab.label }}
                      </button>
                    }
                  </div>

                  <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div class="relative flex-1 sm:w-64">
                      <label for="admin-search-input" class="sr-only">
                        Search inquiries by reference, name, company, or email
                      </label>
                      <mat-icon
                        class="pointer-events-none absolute top-1/2 left-3 !h-[18px] !w-[18px] -translate-y-1/2 !text-[18px] !text-[#4A687C]"
                        aria-hidden="true"
                      >
                        search
                      </mat-icon>
                      <input
                        id="admin-search-input"
                        type="search"
                        [formControl]="searchControl"
                        placeholder="Search ref, buyer, business…"
                        class="min-h-[38px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] py-1.5 pr-3 pl-9 text-sm text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div class="sm:w-48">
                      <label for="admin-material-filter" class="sr-only">Filter by material</label>
                      <select
                        id="admin-material-filter"
                        [formControl]="materialFilterControl"
                        class="min-h-[38px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-1.5 text-sm font-medium text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                      >
                        <option value="all">All Materials</option>
                        @for (item of adminCatalogList(); track item.materialSlug) {
                          <option [value]="item.materialSlug">{{ item.name }}</option>
                        }
                      </select>
                    </div>

                    @if (hasActiveFilters()) {
                      <button
                        type="button"
                        (click)="clearFilters()"
                        class="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-3 text-xs font-semibold text-[#16864A] hover:bg-[#EAF4E9]"
                      >
                        <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">close</mat-icon>
                        <span>Clear</span>
                      </button>
                    }
                  </div>
                </div>
              </section>

              <!-- Split Master-Detail Inquiries Workspace -->
              <div class="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
                <section
                  aria-label="Inquiries list"
                  class="overflow-hidden rounded-2xl border border-[#102C3F]/10 bg-white xl:col-span-7"
                >
                  @if (loadingInquiries()) {
                    <div class="divide-y divide-[#102C3F]/8 p-5">
                      @for (row of [1, 2, 3, 4]; track row) {
                        <div class="flex items-center justify-between gap-4 py-4">
                          <div class="space-y-2">
                            <div class="h-3.5 w-32 animate-pulse rounded bg-[#102C3F]/10"></div>
                            <div class="h-4 w-52 animate-pulse rounded bg-[#102C3F]/8"></div>
                          </div>
                          <div class="h-6 w-20 animate-pulse rounded-md bg-[#102C3F]/8"></div>
                        </div>
                      }
                    </div>
                  } @else if (filteredInquiries().length === 0) {
                    <div class="px-6 py-14 text-center">
                      <mat-icon
                        class="!h-[34px] !w-[34px] !text-[34px] !text-[#4A687C]/60"
                        aria-hidden="true"
                      >
                        inbox
                      </mat-icon>
                      <h2 class="mt-3 text-base font-bold text-[#102C3F]">
                        {{
                          hasActiveFilters()
                            ? 'No inquiries match your filters'
                            : 'No quotation inquiries yet'
                        }}
                      </h2>
                      <p class="mx-auto mt-1.5 max-w-sm text-sm text-[#4A687C]">
                        {{
                          hasActiveFilters()
                            ? 'Try adjusting the search text, status filter, or material selection.'
                            : 'Commercial inquiries submitted from the quotation form sync here automatically.'
                        }}
                      </p>
                      <div class="mt-5 flex justify-center gap-3">
                        @if (hasActiveFilters()) {
                          <button
                            type="button"
                            (click)="clearFilters()"
                            class="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#16864A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#116D3B]"
                          >
                            <span>Reset Filters</span>
                          </button>
                        } @else {
                          <a
                            routerLink="/contact"
                            class="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#16864A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#116D3B]"
                          >
                            <span>Open Quotation Form</span>
                            <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                              arrow_forward
                            </mat-icon>
                          </a>
                        }
                      </div>
                    </div>
                  } @else {
                    <div class="overflow-x-auto">
                      <table class="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr
                            class="border-b border-[#102C3F]/10 bg-[#F6FAFC] text-[11px] font-bold tracking-[0.08em] text-[#4A687C] uppercase"
                          >
                            <th scope="col" class="px-4 py-3">Reference & Buyer</th>
                            <th scope="col" class="hidden px-4 py-3 sm:table-cell">Materials</th>
                            <th scope="col" class="px-4 py-3">Status</th>
                            <th scope="col" class="px-4 py-3 text-right">Submitted</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-[#102C3F]/8">
                          @for (record of filteredInquiries(); track record.id) {
                            <tr
                              (click)="selectInquiry(record.id)"
                              (keydown.enter)="selectInquiry(record.id)"
                              (keydown.space)="selectInquiry(record.id); $event.preventDefault()"
                              tabindex="0"
                              [attr.aria-selected]="selectedInquiry()?.id === record.id"
                              class="cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16864A] focus-visible:ring-inset"
                              [class]="
                                selectedInquiry()?.id === record.id
                                  ? 'bg-[#DDF3FA]/55'
                                  : 'hover:bg-[#F6FAFC]'
                              "
                            >
                              <td class="px-4 py-3.5 align-top">
                                <p class="font-mono text-xs font-bold text-[#16864A] tabular-nums">
                                  {{ record.reference }}
                                </p>
                                <p class="mt-0.5 font-semibold text-[#102C3F]">
                                  {{ record.fullName }}
                                </p>
                                @if (record.companyName) {
                                  <p class="text-xs text-[#4A687C]">{{ record.companyName }}</p>
                                }
                              </td>
                              <td class="hidden px-4 py-3.5 align-top text-xs text-[#29526D] sm:table-cell">
                                {{ formatMaterials(record.materials) }}
                              </td>
                              <td class="px-4 py-3.5 align-top">
                                <span
                                  class="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold tracking-[0.04em] uppercase"
                                  [class]="statusBadgeClass(record.status)"
                                >
                                  {{ record.status }}
                                </span>
                              </td>
                              <td
                                class="px-4 py-3.5 text-right align-top text-xs text-[#4A687C] tabular-nums whitespace-nowrap"
                              >
                                {{ record.createdAtIso | date: 'MMM d, y' }}
                              </td>
                            </tr>
                          }
                        </tbody>
                      </table>
                    </div>
                  }
                </section>

                <!-- Selected Inquiry Inspector -->
                <section
                  aria-label="Inquiry details"
                  class="rounded-2xl border border-[#102C3F]/10 bg-white p-6 xl:sticky xl:top-22 xl:col-span-5"
                >
                  @if (selectedInquiry(); as detail) {
                    <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[#102C3F]/10 pb-4">
                      <div>
                        <p class="font-mono text-xs font-bold text-[#16864A] tabular-nums">
                          {{ detail.reference }}
                        </p>
                        <h2 class="mt-1 text-xl font-extrabold tracking-[-0.02em] text-[#102C3F]">
                          {{ detail.fullName }}
                        </h2>
                        @if (detail.companyName) {
                          <p class="text-sm font-medium text-[#29526D]">{{ detail.companyName }}</p>
                        }
                      </div>
                      <span
                        class="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold tracking-[0.05em] uppercase"
                        [class]="statusBadgeClass(detail.status)"
                      >
                        {{ detail.status }}
                      </span>
                    </div>

                    <div class="mt-5">
                      <p class="text-xs font-bold tracking-[0.08em] text-[#4A687C] uppercase">
                        Workflow Status
                      </p>
                      <div class="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        @for (st of workflowStatuses; track st) {
                          <button
                            type="button"
                            (click)="changeStatus(detail, st)"
                            [disabled]="updatingId() === detail.id"
                            [attr.aria-pressed]="detail.status === st"
                            class="min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition-colors disabled:opacity-55"
                            [class]="
                              detail.status === st
                                ? 'border-[#16864A] bg-[#16864A] text-white'
                                : 'border-[#102C3F]/15 bg-white text-[#102C3F] hover:border-[#16864A] hover:text-[#16864A]'
                            "
                          >
                            {{ st }}
                          </button>
                        }
                      </div>
                    </div>

                    <dl class="mt-6 space-y-3.5 border-t border-[#102C3F]/10 pt-5 text-sm">
                      <div class="flex items-start justify-between gap-4">
                        <dt class="text-xs font-semibold text-[#4A687C]">Submitted</dt>
                        <dd class="text-right font-medium text-[#102C3F] tabular-nums">
                          {{ detail.createdAtIso | date: 'medium' }}
                        </dd>
                      </div>
                      <div class="flex items-start justify-between gap-4">
                        <dt class="text-xs font-semibold text-[#4A687C]">Email</dt>
                        <dd class="text-right font-medium text-[#102C3F] break-all">
                          <a
                            [href]="'mailto:' + detail.email"
                            class="underline decoration-[#102C3F]/25 underline-offset-2 hover:text-[#16864A]"
                          >
                            {{ detail.email }}
                          </a>
                        </dd>
                      </div>
                      <div class="flex items-start justify-between gap-4">
                        <dt class="text-xs font-semibold text-[#4A687C]">Phone / WhatsApp</dt>
                        <dd class="text-right font-medium text-[#102C3F] tabular-nums">
                          <a
                            [href]="'tel:' + detail.phone"
                            class="underline decoration-[#102C3F]/25 underline-offset-2 hover:text-[#16864A]"
                          >
                            {{ detail.phone }}
                          </a>
                        </dd>
                      </div>
                      <div class="flex items-start justify-between gap-4">
                        <dt class="text-xs font-semibold text-[#4A687C]">Materials</dt>
                        <dd class="text-right font-semibold text-[#102C3F]">
                          {{ formatMaterials(detail.materials) }}
                        </dd>
                      </div>
                      @if (detail.quantityNotes) {
                        <div class="flex items-start justify-between gap-4">
                          <dt class="text-xs font-semibold text-[#4A687C]">Quantity / Schedule</dt>
                          <dd class="text-right font-medium text-[#102C3F]">
                            {{ detail.quantityNotes }}
                          </dd>
                        </div>
                      }
                    </dl>

                    <div class="mt-5 border-t border-[#102C3F]/10 pt-5">
                      <p class="text-xs font-bold tracking-[0.08em] text-[#4A687C] uppercase">
                        Inquiry Details
                      </p>
                      <p
                        class="mt-2 whitespace-pre-line rounded-xl bg-[#F6FAFC] p-4 text-sm leading-relaxed text-[#29526D]"
                      >
                        {{ detail.message }}
                      </p>
                    </div>

                    <div class="mt-5 flex flex-wrap gap-2.5">
                      <a
                        [href]="replyWhatsAppUrl(detail)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full bg-[#16864A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#116D3B] whitespace-nowrap"
                      >
                        <mat-icon class="!h-[17px] !w-[17px] !text-[17px]" aria-hidden="true">chat</mat-icon>
                        <span>Reply on WhatsApp</span>
                      </a>
                      <a
                        [href]="replyMailtoUrl(detail)"
                        class="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full border border-[#102C3F]/20 bg-white px-4 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
                      >
                        <mat-icon class="!h-[17px] !w-[17px] !text-[17px]" aria-hidden="true">
                          mail_outline
                        </mat-icon>
                        <span>Reply via Email</span>
                      </a>
                    </div>

                    <div class="mt-6 border-t border-[#102C3F]/10 pt-4">
                      @if (confirmDeleteId() === detail.id) {
                        <div class="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
                          <p class="text-xs font-semibold text-red-900">
                            Permanently delete inquiry {{ detail.reference }}?
                          </p>
                          <div class="mt-3 flex items-center gap-2.5">
                            <button
                              type="button"
                              (click)="confirmDeleteInquiry(detail)"
                              [disabled]="deletingId() === detail.id"
                              class="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                            >
                              <mat-icon class="!h-[15px] !w-[15px] !text-[15px]" aria-hidden="true">
                                delete_forever
                              </mat-icon>
                              <span>{{ deletingId() === detail.id ? 'Deleting…' : 'Confirm Delete' }}</span>
                            </button>
                            <button
                              type="button"
                              (click)="confirmDeleteId.set(null)"
                              class="inline-flex min-h-[36px] items-center rounded-lg border border-[#102C3F]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#102C3F] hover:bg-[#F6FAFC]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      } @else {
                        <button
                          type="button"
                          (click)="confirmDeleteId.set(detail.id)"
                          class="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#4A687C] transition-colors hover:text-red-700"
                        >
                          <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                            delete_outline
                          </mat-icon>
                          <span>Delete Inquiry Record</span>
                        </button>
                      }
                    </div>
                  } @else {
                    <div class="py-12 text-center">
                      <mat-icon
                        class="!h-[30px] !w-[30px] !text-[30px] !text-[#4A687C]/60"
                        aria-hidden="true"
                      >
                        touch_app
                      </mat-icon>
                      <p class="mt-2.5 text-sm font-semibold text-[#102C3F]">
                        Select an inquiry to inspect
                      </p>
                      <p class="mt-1 text-xs text-[#4A687C]">
                        Click any row in the list to view full details, update workflow status, or
                        reply directly to the customer.
                      </p>
                    </div>
                  }
                </section>
              </div>
            } @else if (activeSection() === 'availability') {
              <!-- Section B: Firestore Material Catalog & Live Availability CRUD + Device Image Upload -->
              <section aria-label="Material catalog management" class="space-y-6">
                <!-- Overview Banner -->
                <div
                  class="flex flex-col justify-between gap-4 rounded-2xl border border-[#102C3F]/10 bg-white p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 class="text-base font-extrabold text-[#102C3F]">
                      Firestore Material Catalog — Add, Edit, Upload Photos & Delete
                    </h2>
                    <p class="mt-1 text-sm text-[#29526D]">
                      Add new coconut materials, edit descriptions and applications, upload photos
                      directly from your device, or delete items. All published changes sync live
                      from Firestore to the
                      <a routerLink="/" class="font-semibold text-[#16864A] hover:underline">Home</a>,
                      <a routerLink="/products" class="font-semibold text-[#16864A] hover:underline">
                        Products
                      </a>,
                      and
                      <a routerLink="/contact" class="font-semibold text-[#16864A] hover:underline">
                        Contact
                      </a>
                      pages.
                    </p>
                  </div>
                  <div class="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      (click)="startNewMaterial()"
                      class="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#16864A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#116D3B]"
                    >
                      <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">add</mat-icon>
                      <span>Add New Material</span>
                    </button>
                    <a
                      routerLink="/products"
                      class="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#102C3F]/15 px-4 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A]"
                    >
                      <span>Preview Products Page</span>
                      <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                        arrow_forward
                      </mat-icon>
                    </a>
                  </div>
                </div>

                <!-- Material Composer Form (Add New OR Edit Selected Material) -->
                <div class="rounded-2xl border border-[#102C3F]/15 bg-white p-6">
                  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#102C3F]/10 pb-4">
                    <div class="flex items-center gap-2.5">
                      <mat-icon
                        class="!h-[20px] !w-[20px] !text-[20px] !text-[#16864A]"
                        aria-hidden="true"
                      >
                        {{ editingMaterialSlug() ? 'edit_note' : 'add_box' }}
                      </mat-icon>
                      <div>
                        <h3 class="text-base font-extrabold text-[#102C3F]">
                          {{
                            editingMaterialSlug()
                              ? 'Edit Material: ' + materialEditorForm.controls.name.value
                              : 'Add New Material to Firestore Catalog'
                          }}
                        </h3>
                        <p class="text-xs text-[#4A687C]">
                          @if (editingMaterialSlug(); as activeSlug) {
                            Firestore Document ID:
                            <span class="font-mono font-semibold text-[#102C3F]">
                              materialAvailability/{{ activeSlug }}
                            </span>
                          } @else {
                            Create a new raw material with custom text and a photo uploaded from your
                            device.
                          }
                        </p>
                      </div>
                    </div>

                    @if (editingMaterialSlug()) {
                      <button
                        type="button"
                        (click)="startNewMaterial()"
                        class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-1.5 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A]"
                      >
                        <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">add</mat-icon>
                        <span>Switch to Add New Material</span>
                      </button>
                    }
                  </div>

                  <form
                    [formGroup]="materialEditorForm"
                    (ngSubmit)="submitMaterialEditor(true)"
                    class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12"
                  >
                    <!-- Left Column: Device Image Upload to Cloudflare R2 & Preview -->
                    <div class="space-y-4 lg:col-span-4">
                      <p class="text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase">
                        Material Photograph (Cloudflare R2 -> Firestore Link)
                      </p>

                      <div class="overflow-hidden rounded-2xl border border-[#102C3F]/12 bg-[#F6FAFC]">
                        @if (materialEditorForm.controls.imageUrl.value) {
                          <img
                            [src]="materialEditorForm.controls.imageUrl.value"
                            [alt]="materialEditorForm.controls.imageAlt.value || 'Material preview'"
                            referrerpolicy="no-referrer"
                            class="aspect-4/3 w-full object-cover"
                          />
                        } @else {
                          <div class="flex aspect-4/3 flex-col items-center justify-center p-6 text-center">
                            <mat-icon
                              class="!h-[32px] !w-[32px] !text-[32px] !text-[#4A687C]/60"
                              aria-hidden="true"
                            >
                              image
                            </mat-icon>
                            <p class="mt-2 text-xs font-medium text-[#4A687C]">
                              Upload a photograph from your device to Cloudflare R2
                            </p>
                          </div>
                        }
                      </div>

                      <!-- Device File Input Button -->
                      <div class="space-y-2.5">
                        <label
                          for="material-device-image-input"
                          class="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#16864A] bg-[#EAF4E9]/65 px-4 py-2.5 text-xs font-bold text-[#102C3F] transition-colors hover:bg-[#EAF4E9]"
                        >
                          <mat-icon
                            class="!h-[18px] !w-[18px] !text-[18px] !text-[#16864A]"
                            aria-hidden="true"
                          >
                            upload_file
                          </mat-icon>
                          <span>
                            {{
                              uploadingMaterialImage()
                                ? 'Uploading photo to Cloudflare R2…'
                                : 'Upload Photo to Cloudflare R2'
                            }}
                          </span>
                        </label>
                        <input
                          id="material-device-image-input"
                          type="file"
                          accept="image/*"
                          (change)="onMaterialFileSelected($event)"
                          class="sr-only"
                        />

                        <!-- Preset Photos Fallback Selector -->
                        <div class="flex flex-wrap items-center gap-1.5 pt-1">
                          <span class="text-[11px] font-semibold text-[#4A687C]">Presets:</span>
                          @for (preset of presetPhotos; track preset.label) {
                            <button
                              type="button"
                              (click)="applyPresetPhoto(preset.url, preset.alt)"
                              class="rounded-lg border border-[#102C3F]/12 bg-[#F6FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#29526D] transition-colors hover:border-[#16864A] hover:text-[#102C3F]"
                            >
                              {{ preset.label }}
                            </button>
                          }
                        </div>
                      </div>

                      @if (materialValidationErrors().imageUrl; as err) {
                        <p class="text-xs font-medium text-red-700">{{ err }}</p>
                      }

                      <div>
                        <div class="flex items-center justify-between">
                          <label
                            for="material-editor-image-alt"
                            class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                          >
                            Image Alt Text
                          </label>
                          <span class="text-[11px] text-[#4A687C] tabular-nums">
                            {{ materialEditorForm.controls.imageAlt.value.length }} /
                            {{ materialLimits.imageAltMax }}
                          </span>
                        </div>
                        <input
                          id="material-editor-image-alt"
                          type="text"
                          formControlName="imageAlt"
                          [attr.maxlength]="materialLimits.imageAltMax"
                          placeholder="Describe the coconut material photo…"
                          class="mt-1.5 min-h-[40px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2 text-sm text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                        />
                        @if (materialValidationErrors().imageAlt; as err) {
                          <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                        }
                      </div>
                    </div>

                    <!-- Right Column: Material Text & Availability Fields -->
                    <div class="space-y-4 lg:col-span-8">
                      <div class="grid grid-cols-1 gap-4 sm:grid-cols-12">
                        <div class="sm:col-span-6">
                          <div class="flex items-center justify-between">
                            <label
                              for="material-editor-name"
                              class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                            >
                              Material Name
                            </label>
                            <span class="text-[11px] text-[#4A687C] tabular-nums">
                              {{ materialEditorForm.controls.name.value.length }} /
                              {{ materialLimits.nameMax }}
                            </span>
                          </div>
                          <input
                            id="material-editor-name"
                            type="text"
                            formControlName="name"
                            [attr.maxlength]="materialLimits.nameMax"
                            placeholder="e.g., Coconut Husks, Coir Pith Blocks…"
                            class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2 text-sm font-semibold text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                          />
                          @if (materialValidationErrors().name; as err) {
                            <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                          }
                        </div>

                        <div class="sm:col-span-2">
                          <label
                            for="material-editor-index"
                            class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                          >
                            Order Index
                          </label>
                          <input
                            id="material-editor-index"
                            type="text"
                            formControlName="index"
                            [attr.maxlength]="materialLimits.indexMax"
                            placeholder="01"
                            class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-2 text-sm font-bold text-[#102C3F] tabular-nums focus:border-[#16864A] focus:bg-white focus:outline-none"
                          />
                          @if (materialValidationErrors().index; as err) {
                            <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                          }
                        </div>

                        <div class="sm:col-span-4">
                          <label
                            for="material-editor-availability"
                            class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                          >
                            Supply Status
                          </label>
                          <select
                            id="material-editor-availability"
                            formControlName="availability"
                            class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-2 text-sm font-medium text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                          >
                            @for (option of availabilityOptions; track option.value) {
                              <option [value]="option.value">{{ option.label }}</option>
                            }
                          </select>
                        </div>
                      </div>

                      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <div class="flex items-center justify-between">
                            <label
                              for="material-editor-short"
                              class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                            >
                              Home Summary Copy
                            </label>
                            <span class="text-[11px] text-[#4A687C] tabular-nums">
                              {{ materialEditorForm.controls.shortDescription.value.length }} /
                              {{ materialLimits.shortDescriptionMax }}
                            </span>
                          </div>
                          <textarea
                            id="material-editor-short"
                            formControlName="shortDescription"
                            rows="3"
                            [attr.maxlength]="materialLimits.shortDescriptionMax"
                            placeholder="Concise summary displayed on the Home page…"
                            class="mt-1.5 w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2.5 text-sm text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                          ></textarea>
                          @if (materialValidationErrors().shortDescription; as err) {
                            <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                          }
                        </div>

                        <div>
                          <div class="flex items-center justify-between">
                            <label
                              for="material-editor-full"
                              class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                            >
                              Products Page Description
                            </label>
                            <span class="text-[11px] text-[#4A687C] tabular-nums">
                              {{ materialEditorForm.controls.fullDescription.value.length }} /
                              {{ materialLimits.fullDescriptionMax }}
                            </span>
                          </div>
                          <textarea
                            id="material-editor-full"
                            formControlName="fullDescription"
                            rows="3"
                            [attr.maxlength]="materialLimits.fullDescriptionMax"
                            placeholder="Detailed B2B description displayed on the Products page…"
                            class="mt-1.5 w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2.5 text-sm text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                          ></textarea>
                          @if (materialValidationErrors().fullDescription; as err) {
                            <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                          }
                        </div>
                      </div>

                      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <div class="flex items-center justify-between">
                            <label
                              for="material-editor-applications"
                              class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                            >
                              Typical Applications (One per line, max 6)
                            </label>
                          </div>
                          <textarea
                            id="material-editor-applications"
                            formControlName="applicationsText"
                            rows="3"
                            placeholder="Coir fibre extraction&#10;Horticultural media&#10;Agricultural mulching"
                            class="mt-1.5 w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2.5 text-sm text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                          ></textarea>
                          @if (materialValidationErrors().applications; as err) {
                            <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                          }
                        </div>

                        <div>
                          <div class="flex items-center justify-between">
                            <label
                              for="material-editor-note"
                              class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                            >
                              Public Seasonal Supply Note
                            </label>
                            <span class="text-[11px] text-[#4A687C] tabular-nums">
                              {{ materialEditorForm.controls.note.value.length }} /
                              {{ materialLimits.noteMax }}
                            </span>
                          </div>
                          <textarea
                            id="material-editor-note"
                            formControlName="note"
                            rows="3"
                            [attr.maxlength]="materialLimits.noteMax"
                            placeholder="Factual seasonal supply or preparation note shown on Products page…"
                            class="mt-1.5 w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2.5 text-sm text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                          ></textarea>
                        </div>
                      </div>

                      <div class="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#102C3F]/10 pt-4">
                        <button
                          type="button"
                          (click)="startNewMaterial()"
                          class="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#102C3F]/15 bg-white px-4 py-2 text-xs font-semibold text-[#29526D] transition-colors hover:border-[#102C3F]/35 hover:text-[#102C3F]"
                        >
                          Reset Form
                        </button>
                        <button
                          type="button"
                          (click)="submitMaterialEditor(false)"
                          [disabled]="savingEditorMaterial() || uploadingMaterialImage()"
                          class="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#102C3F]/20 bg-white px-5 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#102C3F]/40 disabled:opacity-60"
                        >
                          <span>Save as Draft</span>
                        </button>
                        <button
                          type="submit"
                          [disabled]="savingEditorMaterial() || uploadingMaterialImage()"
                          class="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#16864A] px-6 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#116D3B] disabled:opacity-60"
                        >
                          <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                            publish
                          </mat-icon>
                          <span>
                            {{
                              savingEditorMaterial()
                                ? 'Saving to Firestore…'
                                : editingMaterialSlug()
                                  ? 'Update & Publish to Website'
                                  : 'Add & Publish to Website'
                            }}
                          </span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>

                <!-- Live Firestore Catalog List (Quick Photo Upload, Edit, Publish/Unpublish, Delete) -->
                <div class="space-y-4">
                  <div class="flex items-center justify-between px-1">
                    <h3 class="text-sm font-extrabold tracking-[0.04em] text-[#102C3F] uppercase">
                      Catalog Materials ({{ adminCatalogList().length }})
                    </h3>
                    <p class="text-xs text-[#4A687C]">
                      Click "Edit Text & Photo" to load any item into the editor above, or upload a
                      new photo directly on the card.
                    </p>
                  </div>

                  @for (item of adminCatalogList(); track item.materialSlug) {
                    @let savedDoc = firestoreMaterials()[item.materialSlug];
                    <article
                      class="overflow-hidden rounded-2xl border bg-white transition-colors"
                      [class]="
                        editingMaterialSlug() === item.materialSlug
                          ? 'border-[#16864A] ring-2 ring-[#16864A]/20'
                          : 'border-[#102C3F]/10'
                      "
                    >
                      <div class="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
                        <!-- Image + Quick Device Upload -->
                        <div class="space-y-3 lg:col-span-3">
                          <div class="overflow-hidden rounded-xl border border-[#102C3F]/10 bg-[#F6FAFC]">
                            <img
                              [src]="item.imageUrl"
                              [alt]="item.imageAlt"
                              referrerpolicy="no-referrer"
                              class="aspect-4/3 w-full object-cover"
                            />
                          </div>

                          <label
                            [for]="'quick-photo-' + item.materialSlug"
                            class="flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:bg-[#EAF4E9]/50 hover:text-[#16864A]"
                          >
                            <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                              photo_camera
                            </mat-icon>
                            <span>
                              {{
                                savingMaterialSlug() === item.materialSlug
                                  ? 'Uploading to Cloudflare R2…'
                                  : 'Change Photo (R2 Upload)'
                              }}
                            </span>
                          </label>
                          <input
                            [id]="'quick-photo-' + item.materialSlug"
                            type="file"
                            accept="image/*"
                            (change)="onQuickCardMaterialFileSelected(item, $event)"
                            class="sr-only"
                          />
                        </div>

                        <!-- Material Details & Actions -->
                        <div class="flex flex-col justify-between space-y-4 lg:col-span-9">
                          <div>
                            <div class="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div class="flex flex-wrap items-center gap-2">
                                  <span
                                    class="text-xs font-bold tracking-[0.12em] text-[#16864A] tabular-nums"
                                  >
                                    {{ item.index }} · {{ item.materialSlug }}
                                  </span>
                                  <span
                                    class="rounded-md px-2 py-0.5 text-[11px] font-bold tracking-[0.04em] uppercase"
                                    [class]="
                                      item.published
                                        ? 'bg-[#EAF4E9] text-[#16864A]'
                                        : 'bg-amber-100/80 text-amber-900'
                                    "
                                  >
                                    {{
                                      savedDoc
                                        ? item.published
                                          ? 'Published Live in Firestore'
                                          : 'Draft (Hidden)'
                                        : 'Initial Catalog (Ready to Sync)'
                                    }}
                                  </span>
                                  <span
                                    class="rounded-md bg-[#DDF3FA] px-2 py-0.5 text-[11px] font-semibold text-[#102C3F]"
                                  >
                                    {{ availabilityMeta(item.availability).label }}
                                  </span>
                                </div>
                                <h4 class="mt-2 text-xl font-extrabold text-[#102C3F]">
                                  {{ item.name }}
                                </h4>
                              </div>

                              <!-- Card Action Buttons -->
                              <div class="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  (click)="editMaterialInForm(item)"
                                  class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A]"
                                >
                                  <mat-icon class="!h-[15px] !w-[15px] !text-[15px]" aria-hidden="true">
                                    edit
                                  </mat-icon>
                                  <span>Edit Text & Photo</span>
                                </button>

                                <button
                                  type="button"
                                  (click)="toggleMaterialPublished(item)"
                                  [disabled]="savingMaterialSlug() === item.materialSlug"
                                  class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-55"
                                  [class]="
                                    item.published
                                      ? 'border-[#102C3F]/15 bg-white text-[#102C3F] hover:border-[#102C3F]/35'
                                      : 'border-[#16864A] bg-[#16864A] text-white hover:bg-[#116D3B]'
                                  "
                                >
                                  <span>{{ item.published ? 'Unpublish' : 'Publish Live' }}</span>
                                </button>

                                @if (confirmDeleteMaterialSlug() === item.materialSlug) {
                                  <button
                                    type="button"
                                    (click)="confirmDeleteMaterial(item)"
                                    [disabled]="deletingMaterialSlug() === item.materialSlug"
                                    class="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                                  >
                                    <span>
                                      {{
                                        deletingMaterialSlug() === item.materialSlug
                                          ? 'Deleting…'
                                          : 'Confirm Delete'
                                      }}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    (click)="confirmDeleteMaterialSlug.set(null)"
                                    class="inline-flex min-h-[36px] items-center rounded-xl border border-[#102C3F]/15 px-2.5 py-1.5 text-xs font-semibold text-[#102C3F]"
                                  >
                                    Cancel
                                  </button>
                                } @else {
                                  <button
                                    type="button"
                                    (click)="confirmDeleteMaterialSlug.set(item.materialSlug)"
                                    aria-label="Delete material from catalog"
                                    class="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-red-200 bg-red-50/50 px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
                                  >
                                    <mat-icon class="!h-[15px] !w-[15px] !text-[15px]" aria-hidden="true">
                                      delete_outline
                                    </mat-icon>
                                    <span>Delete</span>
                                  </button>
                                }
                              </div>
                            </div>

                            <div class="mt-4 grid grid-cols-1 gap-4 border-t border-[#102C3F]/10 pt-4 sm:grid-cols-2">
                              <div>
                                <p class="text-[11px] font-bold tracking-[0.06em] text-[#4A687C] uppercase">
                                  Home Summary Copy
                                </p>
                                <p class="mt-1 text-sm leading-relaxed text-[#29526D]">
                                  {{ item.shortDescription }}
                                </p>
                              </div>
                              <div>
                                <p class="text-[11px] font-bold tracking-[0.06em] text-[#4A687C] uppercase">
                                  Products Page Description
                                </p>
                                <p class="mt-1 text-sm leading-relaxed text-[#29526D]">
                                  {{ item.fullDescription }}
                                </p>
                              </div>
                            </div>

                            <div class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <p class="text-[11px] font-bold tracking-[0.06em] text-[#4A687C] uppercase">
                                  Typical Applications
                                </p>
                                <p class="mt-1 text-xs leading-relaxed text-[#102C3F]">
                                  {{ item.applications.join(' · ') }}
                                </p>
                              </div>
                              @if (item.note) {
                                <div>
                                  <p class="text-[11px] font-bold tracking-[0.06em] text-[#4A687C] uppercase">
                                    Public Seasonal Supply Note
                                  </p>
                                  <p class="mt-1 text-xs leading-relaxed text-[#29526D]">
                                    {{ item.note }}
                                  </p>
                                </div>
                              }
                            </div>
                          </div>

                          @if (item.updatedAtIso) {
                            <p class="border-t border-[#102C3F]/8 pt-2.5 text-[11px] text-[#4A687C] tabular-nums">
                              Last synced to Firestore {{ item.updatedAtIso | date: 'medium' }}
                            </p>
                          }
                        </div>
                      </div>
                    </article>
                  }
                </div>
              </section>
            } @else if (activeSection() === 'images') {
              <!-- Section D: Page & Section Text & Images Manager (Update Every Text & Image in Every Section on Every Page) -->
              <section aria-label="Page and section text and images manager" class="space-y-6">
                <!-- Overview & Page Filter Banner -->
                <div class="rounded-2xl border border-[#102C3F]/10 bg-white p-6">
                  <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 class="text-base font-extrabold text-[#102C3F]">
                        Every Section’s Text & Image Across All Pages (Firestore Live Sync)
                      </h2>
                      <p class="mt-1 text-sm text-[#29526D]">
                        Edit section headlines, accent words, descriptions, button labels, badges,
                        and highlights, or upload new photographs directly from your device. Use
                        <code class="rounded bg-[#F6FAFC] px-1.5 py-0.5 font-mono text-xs text-[#102C3F]">|</code>
                        to separate multi-part headlines or badge items. All saved changes sync
                        immediately to the live website via Firestore.
                      </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      <span
                        class="rounded-full bg-[#EAF4E9] px-3.5 py-1.5 text-xs font-bold text-[#16864A] tabular-nums"
                      >
                        {{ customizedSiteImagesCount() }} of {{ siteImageSlots.length }} section
                        slots customized
                      </span>
                    </div>
                  </div>

                  <!-- Page Filter Tabs -->
                  <div
                    role="group"
                    aria-label="Filter section slots by website page"
                    class="mt-5 flex flex-wrap items-center gap-2 border-t border-[#102C3F]/10 pt-4"
                  >
                    @for (tab of imagePageTabs; track tab.value) {
                      <button
                        type="button"
                        (click)="selectedImagePageFilter.set(tab.value)"
                        [attr.aria-pressed]="selectedImagePageFilter() === tab.value"
                        class="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
                        [class]="
                          selectedImagePageFilter() === tab.value
                            ? 'bg-[#102C3F] text-white'
                            : 'bg-[#F6FAFC] text-[#29526D] hover:bg-[#DDF3FA]/70 hover:text-[#102C3F]'
                        "
                      >
                        <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                          {{ tab.icon }}
                        </mat-icon>
                        <span>{{ tab.label }}</span>
                      </button>
                    }
                  </div>
                </div>

                <!-- Page & Section Text + Image Slots Grid -->
                <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  @for (slot of filteredSiteImages(); track slot.slotId) {
                    <article
                      class="flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 transition-colors"
                      [class]="
                        slot.isCustomized
                          ? 'border-[#16864A]/45 ring-1 ring-[#16864A]/20'
                          : 'border-[#102C3F]/10'
                      "
                    >
                      <div>
                        <!-- Header: Page Badge + Section Title + Status -->
                        <div class="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div class="flex flex-wrap items-center gap-2">
                              <span
                                class="rounded-md bg-[#DDF3FA] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                              >
                                {{ slot.pageLabel }}
                              </span>
                              <span
                                class="rounded-md px-2 py-0.5 text-[11px] font-bold tracking-[0.04em] uppercase"
                                [class]="
                                  slot.isCustomized
                                    ? 'bg-[#EAF4E9] text-[#16864A]'
                                    : 'bg-[#F6FAFC] text-[#4A687C]'
                                "
                              >
                                {{
                                  slot.isCustomized
                                    ? 'Customized in Firestore'
                                    : 'Default Text & Photo'
                                }}
                              </span>
                            </div>
                            <h3 class="mt-2 text-base font-extrabold text-[#102C3F]">
                              {{ slot.sectionLabel }}
                            </h3>
                            <p class="mt-1 text-xs leading-relaxed text-[#4A687C]">
                              {{ slot.description }}
                            </p>
                          </div>
                          <span class="font-mono text-[11px] font-semibold text-[#4A687C]">
                            siteImages/{{ slot.slotId }}
                          </span>
                        </div>

                        <!-- Live Image Preview -->
                        <div
                          class="mt-4 overflow-hidden rounded-xl border border-[#102C3F]/10 bg-[#F6FAFC]"
                        >
                          @if (slot.imageUrl) {
                            <img
                              [src]="slot.imageUrl"
                              [alt]="slot.imageAlt"
                              referrerpolicy="no-referrer"
                              class="aspect-16/9 w-full object-cover"
                              [class]="
                                slot.slotId === 'brand-logo'
                                  ? 'object-contain p-4 bg-white'
                                  : 'object-cover'
                              "
                            />
                          } @else {
                            <div
                              class="flex aspect-16/9 flex-col items-center justify-center bg-[#FAF9F5] p-6 text-center"
                            >
                              <mat-icon
                                class="!h-[30px] !w-[30px] !text-[30px] !text-[#4A687C]/70"
                                aria-hidden="true"
                              >
                                wallpaper
                              </mat-icon>
                              <p class="mt-2 text-xs font-semibold text-[#102C3F]">
                                No background image set
                              </p>
                              <p class="mt-0.5 text-[11px] text-[#4A687C]">
                                Upload a photo or choose a quick preset below to add a section
                                background.
                              </p>
                            </div>
                          }
                        </div>

                        <!-- Upload Photo from Device + Remove / Reset -->
                        <div class="mt-4 flex flex-wrap items-center gap-2.5">
                          <label
                            [for]="'site-slot-upload-' + slot.slotId"
                            class="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#16864A] bg-[#EAF4E9]/65 px-4 py-2 text-xs font-bold text-[#102C3F] transition-colors hover:bg-[#EAF4E9]"
                          >
                            <mat-icon
                              class="!h-[18px] !w-[18px] !text-[18px] !text-[#16864A]"
                              aria-hidden="true"
                            >
                              upload_file
                            </mat-icon>
                            <span>
                              {{
                                savingSiteSlotId() === slot.slotId
                                  ? 'Uploading to R2 & Linking…'
                                  : slot.allowOptionalImage && !slot.imageUrl
                                    ? 'Add Background Photo (R2)'
                                    : 'Upload Photo to R2'
                              }}
                            </span>
                          </label>
                          <input
                            [id]="'site-slot-upload-' + slot.slotId"
                            type="file"
                            accept="image/*"
                            (change)="onSiteImageFileSelected(slot, $event)"
                            class="sr-only"
                          />

                          @if (slot.allowOptionalImage && slot.imageUrl) {
                            <button
                              type="button"
                              (click)="removeSiteSlotImage(slot)"
                              [disabled]="savingSiteSlotId() === slot.slotId"
                              class="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-800 disabled:opacity-55"
                            >
                              <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                                hide_image
                              </mat-icon>
                              <span>Remove Background</span>
                            </button>
                          }

                          @if (slot.isCustomized) {
                            <button
                              type="button"
                              (click)="resetSiteSlot(slot)"
                              [disabled]="savingSiteSlotId() === slot.slotId"
                              class="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-800 disabled:opacity-55"
                            >
                              <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                                restart_alt
                              </mat-icon>
                              <span>Reset Default</span>
                            </button>
                          }
                        </div>

                        <!-- Quick Preset Switcher -->
                        <div class="mt-3 flex flex-wrap items-center gap-1.5">
                          <span class="text-[11px] font-semibold text-[#4A687C]">
                            Quick Photo Presets:
                          </span>
                          @for (preset of allSitePresetPhotos; track preset.label) {
                            <button
                              type="button"
                              (click)="applyPresetToSiteSlot(slot, preset.url, preset.alt)"
                              [disabled]="savingSiteSlotId() === slot.slotId"
                              class="rounded-lg border border-[#102C3F]/12 bg-[#F6FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#29526D] transition-colors hover:border-[#16864A] hover:text-[#102C3F] disabled:opacity-55"
                            >
                              {{ preset.label }}
                            </button>
                          }
                        </div>

                        <!-- Editable Section Text & Alt Text Fields -->
                        <div class="mt-5 space-y-3.5 border-t border-[#102C3F]/10 pt-4">
                          <div class="flex items-center justify-between">
                            <p class="text-xs font-extrabold tracking-[0.06em] text-[#102C3F] uppercase">
                              Section Text & Copy (Live Firestore Sync)
                            </p>
                            <span class="text-[11px] text-[#4A687C]">
                              Use <code class="font-mono font-bold">|</code> to split parts
                            </span>
                          </div>

                          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label
                                [for]="'site-slot-kicker-' + slot.slotId"
                                class="block text-[11px] font-bold tracking-[0.05em] text-[#4A687C] uppercase"
                              >
                                Kicker / Italic Accent Word
                              </label>
                              <input
                                #kickerInput
                                [id]="'site-slot-kicker-' + slot.slotId"
                                type="text"
                                [value]="slot.kicker"
                                [attr.maxlength]="sectionTextLimits.kickerMax"
                                class="mt-1 min-h-[38px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-1.5 text-xs font-medium text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                              />
                            </div>

                            <div>
                              <label
                                [for]="'site-slot-cta-' + slot.slotId"
                                class="block text-[11px] font-bold tracking-[0.05em] text-[#4A687C] uppercase"
                              >
                                Button / CTA Label / Attribution
                              </label>
                              <input
                                #ctaInput
                                [id]="'site-slot-cta-' + slot.slotId"
                                type="text"
                                [value]="slot.ctaLabel"
                                [attr.maxlength]="sectionTextLimits.ctaLabelMax"
                                class="mt-1 min-h-[38px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-1.5 text-xs font-medium text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              [for]="'site-slot-title-' + slot.slotId"
                              class="block text-[11px] font-bold tracking-[0.05em] text-[#4A687C] uppercase"
                            >
                              Section Headline / Title
                            </label>
                            <input
                              #titleInput
                              [id]="'site-slot-title-' + slot.slotId"
                              type="text"
                              [value]="slot.title"
                              [attr.maxlength]="sectionTextLimits.titleMax"
                              class="mt-1 min-h-[38px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-1.5 text-xs font-bold text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              [for]="'site-slot-subtitle-' + slot.slotId"
                              class="block text-[11px] font-bold tracking-[0.05em] text-[#4A687C] uppercase"
                            >
                              Description / Quote / Body Copy
                            </label>
                            <textarea
                              #subtitleInput
                              [id]="'site-slot-subtitle-' + slot.slotId"
                              rows="3"
                              [value]="slot.subtitle"
                              [attr.maxlength]="sectionTextLimits.subtitleMax"
                              class="mt-1 w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-2 text-xs leading-relaxed text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                            ></textarea>
                          </div>

                          <div>
                            <label
                              [for]="'site-slot-badge-' + slot.slotId"
                              class="block text-[11px] font-bold tracking-[0.05em] text-[#4A687C] uppercase"
                            >
                              Floating Badge / Highlights / Pillars (separate items with |)
                            </label>
                            <textarea
                              #badgeInput
                              [id]="'site-slot-badge-' + slot.slotId"
                              rows="2"
                              [value]="slot.badgeText"
                              [attr.maxlength]="sectionTextLimits.badgeTextMax"
                              class="mt-1 w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-2 text-xs leading-relaxed text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                            ></textarea>
                          </div>

                          <div>
                            <label
                              [for]="'site-slot-alt-' + slot.slotId"
                              class="block text-[11px] font-bold tracking-[0.05em] text-[#4A687C] uppercase"
                            >
                              Image Alt Text (Accessibility & SEO)
                            </label>
                            <input
                              #altInput
                              [id]="'site-slot-alt-' + slot.slotId"
                              type="text"
                              [value]="slot.imageAlt"
                              [attr.maxlength]="materialLimits.imageAltMax"
                              class="mt-1 min-h-[38px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-1.5 text-xs text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                            />
                          </div>

                          <div class="pt-1">
                            <button
                              type="button"
                              (click)="
                                saveSiteSlotContent(slot, {
                                  kicker: kickerInput.value,
                                  title: titleInput.value,
                                  subtitle: subtitleInput.value,
                                  ctaLabel: ctaInput.value,
                                  badgeText: badgeInput.value,
                                  imageAlt: altInput.value
                                })
                              "
                              [disabled]="savingSiteSlotId() === slot.slotId"
                              class="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#16864A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#116D3B] disabled:opacity-55"
                            >
                              <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                                publish
                              </mat-icon>
                              <span>
                                {{
                                  savingSiteSlotId() === slot.slotId
                                    ? 'Saving to Firestore…'
                                    : 'Save Section Text & Image to Website'
                                }}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>

                      @if (slot.updatedAtIso) {
                        <p class="mt-3 border-t border-[#102C3F]/8 pt-2.5 text-[11px] text-[#4A687C] tabular-nums">
                          Last updated in Firestore {{ slot.updatedAtIso | date: 'medium' }}
                        </p>
                      }
                    </article>
                  }
                </div>

                <!-- Material Showcase Images on Home Section 2 & Products Page -->
                @if (
                  selectedImagePageFilter() === 'all' ||
                  selectedImagePageFilter() === 'home' ||
                  selectedImagePageFilter() === 'products'
                ) {
                  <div class="rounded-2xl border border-[#102C3F]/10 bg-white p-6">
                    <div class="flex flex-col justify-between gap-3 border-b border-[#102C3F]/10 pb-4 sm:flex-row sm:items-center">
                      <div>
                        <span
                          class="rounded-md bg-[#EAF4E9] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.06em] text-[#16864A] uppercase"
                        >
                          Home Page (Section 2) & Products Page (Showcase Sections)
                        </span>
                        <h3 class="mt-2 text-base font-extrabold text-[#102C3F]">
                          Material Showcase Photographs ({{ adminCatalogList().length }} items)
                        </h3>
                        <p class="mt-1 text-xs text-[#29526D]">
                          These photographs appear in the "Our Core Coconut Materials" cards on the
                          Home page and the full-width material rows on the Products page.
                        </p>
                      </div>
                      <button
                        type="button"
                        (click)="selectSection('availability')"
                        class="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A]"
                      >
                        <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                          inventory_2
                        </mat-icon>
                        <span>Open Full Material Catalog Editor</span>
                      </button>
                    </div>

                    <div class="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
                      @for (item of adminCatalogList(); track item.materialSlug) {
                        <div
                          class="flex flex-col justify-between rounded-xl border border-[#102C3F]/10 bg-[#F6FAFC] p-4"
                        >
                          <div>
                            <div class="flex items-center justify-between gap-2">
                              <span class="text-xs font-bold text-[#16864A] tabular-nums">
                                {{ item.index }} · {{ item.name }}
                              </span>
                              <span class="font-mono text-[10px] text-[#4A687C]">
                                {{ item.materialSlug }}
                              </span>
                            </div>
                            <div class="mt-3 overflow-hidden rounded-lg border border-[#102C3F]/10 bg-white">
                              <img
                                [src]="item.imageUrl"
                                [alt]="item.imageAlt"
                                referrerpolicy="no-referrer"
                                class="aspect-4/3 w-full object-cover"
                              />
                            </div>
                          </div>

                          <div class="mt-3">
                            <label
                              [for]="'images-tab-material-photo-' + item.materialSlug"
                              class="flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#16864A] bg-white px-3 py-2 text-xs font-bold text-[#102C3F] transition-colors hover:bg-[#EAF4E9]"
                            >
                              <mat-icon
                                class="!h-[16px] !w-[16px] !text-[16px] !text-[#16864A]"
                                aria-hidden="true"
                              >
                                upload_file
                              </mat-icon>
                              <span>
                                {{
                                  savingMaterialSlug() === item.materialSlug
                                    ? 'Uploading to R2…'
                                    : 'Upload New Photo to R2'
                                }}
                              </span>
                            </label>
                            <input
                              [id]="'images-tab-material-photo-' + item.materialSlug"
                              type="file"
                              accept="image/*"
                              (change)="onQuickCardMaterialFileSelected(item, $event)"
                              class="sr-only"
                            />
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }
              </section>
            } @else {
              <!-- Section C: Commercial Supply Updates Publisher (Add, Edit, Device Image Upload, Delete) -->
              <section aria-label="Commercial supply updates publisher" class="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <!-- Composer Panel -->
                <div class="rounded-2xl border border-[#102C3F]/10 bg-white p-6 xl:col-span-5">
                  <div class="flex items-center justify-between gap-2">
                    <h2 class="text-base font-extrabold text-[#102C3F]">
                      {{
                        editingUpdateId()
                          ? 'Edit Supply Update'
                          : 'Publish Supply Notice to Website'
                      }}
                    </h2>
                    @if (editingUpdateId()) {
                      <button
                        type="button"
                        (click)="cancelEditSupplyUpdate()"
                        class="text-xs font-semibold text-[#16864A] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    }
                  </div>
                  <p class="mt-1 text-sm text-[#29526D]">
                    Published notices and uploaded photos sync immediately from Firestore onto the
                    Home and Products pages.
                  </p>

                  <form
                    [formGroup]="updateForm"
                    (ngSubmit)="submitSupplyUpdate(true)"
                    class="mt-5 space-y-4"
                  >
                    <div>
                      <label
                        for="update-scope"
                        class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                      >
                        Material Scope
                      </label>
                      <select
                        id="update-scope"
                        formControlName="materialSlug"
                        class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3 py-2 text-sm font-medium text-[#102C3F] focus:border-[#16864A] focus:bg-white focus:outline-none"
                      >
                        <option value="all">All Coconut Materials</option>
                        @for (item of adminCatalogList(); track item.materialSlug) {
                          <option [value]="item.materialSlug">{{ item.name }}</option>
                        }
                      </select>
                    </div>

                    <div>
                      <div class="flex items-center justify-between">
                        <label
                          for="update-title"
                          class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                        >
                          Notice Headline
                        </label>
                        <span class="text-[11px] text-[#4A687C] tabular-nums">
                          {{ updateForm.controls.title.value.length }} / {{ updateLimits.titleMax }}
                        </span>
                      </div>
                      <input
                        id="update-title"
                        type="text"
                        formControlName="title"
                        [attr.maxlength]="updateLimits.titleMax"
                        placeholder="e.g., Fresh Harvest Coconut Husks Open for Quotation"
                        class="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2 text-sm text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:bg-white focus:outline-none"
                      />
                      @if (updateValidationErrors().title; as err) {
                        <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                      }
                    </div>

                    <div>
                      <div class="flex items-center justify-between">
                        <label
                          for="update-summary"
                          class="block text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase"
                        >
                          Commercial Details
                        </label>
                        <span class="text-[11px] text-[#4A687C] tabular-nums">
                          {{ updateForm.controls.summary.value.length }} / {{ updateLimits.summaryMax }}
                        </span>
                      </div>
                      <textarea
                        id="update-summary"
                        rows="4"
                        formControlName="summary"
                        [attr.maxlength]="updateLimits.summaryMax"
                        placeholder="Share factual availability, regional collection timing, or dispatch window details…"
                        class="mt-1.5 w-full rounded-xl border border-[#102C3F]/15 bg-[#F6FAFC] px-3.5 py-2.5 text-sm text-[#102C3F] placeholder:text-[#4A687C]/70 focus:border-[#16864A] focus:bg-white focus:outline-none"
                      ></textarea>
                      @if (updateValidationErrors().summary; as err) {
                        <p class="mt-1 text-xs font-medium text-red-700">{{ err }}</p>
                      }
                    </div>

                    <!-- Device Image Upload for Supply Notice -->
                    <div class="rounded-xl border border-[#102C3F]/12 bg-[#F6FAFC] p-3.5 space-y-3">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold tracking-[0.06em] text-[#102C3F] uppercase">
                          Optional Notice Photo
                        </span>
                        @if (updateForm.controls.imageUrl.value) {
                          <button
                            type="button"
                            (click)="clearUpdateImage()"
                            class="text-xs font-semibold text-red-700 hover:underline"
                          >
                            Remove Photo
                          </button>
                        }
                      </div>

                      @if (updateForm.controls.imageUrl.value) {
                        <img
                          [src]="updateForm.controls.imageUrl.value"
                          [alt]="updateForm.controls.imageAlt.value || 'Supply notice preview'"
                          referrerpolicy="no-referrer"
                          class="max-h-40 w-full rounded-lg object-cover"
                        />
                        <input
                          type="text"
                          formControlName="imageAlt"
                          [attr.maxlength]="updateLimits.imageAltMax"
                          placeholder="Image caption / alt text…"
                          class="min-h-[36px] w-full rounded-lg border border-[#102C3F]/15 bg-white px-3 py-1.5 text-xs text-[#102C3F] focus:border-[#16864A] focus:outline-none"
                        />
                      }

                      <label
                        for="update-device-image-input"
                        class="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#16864A] bg-white px-3.5 py-2 text-xs font-bold text-[#102C3F] transition-colors hover:bg-[#EAF4E9]/60"
                      >
                        <mat-icon
                          class="!h-[17px] !w-[17px] !text-[17px] !text-[#16864A]"
                          aria-hidden="true"
                        >
                          upload_file
                        </mat-icon>
                        <span>
                          {{
                            uploadingUpdateImage()
                              ? 'Uploading to Cloudflare R2…'
                              : updateForm.controls.imageUrl.value
                                ? 'Replace Photo (R2 Upload)'
                                : 'Upload Photo to Cloudflare R2'
                          }}
                        </span>
                      </label>
                      <input
                        id="update-device-image-input"
                        type="file"
                        accept="image/*"
                        (change)="onUpdateFileSelected($event)"
                        class="sr-only"
                      />
                      @if (updateValidationErrors().imageUrl; as err) {
                        <p class="text-xs font-medium text-red-700">{{ err }}</p>
                      }
                    </div>

                    <div class="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="submit"
                        [disabled]="savingUpdate() || uploadingUpdateImage()"
                        class="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#16864A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#116D3B] disabled:opacity-60"
                      >
                        <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                          publish
                        </mat-icon>
                        <span>
                          {{
                            savingUpdate()
                              ? 'Saving…'
                              : editingUpdateId()
                                ? 'Update & Publish'
                                : 'Publish to Website'
                          }}
                        </span>
                      </button>

                      <button
                        type="button"
                        (click)="submitSupplyUpdate(false)"
                        [disabled]="savingUpdate() || uploadingUpdateImage()"
                        class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#102C3F]/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#102C3F]/40 disabled:opacity-60"
                      >
                        <span>Save Draft</span>
                      </button>
                    </div>
                  </form>
                </div>

                <!-- Saved & Published Updates List -->
                <div class="rounded-2xl border border-[#102C3F]/10 bg-white p-6 xl:col-span-7">
                  <div class="flex items-center justify-between gap-4 border-b border-[#102C3F]/10 pb-4">
                    <div>
                      <h2 class="text-base font-extrabold text-[#102C3F]">
                        Firestore Supply Updates
                      </h2>
                      <p class="mt-0.5 text-xs text-[#4A687C] tabular-nums">
                        {{ publishedUpdatesCount() }} published · {{ supplyUpdates().length }} total
                      </p>
                    </div>
                    <a
                      routerLink="/"
                      class="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#16864A] hover:underline"
                    >
                      <span>View Live Home</span>
                      <mat-icon class="!h-[15px] !w-[15px] !text-[15px]" aria-hidden="true">
                        open_in_new
                      </mat-icon>
                    </a>
                  </div>

                  @if (supplyUpdates().length === 0) {
                    <div class="py-14 text-center">
                      <mat-icon
                        class="!h-[32px] !w-[32px] !text-[32px] !text-[#4A687C]/60"
                        aria-hidden="true"
                      >
                        campaign
                      </mat-icon>
                      <p class="mt-3 text-sm font-semibold text-[#102C3F]">
                        No supply updates created yet
                      </p>
                      <p class="mx-auto mt-1 max-w-sm text-xs text-[#4A687C]">
                        Create a notice on the left and publish it to display real-time seasonal
                        updates on the public website.
                      </p>
                    </div>
                  } @else {
                    <div class="divide-y divide-[#102C3F]/10">
                      @for (notice of supplyUpdates(); track notice.id) {
                        <article class="py-5">
                          <div class="flex flex-wrap items-start justify-between gap-4">
                            <div class="flex min-w-0 flex-1 items-start gap-4">
                              @if (notice.imageUrl) {
                                <img
                                  [src]="notice.imageUrl"
                                  [alt]="notice.imageAlt || notice.title"
                                  referrerpolicy="no-referrer"
                                  class="h-20 w-24 shrink-0 rounded-xl border border-[#102C3F]/10 object-cover"
                                />
                              }
                              <div class="min-w-0 flex-1">
                                <div class="flex flex-wrap items-center gap-2 text-xs">
                                  <span
                                    class="rounded-md px-2 py-0.5 font-bold uppercase tracking-[0.04em]"
                                    [class]="
                                      notice.published
                                        ? 'bg-[#EAF4E9] text-[#16864A]'
                                        : 'bg-amber-100/80 text-amber-900'
                                    "
                                  >
                                    {{ notice.published ? 'Published' : 'Draft' }}
                                  </span>
                                  <span class="font-semibold text-[#29526D]">
                                    {{ scopeLabel(notice.materialSlug) }}
                                  </span>
                                  <span class="text-[#4A687C] tabular-nums">
                                    · {{ notice.updatedAtIso | date: 'MMM d, y, shortTime' }}
                                  </span>
                                </div>
                                <h3 class="mt-2 text-base font-bold text-[#102C3F]">
                                  {{ notice.title }}
                                </h3>
                                <p class="mt-1.5 text-sm leading-relaxed text-[#29526D]">
                                  {{ notice.summary }}
                                </p>
                              </div>
                            </div>

                            <div class="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                (click)="startEditSupplyUpdate(notice)"
                                class="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#102C3F]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A]"
                              >
                                <mat-icon class="!h-[15px] !w-[15px] !text-[15px]" aria-hidden="true">
                                  edit
                                </mat-icon>
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                (click)="toggleNoticePublished(notice)"
                                [disabled]="togglingUpdateId() === notice.id"
                                class="inline-flex min-h-[36px] items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-55"
                                [class]="
                                  notice.published
                                    ? 'border-[#102C3F]/15 bg-white text-[#102C3F] hover:border-[#102C3F]/40'
                                    : 'border-[#16864A] bg-[#16864A] text-white hover:bg-[#116D3B]'
                                "
                              >
                                {{ notice.published ? 'Unpublish' : 'Publish' }}
                              </button>

                              @if (confirmDeleteUpdateId() === notice.id) {
                                <button
                                  type="button"
                                  (click)="confirmDeleteUpdate(notice)"
                                  [disabled]="deletingUpdateId() === notice.id"
                                  class="inline-flex min-h-[36px] items-center rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-55"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  (click)="confirmDeleteUpdateId.set(null)"
                                  class="inline-flex min-h-[36px] items-center rounded-lg border border-[#102C3F]/15 px-2.5 py-1.5 text-xs font-semibold text-[#102C3F]"
                                >
                                  Cancel
                                </button>
                              } @else {
                                <button
                                  type="button"
                                  (click)="confirmDeleteUpdateId.set(notice.id)"
                                  aria-label="Delete supply update"
                                  class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4A687C] transition-colors hover:bg-red-50 hover:text-red-700"
                                >
                                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">
                                    delete_outline
                                  </mat-icon>
                                </button>
                              }
                            </div>
                          </div>
                        </article>
                      }
                    </div>
                  }
                </div>
              </section>
            }
          </main>
        </div>
      </div>
    }
  `,
})
export class AdminPage {
  protected readonly firebase = inject(FirebaseClient);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly business = BUSINESS_INFO;
  protected readonly materials = MATERIALS;
  protected readonly availabilityOptions = AVAILABILITY_OPTIONS;
  protected readonly materialLimits = MATERIAL_AVAILABILITY_LIMITS;
  protected readonly sectionTextLimits = SITE_SECTION_TEXT_LIMITS;
  protected readonly updateLimits = SUPPLY_UPDATE_LIMITS;
  protected readonly workflowStatuses: InquiryStatus[] = ['new', 'reviewed', 'quoted', 'closed'];
  protected readonly statusFilterTabs: {label: string; value: 'all' | InquiryStatus}[] = [
    {label: 'All', value: 'all'},
    {label: 'New', value: 'new'},
    {label: 'Reviewed', value: 'reviewed'},
    {label: 'Quoted', value: 'quoted'},
    {label: 'Closed', value: 'closed'},
  ];

  protected readonly siteImageSlots = SITE_IMAGE_SLOTS;
  protected readonly imagePageTabs: {
    label: string;
    value: 'all' | SiteImagePageId;
    icon: string;
  }[] = [
    {label: 'All Pages', value: 'all', icon: 'apps'},
    {label: 'Global Logo & Brand', value: 'global', icon: 'verified'},
    {label: 'Home Page', value: 'home', icon: 'home'},
    {label: 'Products Page', value: 'products', icon: 'inventory_2'},
    {label: 'About Us Page', value: 'about', icon: 'business'},
    {label: 'Our Process Page', value: 'process', icon: 'account_tree'},
    {label: 'Contact Page', value: 'contact', icon: 'contact_mail'},
  ];

  protected readonly presetPhotos = [
    {
      label: 'Coconut Husks',
      url: SITE_IMAGES.heroHusks,
      alt: 'Freshly harvested Sri Lankan coconut husks stacked for collection and sorting',
    },
    {
      label: 'Coir Fibre',
      url: SITE_IMAGES.coirFibre,
      alt: 'Golden Sri Lankan coconut coir fibre bundles prepared for commercial supply',
    },
    {
      label: 'Husk Chips',
      url: SITE_IMAGES.huskChips,
      alt: 'Cut Sri Lankan coconut husk chips prepared for horticultural and agricultural buyers',
    },
  ];

  protected readonly allSitePresetPhotos = [
    ...this.presetPhotos,
    {
      label: 'Preparation Yard',
      url: SITE_IMAGES.preparationYard,
      alt: 'Sri Lankan coconut husk sorting and sun-drying yard',
    },
    {
      label: 'Supply Bales',
      url: SITE_IMAGES.supplyBales,
      alt: 'Bundled coconut coir fibre and raw material bales ready for commercial dispatch',
    },
    {
      label: 'Coconut Plantation',
      url: SITE_IMAGES.plantationLandscape,
      alt: 'Sri Lankan coconut plantation region supplying sustainable raw materials',
    },
    {
      label: 'Brand Logo',
      url: SITE_IMAGES.brandLogo,
      alt: 'Sanduwara Lanka logo',
    },
  ];

  protected readonly activeSection = signal<AdminSection>('inquiries');
  protected readonly mobileMenuOpen = signal<boolean>(false);
  protected readonly selectedImagePageFilter = signal<'all' | SiteImagePageId>('all');
  protected readonly savingSiteSlotId = signal<SiteImageSlotId | null>(null);

  protected readonly signingIn = signal<boolean>(false);
  protected readonly loadingInquiries = signal<boolean>(false);
  protected readonly updatingId = signal<string | null>(null);
  protected readonly deletingId = signal<string | null>(null);
  protected readonly confirmDeleteId = signal<string | null>(null);

  // Material Catalog CRUD & Device Upload state
  protected readonly editingMaterialSlug = signal<MaterialSlug | null>('coconut-husks');
  protected readonly savingEditorMaterial = signal<boolean>(false);
  protected readonly savingMaterialSlug = signal<MaterialSlug | null>(null);
  protected readonly deletingMaterialSlug = signal<MaterialSlug | null>(null);
  protected readonly confirmDeleteMaterialSlug = signal<MaterialSlug | null>(null);
  protected readonly uploadingMaterialImage = signal<boolean>(false);
  protected readonly publishingAll = signal<boolean>(false);
  protected readonly materialValidationErrors = signal<MaterialCatalogValidationErrors>({});

  // Supply Updates CRUD & Device Upload state
  protected readonly editingUpdateId = signal<string | null>(null);
  protected readonly savingUpdate = signal<boolean>(false);
  protected readonly uploadingUpdateImage = signal<boolean>(false);
  protected readonly togglingUpdateId = signal<string | null>(null);
  protected readonly deletingUpdateId = signal<string | null>(null);
  protected readonly confirmDeleteUpdateId = signal<string | null>(null);
  protected readonly updateValidationErrors = signal<SupplyUpdateValidationErrors>({});

  protected readonly errorMessage = signal<string | null>(null);
  protected readonly noticeMessage = signal<string | null>(null);

  protected readonly inquiries = signal<PersistedInquiryRecord[]>([]);
  protected readonly firestoreMaterials = signal<
    Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>
  >({});
  protected readonly supplyUpdates = signal<SupplyUpdateRecord[]>([]);

  protected readonly selectedInquiryId = signal<string | null>(null);
  protected readonly selectedStatusFilter = signal<'all' | InquiryStatus>('all');
  protected readonly searchTerm = signal<string>('');
  protected readonly selectedMaterialFilter = signal<'all' | MaterialSlug>('all');

  protected readonly searchControl = new FormControl<string>('', {nonNullable: true});
  protected readonly materialFilterControl = new FormControl<'all' | MaterialSlug>('all', {
    nonNullable: true,
  });

  protected readonly materialEditorForm = new FormGroup({
    name: new FormControl<string>('', {nonNullable: true}),
    index: new FormControl<string>('01', {nonNullable: true}),
    availability: new FormControl<MaterialAvailabilityStatus>('available', {nonNullable: true}),
    note: new FormControl<string>('', {nonNullable: true}),
    shortDescription: new FormControl<string>('', {nonNullable: true}),
    fullDescription: new FormControl<string>('', {nonNullable: true}),
    applicationsText: new FormControl<string>('', {nonNullable: true}),
    imageUrl: new FormControl<string>(SITE_IMAGES.heroHusks, {nonNullable: true}),
    imageAlt: new FormControl<string>('', {nonNullable: true}),
  });

  protected readonly updateForm = new FormGroup({
    materialSlug: new FormControl<SupplyUpdateScope>('all', {nonNullable: true}),
    title: new FormControl<string>('', {nonNullable: true}),
    summary: new FormControl<string>('', {nonNullable: true}),
    imageUrl: new FormControl<string>('', {nonNullable: true}),
    imageAlt: new FormControl<string>('', {nonNullable: true}),
  });

  protected readonly adminCatalogList = computed<MaterialAvailabilityRecord[]>(() => {
    const map = this.firestoreMaterials();
    const docs = Object.values(map).filter((rec): rec is MaterialAvailabilityRecord => Boolean(rec));
    if (docs.length > 0) {
      return [...docs].sort(
        (a, b) => a.index.localeCompare(b.index) || a.name.localeCompare(b.name),
      );
    }
    return MATERIALS.map((item) => buildMaterialEditorSeed(item.slug));
  });

  protected readonly metrics = computed(() => computeInquiryMetrics(this.inquiries()));

  protected readonly publishedMaterialsCount = computed(
    () => this.adminCatalogList().filter((item) => item.published).length,
  );

  protected readonly publishedUpdatesCount = computed(
    () => this.supplyUpdates().filter((item) => item.published).length,
  );

  protected readonly allResolvedSiteImages = computed<ResolvedSiteSectionImage[]>(() => {
    const map = this.firebase.liveSiteImages();
    return SITE_IMAGE_SLOTS.map((slot) => map[slot.slotId]);
  });

  protected readonly customizedSiteImagesCount = computed(
    () => this.allResolvedSiteImages().filter((item) => item.isCustomized).length,
  );

  protected readonly filteredSiteImages = computed<ResolvedSiteSectionImage[]>(() => {
    const filter = this.selectedImagePageFilter();
    const all = this.allResolvedSiteImages();
    if (filter === 'all') {
      return all;
    }
    return all.filter(
      (item) =>
        item.page === filter ||
        (item.slotId === 'home-cta-accent' &&
          (filter === 'global' ||
            filter === 'products' ||
            filter === 'about' ||
            filter === 'process')),
    );
  });

  protected readonly filteredInquiries = computed(() =>
    filterInquiries(this.inquiries(), {
      search: this.searchTerm(),
      status: this.selectedStatusFilter(),
      material: this.selectedMaterialFilter(),
    }),
  );

  protected readonly hasActiveFilters = computed(
    () =>
      this.searchTerm().trim().length > 0 ||
      this.selectedStatusFilter() !== 'all' ||
      this.selectedMaterialFilter() !== 'all',
  );

  protected readonly selectedInquiry = computed<PersistedInquiryRecord | null>(() => {
    const visible = this.filteredInquiries();
    if (visible.length === 0) {
      return null;
    }
    const chosenId = this.selectedInquiryId();
    return visible.find((item) => item.id === chosenId) ?? visible[0];
  });

  constructor() {
    this.populateEditorWithRecord(buildMaterialEditorSeed('coconut-husks'));

    this.searchControl.valueChanges.subscribe((value) => {
      this.searchTerm.set(value);
    });
    this.materialFilterControl.valueChanges.subscribe((value) => {
      this.selectedMaterialFilter.set(value);
    });

    effect((onCleanup) => {
      const ready = this.firebase.authReady();
      const isAdmin = this.firebase.isAdmin();
      if (ready && isAdmin) {
        this.loadingInquiries.set(true);
        this.errorMessage.set(null);
        void this.firebase.checkR2Status();

        const unsubInquiries = this.firebase.subscribeInquiries(
          (records) => {
            this.inquiries.set(records);
            this.loadingInquiries.set(false);
            if (records.length > 0 && !this.selectedInquiryId()) {
              this.selectedInquiryId.set(records[0].id);
            }
          },
          () => {
            this.loadingInquiries.set(false);
            this.errorMessage.set(
              'Could not sync quotation inquiries from Firestore. Please verify administrator permissions.',
            );
          },
        );

        const unsubMaterials = this.firebase.subscribeAdminMaterials(
          (map) => {
            this.firestoreMaterials.set(map);
            const activeSlug = this.editingMaterialSlug();
            if (activeSlug && !this.materialEditorForm.dirty) {
              const latest = map[activeSlug];
              if (latest) {
                this.populateEditorWithRecord(latest);
              }
            }
          },
          () => {
            this.errorMessage.set('Could not sync material catalog records from Firestore.');
          },
        );

        const unsubUpdates = this.firebase.subscribeAdminSupplyUpdates(
          (updates) => {
            this.supplyUpdates.set(updates);
          },
          () => {
            this.errorMessage.set('Could not sync supply updates from Firestore.');
          },
        );

        onCleanup(() => {
          unsubInquiries();
          unsubMaterials();
          unsubUpdates();
        });
      } else if (ready && !isAdmin) {
        this.inquiries.set([]);
        this.firestoreMaterials.set({});
        this.supplyUpdates.set([]);
        this.selectedInquiryId.set(null);
        this.loadingInquiries.set(false);
      }
    });
  }

  private populateEditorWithRecord(record: MaterialAvailabilityRecord): void {
    this.editingMaterialSlug.set(record.materialSlug);
    this.materialValidationErrors.set({});
    this.materialEditorForm.setValue(
      {
        name: record.name,
        index: record.index,
        availability: record.availability,
        note: record.note,
        shortDescription: record.shortDescription,
        fullDescription: record.fullDescription,
        applicationsText: formatApplicationsText(record.applications),
        imageUrl: record.imageUrl,
        imageAlt: record.imageAlt,
      },
      {emitEvent: false},
    );
    this.materialEditorForm.markAsPristine();
  }

  protected startNewMaterial(): void {
    const nextNumber = this.adminCatalogList().length + 1;
    const nextIndex = String(nextNumber).padStart(2, '0');
    this.editingMaterialSlug.set(null);
    this.materialValidationErrors.set({});
    this.materialEditorForm.setValue({
      name: '',
      index: nextIndex,
      availability: 'available',
      note: 'Available on a commercial quotation basis.',
      shortDescription: '',
      fullDescription: '',
      applicationsText: 'Commercial agricultural and industrial applications',
      imageUrl: SITE_IMAGES.heroHusks,
      imageAlt: 'Sri Lankan coconut raw material photograph',
    });
    this.materialEditorForm.markAsPristine();
  }

  protected editMaterialInForm(record: MaterialAvailabilityRecord): void {
    this.populateEditorWithRecord(record);
    this.errorMessage.set(null);
    this.noticeMessage.set(`Loaded "${record.name}" into the editor.`);
  }

  protected applyPresetPhoto(url: string, alt: string): void {
    this.materialEditorForm.controls.imageUrl.setValue(url);
    this.materialEditorForm.controls.imageAlt.setValue(alt);
    this.materialEditorForm.markAsDirty();
  }

  protected async onMaterialFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    const previousUrl = this.materialEditorForm.controls.imageUrl.value;
    const itemId =
      this.editingMaterialSlug() ??
      slugifyMaterialName(this.materialEditorForm.controls.name.value || file.name);

    this.uploadingMaterialImage.set(true);
    this.errorMessage.set(null);
    try {
      const prepared = await prepareImageBlobForR2Upload(file);
      const r2Url = await this.firebase.uploadImageToR2(prepared.blob, 'materials', itemId);
      this.materialEditorForm.controls.imageUrl.setValue(r2Url);
      const currentAlt = this.materialEditorForm.controls.imageAlt.value.trim();
      const currentName = this.materialEditorForm.controls.name.value.trim();
      if (!currentAlt) {
        this.materialEditorForm.controls.imageAlt.setValue(
          currentName ? `${currentName} photograph` : file.name.replace(/\.[^.]+$/, ''),
        );
      }
      this.materialEditorForm.markAsDirty();
      if (previousUrl && previousUrl !== r2Url) {
        void this.firebase.deleteR2ImageIfOwned(previousUrl);
      }
      this.noticeMessage.set(
        `Photo "${file.name}" pushed to Cloudflare R2. Save material to store the R2 link in Firestore.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Could not upload the selected image to Cloudflare R2.',
      );
    } finally {
      this.uploadingMaterialImage.set(false);
      if (input) {
        input.value = '';
      }
    }
  }

  protected async onQuickCardMaterialFileSelected(
    item: MaterialAvailabilityRecord,
    event: Event,
  ): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    const previousUrl = item.imageUrl;
    this.savingMaterialSlug.set(item.materialSlug);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      const prepared = await prepareImageBlobForR2Upload(file);
      const r2Url = await this.firebase.uploadImageToR2(
        prepared.blob,
        'materials',
        item.materialSlug,
      );
      await this.firebase.ensureInitialCatalogInFirestore(this.firestoreMaterials());
      const updated = await this.firebase.saveMaterialAvailability({
        materialSlug: item.materialSlug,
        index: item.index,
        name: item.name,
        availability: item.availability,
        note: item.note,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        applications: item.applications,
        imageUrl: r2Url,
        imageAlt: item.imageAlt || `${item.name} photograph`,
        published: item.published,
      });

      if (previousUrl && previousUrl !== r2Url) {
        void this.firebase.deleteR2ImageIfOwned(previousUrl);
      }
      if (this.editingMaterialSlug() === item.materialSlug) {
        this.populateEditorWithRecord(updated);
      }
      this.noticeMessage.set(
        `Uploaded "${item.name}" photo to Cloudflare R2 and saved its URL in Firestore.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not upload photo to Cloudflare R2. Please try again.',
      );
    } finally {
      this.savingMaterialSlug.set(null);
      if (input) {
        input.value = '';
      }
    }
  }

  protected async submitMaterialEditor(published: boolean): Promise<void> {
    const raw = this.materialEditorForm.getRawValue();
    const targetSlug = this.editingMaterialSlug() ?? slugifyMaterialName(raw.name);
    const applications = parseApplicationsInput(raw.applicationsText);

    this.savingEditorMaterial.set(true);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      const resolvedImageUrl = isLegacyDataImageUrl(raw.imageUrl)
        ? await this.firebase.migrateLegacyImageToR2(raw.imageUrl, 'materials', targetSlug)
        : raw.imageUrl;

      if (resolvedImageUrl !== raw.imageUrl) {
        this.materialEditorForm.controls.imageUrl.setValue(resolvedImageUrl);
      }

      const payload = {
        materialSlug: targetSlug,
        index: raw.index,
        name: raw.name,
        availability: raw.availability,
        note: raw.note,
        shortDescription: raw.shortDescription,
        fullDescription: raw.fullDescription,
        applications,
        imageUrl: resolvedImageUrl,
        imageAlt: raw.imageAlt,
        published,
      };

      const validation = validateMaterialCatalogInput(payload);
      if (!validation.valid) {
        this.materialValidationErrors.set(validation.errors);
        return;
      }

      this.materialValidationErrors.set({});
      await this.firebase.ensureInitialCatalogInFirestore(this.firestoreMaterials());
      const saved = await this.firebase.saveMaterialAvailability(payload);
      this.populateEditorWithRecord(saved);
      this.noticeMessage.set(
        published
          ? `"${saved.name}" linked via Cloudflare R2 URL in Firestore and published live.`
          : `"${saved.name}" saved as a draft in Firestore.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not save material record to Firestore. Please try again.',
      );
    } finally {
      this.savingEditorMaterial.set(false);
    }
  }

  protected async toggleMaterialPublished(item: MaterialAvailabilityRecord): Promise<void> {
    this.savingMaterialSlug.set(item.materialSlug);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      await this.firebase.ensureInitialCatalogInFirestore(this.firestoreMaterials());
      const nextPublished = !item.published;
      await this.firebase.saveMaterialAvailability({
        materialSlug: item.materialSlug,
        index: item.index,
        name: item.name,
        availability: item.availability,
        note: item.note,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        applications: item.applications,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
        published: nextPublished,
      });
      this.noticeMessage.set(
        nextPublished
          ? `"${item.name}" is now published live on the website.`
          : `"${item.name}" moved to draft and hidden from the public website.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not change material publication status. Please try again.',
      );
    } finally {
      this.savingMaterialSlug.set(null);
    }
  }

  protected async confirmDeleteMaterial(item: MaterialAvailabilityRecord): Promise<void> {
    this.deletingMaterialSlug.set(item.materialSlug);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      await this.firebase.deleteMaterialAvailability(item.materialSlug, this.firestoreMaterials());
      void this.firebase.deleteR2ImageIfOwned(item.imageUrl);
      this.confirmDeleteMaterialSlug.set(null);
      if (this.editingMaterialSlug() === item.materialSlug) {
        this.startNewMaterial();
      }
      this.noticeMessage.set(`Deleted "${item.name}" from Firestore.`);
    } catch {
      this.errorMessage.set('Could not delete material from Firestore. Please try again.');
    } finally {
      this.deletingMaterialSlug.set(null);
    }
  }

  protected async publishAllCatalog(): Promise<void> {
    this.publishingAll.set(true);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);
    try {
      await this.firebase.publishAllMaterialsToFirestore(this.firestoreMaterials());
      this.noticeMessage.set('All catalog materials synced and published live to Firestore.');
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not publish all material records to Firestore.',
      );
    } finally {
      this.publishingAll.set(false);
    }
  }

  protected async onSiteImageFileSelected(
    slot: ResolvedSiteSectionImage,
    event: Event,
  ): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    const previousUrl = slot.imageUrl;
    this.savingSiteSlotId.set(slot.slotId);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      const prepared = await prepareImageBlobForR2Upload(file);
      const r2Url = await this.firebase.uploadImageToR2(prepared.blob, 'sections', slot.slotId);
      await this.firebase.saveSiteSectionImage({
        slotId: slot.slotId,
        page: slot.page,
        sectionLabel: slot.sectionLabel,
        imageUrl: r2Url,
        imageAlt: slot.imageAlt || slot.defaultAlt,
        kicker: slot.kicker,
        title: slot.title,
        subtitle: slot.subtitle,
        ctaLabel: slot.ctaLabel,
        badgeText: slot.badgeText,
      });
      if (previousUrl && previousUrl !== r2Url) {
        void this.firebase.deleteR2ImageIfOwned(previousUrl);
      }
      this.noticeMessage.set(
        `Uploaded photo for "${slot.pageLabel} — ${slot.sectionLabel}" to Cloudflare R2 and saved its link in Firestore.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not upload section photo to Cloudflare R2. Please try again.',
      );
    } finally {
      this.savingSiteSlotId.set(null);
      if (input) {
        input.value = '';
      }
    }
  }

  protected async applyPresetToSiteSlot(
    slot: ResolvedSiteSectionImage,
    presetUrl: string,
    presetAlt: string,
  ): Promise<void> {
    const previousUrl = slot.imageUrl;
    this.savingSiteSlotId.set(slot.slotId);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      await this.firebase.saveSiteSectionImage({
        slotId: slot.slotId,
        page: slot.page,
        sectionLabel: slot.sectionLabel,
        imageUrl: presetUrl,
        imageAlt: presetAlt || slot.imageAlt,
        kicker: slot.kicker,
        title: slot.title,
        subtitle: slot.subtitle,
        ctaLabel: slot.ctaLabel,
        badgeText: slot.badgeText,
      });
      if (previousUrl && previousUrl !== presetUrl) {
        void this.firebase.deleteR2ImageIfOwned(previousUrl);
      }
      this.noticeMessage.set(
        `Updated "${slot.pageLabel} — ${slot.sectionLabel}" image link in Firestore.`,
      );
    } catch {
      this.errorMessage.set('Could not update section image in Firestore. Please try again.');
    } finally {
      this.savingSiteSlotId.set(null);
    }
  }

  protected async saveSiteSlotContent(
    slot: ResolvedSiteSectionImage,
    fields: {
      kicker: string;
      title: string;
      subtitle: string;
      ctaLabel: string;
      badgeText: string;
      imageAlt: string;
    },
  ): Promise<void> {
    this.savingSiteSlotId.set(slot.slotId);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      await this.firebase.saveSiteSectionImage({
        slotId: slot.slotId,
        page: slot.page,
        sectionLabel: slot.sectionLabel,
        imageUrl: slot.imageUrl,
        imageAlt: fields.imageAlt.trim() || slot.defaultAlt,
        kicker: fields.kicker.trim() || slot.defaultKicker,
        title: fields.title.trim() || slot.defaultTitle,
        subtitle: fields.subtitle.trim() || slot.defaultSubtitle,
        ctaLabel: fields.ctaLabel.trim() || slot.defaultCtaLabel,
        badgeText: fields.badgeText.trim() || slot.defaultBadgeText,
      });
      this.noticeMessage.set(
        `Saved text and image link for "${slot.pageLabel} — ${slot.sectionLabel}" to Firestore.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not save section text and image link to Firestore. Please try again.',
      );
    } finally {
      this.savingSiteSlotId.set(null);
    }
  }

  protected async removeSiteSlotImage(slot: ResolvedSiteSectionImage): Promise<void> {
    if (!slot.allowOptionalImage) {
      return;
    }
    const previousUrl = slot.imageUrl;
    this.savingSiteSlotId.set(slot.slotId);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      await this.firebase.saveSiteSectionImage({
        slotId: slot.slotId,
        page: slot.page,
        sectionLabel: slot.sectionLabel,
        imageUrl: '',
        imageAlt: '',
        kicker: slot.kicker,
        title: slot.title,
        subtitle: slot.subtitle,
        ctaLabel: slot.ctaLabel,
        badgeText: slot.badgeText,
      });
      if (previousUrl) {
        void this.firebase.deleteR2ImageIfOwned(previousUrl);
      }
      this.noticeMessage.set(
        `Removed background image from "${slot.pageLabel} — ${slot.sectionLabel}".`,
      );
    } catch {
      this.errorMessage.set('Could not remove section background image in Firestore. Please try again.');
    } finally {
      this.savingSiteSlotId.set(null);
    }
  }

  protected async resetSiteSlot(slot: ResolvedSiteSectionImage): Promise<void> {
    const previousUrl = slot.imageUrl;
    this.savingSiteSlotId.set(slot.slotId);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      await this.firebase.resetSiteSectionImage(slot.slotId);
      if (previousUrl) {
        void this.firebase.deleteR2ImageIfOwned(previousUrl);
      }
      this.noticeMessage.set(
        `Reset "${slot.pageLabel} — ${slot.sectionLabel}" to its default text and photograph.`,
      );
    } catch {
      this.errorMessage.set('Could not reset section content in Firestore. Please try again.');
    } finally {
      this.savingSiteSlotId.set(null);
    }
  }

  protected async onUpdateFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    const previousUrl = this.updateForm.controls.imageUrl.value;
    const itemId =
      this.editingUpdateId() ?? this.updateForm.controls.materialSlug.value ?? 'supply-update';

    this.uploadingUpdateImage.set(true);
    this.errorMessage.set(null);
    try {
      const prepared = await prepareImageBlobForR2Upload(file);
      const r2Url = await this.firebase.uploadImageToR2(prepared.blob, 'updates', itemId);
      this.updateForm.controls.imageUrl.setValue(r2Url);
      if (!this.updateForm.controls.imageAlt.value.trim()) {
        const headline = this.updateForm.controls.title.value.trim();
        this.updateForm.controls.imageAlt.setValue(
          headline || file.name.replace(/\.[^.]+$/, ''),
        );
      }
      if (previousUrl && previousUrl !== r2Url) {
        void this.firebase.deleteR2ImageIfOwned(previousUrl);
      }
      this.noticeMessage.set(
        `Photo "${file.name}" pushed to Cloudflare R2 and attached to supply notice.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Could not upload the selected image to Cloudflare R2.',
      );
    } finally {
      this.uploadingUpdateImage.set(false);
      if (input) {
        input.value = '';
      }
    }
  }

  protected clearUpdateImage(): void {
    const previousUrl = this.updateForm.controls.imageUrl.value;
    if (previousUrl) {
      void this.firebase.deleteR2ImageIfOwned(previousUrl);
    }
    this.updateForm.controls.imageUrl.setValue('');
    this.updateForm.controls.imageAlt.setValue('');
  }

  protected startEditSupplyUpdate(notice: SupplyUpdateRecord): void {
    this.editingUpdateId.set(notice.id);
    this.updateValidationErrors.set({});
    this.updateForm.setValue({
      materialSlug: notice.materialSlug,
      title: notice.title,
      summary: notice.summary,
      imageUrl: notice.imageUrl ?? '',
      imageAlt: notice.imageAlt ?? '',
    });
  }

  protected cancelEditSupplyUpdate(): void {
    this.editingUpdateId.set(null);
    this.updateValidationErrors.set({});
    this.updateForm.reset({
      materialSlug: 'all',
      title: '',
      summary: '',
      imageUrl: '',
      imageAlt: '',
    });
  }

  protected async submitSupplyUpdate(published: boolean): Promise<void> {
    const raw = this.updateForm.getRawValue();
    this.savingUpdate.set(true);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);

    try {
      const activeId = this.editingUpdateId();
      const targetItemId = activeId ?? (raw.materialSlug || 'supply-update');
      const resolvedImageUrl = isLegacyDataImageUrl(raw.imageUrl)
        ? await this.firebase.migrateLegacyImageToR2(raw.imageUrl, 'updates', targetItemId)
        : raw.imageUrl;

      const payload = {
        materialSlug: raw.materialSlug,
        title: raw.title,
        summary: raw.summary,
        imageUrl: resolvedImageUrl,
        imageAlt: raw.imageAlt,
        published,
      };

      const validation = validateSupplyUpdateInput(payload);
      if (!validation.valid) {
        this.updateValidationErrors.set(validation.errors);
        return;
      }

      this.updateValidationErrors.set({});
      if (activeId) {
        await this.firebase.updateSupplyUpdate(activeId, payload);
        this.editingUpdateId.set(null);
        this.noticeMessage.set(
          published
            ? 'Supply update edited and published live to the website.'
            : 'Supply update changes saved as a draft in Firestore.',
        );
      } else {
        await this.firebase.createSupplyUpdate(payload);
        this.noticeMessage.set(
          published
            ? 'Supply update published live to the website.'
            : 'Supply update saved as a draft in Firestore.',
        );
      }

      this.updateForm.reset({
        materialSlug: 'all',
        title: '',
        summary: '',
        imageUrl: '',
        imageAlt: '',
      });
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not save supply update to Firestore. Please try again.',
      );
    } finally {
      this.savingUpdate.set(false);
    }
  }

  protected async toggleNoticePublished(notice: SupplyUpdateRecord): Promise<void> {
    this.togglingUpdateId.set(notice.id);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);
    try {
      const nextPublished = !notice.published;
      await this.firebase.updateSupplyUpdate(notice.id, {
        title: notice.title,
        summary: notice.summary,
        materialSlug: notice.materialSlug,
        imageUrl: notice.imageUrl,
        imageAlt: notice.imageAlt,
        published: nextPublished,
      });
      this.noticeMessage.set(
        nextPublished
          ? `"${notice.title}" is now published live on the website.`
          : `"${notice.title}" moved to draft and hidden from the public website.`,
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Could not update publication status. Please try again.',
      );
    } finally {
      this.togglingUpdateId.set(null);
    }
  }

  protected async confirmDeleteUpdate(notice: SupplyUpdateRecord): Promise<void> {
    this.deletingUpdateId.set(notice.id);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);
    try {
      await this.firebase.deleteSupplyUpdate(notice.id);
      if (notice.imageUrl) {
        void this.firebase.deleteR2ImageIfOwned(notice.imageUrl);
      }
      this.confirmDeleteUpdateId.set(null);
      if (this.editingUpdateId() === notice.id) {
        this.cancelEditSupplyUpdate();
      }
      this.noticeMessage.set(`Deleted "${notice.title}" from Firestore.`);
    } catch {
      this.errorMessage.set('Could not delete this supply update. Please try again.');
    } finally {
      this.deletingUpdateId.set(null);
    }
  }

  protected selectSection(section: AdminSection): void {
    this.activeSection.set(section);
    this.mobileMenuOpen.set(false);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);
  }

  protected selectInquiry(id: string): void {
    this.selectedInquiryId.set(id);
    this.confirmDeleteId.set(null);
  }

  protected clearFilters(): void {
    this.searchControl.setValue('');
    this.materialFilterControl.setValue('all');
    this.selectedStatusFilter.set('all');
  }

  protected async signIn(): Promise<void> {
    this.signingIn.set(true);
    this.errorMessage.set(null);
    try {
      await this.firebase.signInWithGoogle();
    } catch {
      this.errorMessage.set('Sign-in was cancelled or could not be completed. Please try again.');
    } finally {
      this.signingIn.set(false);
    }
  }

  protected async signOut(): Promise<void> {
    this.errorMessage.set(null);
    this.noticeMessage.set(null);
    await this.firebase.signOutUser();
  }

  protected async changeStatus(
    record: PersistedInquiryRecord,
    nextStatus: InquiryStatus,
  ): Promise<void> {
    if (record.status === nextStatus) {
      return;
    }
    this.updatingId.set(record.id);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);
    try {
      await this.firebase.updateInquiryStatus(record.id, nextStatus);
      this.noticeMessage.set(`Inquiry ${record.reference} marked as ${nextStatus}.`);
    } catch {
      this.errorMessage.set('Unable to update inquiry status. Please try again.');
    } finally {
      this.updatingId.set(null);
    }
  }

  protected async confirmDeleteInquiry(record: PersistedInquiryRecord): Promise<void> {
    this.deletingId.set(record.id);
    this.errorMessage.set(null);
    this.noticeMessage.set(null);
    try {
      await this.firebase.deleteInquiry(record.id);
      this.confirmDeleteId.set(null);
      if (this.selectedInquiryId() === record.id) {
        this.selectedInquiryId.set(null);
      }
      this.noticeMessage.set(`Inquiry ${record.reference} was deleted from Firestore.`);
    } catch {
      this.errorMessage.set('Unable to delete this inquiry right now. Please try again.');
    } finally {
      this.deletingId.set(null);
    }
  }

  protected downloadCsv(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const rows = this.filteredInquiries();
    if (rows.length === 0) {
      return;
    }
    const csvContent = exportInquiriesToCsv(rows);
    const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sanduwara-lanka-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    this.noticeMessage.set(`Exported ${rows.length} inquiries to CSV.`);
  }

  protected formatMaterials(slugs: MaterialSlug[]): string {
    return formatMaterialLabels(slugs);
  }

  protected availabilityMeta(status: MaterialAvailabilityStatus) {
    return getAvailabilityMeta(status);
  }

  protected scopeLabel(scope: SupplyUpdateScope): string {
    return formatSupplyScopeLabel(scope);
  }

  protected replyWhatsAppUrl(record: PersistedInquiryRecord): string {
    return buildAdminReplyWhatsAppUrl(record);
  }

  protected replyMailtoUrl(record: PersistedInquiryRecord): string {
    return buildAdminReplyMailtoUrl(record);
  }

  protected statusBadgeClass(status: InquiryStatus): string {
    switch (status) {
      case 'new':
        return 'bg-[#EAF4E9] text-[#16864A]';
      case 'reviewed':
        return 'bg-[#DDF3FA] text-[#102C3F]';
      case 'quoted':
        return 'bg-[#102C3F] text-white';
      case 'closed':
        return 'bg-[#102C3F]/8 text-[#4A687C]';
    }
  }
}
