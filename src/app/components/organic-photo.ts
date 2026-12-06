import {ChangeDetectionStrategy, Component, computed, input, signal} from '@angular/core';

@Component({
  selector: 'app-organic-photo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="relative overflow-hidden bg-gradient-to-br from-[#DDF3FA] via-[#EAF4E9] to-[#D4ECF5]"
      [class]="containerClass()"
    >
      @if (!hasError()) {
        <img
          [src]="src()"
          [alt]="alt()"
          referrerpolicy="no-referrer"
          [style.object-position]="objectPosition()"
          [attr.loading]="eager() ? 'eager' : 'lazy'"
          (error)="onImageError()"
          class="h-full w-full object-cover transition-transform duration-700 ease-out"
          [class]="imageClass()"
        />
      } @else {
        <div
          class="flex h-full min-h-[240px] w-full flex-col items-center justify-center gap-3 p-8 text-center text-[#102C3F]"
        >
          <span class="material-icons text-4xl text-[#16864A]" aria-hidden="true">eco</span>
          <p class="max-w-xs text-sm font-medium text-[#29526D]">{{ alt() }}</p>
        </div>
      }
      <ng-content />
    </div>
  `,
})
export class OrganicPhoto {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly containerClass = input<string>('');
  readonly imageClass = input<string>('');
  readonly objectPosition = input<string>('center center');
  readonly eager = input<boolean>(false);

  private readonly failedSrc = signal<string | null>(null);
  protected readonly hasError = computed(() => this.failedSrc() === this.src());

  protected onImageError(): void {
    this.failedSrc.set(this.src());
  }
}
