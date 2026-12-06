import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {FirebaseClient, PersistedInquiryRecord} from '../services/firebase';
import {
  buildWhatsAppUrl,
  formatMaterialLabels,
  InquiryStatus,
} from '../utils/inquiry';

type StatusFilter = 'all' | InquiryStatus;

@Component({
  selector: 'app-inquiries-page',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-labelledby="portal-heading"
      class="hero-atmosphere w-full border-b border-[#102C3F]/8 py-14 lg:py-20"
    >
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        <div class="flex flex-wrap items-end justify-between gap-6">
          <div class="max-w-2xl">
            <div class="flex items-center gap-3">
              <span class="text-xs font-bold tracking-[0.14em] text-[#16864A] uppercase">
                Inquiries Portal
              </span>
              <span class="h-px w-12 bg-[#16864A]/45" aria-hidden="true"></span>
            </div>
            <h1
              id="portal-heading"
              class="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102C3F] sm:text-4xl"
            >
              Commercial Quotation Inquiries.
            </h1>
            <p class="mt-3 text-base leading-relaxed text-[#29526D]">
              Sign in with Google to track your submitted quotation inquiries or manage incoming
              business requests as an authorized Sanduwara Lanka administrator.
            </p>
          </div>

          @if (firebase.user(); as currentUser) {
            <div class="flex flex-wrap items-center gap-4">
              <div class="text-right text-sm">
                <p class="font-semibold text-[#102C3F]">{{ currentUser.displayName || currentUser.email }}</p>
                <p class="text-xs text-[#4A687C]">
                  {{ firebase.isAdmin() ? 'Administrator Access' : 'Verified Buyer Account' }}
                </p>
              </div>
              <button
                type="button"
                (click)="signOut()"
                class="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#102C3F]/20 bg-white px-5 py-2 text-sm font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">logout</mat-icon>
                <span>Sign Out</span>
              </button>
            </div>
          }
        </div>
      </div>
    </section>

    <section class="w-full bg-white py-14 lg:py-20">
      <div class="mx-auto max-w-7xl px-6 lg:px-10">
        @if (!firebase.authReady()) {
          <p class="text-base text-[#29526D]">Checking account status...</p>
        } @else if (!firebase.user()) {
          <div class="max-w-xl py-8">
            <h2 class="text-2xl font-bold text-[#102C3F]">Sign In With Google</h2>
            <p class="mt-3 text-base leading-relaxed text-[#29526D]">
              Access to saved inquiry details is restricted to verified account owners and
              authorized Sanduwara Lanka administrators to protect customer contact information.
            </p>
            @if (errorMessage(); as err) {
              <p role="alert" class="mt-4 text-sm font-medium text-red-700">{{ err }}</p>
            }
            <div class="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                (click)="signIn()"
                class="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#16864A] px-7 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#116D3B] whitespace-nowrap"
              >
                <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">login</mat-icon>
                <span>Continue with Google</span>
              </button>

              <a
                routerLink="/contact"
                class="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#102C3F]/20 px-6 py-3 text-[15px] font-semibold text-[#102C3F] transition-colors hover:border-[#16864A] hover:text-[#16864A] whitespace-nowrap"
              >
                <span>Submit New Quotation Request</span>
              </a>
            </div>
          </div>
        } @else {
          <!-- Filter & Refresh Toolbar -->
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-[#102C3F]/10 pb-6">
            <div role="group" aria-label="Filter inquiries by status" class="flex flex-wrap items-center gap-2">
              @for (tab of statusTabs; track tab.value) {
                <button
                  type="button"
                  (click)="activeFilter.set(tab.value)"
                  [attr.aria-pressed]="activeFilter() === tab.value"
                  class="min-h-[40px] rounded-full px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap"
                  [class]="
                    activeFilter() === tab.value
                      ? 'bg-[#16864A] text-white'
                      : 'bg-[#EFF9FD] text-[#102C3F] hover:bg-[#DDF3FA]'
                  "
                >
                  {{ tab.label }}
                </button>
              }
            </div>

            <button
              type="button"
              (click)="loadInquiries()"
              [disabled]="loading()"
              class="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#16864A] transition-colors hover:text-[#116D3B] disabled:opacity-50"
            >
              <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">refresh</mat-icon>
              <span>{{ loading() ? 'Refreshing...' : 'Refresh Inquiries' }}</span>
            </button>
          </div>

          @if (errorMessage(); as err) {
            <div
              role="alert"
              class="mt-6 flex items-start gap-3 border-y border-red-700/25 bg-red-50/80 px-4 py-3.5 text-sm text-red-900"
            >
              <mat-icon class="mt-0.5 !h-5 !w-5 !text-[20px] !text-red-700 shrink-0" aria-hidden="true">error_outline</mat-icon>
              <span>{{ err }}</span>
            </div>
          }

          @if (loading() && inquiries().length === 0) {
            <p class="mt-10 text-base text-[#29526D]">Loading quotation inquiries...</p>
          } @else if (filteredInquiries().length === 0) {
            <div class="py-16">
              <h2 class="text-xl font-bold text-[#102C3F]">No Quotation Inquiries Found</h2>
              <p class="mt-2 max-w-lg text-[15px] text-[#29526D]">
                @if (activeFilter() === 'all') {
                  No inquiries are currently linked to this view. Submit a new quotation inquiry to
                  see it tracked here.
                } @else {
                  No inquiries currently have status "{{ activeFilter() }}".
                }
              </p>
              <div class="mt-6">
                <a
                  routerLink="/contact"
                  class="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#16864A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116D3B]"
                >
                  <span>Request a Quotation</span>
                  <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
                </a>
              </div>
            </div>
          } @else {
            <div class="divide-y divide-[#102C3F]/10">
              @for (item of filteredInquiries(); track item.id) {
                <article class="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:gap-10">
                  <div class="lg:col-span-4">
                    <div class="flex items-center gap-2 text-xs font-semibold text-[#4A687C]">
                      <span class="font-mono text-[#102C3F] tabular-nums">{{ item.reference }}</span>
                      <span aria-hidden="true">·</span>
                      <span class="uppercase tracking-[0.06em] text-[#16864A]">
                        Status: {{ statusLabel(item.status) }}
                      </span>
                    </div>

                    <h2 class="mt-2 text-xl font-bold text-[#102C3F]">
                      {{ item.fullName }}
                    </h2>
                    @if (item.companyName) {
                      <p class="mt-0.5 text-sm font-medium text-[#29526D]">{{ item.companyName }}</p>
                    }

                    <div class="mt-4 space-y-1.5 text-sm text-[#29526D]">
                      <p>
                        <a [href]="'mailto:' + item.email" class="hover:text-[#16864A]">
                          {{ item.email }}
                        </a>
                      </p>
                      <p class="tabular-nums">
                        <a [href]="replyWhatsAppUrl(item)" target="_blank" rel="noopener noreferrer" class="hover:text-[#16864A]">
                          {{ item.phone }}
                        </a>
                      </p>
                      <p class="text-xs text-[#4A687C] tabular-nums">
                        Submitted {{ formatDate(item.createdAtIso) }}
                      </p>
                    </div>
                  </div>

                  <div class="lg:col-span-5">
                    <p class="text-xs font-bold tracking-[0.08em] text-[#4A687C] uppercase">
                      Materials Requested
                    </p>
                    <p class="mt-1 text-base font-semibold text-[#102C3F]">
                      {{ materialLabels(item) }}
                    </p>

                    @if (item.quantityNotes) {
                      <p class="mt-3 text-sm text-[#4A687C]">
                        <span class="font-semibold text-[#102C3F]">Quantity / Delivery:</span>
                        {{ item.quantityNotes }}
                      </p>
                    }

                    <p class="mt-3 text-[15px] leading-relaxed text-[#29526D]">
                      {{ item.message }}
                    </p>
                  </div>

                  <div class="flex flex-col items-start justify-between gap-4 lg:col-span-3 lg:items-end">
                    @if (firebase.isAdmin()) {
                      <div class="flex flex-wrap gap-2 lg:justify-end">
                        @for (nextStatus of workflowStatuses; track nextStatus) {
                          <button
                            type="button"
                            (click)="changeStatus(item.id, nextStatus)"
                            [disabled]="item.status === nextStatus || updatingId() === item.id"
                            class="min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap disabled:cursor-default"
                            [class]="
                              item.status === nextStatus
                                ? 'border-[#16864A] bg-[#16864A] text-white'
                                : 'border-[#102C3F]/20 bg-white text-[#102C3F] hover:border-[#16864A] hover:text-[#16864A]'
                            "
                          >
                            {{ statusLabel(nextStatus) }}
                          </button>
                        }
                      </div>
                    }

                    <a
                      [href]="replyWhatsAppUrl(item)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#16864A] transition-colors hover:text-[#116D3B]"
                    >
                      <mat-icon class="!h-[18px] !w-[18px] !text-[18px]" aria-hidden="true">chat</mat-icon>
                      <span>Reply on WhatsApp</span>
                    </a>
                  </div>
                </article>
              }
            </div>
          }
        }
      </div>
    </section>
  `,
})
export class InquiriesPage {
  protected readonly firebase = inject(FirebaseClient);

  protected readonly inquiries = signal<PersistedInquiryRecord[]>([]);
  protected readonly loading = signal<boolean>(false);
  protected readonly updatingId = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly activeFilter = signal<StatusFilter>('all');

  protected readonly workflowStatuses: InquiryStatus[] = ['new', 'reviewed', 'quoted', 'closed'];
  protected readonly statusTabs: {label: string; value: StatusFilter}[] = [
    {label: 'All', value: 'all'},
    {label: 'New', value: 'new'},
    {label: 'Reviewed', value: 'reviewed'},
    {label: 'Quoted', value: 'quoted'},
    {label: 'Closed', value: 'closed'},
  ];

  protected readonly filteredInquiries = computed(() => {
    const filter = this.activeFilter();
    const list = this.inquiries();
    if (filter === 'all') {
      return list;
    }
    return list.filter((item) => item.status === filter);
  });

  constructor() {
    effect((onCleanup) => {
      const ready = this.firebase.authReady();
      const user = this.firebase.user();
      const isAdmin = this.firebase.isAdmin();
      if (ready && user && user.emailVerified) {
        void isAdmin; // Track admin state changes so query re-subscribes cleanly
        this.loading.set(true);
        this.errorMessage.set(null);
        const unsubscribe = this.firebase.subscribeInquiries(
          (records) => {
            this.inquiries.set(records);
            this.loading.set(false);
          },
          (errMsg) => {
            this.loading.set(false);
            if (errMsg.includes('Quota exceeded')) {
              this.errorMessage.set(
                'Firestore daily quota has been exceeded. Quota resets at midnight Pacific time.',
              );
            } else {
              this.errorMessage.set(
                'Could not sync saved inquiries from Firestore. Please check account permissions.',
              );
            }
          },
        );
        onCleanup(() => unsubscribe());
      } else if (ready && !user) {
        this.inquiries.set([]);
        this.loading.set(false);
      }
    });
  }

  protected async signIn(): Promise<void> {
    this.errorMessage.set(null);
    try {
      await this.firebase.signInWithGoogle();
    } catch {
      this.errorMessage.set('Unable to complete Google sign-in. Please try again.');
    }
  }

  protected async signOut(): Promise<void> {
    this.errorMessage.set(null);
    await this.firebase.signOutUser();
    this.inquiries.set([]);
  }

  protected async loadInquiries(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);
    try {
      const records = await this.firebase.fetchInquiries();
      this.inquiries.set(records);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (message.includes('Quota exceeded')) {
        this.errorMessage.set(
          'Firestore daily quota has been exceeded. Quota resets at midnight Pacific time.',
        );
      } else {
        this.errorMessage.set('Could not load saved inquiries. Please check account permissions.');
      }
    } finally {
      this.loading.set(false);
    }
  }

  protected async changeStatus(inquiryId: string, status: InquiryStatus): Promise<void> {
    this.updatingId.set(inquiryId);
    this.errorMessage.set(null);
    try {
      await this.firebase.updateInquiryStatus(inquiryId, status);
      this.inquiries.update((list) =>
        list.map((item) => (item.id === inquiryId ? {...item, status} : item)),
      );
    } catch {
      this.errorMessage.set('Failed to update inquiry status. Please verify administrator permissions.');
    } finally {
      this.updatingId.set(null);
    }
  }

  protected materialLabels(record: PersistedInquiryRecord): string {
    return formatMaterialLabels(record.materials);
  }

  protected statusLabel(status: InquiryStatus): string {
    const labels: Record<InquiryStatus, string> = {
      new: 'New',
      reviewed: 'Reviewed',
      quoted: 'Quoted',
      closed: 'Closed',
    };
    return labels[status];
  }

  protected formatDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
      return iso;
    }
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  }

  protected replyWhatsAppUrl(record: PersistedInquiryRecord): string {
    return buildWhatsAppUrl(
      record.phone,
      `Hello ${record.fullName}, regarding your Sanduwara Lanka quotation inquiry (${record.reference}) for ${formatMaterialLabels(record.materials)}:`,
    );
  }
}
