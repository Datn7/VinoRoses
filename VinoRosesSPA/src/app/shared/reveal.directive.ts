import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';

/** Fades an element in when it scrolls into view (browser only, respects reduced motion). */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnDestroy {
  private observer?: IntersectionObserver;

  constructor() {
    const el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterNextRender(() => {
      if (
        !('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) return; // already visible: don't hide it
      el.classList.add('reveal');
      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            el.classList.add('reveal--in');
            this.observer?.disconnect();
          }
        },
        { rootMargin: '0px 0px -10% 0px' },
      );
      this.observer.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
