import { debounce } from "./data";

export const getScrollPosition = (): number =>
  window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

export const getWindowHeight = (): number =>
  window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight || 0;

export const getDocumentHeight = (): number =>
  Math.max(
    document.body.scrollHeight,
    document.body.offsetHeight,
    document.documentElement.clientHeight,
    document.documentElement.scrollHeight,
    document.documentElement.offsetHeight
  );

export const isScrolledToBottom = (threshold = 200): boolean =>
  getDocumentHeight() - (getScrollPosition() + getWindowHeight()) <= threshold;

export const scrollToTop = (behavior: ScrollBehavior = "smooth") => {
  window.scrollTo({ top: 0, behavior });
};

export const scrollToPosition = (position: number, behavior: ScrollBehavior = "smooth") => {
  window.scrollTo({ top: position, behavior });
};

export const bindScrollListener = (handler: () => void, delay = 100) => {
  const listener = debounce(handler, delay);
  window.addEventListener("scroll", listener);

  return () => {
    window.removeEventListener("scroll", listener);
  };
};

export const createScrollLock = () => {
  let originalOverflow = "";

  const lock = () => {
    originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  };

  const unlock = () => {
    document.body.style.overflow = originalOverflow;
  };

  return { lock, unlock };
};
