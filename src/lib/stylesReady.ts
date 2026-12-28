/** Resolves once the page's full stylesheets are switched on; until then only the page's own first styles are there (scripts/first-css.mjs). */
export function stylesReady(): Promise<void> {
  if (!document.querySelector('link[data-late][media="not all"]')) return Promise.resolve();
  return new Promise(done => window.addEventListener("styles-ready", () => done(), { once: true }));
}
