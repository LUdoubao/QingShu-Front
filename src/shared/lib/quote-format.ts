export const isPoetry = (content?: string | null): boolean => {
  if (!content) return false;

  const lines = content.split("\n").filter((line) => line.trim());
  return lines.length >= 2 && lines.every((line) => line.trim().length <= 20);
};

export const getTagsTopicsText = (quote: any): string => {
  let text = "";

  if (quote?.tags?.length) {
    text += `标签：${quote.tags.map((tag: any) => tag.name).join("、")}`;
  }

  if (quote?.topics?.length) {
    text += `${text ? " | " : ""}话题：${quote.topics.map((topic: any) => topic.name).join("、")}`;
  }

  return text;
};
