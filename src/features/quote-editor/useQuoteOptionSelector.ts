import { computed, ref } from "vue";
import type { QuoteTagModel } from "@/entities/quote/model";
import { showToast } from "@/shared/lib/toast";

export interface QuoteOptionSelectorConfig {
  maxSelect: number;
  optionLabel: string;
  fetchOptions: (keyword?: string) => Promise<QuoteTagModel[]>;
  fetchByIds?: (ids: Array<number | string>) => Promise<QuoteTagModel[]>;
  createOption?: (name: string) => Promise<QuoteTagModel>;
}

const sameId = (left: number | string, right: number | string) => String(left) === String(right);

const uniqueOptions = (items: QuoteTagModel[]) => {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = String(item.id);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const normalizeErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export const useQuoteOptionSelector = (config: QuoteOptionSelectorConfig) => {
  const keyword = ref("");
  const options = ref<QuoteTagModel[]>([]);
  const selected = ref<QuoteTagModel[]>([]);
  const loading = ref(false);
  const creating = ref(false);
  const requestId = ref(0);

  const selectedIds = computed(() => selected.value.map((item) => item.id));
  const normalizedKeyword = computed(() => keyword.value.trim().toLowerCase());
  const hasExactMatch = computed(() => {
    if (!normalizedKeyword.value) return false;

    return options.value.some((item) => item.name.trim().toLowerCase() === normalizedKeyword.value);
  });
  const canCreateFromKeyword = computed(() => Boolean(config.createOption && normalizedKeyword.value) && !hasExactMatch.value);

  const setSelected = (items: QuoteTagModel[]) => {
    selected.value = uniqueOptions(items).slice(0, config.maxSelect);
  };

  const isSelected = (id: number | string) => selected.value.some((item) => sameId(item.id, id));

  const toggleOption = (option: QuoteTagModel) => {
    if (isSelected(option.id)) {
      setSelected(selected.value.filter((item) => !sameId(item.id, option.id)));
      return;
    }

    if (selected.value.length >= config.maxSelect) {
      showToast(`最多只能选择 ${config.maxSelect} 个${config.optionLabel}`);
      return;
    }

    setSelected([...selected.value, option]);
  };

  const removeSelected = (id: number | string) => {
    setSelected(selected.value.filter((item) => !sameId(item.id, id)));
  };

  const loadOptions = async (nextKeyword = keyword.value) => {
    requestId.value += 1;
    const currentRequestId = requestId.value;
    loading.value = true;

    try {
      const result = await config.fetchOptions(nextKeyword.trim());
      if (currentRequestId !== requestId.value) return;
      options.value = uniqueOptions(result);
    } catch (error) {
      if (currentRequestId !== requestId.value) return;
      showToast(normalizeErrorMessage(error, `加载${config.optionLabel}失败`));
    } finally {
      if (currentRequestId === requestId.value) {
        loading.value = false;
      }
    }
  };

  const hydrateSelection = async (ids: Array<number | string>) => {
    const normalizedIds = Array.from(new Set(ids.map((item) => String(item))))
      .map((item) => ids.find((candidate) => String(candidate) === item))
      .filter((item): item is number | string => item != null);

    if (!normalizedIds.length) {
      setSelected([]);
      return;
    }

    if (config.fetchByIds) {
      try {
        setSelected(await config.fetchByIds(normalizedIds));
        return;
      } catch (error) {
        showToast(normalizeErrorMessage(error, `加载已选${config.optionLabel}失败`));
      }
    }

    setSelected(options.value.filter((item) => normalizedIds.some((id) => sameId(id, item.id))));
  };

  const createFromKeyword = async () => {
    if (!config.createOption || !canCreateFromKeyword.value) return null;

    const name = keyword.value.trim();
    creating.value = true;

    try {
      const created = await config.createOption(name);
      options.value = uniqueOptions([created, ...options.value]);
      setSelected([...selected.value, created]);
      keyword.value = "";
      return created;
    } catch (error) {
      showToast(normalizeErrorMessage(error, `创建${config.optionLabel}失败`));
      return null;
    } finally {
      creating.value = false;
    }
  };

  return {
    keyword,
    options,
    selected,
    selectedIds,
    loading,
    creating,
    canCreateFromKeyword,
    hasExactMatch,
    setSelected,
    isSelected,
    toggleOption,
    removeSelected,
    loadOptions,
    hydrateSelection,
    createFromKeyword
  };
};
