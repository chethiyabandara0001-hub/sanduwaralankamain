import {ChangeDetectionStrategy, Component, input} from '@angular/core';

@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        class="shrink-0"
      >
        <path
          d="M6.5 23.5C7.2 13.8 13.8 6.8 24.5 5.5C24.8 16.4 18.6 24.8 8.5 25.5"
          stroke="#16864A"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M7 25C11.5 20.5 16.2 15.8 21.8 10.2"
          stroke="#16864A"
          stroke-width="1.75"
          stroke-linecap="round"
        />
        <path
          d="M11.5 13.5C8.2 11.4 5.8 11.2 4 12.2C4.2 16.8 6.8 20.4 10.6 21.8"
          stroke="#102C3F"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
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
}
