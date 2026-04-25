import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { createQuote, fetchQuoteUpdateDetailModel, saveQuoteDraft, updateQuote } from "@/entities/quote/api";
import type { QuoteDetailModel, QuoteTagModel } from "@/entities/quote/model";
import { fetchTagOptionsByIds } from "@/entities/tag/api";
import { fetchTopicByIds } from "@/entities/topic/api";
import { formatDate } from "@/shared/lib/time";
import { readJSON, removeStorage, writeJSON } from "@/shared/lib/storage";
import { showToast } from "@/shared/lib/toast";

export const QUOTE_CREATE_DRAFT_STORAGE_KEY = "quoteDraftData";

export type QuoteEditorMode = "create" | "update";
export type QuoteEditorSaveStatus = "idle" | "saving" | "saved" | "error";

export interface QuoteEditorFormState {
  id: number | string | "";
  content: string;
  author: string;
  source: string;
  title: string;
  dynasty: string;
  tagIds: Array<number | string>;
  topicIds: Array<number | string>;
  original: "0" | "1";
  createdId: number | string | "";
}

interface QuoteEditorStoredDraft {
  form: QuoteEditorFormState;
  selectedTags?: QuoteTagModel[];
  selectedTopics?: QuoteTagModel[];
  isDraft?: boolean;
  timestamp: number;
}

const CREATE_DRAFT_MAX_AGE = 24 * 60 * 60 * 1000;
const UPDATE_DRAFT_MAX_AGE = 60 * 60 * 1000;
const AUTO_SAVE_INTERVAL = 7000;
const AUTO_SAVE_DEBOUNCE = 1200;
const DYNASTY_OPTIONS = ["", "先秦", "汉", "魏晋", "南北朝", "隋", "唐", "宋", "元", "明", "清", "近代", "现代"];

const sameId = (left: number | string, right: number | string) => String(left) === String(right);

const emptyForm = (): QuoteEditorFormState => ({
  id: "",
  content: "",
  author: "",
  source: "",
  title: "",
  dynasty: "",
  tagIds: [],
  topicIds: [],
  original: "0",
  createdId: ""
});

const normalizeOriginal = (value: unknown): "0" | "1" => {
  if (value === "1" || value === 1 || value === true) {
    return "1";
  }

  return "0";
};

const uniqueOptions = (items: QuoteTagModel[]) => {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = String(item.id);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const getStorageKey = (mode: QuoteEditorMode, id?: number | string) => (mode === "create" ? QUOTE_CREATE_DRAFT_STORAGE_KEY : `quote_edit_${id || "temp"}`);

const parseIdList = (value: unknown): Array<number | string> => {
  if (Array.isArray(value)) {
    return value.filter((item): item is number | string => item != null && String(item).trim().length > 0);
  }

  if (typeof value !== "string" || !value.trim()) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is number | string => item != null && String(item).trim().length > 0);
    }
  } catch (error) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const normalizeStoredDraft = (mode: QuoteEditorMode, raw: any): QuoteEditorStoredDraft | null => {
  if (!raw || typeof raw !== "object") return null;

  const sourceForm = raw.form && typeof raw.form === "object" ? raw.form : raw;
  const timestamp = Number(raw.timestamp || sourceForm.timestamp || 0);

  if (!timestamp) return null;

  return {
    form: {
      id: sourceForm.id ?? "",
      content: sourceForm.content || "",
      author: sourceForm.author || "",
      source: sourceForm.source || "",
      title: sourceForm.title || "",
      dynasty: sourceForm.dynasty || "",
      tagIds: parseIdList(sourceForm.tagIds),
      topicIds: parseIdList(sourceForm.topicIds),
      original: normalizeOriginal(sourceForm.original),
      createdId: sourceForm.createdId ?? ""
    },
    selectedTags: Array.isArray(raw.selectedTags) ? raw.selectedTags : [],
    selectedTopics: Array.isArray(raw.selectedTopics) ? raw.selectedTopics : [],
    isDraft: mode === "update" ? Boolean(raw.isDraft) : true,
    timestamp
  };
};

const normalizeFormFromQuote = (quote: QuoteDetailModel): QuoteEditorFormState => ({
  id: quote.id ?? "",
  content: quote.content || "",
  author: quote.author || "",
  source: quote.source || "",
  title: quote.title || "",
  dynasty: quote.dynasty || "",
  tagIds: Array.isArray(quote.tags) ? quote.tags.map((item) => item.id) : [],
  topicIds: Array.isArray(quote.topics) && quote.topics.length ? [quote.topics[0].id] : [],
  original: normalizeOriginal(quote.original),
  createdId: quote.createdId ?? ""
});

const normalizeErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export const useQuoteEditorState = (mode: QuoteEditorMode) => {
  const route = useRoute();
  const router = useRouter();
  const initialStorageKey = getStorageKey(mode, route.params.id as string | undefined);
  const currentStorageKey = ref(initialStorageKey);
  const form = ref<QuoteEditorFormState>(emptyForm());
  const selectedTags = ref<QuoteTagModel[]>([]);
  const selectedTopics = ref<QuoteTagModel[]>([]);
  const originalQuote = ref<QuoteDetailModel | null>(null);
  const isDraft = ref(mode === "create");
  const loading = ref(mode === "update");
  const submitting = ref(false);
  const autoSaving = ref(false);
  const saveStatus = ref<QuoteEditorSaveStatus>("idle");
  const saveErrorMessage = ref("");
  const lastSavedAt = ref("");
  const debouncedSaveTimer = ref<number | null>(null);
  const intervalTimer = ref<number | null>(null);

  const autoSaveEnabled = computed(() => mode === "create" || isDraft.value);
  const pageTitle = computed(() => {
    if (mode === "create") return "发布引文";
    return isDraft.value ? "继续完善草稿" : "编辑引文";
  });
  const pageSubtitle = computed(() => {
    if (mode === "create") return "统一使用新的内容编辑链路，发布前会自动保存草稿。";
    if (isDraft.value) return "草稿内容会持续自动保存，确认后提交进入审核。";
    return "修改会保留本地编辑记录，提交后进入审核流程。";
  });
  const submitLabel = computed(() => (mode === "create" || isDraft.value ? "提交审核" : "提交修改"));
  const cancelPath = computed(() => (mode === "create" ? "/quotes" : "/creator/articles"));
  const statusLabel = computed(() => {
    if (!autoSaveEnabled.value) return "本地编辑记录已启用";
    if (saveStatus.value === "saving") return "草稿保存中...";
    if (saveStatus.value === "saved") {
      return lastSavedAt.value ? `草稿已保存 · ${formatDate(lastSavedAt.value, "YYYY-MM-DD HH:mm")}` : "草稿已保存";
    }
    if (saveStatus.value === "error") return saveErrorMessage.value || "草稿保存失败";
    return "草稿自动保存中";
  });

  const persistLocalDraft = () => {
    writeJSON(localStorage, currentStorageKey.value, {
      form: form.value,
      selectedTags: selectedTags.value,
      selectedTopics: selectedTopics.value,
      isDraft: isDraft.value,
      timestamp: Date.now()
    });
  };

  const clearLocalDraft = () => {
    removeStorage(localStorage, initialStorageKey);
    removeStorage(localStorage, currentStorageKey.value);
  };

  const syncSelectedTags = (items: QuoteTagModel[]) => {
    selectedTags.value = uniqueOptions(items);
    form.value = {
      ...form.value,
      tagIds: selectedTags.value.map((item) => item.id)
    };
  };

  const syncSelectedTopics = (items: QuoteTagModel[]) => {
    selectedTopics.value = uniqueOptions(items).slice(0, 1);
    form.value = {
      ...form.value,
      topicIds: selectedTopics.value.map((item) => item.id)
    };
  };

  const hydrateTagsByIds = async (ids: Array<number | string>) => {
    if (!ids.length) {
      syncSelectedTags([]);
      return;
    }

    try {
      syncSelectedTags(await fetchTagOptionsByIds(ids));
    } catch (error) {
      showToast(normalizeErrorMessage(error, "加载标签失败"));
    }
  };

  const hydrateTopicsByIds = async (ids: Array<number | string>) => {
    if (!ids.length) {
      syncSelectedTopics([]);
      return;
    }

    try {
      syncSelectedTopics(await fetchTopicByIds(ids));
    } catch (error) {
      showToast(normalizeErrorMessage(error, "加载话题失败"));
    }
  };

  const hydrateSelectionsFromForm = async () => {
    if (form.value.tagIds.length && !selectedTags.value.length) {
      await hydrateTagsByIds(form.value.tagIds);
    }

    if (form.value.topicIds.length && !selectedTopics.value.length) {
      await hydrateTopicsByIds(form.value.topicIds);
    }
  };

  const formHasContent = () =>
    Boolean(
      form.value.content.trim() ||
      form.value.author.trim() ||
      form.value.source.trim() ||
      form.value.title.trim() ||
      form.value.dynasty ||
      form.value.tagIds.length ||
      form.value.topicIds.length
    );

  const buildQuotePayload = () => ({
    id: form.value.id || undefined,
    content: form.value.content.trim(),
    author: form.value.author.trim(),
    source: form.value.source.trim(),
    title: form.value.title.trim(),
    dynasty: form.value.dynasty,
    tagIds: form.value.tagIds,
    topicIds: form.value.topicIds,
    original: form.value.original === "1" ? 1 : 0
  });

  const buildQuoteSnapshot = (quote: QuoteDetailModel, tags: QuoteTagModel[], topics: QuoteTagModel[]) => ({
    id: quote.id,
    content: quote.content,
    author: quote.author || "",
    source: quote.source || "",
    title: quote.title || "",
    dynasty: quote.dynasty || "",
    original: quote.original ? 1 : 0,
    tags,
    topic: topics[0] || {},
    createdId: quote.createdId,
    status: quote.status ?? 0
  });

  const buildAfterQuoteSnapshot = () => ({
    id: form.value.id,
    content: form.value.content.trim(),
    author: form.value.author.trim(),
    source: form.value.source.trim(),
    title: form.value.title.trim(),
    dynasty: form.value.dynasty,
    original: form.value.original === "1" ? 1 : 0,
    tags: selectedTags.value.filter((item) => form.value.tagIds.some((id) => sameId(id, item.id))),
    topic: selectedTopics.value[0] || {},
    createdId: form.value.createdId || originalQuote.value?.createdId,
    status: 0
  });

  const stopTimers = () => {
    if (debouncedSaveTimer.value) {
      window.clearTimeout(debouncedSaveTimer.value);
      debouncedSaveTimer.value = null;
    }

    if (intervalTimer.value) {
      window.clearInterval(intervalTimer.value);
      intervalTimer.value = null;
    }
  };

  const autoSaveDraft = async (showErrorToast = false) => {
    if (!autoSaveEnabled.value || autoSaving.value || submitting.value) return;

    persistLocalDraft();

    if (!formHasContent()) {
      saveStatus.value = "idle";
      return;
    }

    autoSaving.value = true;
    saveStatus.value = "saving";
    saveErrorMessage.value = "";

    try {
      const draftId = await saveQuoteDraft(buildQuotePayload());
      if (draftId != null && String(draftId) !== String(form.value.id || "")) {
        const previousStorageKey = currentStorageKey.value;
        form.value = {
          ...form.value,
          id: draftId
        };
        currentStorageKey.value = getStorageKey(mode, draftId);
        if (previousStorageKey !== currentStorageKey.value) {
          removeStorage(localStorage, previousStorageKey);
        }
      }

      lastSavedAt.value = new Date().toISOString();
      saveStatus.value = "saved";
      persistLocalDraft();
    } catch (error) {
      saveStatus.value = "error";
      saveErrorMessage.value = normalizeErrorMessage(error, "草稿保存失败");
      if (showErrorToast) {
        showToast(saveErrorMessage.value);
      }
    } finally {
      autoSaving.value = false;
    }
  };

  const queueAutoSave = () => {
    if (!autoSaveEnabled.value) return;

    if (debouncedSaveTimer.value) {
      window.clearTimeout(debouncedSaveTimer.value);
    }

    debouncedSaveTimer.value = window.setTimeout(() => {
      void autoSaveDraft();
    }, AUTO_SAVE_DEBOUNCE);
  };

  const startAutoSaveInterval = () => {
    if (intervalTimer.value || !autoSaveEnabled.value) return;

    intervalTimer.value = window.setInterval(() => {
      if (formHasContent()) {
        void autoSaveDraft();
      }
    }, AUTO_SAVE_INTERVAL);
  };

  const loadCreateState = async () => {
    const raw = readJSON<any>(localStorage, initialStorageKey, null);
    const storedDraft = normalizeStoredDraft(mode, raw);

    if (storedDraft && Date.now() - storedDraft.timestamp <= CREATE_DRAFT_MAX_AGE) {
      form.value = {
        ...form.value,
        ...storedDraft.form
      };
      syncSelectedTags(storedDraft.selectedTags || []);
      syncSelectedTopics(storedDraft.selectedTopics || []);
    } else {
      clearLocalDraft();
    }

    await hydrateSelectionsFromForm();
    const tagIdsFromQuery = parseIdList(route.query.tags);
    if (tagIdsFromQuery.length) {
      await hydrateTagsByIds(tagIdsFromQuery);
    }
    loading.value = false;
  };

  const loadUpdateState = async () => {
    const quoteId = route.params.id as string | undefined;
    if (!quoteId) {
      loading.value = false;
      showToast("缺少引文 ID");
      return;
    }

    try {
      const [quote, rawStoredDraft] = await Promise.all([
        fetchQuoteUpdateDetailModel(quoteId),
        Promise.resolve(readJSON<any>(localStorage, initialStorageKey, null))
      ]);
      const storedDraft = normalizeStoredDraft(mode, rawStoredDraft);

      originalQuote.value = quote;
      isDraft.value = quote.status === 3;
      form.value = normalizeFormFromQuote(quote);
      syncSelectedTags(quote.tags || []);
      syncSelectedTopics(quote.topics || []);

      if (storedDraft && Date.now() - storedDraft.timestamp <= UPDATE_DRAFT_MAX_AGE) {
        form.value = {
          ...form.value,
          ...storedDraft.form,
          original: normalizeOriginal(storedDraft.form.original),
          createdId: storedDraft.form.createdId || form.value.createdId
        };
        currentStorageKey.value = getStorageKey(mode, storedDraft.form.id || quoteId);
        if (storedDraft.selectedTags?.length) {
          syncSelectedTags(storedDraft.selectedTags);
        } else {
          await hydrateTagsByIds(form.value.tagIds);
        }

        if (storedDraft.selectedTopics?.length) {
          syncSelectedTopics(storedDraft.selectedTopics);
        } else {
          await hydrateTopicsByIds(form.value.topicIds);
        }
      } else if (storedDraft) {
        clearLocalDraft();
      }

      const tagIdsFromQuery = parseIdList(route.query.tags);
      if (tagIdsFromQuery.length) {
        await hydrateTagsByIds(tagIdsFromQuery);
      }
    } catch (error) {
      showToast(normalizeErrorMessage(error, "加载引文详情失败"));
    } finally {
      loading.value = false;
    }
  };

  const handleCancel = async () => {
    clearLocalDraft();
    stopTimers();
    await router.push(cancelPath.value);
  };

  const handleSubmit = async () => {
    if (!form.value.content.trim()) {
      showToast("请填写引文内容");
      return;
    }

    if (!form.value.tagIds.length) {
      showToast("请至少选择一个标签");
      return;
    }

    submitting.value = true;

    try {
      if (mode === "create" || isDraft.value) {
        await createQuote(buildQuotePayload());
        clearLocalDraft();
        stopTimers();
        showToast(mode === "create" ? "发布成功，请耐心等待审核" : "草稿已提交，请耐心等待审核");
        await router.push(cancelPath.value);
        return;
      }

      if (!originalQuote.value) {
        showToast("缺少原始引文信息，无法提交修改");
        return;
      }

      await updateQuote({
        quoteId: form.value.id,
        beforeQuoteVo: buildQuoteSnapshot(originalQuote.value, originalQuote.value.tags || [], originalQuote.value.topics || []),
        afterQuoteVo: buildAfterQuoteSnapshot()
      });

      clearLocalDraft();
      stopTimers();
      showToast("提交更新成功，请耐心等待审核");
      await router.push(cancelPath.value);
    } catch (error) {
      showToast(normalizeErrorMessage(error, "提交失败，请稍后重试"));
    } finally {
      submitting.value = false;
    }
  };

  const removeTag = (id: number | string) => {
    syncSelectedTags(selectedTags.value.filter((item) => !sameId(item.id, id)));
  };

  const removeTopic = (id: number | string) => {
    syncSelectedTopics(selectedTopics.value.filter((item) => !sameId(item.id, id)));
  };

  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    if (!formHasContent()) return;

    persistLocalDraft();
    event.preventDefault();
    event.returnValue = "你有未保存的编辑内容，确认离开当前页面吗？";
  };

  watch(
    form,
    () => {
      persistLocalDraft();
      queueAutoSave();
    },
    { deep: true }
  );

  watch(
    autoSaveEnabled,
    (enabled) => {
      if (enabled) {
        startAutoSaveInterval();
      } else if (intervalTimer.value) {
        window.clearInterval(intervalTimer.value);
        intervalTimer.value = null;
      }
    },
    { immediate: true }
  );

  watch(
    () => route.query.tags,
    async (value) => {
      if (value == null) return;

      const nextIds = parseIdList(value);
      if (!nextIds.length) {
        syncSelectedTags([]);
        return;
      }

      await hydrateTagsByIds(nextIds);
    }
  );

  onMounted(async () => {
    if (mode === "create") {
      await loadCreateState();
    } else {
      await loadUpdateState();
    }

    if (autoSaveEnabled.value) {
      startAutoSaveInterval();
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
  });

  onBeforeUnmount(() => {
    stopTimers();
    window.removeEventListener("beforeunload", handleBeforeUnload);
  });

  return {
    mode,
    form,
    selectedTags,
    selectedTopics,
    loading,
    submitting,
    autoSaving,
    saveStatus,
    statusLabel,
    pageTitle,
    pageSubtitle,
    submitLabel,
    isDraft,
    autoSaveEnabled,
    dynastyOptions: DYNASTY_OPTIONS,
    syncSelectedTags,
    syncSelectedTopics,
    removeTag,
    removeTopic,
    autoSaveDraft,
    handleSubmit,
    handleCancel
  };
};
