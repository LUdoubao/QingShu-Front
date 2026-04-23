import { computed, ref, watch, type Ref } from "vue";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { fetchQuoteAiAnalysis, fetchQuoteDetailModel } from "@/entities/quote/api";
import type { QuoteDetailModel } from "@/entities/quote/model";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const decodeHtmlEntities = (text: string) => {
  const entities: Record<string, string> = {
    "&quot;": "\"",
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&nbsp;": " ",
    "&#39;": "'"
  };

  return text.replace(/&(?:quot|amp|lt|gt|nbsp|#39);/g, (match) => entities[match] || match);
};

export const useQuoteDetailState = (quoteIdRef: Ref<number | string | undefined>) => {
  const { user } = useAuthSession();
  const loading = ref(false);
  const error = ref("");
  const quote = ref<QuoteDetailModel | null>(null);
  const aiLoading = ref(false);
  const aiError = ref(false);
  const aiContent = ref("");
  const renderKey = ref(0);

  const renderedMarkdown = computed(() => {
    if (!aiContent.value) return "";

    try {
      const codeBlockMatch = aiContent.value.match(/```markdown([\s\S]*?)```/i);
      const markdownContent = codeBlockMatch?.[1]?.trim() || aiContent.value;
      const decodedContent = decodeHtmlEntities(markdownContent);
      return DOMPurify.sanitize(marked.parse(decodedContent) as string);
    } catch (parseError) {
      return "<p class=\"text-red-500 text-xs\">内容解析失败，请重试</p>";
    }
  });

  const fetchQuote = async () => {
    if (!quoteIdRef.value) {
      error.value = "缺少引文 ID";
      return null;
    }

    loading.value = true;
    error.value = "";

    try {
      quote.value = await fetchQuoteDetailModel(quoteIdRef.value);
      return quote.value;
    } catch (requestError: any) {
      error.value = requestError?.message || "加载引文详情失败";
      quote.value = null;
      return null;
    } finally {
      loading.value = false;
    }
  };

  const fetchAiAnalysis = async () => {
    if (!quote.value) return "";

    aiLoading.value = true;
    aiError.value = false;
    aiContent.value = "";

    const isPoetry = quote.value.tags?.some((tag) => Number(tag.id) >= 10000 && Number(tag.id) <= 10003) ? "true" : "false";

    try {
      const content = await fetchQuoteAiAnalysis({
        userId: user.value?.id || "",
        content: quote.value.content,
        title: quote.value.title || "",
        author: quote.value.author || "",
        id: quote.value.id,
        isPoetry
      });
      aiContent.value = content || "";
      renderKey.value += 1;
      return aiContent.value;
    } catch (requestError) {
      aiError.value = true;
      throw requestError;
    } finally {
      aiLoading.value = false;
    }
  };

  watch(
    () => quoteIdRef.value,
    async (quoteId) => {
      if (quoteId) {
        await fetchQuote();
      }
    },
    { immediate: false }
  );

  return {
    loading,
    error,
    quote,
    aiLoading,
    aiError,
    aiContent,
    renderKey,
    renderedMarkdown,
    fetchQuote,
    fetchAiAnalysis
  };
};
