import {ChangeDetectionStrategy, Component, input} from '@angular/core';

@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <img
        src="/assets/logo/sanduwara-lanka-logo.png"
        alt="Sanduwara Lanka logo"
        referrerpolicy="no-referrer"
        [class]="
          size() === 'lg'
            ? 'h-12 w-12 rounded-full object-contain shrink-0'
            : 'h-10 w-10 rounded-full object-contain shrink-0'
        "
      />
      <span class="flex flex-col leading-none">
        <span class="font-[var(--font-display)] text-[1.125rem] font-bold tracking-[-0.02em] text-[#102C3F]">
          Sanduwara <span class="text-[#16864A]">Lanka</span>
        </span>
        @if (showTagline()) {
          <span class="mt-1 text-[11px] font-medium tracking-[0.02em] text-[#4A687C]">
            Natural Resources. Greater Value.
          </span>
        }
      </span>
    </span>
  `,
})
export class BrandMark {
  readonly showTagline = input<boolean>(false);
  readonly size = input<'md' | 'lg'>('md');
}
