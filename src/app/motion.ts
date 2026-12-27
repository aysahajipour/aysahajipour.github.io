/** One feel for everything that moves: quick to start, soft to land. */
export const EASE = "cubic-bezier(.2,.9,.25,1)";
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays an entrance once, when the element comes into view. The styles always describe the finished state, so the
 * page is complete without JavaScript; `play` returns animations that start from somewhere else and end there.
 * They are held at their first frame only while the element is still below the screen, so nothing jumps in sight.
 */
export function playOnce(el: Element, play: () => Animation[], threshold = .35) {
  if (calm() || !("IntersectionObserver" in window) || el.getBoundingClientRect().top < window.innerHeight) return () => {};
  const held = play();
  held.forEach(a => a.pause());
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    if (e.isIntersecting && e.intersectionRatio < threshold && e.intersectionRect.height < window.innerHeight * .5) return;
    // Jumped past it (a link to a section further down): finish at once.
    seen.disconnect();
    held.forEach(a => (e.isIntersecting ? a.play() : a.finish()));
  }, { threshold: [0, threshold] });
  seen.observe(el);
  return () => { seen.disconnect(); held.forEach(a => a.cancel()); };
}
