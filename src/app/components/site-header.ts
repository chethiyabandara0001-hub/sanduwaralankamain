import {ChangeDetectionStrategy, Component, signal} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {BrandMark} from './brand-mark';
import {BUSINESS_INFO} from '../data/catalog';
import {buildWhatsAppUrl} from '../utils/inquiry';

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
      class="sticky top-0 z-50 w-full border-b border-[#102C3F]/8 bg-white/95 backdrop-blur-md"
    >
      <div
        class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:h-[74px] lg:px-10"
      >
        <a
          routerLink="/"
          (click)="closeMenu()"
          class="inline-flex items-center whitespace-nowrap shrink-0"
          aria-label="Sanduwara Lanka Home"
        >
          <app-brand-mark [showTagline]="false" />
        </a>

        <nav
          aria-label="Primary navigation"
          class="hidden items-center gap-8 md:flex"
        >
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="text-[#16864A] after:scale-x-100"
              [routerLinkActiveOptions]="{exact: item.exact}"
              class="relative py-2 text-[15px] font-medium text-[#102C3F] transition-colors duration-200 hover:text-[#16864A] whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-[#16864A] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <div class="hidden items-center md:flex shrink-0">
          <a
            [href]="whatsAppHref"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#16864A] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#116D3B] whitespace-nowrap shrink-0"
          >
            <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">chat</mat-icon>
            <span>WhatsApp</span>
          </a>
        </div>

        <button
          type="button"
          (click)="toggleMenu()"
          [attr.aria-expanded]="mobileMenuOpen()"
          aria-controls="mobile-nav-panel"
          [attr.aria-label]="mobileMenuOpen() ? 'Close navigation menu' : 'Open navigation menu'"
          class="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#102C3F] transition-colors hover:bg-[#DDF3FA]/60 md:hidden"
        >
          <mat-icon aria-hidden="true">{{ mobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
        </button>
      </div>

      @if (mobileMenuOpen()) {
        <div
          id="mobile-nav-panel"
          class="border-t border-[#102C3F]/8 bg-white px-6 pb-6 pt-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" class="flex flex-col">
            @for (item of navItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="text-[#16864A] font-semibold"
                [routerLinkActiveOptions]="{exact: item.exact}"
                (click)="closeMenu()"
                class="flex min-h-[46px] items-center border-b border-[#102C3F]/6 text-base font-medium text-[#102C3F] transition-colors hover:text-[#16864A]"
              >
                {{ item.label }}
              </a>
            }
          </nav>
          <div class="mt-5">
            <a
              [href]="whatsAppHref"
              target="_blank"
              rel="noopener noreferrer"
              (click)="closeMenu()"
              class="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#16864A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#116D3B]"
            >
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px] !leading-[18px]" aria-hidden="true">chat</mat-icon>
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      }
    </header>
  `,
})
export class SiteHeader {
  protected readonly navItems: NavLinkItem[] = [
    {label: 'Home', path: '/', exact: true},
    {label: 'Products', path: '/products', exact: false},
    {label: 'About Us', path: '/about', exact: false},
    {label: 'Our Process', path: '/process', exact: false},
    {label: 'Contact', path: '/contact', exact: false},
  ];

  protected readonly whatsAppHref = buildWhatsAppUrl(
    BUSINESS_INFO.phoneE164,
    'Hello Sanduwara Lanka, I would like to inquire about your coconut raw materials.',
  );

  protected readonly mobileMenuOpen = signal(false);

  protected toggleMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
