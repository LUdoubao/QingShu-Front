<template>
  <section class="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100">
    <div v-if="showHistory" class="p-4">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900">搜索历史</h2>
        <button class="text-sm text-red-500" @click="$emit('clear-history')">清空历史</button>
      </div>

      <div v-if="history.length" class="flex flex-wrap gap-2">
        <button
          v-for="item in history"
          :key="item.id || item.keyword"
          class="max-w-full truncate rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-200"
          :title="item.keyword"
          @click="$emit('select-keyword', item.keyword)"
        >
          {{ item.keyword }}
        </button>
      </div>

      <div v-else class="py-8 text-center text-sm text-slate-400">暂无搜索历史</div>
    </div>

    <div v-else-if="showSuggestions">
      <div v-if="loading" class="px-4 py-6 text-center text-sm text-slate-500">正在获取建议...</div>
      <div v-else-if="suggestions.length">
        <button
          v-for="item in suggestions"
          :key="`${item.type}-${item.content}`"
          class="flex w-full items-center justify-between border-b border-slate-100 px-4 py-4 text-left last:border-b-0"
          @click="$emit('select-keyword', item.content)"
        >
          <div class="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
            <span class="rounded-full px-2.5 py-1 text-xs font-medium" :class="getTagClass(item.type)">
              {{ item.typeText }}
            </span>
            <span class="block min-w-0 flex-1 truncate text-sm text-slate-800">
              <span
                v-for="(part, index) in item.highlightedContent"
                :key="index"
                :class="part.highlight ? 'font-semibold text-red-500' : ''"
              >
                {{ part.text }}
              </span>
            </span>
          </div>
          <i class="fa fa-angle-right text-slate-300"></i>
        </button>
      </div>
      <div v-else class="px-4 py-8 text-center text-sm text-slate-400">暂无相关建议</div>
    </div>
  </section>
</template>

<script setup>
defineEmits(["clear-history", "select-keyword"]);

defineProps({
  showHistory: {
    type: Boolean,
    default: false
  },
  showSuggestions: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  history: {
    type: Array,
    default: () => []
  },
  suggestions: {
    type: Array,
    default: () => []
  }
});

const getTagClass = (type) => {
  if (type === "quote") return "bg-rose-50 text-rose-500";
  if (type === "tag") return "bg-sky-50 text-sky-500";
  if (type === "category") return "bg-amber-50 text-amber-600";
  return "bg-slate-100 text-slate-500";
};
</script>
