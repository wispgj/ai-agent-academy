import { nextTick, onBeforeUnmount, onMounted, ref, watch, type CSSProperties, type WatchSource } from 'vue';

export function useSlidingIndicator(
  sources: WatchSource | WatchSource[],
  activeSelector = '.active'
) {
  const containerRef = ref<HTMLElement | null>(null);
  const indicatorStyle = ref<CSSProperties>({ opacity: 0 });
  let measuredOnce = false;
  let observer: ResizeObserver | null = null;

  function measure() {
    const container = containerRef.value;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(activeSelector);
    if (!activeEl) {
      indicatorStyle.value = { opacity: 0 };
      return;
    }

    indicatorStyle.value = {
      width: `${activeEl.offsetWidth}px`,
      height: `${activeEl.offsetHeight}px`,
      transform: `translate3d(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px, 0)`,
      opacity: 1,
      transition: measuredOnce
        ? 'transform var(--dur-base) var(--ease-apple), width var(--dur-base) var(--ease-apple), height var(--dur-base) var(--ease-apple), opacity var(--dur-fast) var(--ease-apple)'
        : 'none'
    };

    if (!measuredOnce) {
      window.requestAnimationFrame(() => {
        measuredOnce = true;
      });
    }
  }

  function update() {
    nextTick(() => {
      measure();
    });
  }

  function attachObserver(el: HTMLElement | null) {
    observer?.disconnect();
    observer = null;
    if (!el || typeof ResizeObserver === 'undefined') return;
    observer = new ResizeObserver(() => {
      measure();
    });
    observer.observe(el);
  }

  watch(
    containerRef,
    (el) => {
      measuredOnce = false;
      attachObserver(el);
      if (el) update();
    },
    { flush: 'post' }
  );

  watch(sources, update, { flush: 'post' });

  onMounted(() => {
    if (containerRef.value) {
      attachObserver(containerRef.value);
      update();
    }
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
  });

  return {
    containerRef,
    indicatorStyle,
    update
  };
}
