import {Location} from '@angular/common';
import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {NavigationEnd, NavigationStart, Router, RouterOutlet} from '@angular/router';
import {filter, map} from 'rxjs';
import {SiteHeader} from './components/site-header';
import {SiteFooter} from './components/site-footer';
import {FloatingWhatsApp} from './components/floating-whatsapp';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, FloatingWhatsApp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter(
        (event): event is NavigationStart | NavigationEnd =>
          event instanceof NavigationStart || event instanceof NavigationEnd,
      ),
      map((event) => (event instanceof NavigationEnd ? event.urlAfterRedirects : event.url)),
    ),
    {initialValue: this.location.path() || this.router.url || '/'},
  );

  protected readonly isAdminShell = computed(() => {
    const rawUrl = this.currentUrl() || this.location.path() || '/';
    const normalized = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
    return (
      normalized === '/admin' ||
      normalized.startsWith('/admin/') ||
      normalized.startsWith('/admin?')
    );
  });
}
