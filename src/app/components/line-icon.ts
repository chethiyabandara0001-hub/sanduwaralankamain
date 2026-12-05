import {ChangeDetectionStrategy, Component, input} from '@angular/core';

@Component({
  selector: 'app-line-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (name()) {
      @case ('direct-sourcing') {
        <svg
          [attr.width]="size()"
          [attr.height]="size()"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          class="shrink-0"
        >
          <path
            d="M14 24V12"
            stroke="#16864A"
            stroke-width="1.8"
            stroke-linecap="round"
          />
          <path
            d="M14 14C14 8.8 18 5 23 5C23 10.2 19.2 14 14 14Z"
            stroke="#16864A"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M14 17C14 12.6 10.6 9.5 6 9.5C6 14 9.2 17 14 17Z"
            stroke="#16864A"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M8.5 24H19.5"
            stroke="#16864A"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      }
      @case ('natural-materials') {
        <svg
          [attr.width]="size()"
          [attr.height]="size()"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          class="shrink-0"
        >
          <path
            d="M14 4L22.5 11.5L14 24L5.5 11.5L14 4Z"
            stroke="#16864A"
            stroke-width="1.8"
            stroke-linejoin="round"
          />
          <path
            d="M5.5 11.5H22.5"
            stroke="#16864A"
            stroke-width="1.6"
            stroke-linecap="round"
          />
          <path
            d="M14 4L10.5 11.5L14 24L17.5 11.5L14 4Z"
            stroke="#16864A"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
        </svg>
      }
      @case ('flexible-supply') {
        <svg
          [attr.width]="size()"
          [attr.height]="size()"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          class="shrink-0"
        >
          <path
            d="M5 10.5L14 5.5L23 10.5V19.5L14 24.5L5 19.5V10.5Z"
            stroke="#16864A"
            stroke-width="1.8"
            stroke-linejoin="round"
          />
          <path
            d="M5 10.5L14 15.5L23 10.5"
            stroke="#16864A"
            stroke-width="1.7"
            stroke-linejoin="round"
          />
          <path
            d="M14 15.5V24.5"
            stroke="#16864A"
            stroke-width="1.7"
            stroke-linecap="round"
          />
          <path
            d="M9.5 8L18.5 13"
            stroke="#16864A"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
      }
      @default {
        <svg
          [attr.width]="size()"
          [attr.height]="size()"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          class="shrink-0"
        >
          <path
            d="M5 7.5C5 6.1 6.1 5 7.5 5H20.5C21.9 5 23 6.1 23 7.5V17.5C23 18.9 21.9 20 20.5 20H12L7 23.5V20H7.5C6.1 20 5 18.9 5 17.5V7.5Z"
            stroke="#16864A"
            stroke-width="1.8"
            stroke-linejoin="round"
          />
          <path
            d="M9.5 11.5H18.5"
            stroke="#16864A"
            stroke-width="1.7"
            stroke-linecap="round"
          />
          <path
            d="M9.5 15H15"
            stroke="#16864A"
            stroke-width="1.7"
            stroke-linecap="round"
          />
        </svg>
      }
    }
  `,
})
export class LineIcon {
  readonly name = input.required<string>();
  readonly size = input<number>(28);
}
