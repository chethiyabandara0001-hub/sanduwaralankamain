import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {FirebaseClient} from '../services/firebase';

@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-3.5 whitespace-nowrap shrink-0">
      <span
        class="inline-flex items-center justify-center overflow-hidden rounded-full shadow-xs shrink-0"
        [class]="
          size() === 'lg'
            ? 'h-16 w-16 sm:h-[68px] sm:w-[68px]'
            : 'h-13 w-13 sm:h-14 sm:w-14 lg:h-[60px] lg:w-[60px]'
        "
      >
        <img
          [src]="logoSlot().imageUrl"
          [alt]="logoSlot().imageAlt"
          referrerpolicy="no-referrer"
          class="h-full w-full rounded-full object-cover"
        />
      </span>
      <span class="flex flex-col leading-none">
        <span
          class="font-[var(--font-display)] text-[1.3rem] font-bold tracking-[-0.02em] text-[#1A241B] sm:text-[1.42rem]"
        >
          {{ brandParts().primary }}<span class="text-[#1E5E2F]"> {{ brandParts().accent }}</span>
        </span>
        @if (showTagline()) {
          <span class="mt-1.5 font-[var(--font-sans)] text-[11.5px] font-medium tracking-[0.01em] text-[#4A554B]">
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
