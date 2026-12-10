"use client";

/** Round button straddling the footer's top edge that takes the visitor back to the top of the page. */
export function ScrollToTopButton() {
  function scrollToTop() {
    // "auto" follows the CSS scroll-behavior, which is smooth unless reduced motion is requested.
    window.scrollTo({ top: 0, behavior: "auto" });
    // Drop a section hash such as #scent-map so the URL matches the top of the page.
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      className="bob-on-hover absolute top-0 left-1/2 z-10 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-control bg-accent text-ink shadow-lg transition-colors duration-300 ease-out hover:bg-accent-bright"
    >
      {/* Double chevron up. */}
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 12 6-6 6 6M6 19l6-6 6 6" />
      </svg>
    </button>
  );
}
