import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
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
        @if (embedUrl(); as safeUrl) {
          <iframe
            [src]="safeUrl"
            [title]="'Sanduwara Lanka location — ' + business.address"
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
            class="block h-full w-full border-0"
          ></iframe>
        } @else if (loadFailed()) {
          <div class="flex h-full w-full items-center justify-center bg-[#F1F4EC] px-6 text-center">
            <a
              [href]="business.googleMapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-sm font-semibold text-[#1E5E2F] underline underline-offset-4"
            >
              View {{ business.address }} on Google Maps
            </a>
          </div>
        }
      </div>
    </section>
  `,
})
export class LocationMapSection implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly business = BUSINESS_INFO;
  protected readonly embedUrl = signal<SafeResourceUrl | null>(null);
  protected readonly loadFailed = signal<boolean>(false);

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    void this.loadEmbedUrl();
  }

  private async loadEmbedUrl(): Promise<void> {
    try {
      const response = await fetch('/api/maps-config', {cache: 'no-store'});
      if (!response.ok) {
        this.loadFailed.set(true);
        return;
      }

      const payload = (await response.json()) as {apiKey?: unknown};
      const apiKey = typeof payload.apiKey === 'string' ? payload.apiKey.trim() : '';
      if (!apiKey) {
        this.loadFailed.set(true);
        return;
      }

      const params = new URLSearchParams({
        key: apiKey,
        q: `${BUSINESS_INFO.coordinates.lat},${BUSINESS_INFO.coordinates.lng}`,
        zoom: '15',
        language: 'en',
        region: 'LK',
        solution_id: 'gmp_mcp_codeassist_v1_aistudio',
      });

      const rawUrl = `https://www.google.com/maps/embed/v1/place?${params.toString()}`;
      this.embedUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl));
    } catch {
      this.loadFailed.set(true);
    }
  }
}
