const STORAGE_KEY = "assistantPosition";

type AssistantPosition = {
  bottom: number;
  right: number;
};

const isValidPosition = (value: unknown): value is AssistantPosition => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.bottom === "number" && typeof candidate.right === "number";
};

export const savePosition = (position: AssistantPosition) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(position));
  } catch (error) {
    console.error("save assistant position failed", error);
  }
};

export const getPosition = (): AssistantPosition | null => {
  try {
    const position = localStorage.getItem(STORAGE_KEY);
    if (!position) {
      return null;
    }

    const parsed = JSON.parse(position);
    return isValidPosition(parsed) ? parsed : null;
  } catch (error) {
    console.error("read assistant position failed", error);
    return null;
  }
};

export const clearPosition = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("clear assistant position failed", error);
  }
};
