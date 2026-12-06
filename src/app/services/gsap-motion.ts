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
  private headerAnimated = false;

  private ensurePlugins(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    if (!this.scrollTriggerRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ignoreMobileResize: true});
      this.scrollTriggerRegistered = true;
    }
    return true;
  }

  /**
   * Registers GPU-composited GSAP entrance timelines, ScrollTrigger reveals,
   * scroll progress bar scrub, subtle image parallax, floating badges,
   * and interactive GSAP card hover physics scoped to a page host element.
   * Also observes DOM mutations from live Firestore streams so dynamically
   * rendered items automatically receive GSAP animations.
   */
  animatePage(root: HTMLElement, destroyRef: DestroyRef): void {
    if (!this.ensurePlugins()) {
      return;
    }

    const cleanups: (() => void)[] = [];
    const boundElements = new WeakSet<Element>();
    const ctx = gsap.context(() => undefined, root);

    // Animate sticky header navigation items on first load
    if (!this.headerAnimated) {
      this.headerAnimated = true;
      const navItems = document.querySelectorAll<HTMLElement>('[data-gsap="nav-item"]');
      if (navItems.length > 0) {
        gsap.fromTo(
          navItems,
          {y: -18, opacity: 0},
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }
    }

    const bindInteractiveHover = (card: HTMLElement) => {
      if (boundElements.has(card)) {
        return;
      }
      boundElements.add(card);

      const onEnter = () => {
        const innerImg = card.querySelector<HTMLElement>('img');
        gsap.to(card, {
          y: -8,
          duration: 0.34,
          ease: 'power2.out',
          overwrite: 'auto',
        });
        if (innerImg) {
          gsap.to(innerImg, {
            scale: 1.07,
            duration: 0.55,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
      };
      const onLeave = () => {
        const innerImg = card.querySelector<HTMLElement>('img');
        gsap.to(card, {
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        });
        if (innerImg) {
          gsap.to(innerImg, {
            scale: 1,
            duration: 0.55,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
      };

      card.addEventListener('mouseenter', onEnter);
      card.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        card.removeEventListener('mouseenter', onEnter);
        card.removeEventListener('mouseleave', onLeave);
      });
    };

    const bindDynamicElements = () => {
      ctx.add(() => {
        // 1. Top Scroll Progress Bar in Header (scrubbed with page scroll)
        const progressEl = document.querySelector<HTMLElement>('[data-gsap="scroll-progress"]');
        if (progressEl && !boundElements.has(progressEl)) {
          boundElements.add(progressEl);
          gsap.fromTo(
            progressEl,
            {scaleX: 0},
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: document.documentElement,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.15,
              },
            },
          );
        }

        // 2. Hero Entrance Choreography (above the fold)
        const heroMedia = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="hero-media"]'),
        ).filter((el) => !boundElements.has(el));
        heroMedia.forEach((el) => boundElements.add(el));

        const heroItems = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="hero-item"]'),
        ).filter((el) => !boundElements.has(el));
        heroItems.forEach((el) => boundElements.add(el));

        if (heroMedia.length > 0 || heroItems.length > 0) {
          const heroTl = gsap.timeline({defaults: {ease: 'power3.out'}});
          if (heroMedia.length > 0) {
            heroTl.fromTo(
              heroMedia,
              {scale: 1.03, opacity: 0.94},
              {
                scale: 1,
                opacity: 1,
                duration: 0.65,
                clearProps: 'transform,opacity',
              },
              0,
            );
          }
          if (heroItems.length > 0) {
            heroTl.fromTo(
              heroItems,
              {y: 38, opacity: 0},
              {
                y: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.12,
                clearProps: 'transform,opacity',
              },
              0.08,
            );
          }
        }

        // 3. Continuous Floating Botanical Accents
        const floatEls = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="float"]'),
        ).filter((el) => !boundElements.has(el));
        floatEls.forEach((el) => {
          boundElements.add(el);
          gsap.fromTo(
            el,
            {y: -8, rotate: -3},
            {
              y: 10,
              rotate: 4,
              duration: 3.4,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
            },
          );
        });

        // 4. Scroll-Triggered Editorial Section Reveals
        const revealEls = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="reveal"]'),
        ).filter((el) => !boundElements.has(el));
        revealEls.forEach((el) => {
          boundElements.add(el);
          gsap.fromTo(
            el,
            {y: 42, opacity: 0},
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        });

        // 5. Scroll-Triggered Section Photographs with Inner Image Zoom Reveal
        const photoEls = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="photo"]'),
        ).filter((el) => !boundElements.has(el));
        photoEls.forEach((el) => {
          boundElements.add(el);
          gsap.fromTo(
            el,
            {y: 40, scale: 0.93, opacity: 0},
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.95,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        });

        // 6. Overlapping Floating Eco/Material Badges (Springy Pop-In + Gentle Bobbing)
        const badgeEls = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="badge"]'),
        ).filter((el) => !boundElements.has(el));
        badgeEls.forEach((el) => {
          boundElements.add(el);
          gsap.fromTo(
            el,
            {y: 26, scale: 0.8, opacity: 0},
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.8,
              delay: 0.2,
              ease: 'back.out(2.1)',
              scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                toggleActions: 'play none none reverse',
              },
              onComplete: () => {
                gsap.to(el, {
                  y: -5,
                  duration: 2.4,
                  repeat: -1,
                  yoyo: true,
                  ease: 'sine.inOut',
                });
              },
            },
          );
        });

        // 7. Scroll-Triggered Staggered Card & Pillar Groups + Interactive Hover Physics
        const staggerGroups = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="stagger-group"]'),
        );
        staggerGroups.forEach((group) => {
          const allItems = Array.from(
            group.querySelectorAll<HTMLElement>('[data-gsap="stagger-item"]'),
          );
          allItems.forEach((item) => {
            if (item.tagName === 'A' || item.tagName === 'LI' || item.dataset['gsapHover'] === 'true') {
              bindInteractiveHover(item);
            }
          });

          const unboundItems = allItems.filter((item) => ! item.hasAttribute('data-gsap-stagger-bound'));
          if (unboundItems.length === 0) {
            return;
          }
          unboundItems.forEach((item) => item.setAttribute('data-gsap-stagger-bound', 'true'));

          gsap.fromTo(
            unboundItems,
            {y: 44, scale: 0.94, opacity: 0},
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.78,
              stagger: 0.12,
              ease: 'back.out(1.25)',
              scrollTrigger: {
                trigger: group,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        });

        // 8. Standalone Hover Cards
        const hoverCards = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="hover-card"]'),
        );
        hoverCards.forEach((card) => bindInteractiveHover(card));

        // 9. ScrollTrigger Vertical Parallax on Banner Backdrops
        const parallaxEls = Array.from(
          root.querySelectorAll<HTMLElement>('[data-gsap="parallax-img"]'),
        ).filter((el) => !boundElements.has(el));
        parallaxEls.forEach((img) => {
          boundElements.add(img);
          const container = img.parentElement ?? img;
          gsap.fromTo(
            img,
            {yPercent: -6, scale: 1.1},
            {
              yPercent: 6,
              scale: 1.1,
              ease: 'none',
              scrollTrigger: {
                trigger: container,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
              },
            },
          );
        });
      });
    };

    const rafId = requestAnimationFrame(() => {
      bindDynamicElements();
      ScrollTrigger.refresh();
    });

    // Observe asynchronous Firestore DOM insertions so newly rendered items animate
    let mutationTimer: ReturnType<typeof setTimeout> | null = null;
    const observer = new MutationObserver(() => {
      if (mutationTimer) {
        clearTimeout(mutationTimer);
      }
      mutationTimer = setTimeout(() => {
        bindDynamicElements();
        ScrollTrigger.refresh();
      }, 60);
    });
    observer.observe(root, {childList: true, subtree: true});

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    destroyRef.onDestroy(() => {
      cancelAnimationFrame(rafId);
      clearTimeout(refreshTimer);
      if (mutationTimer) {
        clearTimeout(mutationTimer);
      }
      observer.disconnect();
      cleanups.forEach((fn) => fn());
      ctx.revert();
    });
  }

  /**
   * Smoothly animates a hero slide image or testimonial quote container when the user
   * clicks previous/next arrows.
   */
  animateSwap(target: HTMLElement | null | undefined, direction: 'next' | 'prev' = 'next'): void {
    if (!target || !this.ensurePlugins()) {
      return;
    }
    const xOffset = direction === 'next' ? 32 : -32;
    gsap.fromTo(
      target,
      {opacity: 0, x: xOffset, scale: 0.97},
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 0.52,
        ease: 'power3.out',
        overwrite: 'auto',
      },
    );
  }

  /**
   * Animates the 4-card product showcase row when it auto-slides, giving a smooth
   * horizontal glide to all cards and an extra pop to the two middle cards.
   */
  animateProductCarouselSlide(container: HTMLElement | null | undefined): void {
    if (!container || !this.ensurePlugins()) {
      return;
    }
    const allCards = container.querySelectorAll<HTMLElement>('[data-product-slide-card]');
    const middleCards = container.querySelectorAll<HTMLElement>('[data-middle-slot="true"]');

    if (allCards.length > 0) {
      gsap.fromTo(
        allCards,
        {x: 30, opacity: 0.28},
        {
          x: 0,
          opacity: 1,
          duration: 0.58,
          stagger: 0.04,
          ease: 'power3.out',
          overwrite: 'auto',
        },
      );
    }

    if (middleCards.length > 0) {
      gsap.fromTo(
        middleCards,
        {scale: 0.94, y: 10},
        {
          scale: 1,
          y: 0,
          duration: 0.64,
          ease: 'back.out(1.65)',
          overwrite: 'auto',
        },
      );
    }
  }

  /**
   * Animates newly filtered items inside a container when the user switches tabs.
   */
  animateFilterTransition(container: HTMLElement | null | undefined): void {
    if (!container || !this.ensurePlugins()) {
      return;
    }
    const items = container.querySelectorAll<HTMLElement>('[data-gsap-filter-item]');
    const targets = items.length > 0 ? items : [container];
    gsap.fromTo(
      targets,
      {opacity: 0, y: 28, scale: 0.98},
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: 0.09,
        ease: 'power3.out',
        overwrite: 'auto',
      },
    );
    ScrollTrigger.refresh();
  }
}
