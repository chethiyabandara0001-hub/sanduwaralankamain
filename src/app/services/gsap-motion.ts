import {isPlatformBrowser} from '@angular/common';
import {DestroyRef, inject, Injectable, PLATFORM_ID} from '@angular/core';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

@Injectable({
  providedIn: 'root',
})
export class GsapMotion {
  private readonly platformId = inject(PLATFORM_ID);
  private scrollTriggerRegistered = false;

  private ensurePlugins(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    if (!this.scrollTriggerRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      this.scrollTriggerRegistered = true;
    }
    return true;
  }

  /**
   * Registers smooth, GPU-composited GSAP entrance and ScrollTrigger reveals
   * scoped to a page host element, automatically reverting on DestroyRef.
   */
  animatePage(root: HTMLElement, destroyRef: DestroyRef): void {
    if (!this.ensurePlugins()) {
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Immediate Hero entrance sequence (above-the-fold)
      const heroItems = root.querySelectorAll('[data-gsap="hero-item"]');
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 24,
          opacity: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      const heroMedia = root.querySelectorAll('[data-gsap="hero-media"]');
      if (heroMedia.length > 0) {
        gsap.from(heroMedia, {
          scale: 0.96,
          x: 24,
          opacity: 0,
          duration: 0.9,
          delay: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      // 2. Scroll-triggered editorial sections
      const revealEls = root.querySelectorAll<HTMLElement>('[data-gsap="reveal"]');
      revealEls.forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      // 3. Scroll-triggered organic photographs (subtle depth reveal)
      const photoEls = root.querySelectorAll<HTMLElement>('[data-gsap="photo"]');
      photoEls.forEach((el) => {
        gsap.from(el, {
          y: 24,
          scale: 0.97,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      // 4. Scroll-triggered staggered column/list groups
      const staggerGroups = root.querySelectorAll<HTMLElement>('[data-gsap="stagger-group"]');
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll('[data-gsap="stagger-item"]');
        if (items.length === 0) {
          return;
        }
        gsap.from(items, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, root);

    destroyRef.onDestroy(() => {
      ctx.revert();
    });
  }
}
