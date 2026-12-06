import {ChangeDetectionStrategy, Component} from '@angular/core';
import {BUSINESS_INFO} from '../data/catalog';
import {buildWhatsAppUrl} from '../utils/inquiry';

@Component({
  selector: 'app-floating-whatsapp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [href]="whatsAppHref"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Sanduwara Lanka on WhatsApp"
      title="Chat on WhatsApp"
      class="group fixed right-4 bottom-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-white/90 transition-all duration-200 hover:scale-105 hover:bg-[#1EB954] active:scale-95 sm:right-6 sm:bottom-6"
    >
      <svg
        viewBox="0 0 32 32"
        fill="currentColor"
        aria-hidden="true"
        class="h-7 w-7 transition-transform duration-200 group-hover:scale-105"
      >
        <path
          d="M16.002 2.667c-7.36 0-13.333 5.973-13.333 13.333 0 2.353.615 4.651 1.781 6.677L2.667 29.333l6.823-1.787a13.28 13.28 0 0 0 6.512 1.707h.005c7.359 0 13.328-5.973 13.328-13.333 0-3.562-1.387-6.912-3.907-9.432a13.248 13.248 0 0 0-9.426-3.821Zm7.776 18.885c-.328.923-1.911 1.765-2.645 1.875-.672.104-1.52.146-2.453-.151-.568-.182-1.297-.427-2.235-.833-3.932-1.698-6.495-5.656-6.693-5.922-.193-.265-1.599-2.125-1.599-4.052 0-1.927 1.01-2.875 1.369-3.266.36-.39.782-.489 1.042-.489.26 0 .521.005.75.016.24.01.563-.094.88.667.328.786 1.115 2.713 1.214 2.911.099.198.166.432.031.698-.13.265-.198.432-.396.666-.198.235-.416.526-.594.703-.198.198-.406.412-.177.807.234.396 1.036 1.714 2.224 2.771 1.531 1.365 2.823 1.787 3.219 1.985.396.198.625.166.859-.099.234-.266.995-1.162 1.26-1.557.266-.396.526-.334.891-.198.364.13 2.313 1.088 2.708 1.286.396.198.662.297.756.458.099.167.099.953-.229 1.875Z"
        />
      </svg>
    </a>
  `,
})
export class FloatingWhatsApp {
  protected readonly whatsAppHref = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappE164,
    'Hello Sanduwara Lanka, I would like to discuss coconut raw-material supply.',
  );
}
