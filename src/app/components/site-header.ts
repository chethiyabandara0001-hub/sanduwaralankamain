import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import {NavigationEnd, Router, RouterLink, RouterLinkActive} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {filter} from 'rxjs';
import {BUSINESS_INFO} from '../data/catalog';
import {FirebaseClient} from '../services/firebase';
import {buildWhatsAppUrl} from '../utils/inquiry';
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
    <header [class]="headerClass()">
      <!-- GSAP ScrollTrigger Scrubbed Reading/Scroll Progress Bar -->
      <div
        data-gsap="scroll-progress"
        aria-hidden="true"
        class="pointer-events-none absolute top-0 left-0 h-[2.5px] w-full origin-left scale-x-0 bg-white/85 md:bg-[#1E5E2F]"
      ></div>
      <div
        class="mx-auto flex h-[74px] w-full max-w-[1560px] items-center justify-between gap-4 px-4 sm:h-20 sm:gap-8 sm:px-8 lg:h-[88px] lg:px-12 xl:px-16"
      >
        <!-- Zone 1: Brand Mark -->
        <a
          data-gsap="nav-item"
          routerLink="/"
          (click)="closeMenu()"
          class="inline-flex items-center whitespace-nowrap shrink-0"
          aria-label="Sanduwara Lanka Home"
        >
          <app-brand-mark [showTagline]="true" [lightOnMobile]="true" />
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
          class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-xs transition-colors hover:bg-white/20 md:hidden"
        >
          <mat-icon aria-hidden="true">{{ mobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
        </button>
      </div>

      @if (mobileMenuOpen()) {
        <div
          id="mobile-nav-panel"
          class="border-t border-[#1A241B]/8 bg-[#FAF9F5] px-5 pb-6 pt-3 shadow-lg md:hidden"
        >
          <nav aria-label="Mobile navigation" class="flex flex-col divide-y divide-[#1A241B]/8">
            @for (item of navItems; track item.path; let idx = $index) {
              <a
                [routerLink]="item.path"
                routerLinkActive="text-[#1E5E2F] font-bold"
                [routerLinkActiveOptions]="{exact: item.exact}"
                (click)="closeMenu()"
                class="flex min-h-[50px] items-center justify-between text-base font-medium text-[#1A241B] transition-colors hover:text-[#1E5E2F]"
              >
                <span class="flex items-center gap-3">
                  <span class="font-mono text-xs font-semibold text-[#1E5E2F]/70 tabular-nums">
                    0{{ idx + 1 }}
                  </span>
                  <span>{{ item.label }}</span>
                </span>
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px] text-[#4A554B]" aria-hidden="true">
                  chevron_right
                </mat-icon>
              </a>
            }
          </nav>

          <div class="mt-5 space-y-3">
            <a
              routerLink="/contact"
              (click)="closeMenu()"
              class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E5E2F] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#154922]"
            >
              <span>{{ headerCtaLabel() }}</span>
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">
                arrow_forward
              </mat-icon>
            </a>

            <div class="grid grid-cols-2 gap-2.5 pt-1">
              <a
                [href]="'tel:+' + business.phoneE164"
                class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#1A241B]/12 bg-white px-3 text-xs font-bold text-[#1A241B]"
              >
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px] !text-[#1E5E2F]" aria-hidden="true">
                  call
                </mat-icon>
                <span class="tabular-nums">{{ business.phoneDisplay }}</span>
              </a>
              <a
                [href]="whatsAppHref"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#1E5E2F]/25 bg-[#F1F4EC] px-3 text-xs font-bold text-[#1E5E2F]"
              >
                <mat-icon class="!h-[16px] !w-[16px] !text-[16px]" aria-hidden="true">
                  chat
                </mat-icon>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      }
    </header>
  `,
})
export class SiteHeader {
  private readonly firebase = inject(FirebaseClient);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly business = BUSINESS_INFO;
  protected readonly whatsAppHref = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappE164,
    'Hello Sanduwara Lanka, I would like to request a quotation.',
  );

  protected readonly navItems: NavLinkItem[] = [
    {label: 'Home', path: '/', exact: true},
    {label: 'About', path: '/about', exact: false},
    {label: 'Products', path: '/products', exact: false},
    {label: 'Process', path: '/process', exact: false},
    {label: 'Contact', path: '/contact', exact: false},
  ];

  protected readonly mobileMenuOpen = signal(false);
  protected readonly isScrolled = signal(false);
  protected readonly isHomeRoute = signal(this.checkIsHome(this.router.url));

  protected readonly headerClass = computed(() => {
    const position = this.isHomeRoute() ? 'fixed top-0 left-0 right-0 md:sticky' : 'sticky top-0';
    const mobileSurface = this.mobileMenuOpen()
      ? 'border-b border-white/15 bg-[#0B160E]/90 backdrop-blur-md'
      : this.isHomeRoute() && !this.isScrolled()
        ? 'border-b border-transparent bg-transparent'
        : 'border-b border-white/15 bg-[#0B160E]/75 backdrop-blur-md';

    return `z-50 w-full transition-colors duration-300 ${position} ${mobileSurface} md:border-[#1A241B]/6 md:bg-[#FAF9F5]/95 md:backdrop-blur-md`;
  });

  protected readonly headerCtaLabel = computed(
    () => this.firebase.liveSiteImages()['brand-logo']?.ctaLabel || 'Get a Quote',
  );

  constructor() {
    const sub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.isHomeRoute.set(this.checkIsHome(event.urlAfterRedirects));
        this.closeMenu();
      });
    this.destroyRef.onDestroy(() => sub.unsubscribe());

    afterNextRender(() => {
      const updateScroll = (): void => {
        this.isScrolled.set(window.scrollY > 24);
      };
      updateScroll();
      window.addEventListener('scroll', updateScroll, {passive: true});
      this.destroyRef.onDestroy(() => window.removeEventListener('scroll', updateScroll));
    });
  }

  private checkIsHome(url: string): boolean {
    const cleanPath = (url || '/').split('?')[0].split('#')[0] || '/';
    return cleanPath === '/';
  }

  protected toggleMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
