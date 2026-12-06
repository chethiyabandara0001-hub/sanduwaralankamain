import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {FirebaseClient} from '../services/firebase';

@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-2.5 sm:gap-3.5 whitespace-nowrap shrink-0">
      <span
        class="inline-flex items-center justify-center overflow-hidden rounded-full bg-[#1E5E2F]/15 shadow-xs shrink-0"
        [class]="
          size() === 'lg'
            ? 'h-14 w-14 sm:h-16 sm:w-16 lg:h-[68px] lg:w-[68px]'
            : 'h-11 w-11 sm:h-14 sm:w-14 lg:h-[60px] lg:w-[60px]'
        "
      >
        @if (siteImagesReady()) {
          <img
            [src]="logoSlot().imageUrl"
            [alt]="logoSlot().imageAlt"
            referrerpolicy="no-referrer"
            class="h-full w-full rounded-full object-cover"
          />
        }
      </span>
      <span class="flex flex-col leading-none">
        <span
          class="font-[var(--font-display)] text-[1.12rem] font-bold tracking-[-0.02em] sm:text-[1.35rem] lg:text-[1.42rem]"
          [class]="lightOnMobile() ? 'text-white md:text-[#1A241B]' : 'text-[#1A241B]'"
        >
          {{ brandParts().primary }}<span
            [class]="lightOnMobile() ? 'text-white md:text-[#1E5E2F]' : 'text-[#1E5E2F]'"
          > {{ brandParts().accent }}</span>
        </span>
        @if (showTagline()) {
          <span
            class="mt-1 font-[var(--font-sans)] text-[10.5px] font-medium tracking-[0.01em] sm:mt-1.5 sm:text-[11.5px]"
            [class]="lightOnMobile() ? 'text-white/85 md:text-[#4A554B]' : 'text-[#4A554B]'"
          >
            {{ logoSlot().subtitle }}
          </span>
        }
      </span>
    </span>
  `,
})
export class BrandMark {
  private readonly firebase = inject(FirebaseClient);

  readonly showTagline = input<boolean>(false);
  readonly size = input<'md' | 'lg'>('md');
  readonly lightOnMobile = input<boolean>(false);

  protected readonly siteImagesReady = this.firebase.siteImagesReady;
  protected readonly logoSlot = computed(() => this.firebase.liveSiteImages()['brand-logo']);

  protected readonly brandParts = computed(() => {
    const raw = (this.logoSlot().title || 'Sanduwara Lanka').trim();
    const words = raw.split(/\s+/);
    if (words.length >= 2) {
      const accent = words[words.length - 1];
      const primary = words.slice(0, -1).join(' ');
      return {primary, accent};
    }
    return {primary: raw, accent: ''};
  });
}
