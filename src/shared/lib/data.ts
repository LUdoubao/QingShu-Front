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

export const isDeepEqual = (left: unknown, right: unknown): boolean => {
  if (left === right) {
    return true;
  }

  if (
    left === null ||
    right === null ||
    typeof left !== "object" ||
    typeof right !== "object"
  ) {
    return false;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return false;
    }

    for (let index = 0; index < left.length; index += 1) {
      if (!isDeepEqual(left[index], right[index])) {
        return false;
      }
    }

    return true;
  }

  if (Array.isArray(left) || Array.isArray(right)) {
    return false;
  }

  const leftRecord = left as Record<string, unknown>;
  const rightRecord = right as Record<string, unknown>;
  const leftKeys = Object.keys(leftRecord);
  const rightKeys = Object.keys(rightRecord);

  if (leftKeys.length !== rightKeys.length) {
    return false;
  }

  for (const key of leftKeys) {
    if (!Object.prototype.hasOwnProperty.call(rightRecord, key)) {
      return false;
    }

    if (!isDeepEqual(leftRecord[key], rightRecord[key])) {
      return false;
    }
  }

  return true;
};
