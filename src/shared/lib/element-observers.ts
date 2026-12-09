/**
 * One IntersectionObserver and one ResizeObserver for the whole page, shared by every element that
 * asks, so a list of fifty animated cards doesn't create a hundred observers.
 */

const visibilityListeners = new Map<Element, (isVisible: boolean) => void>();
const sizeListeners = new Map<Element, () => void>();

let visibilityObserver: IntersectionObserver | null = null;
let sizeObserver: ResizeObserver | null = null;

/** Calls `onChange` with whether any part of the element is in the viewport, now and whenever that changes. */
export function observeVisibility(element: Element, onChange: (isVisible: boolean) => void): () => void {
  visibilityObserver ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      visibilityListeners.get(entry.target)?.(entry.isIntersecting);
    }
  });
  visibilityListeners.set(element, onChange);
  visibilityObserver.observe(element);

  return () => {
    visibilityListeners.delete(element);
    visibilityObserver?.unobserve(element);
  };
}

/** Calls `onResize` whenever the element's layout size changes. */
export function observeSize(element: Element, onResize: () => void): () => void {
  sizeObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      sizeListeners.get(entry.target)?.();
    }
  });
  sizeListeners.set(element, onResize);
  sizeObserver.observe(element);

  return () => {
    sizeListeners.delete(element);
    sizeObserver?.unobserve(element);
  };
}
