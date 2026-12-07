/* BlixToys product category carousel — native touch scrolling + reliable controls. */
(() => {
  function initProductsCarousel() {
    const root = document.querySelector('[data-products-carousel]');
    if (!root || root.dataset.carouselReady === 'true') return;
    const track = root.querySelector('[data-products-track]');
    const slides = [...root.querySelectorAll('.products-slide')];
    const controls = root.parentElement;
    const previous = controls?.querySelector('[data-products-prev]');
    const next = controls?.querySelector('[data-products-next]');
    const progress = controls?.querySelector('[data-products-progress]');
    const counter = controls?.querySelector('[data-products-count]');
    if (!track || !slides.length || !previous || !next) return;
    root.dataset.carouselReady = 'true';

    let activeIndex = 0;
    let scrollTimer = 0;
    let resizeTimer = 0;

    const getGap = () => {
      const style = getComputedStyle(track);
      return parseFloat(style.columnGap || style.gap) || 0;
    };
    const getStep = () => {
      const slide = slides[0];
      return slide ? slide.getBoundingClientRect().width + getGap() : track.clientWidth;
    };
    const maxIndex = () => Math.max(0, slides.length - 1);

    function update() {
      const max = track.scrollWidth - track.clientWidth;
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
      if (counter) counter.textContent =
        `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (progress) progress.style.width = `${((activeIndex + 1) / slides.length) * 100}%`;
    }

    function detectActive() {
      const step = Math.max(1, getStep());
      activeIndex = Math.max(0, Math.min(maxIndex(), Math.round(track.scrollLeft / step)));
      update();
    }

    function goTo(index) {
      activeIndex = Math.max(0, Math.min(maxIndex(), index));
      const left = Math.min(track.scrollWidth - track.clientWidth, activeIndex * getStep());
      track.scrollTo({ left: Math.max(0, left), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      update();
    }

    previous.addEventListener('click', () => goTo(activeIndex - 1));
    next.addEventListener('click', () => goTo(activeIndex + 1));
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(detectActive, 90);
    }, { passive: true });
    track.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') { event.preventDefault(); goTo(activeIndex + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(activeIndex - 1); }
    });
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { detectActive(); update(); }, 120);
    }, { passive: true });
    detectActive();
    update();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductsCarousel, { once: true });
  } else initProductsCarousel();
})();
