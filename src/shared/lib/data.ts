export const debounce = <T extends (...args: any[]) => any>(fn: T, delay = 300) => {
  let timer: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn(...args);
      timer = null;
    }, delay);
  };
};

export const throttle = <T extends (...args: any[]) => any>(fn: T, interval = 300) => {
  let lastRun = 0;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastRun < interval) return;
    lastRun = now;
    fn(...args);
  };
};

export const uniqueBy = <T>(items: T[], getKey: (item: T) => string | number): T[] => {
  const map = new Map<string | number, T>();
  items.forEach((item) => {
    map.set(getKey(item), item);
  });
  return Array.from(map.values());
};

export const mergeById = <T>(currentItems: T[], nextItems: T[], getKey: (item: T) => string | number): T[] =>
  uniqueBy([...currentItems, ...nextItems], getKey);
