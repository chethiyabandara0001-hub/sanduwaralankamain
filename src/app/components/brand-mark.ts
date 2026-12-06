import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {FirebaseClient} from '../services/firebase';

@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <span
        class="inline-flex items-center justify-center overflow-hidden rounded-full border border-[#1E5E2F]/25 bg-white p-0.5 shrink-0"
        [class]="size() === 'lg' ? 'h-11 w-11' : 'h-10 w-10'"
      >
        <img
          [src]="logoSlot().imageUrl"
          [alt]="logoSlot().imageAlt"
          referrerpolicy="no-referrer"
          class="h-full w-full rounded-full object-contain"
        />
      </span>
      <span class="flex flex-col leading-none">
        <span
          class="font-[var(--font-display)] text-[1.25rem] font-bold tracking-[-0.02em] text-[#1A241B]"
        >
          {{ brandParts().primary }}<span class="text-[#1E5E2F]">{{ brandParts().accent }}</span>
        </span>
        @if (showTagline()) {
          <span class="mt-1 font-[var(--font-sans)] text-[11px] font-medium tracking-[0.01em] text-[#4A554B]">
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
