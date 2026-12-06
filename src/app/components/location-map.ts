import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
import {BUSINESS_INFO} from '../data/catalog';

@Component({
  selector: 'app-location-map-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-label="Sanduwara Lanka location map"
      class="w-full overflow-hidden border-y border-[#1A241B]/10 bg-[#E5ECE0]"
    >
      <div class="h-[380px] w-full sm:h-[440px] lg:h-[500px]">
        <iframe
          [src]="embedUrl"
          [title]="'Sanduwara Lanka location — ' + business.address"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
          class="block h-full w-full border-0"
        ></iframe>
      </div>
    </section>
  `,
})
export class LocationMapSection {
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly business = BUSINESS_INFO;
  protected readonly embedUrl: SafeResourceUrl =
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.google.com/maps?q=${BUSINESS_INFO.coordinates.lat},${BUSINESS_INFO.coordinates.lng}&hl=en&z=15&output=embed`,
    );
}
