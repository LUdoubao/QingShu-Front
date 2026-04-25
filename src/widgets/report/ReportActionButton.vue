<template>
  <button type="button" class="report-action-button" @click="openReportDialog">
    <i class="iconfont icon-jubao"></i>
    <span>举报</span>
  </button>

  <DsModal :open="open" title="举报内容" @close="closeReportDialog">
    <div class="report-action-button__dialog">
      <p class="report-action-button__target">
        举报{{ targetTypeLabel }}：{{ targetInfo.title || targetInfo.name || "该内容" }}
      </p>

      <div v-if="loadingTree" class="report-action-button__loading">
        <DsSkeleton height="3rem" />
        <DsSkeleton height="3rem" />
      </div>

      <DsEmptyState
        v-else-if="treeError"
        title="举报分类加载失败"
        :description="treeError"
      >
        <template #action>
          <DsButton label="重新加载" variant="secondary" @click="loadCategoryTree" />
        </template>
      </DsEmptyState>

      <template v-else>
        <div v-if="currentOptions.length" class="report-action-button__category-list">
          <button
            v-for="item in currentOptions"
            :key="item.id"
            type="button"
            class="report-action-button__category-item"
            @click="handleCategorySelect(item)"
          >
            <span>{{ item.name }}</span>
            <i v-if="item.children.length" class="iconfont icon-youjiantou"></i>
          </button>
        </div>

        <div v-if="selectedFirst" class="report-action-button__breadcrumb">
          <button type="button" @click="goBack">返回上一级</button>
          <span>{{ breadcrumbText }}</span>
        </div>

        <div v-if="canSubmit" class="report-action-button__form">
          <DsTextarea
            v-model="description"
            label="补充说明"
            placeholder="可选填，帮助我们更快定位问题。"
            rows="4"
          />
          <div class="report-action-button__footer">
            <DsButton label="取消" variant="secondary" @click="closeReportDialog" />
            <DsButton label="提交举报" :busy="submitting" @click="submit" />
          </div>
        </div>
      </template>
    </div>
  </DsModal>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsEmptyState, DsModal, DsSkeleton, DsTextarea } from "@/design-system";
import { fetchReportCategoryTree, submitReport } from "@/entities/report/api";
import type { ReportCategoryTreeNodeModel } from "@/entities/report/model";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

const props = defineProps<{
  targetType: "content" | "comment" | "user" | "dialog";
  targetInfo: Record<string, any>;
}>();

const router = useRouter();
const { user, authenticated } = useAuthSession();

const open = ref(false);
const loadingTree = ref(false);
const treeError = ref("");
const categories = ref<ReportCategoryTreeNodeModel[]>([]);
const selectedFirst = ref<ReportCategoryTreeNodeModel | null>(null);
const selectedSecond = ref<ReportCategoryTreeNodeModel | null>(null);
const selectedThird = ref<ReportCategoryTreeNodeModel | null>(null);
const description = ref("");
const submitting = ref(false);

const targetTypeMap = {
  content: { label: "内容", code: 1 },
  user: { label: "用户", code: 2 },
  comment: { label: "评论", code: 3 },
  dialog: { label: "对话", code: 4 }
} as const;

const targetTypeLabel = computed(() => targetTypeMap[props.targetType]?.label || "内容");
const currentOptions = computed(() => {
  if (!selectedFirst.value) return categories.value;
  if (!selectedSecond.value) return selectedFirst.value.children;
  if (selectedSecond.value.children.length && !selectedThird.value) return selectedSecond.value.children;
  return [];
});

const canSubmit = computed(() => Boolean(selectedFirst.value && selectedSecond.value && (!selectedSecond.value.children.length || selectedThird.value)));
const breadcrumbText = computed(() =>
  [selectedFirst.value?.name, selectedSecond.value?.name, selectedThird.value?.name].filter(Boolean).join(" / ")
);

const resetState = () => {
  selectedFirst.value = null;
  selectedSecond.value = null;
  selectedThird.value = null;
  description.value = "";
  submitting.value = false;
};

const openReportDialog = async () => {
  if (!authenticated.value) {
    showToast("请先登录后再举报。");
    await router.push("/login");
    return;
  }

  open.value = true;
  if (!categories.value.length) {
    await loadCategoryTree();
  }
};

const closeReportDialog = () => {
  open.value = false;
  treeError.value = "";
  resetState();
};

const loadCategoryTree = async () => {
  loadingTree.value = true;
  treeError.value = "";
  try {
    categories.value = await fetchReportCategoryTree();
  } catch (error: any) {
    treeError.value = error?.message || "请稍后重试。";
  } finally {
    loadingTree.value = false;
  }
};

const handleCategorySelect = (item: ReportCategoryTreeNodeModel) => {
  if (!selectedFirst.value) {
    selectedFirst.value = item;
    return;
  }

  if (!selectedSecond.value) {
    selectedSecond.value = item;
    if (!item.children.length) {
      selectedThird.value = null;
    }
    return;
  }

  selectedThird.value = item;
};

const goBack = () => {
  if (selectedThird.value) {
    selectedThird.value = null;
    return;
  }

  if (selectedSecond.value) {
    selectedSecond.value = null;
    return;
  }

  selectedFirst.value = null;
};

const submit = async () => {
  if (!canSubmit.value || !props.targetInfo?.id) {
    showToast("请选择完整的举报分类。");
    return;
  }

  submitting.value = true;
  try {
    await submitReport(
      {
        reportedType: targetTypeMap[props.targetType]?.code || 1,
        reportedId: props.targetInfo.id,
        firstCategoryId: selectedFirst.value?.id,
        secondCategoryId: selectedSecond.value?.id,
        thirdCategoryId: selectedThird.value?.id || null,
        description: description.value.trim(),
        evidenceUrls: null
      },
      user.value?.id
    );

    showToast("举报已提交，我们会尽快处理。");
    closeReportDialog();
  } catch (error: any) {
    showToast(error?.message || "举报提交失败，请稍后重试。");
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.report-action-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.report-action-button__dialog,
.report-action-button__loading,
.report-action-button__category-list,
.report-action-button__form {
  display: grid;
  gap: var(--ds-space-4);
}

.report-action-button__target,
.report-action-button__breadcrumb span {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: 1.6;
}

.report-action-button__category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3) var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  cursor: pointer;
  text-align: left;
}

.report-action-button__breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--ds-space-3);
}

.report-action-button__breadcrumb button {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
}

.report-action-button__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--ds-space-3);
}
</style>
