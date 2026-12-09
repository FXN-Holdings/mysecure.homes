// Auto-advance and prev/next buttons for every [data-slider-track] row on the page.
// Progressive enhancement only: the rows already work by touch/trackpad scroll with no JS.
// The buttons ([data-slider-prev], [data-slider-next]) sit inside the track's parent element.
function setUpSlider(track: HTMLElement) {
  const root = track.parentElement;
  const prevButton = root?.querySelector<HTMLButtonElement>("[data-slider-prev]");
  const nextButton = root?.querySelector<HTMLButtonElement>("[data-slider-next]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const atEnd = () => track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  // One card plus the gap: auto-advance moves by one product, the buttons by a full row.
  const cardStep = () => {
    const [first, second] = track.children as unknown as HTMLElement[];
    return second ? second.offsetLeft - first.offsetLeft : track.clientWidth;
  };
  const page = (direction: 1 | -1, distance = track.clientWidth) => {
    if (direction === 1 && atEnd()) {
      track.scrollTo({ left: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    } else {
      track.scrollBy({
        left: direction * distance,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  prevButton?.addEventListener("click", () => page(-1));
  nextButton?.addEventListener("click", () => page(1));

  if (prefersReducedMotion) return;

  const ADVANCE_MS = 3500;
  let timer: ReturnType<typeof setInterval> | null = null;
  const start = () => {
    if (timer || document.hidden) return;
    timer = setInterval(() => page(1, cardStep()), ADVANCE_MS);
  };
  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };

  start();
  track.addEventListener("mouseenter", stop);
  track.addEventListener("mouseleave", start);
  track.addEventListener("focusin", stop);
  track.addEventListener("focusout", start);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
}

document.querySelectorAll<HTMLElement>("[data-slider-track]").forEach(setUpSlider);

export {};
