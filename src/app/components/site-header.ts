import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {FirebaseClient} from '../services/firebase';
import {BrandMark} from './brand-mark';

interface NavLinkItem {
  label: string;
  path: string;
  exact: boolean;
}

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, MatIconModule, BrandMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-50 w-full border-b border-[#1A241B]/6 bg-[#FAF9F5]/95 backdrop-blur-md"
    >
      <!-- GSAP ScrollTrigger Scrubbed Reading/Scroll Progress Bar -->
      <div
        data-gsap="scroll-progress"
        aria-hidden="true"
        class="pointer-events-none absolute top-0 left-0 h-[2.5px] w-full origin-left scale-x-0 bg-[#1E5E2F]"
      ></div>
      <div
        class="mx-auto flex h-20 max-w-7xl items-center justify-between gap-8 px-6 lg:h-[88px] lg:px-10"
      >
        <!-- Zone 1: Brand Mark -->
        <a
          data-gsap="nav-item"
          routerLink="/"
          (click)="closeMenu()"
          class="inline-flex items-center whitespace-nowrap shrink-0"
          aria-label="Sanduwara Lanka Home"
        >
          <app-brand-mark [showTagline]="true" />
        </a>

        <!-- Zone 2: Clean Single-Line Navigation Links -->
        <nav
          aria-label="Primary navigation"
          class="hidden items-center gap-8 md:flex"
        >
          @for (item of navItems; track item.path) {
            <a
              data-gsap="nav-item"
              [routerLink]="item.path"
              routerLinkActive="text-[#1E5E2F] font-semibold after:scale-x-100"
              [routerLinkActiveOptions]="{exact: item.exact}"
              class="relative py-2 text-[14px] font-medium text-[#1A241B] transition-colors duration-200 hover:text-[#1E5E2F] whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-[#1E5E2F] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <!-- Zone 3: Single Primary Action CTA ("Get a Quote ->") -->
        <div data-gsap="nav-item" class="hidden items-center md:flex shrink-0">
          <a
            routerLink="/contact"
            class="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#1E5E2F] px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-[#154922] whitespace-nowrap shrink-0"
          >
            <span>{{ headerCtaLabel() }}</span>
            <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !leading-[16px]" aria-hidden="true">
              arrow_forward
            </mat-icon>
          </a>
        </div>

        <!-- Mobile Menu Toggle -->
        <button
          type="button"
          (click)="toggleMenu()"
          [attr.aria-expanded]="mobileMenuOpen()"
          aria-controls="mobile-nav-panel"
          [attr.aria-label]="mobileMenuOpen() ? 'Close navigation menu' : 'Open navigation menu'"
          class="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#1A241B] transition-colors hover:bg-[#E5ECE0] md:hidden"
        >
          <mat-icon aria-hidden="true">{{ mobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
        </button>
      </div>

      @if (mobileMenuOpen()) {
        <div
          id="mobile-nav-panel"
          class="border-t border-[#1A241B]/8 bg-[#FAF9F5] px-6 pb-6 pt-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" class="flex flex-col">
            @for (item of navItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="text-[#1E5E2F] font-semibold"
                [routerLinkActiveOptions]="{exact: item.exact}"
                (click)="closeMenu()"
                class="flex min-h-[46px] items-center border-b border-[#1A241B]/6 text-base font-medium text-[#1A241B] transition-colors hover:text-[#1E5E2F]"
              >
                {{ item.label }}
              </a>
            }
          </nav>
          <div class="mt-5">
            <a
              routerLink="/contact"
              (click)="closeMenu()"
              class="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#154922]"
            >
              <span>{{ headerCtaLabel() }}</span>
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">
                arrow_forward
              </mat-icon>
            </a>
          </div>
        </div>
      }
    </header>
  `,
})
export class SiteHeader {
  private readonly firebase = inject(FirebaseClient);

  protected readonly navItems: NavLinkItem[] = [
    {label: 'Home', path: '/', exact: true},
    {label: 'About', path: '/about', exact: false},
    {label: 'Products', path: '/products', exact: false},
    {label: 'Process', path: '/process', exact: false},
    {label: 'Contact', path: '/contact', exact: false},
  ];

  protected readonly mobileMenuOpen = signal(false);

  protected readonly headerCtaLabel = computed(
    () => this.firebase.liveSiteImages()['brand-logo']?.ctaLabel || 'Get a Quote',
  );

  protected toggleMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
