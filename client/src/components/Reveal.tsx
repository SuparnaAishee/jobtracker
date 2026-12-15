import { useEffect, useRef, useState } from 'react';

/** True once the element has scrolled into view (stays true afterwards). */
export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, inView]);
  return [ref, inView] as const;
}

/** Elements that animate in as they scroll into view: anything tagged data-reveal. */
const REVEAL_SELECTOR = '[data-reveal]';
const STAGGER_MS = 90;

/**
 * Page-wide scroll reveal. Each matching element starts hidden and rises in
 * the first time it enters the viewport; elements entering together are
 * staggered top-to-bottom, left-to-right. Elements added later (filtered
 * rows, opened panels) are picked up through a MutationObserver.
 */
export function useScrollReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const root = document.documentElement;
    root.classList.add('js-reveal');

    const io = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => {
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            return Math.round(ra.top - rb.top) || ra.left - rb.left;
          });
        entering.forEach((el, i) => {
          el.style.transitionDelay = `${Math.min(i, 8) * STAGGER_MS}ms`;
          // A data attribute, not a class: React rewrites className on re-render,
          // which would wipe a class and hide the element again.
          el.dataset.revealed = '1';
          io.unobserve(el);
          // Drop the delay afterwards so hover transitions stay snappy.
          setTimeout(() => (el.style.transitionDelay = ''), 900 + i * STAGGER_MS);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );

    // Tracked per observer, not on the element: StrictMode and hot reload tear the
    // observer down and build a new one, which must re-observe the same elements.
    const bound = new WeakSet<Element>();
    const bind = (el: HTMLElement) => {
      if (bound.has(el) || el.dataset.revealed) return;
      bound.add(el);
      io.observe(el);
    };
    const scan = (node: ParentNode) => {
      node.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach(bind);
    };
    scan(document);

    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        m.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return;
          if (n.matches(REVEAL_SELECTOR)) bind(n);
          scan(n);
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // js-reveal stays on: removing it between routes would flash content.
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}

/** Thin bar across the top of the page showing how far the visitor has scrolled. Also sets --scroll for parallax. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const k = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${k})`;
      document.documentElement.style.setProperty('--scroll', String(window.scrollY));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
      document.documentElement.style.removeProperty('--scroll');
    };
  }, []);
  return (
    <div
      ref={bar}
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-accent-500 via-accent-400 to-emerald-400"
      style={{ transform: 'scaleX(0)' }}
    />
  );
}
