<template>
  <div class="min-h-screen bg-slate-50">
    <header class="fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <button class="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-100" @click="goBack">
          <i class="iconfont icon-fanhui1 text-lg"></i>
        </button>
        <div class="text-center">
          <h1 class="text-base font-semibold text-slate-900">引文审核详情</h1>
          <p class="text-[11px] text-slate-500">{{ pageSubtitle }}</p>
        </div>
        <div class="w-10"></div>
      </div>
    </header>

    <WorkspaceDetailTemplate :page-state="pageState" :state-title="stateTitle" :state-description="stateDescription">
      <main class="px-4 pb-8 pt-20">
        <div class="mx-auto max-w-4xl">
          <section class="overflow-hidden rounded-[28px] bg-white shadow-sm">
            <div class="flex items-center justify-between border-b border-amber-100 bg-amber-50 px-6 py-4">
              <span class="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium" :class="statusClass">
                {{ statusLabel }}
              </span>
              <span class="text-sm text-slate-500">{{ formatDateTime(notification.createdTime) }}</span>
            </div>

            <div class="px-6 py-6">
              <section class="mb-8">
                <h3 class="mb-3 text-sm font-medium text-slate-500">引文内容</h3>
                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                  <p class="whitespace-pre-line text-lg leading-9 text-slate-800">
                    {{ displayContent }}
                  </p>
                </div>
              </section>

              <section class="grid gap-4 border-t border-slate-100 pt-6 md:grid-cols-2">
                <div class="flex justify-between gap-4">
                  <span class="text-slate-500">引文ID</span>
                  <span class="font-medium text-slate-900">{{ notification.sourceId }}</span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-slate-500">通知ID</span>
                  <span class="font-medium text-slate-900">{{ notification.id }}</span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-slate-500">提交用户ID</span>
                  <span class="font-medium text-slate-900">{{ notification.userId }}</span>
                </div>
                <div class="flex justify-between gap-4">
                  <span class="text-slate-500">数据类型</span>
                  <span class="font-medium text-slate-900">{{ notification.sourceType || "quote" }}</span>
                </div>
              </section>
            </div>

            <footer v-if="canReview" class="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:justify-end">
              <button
                class="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                :disabled="submitting"
                @click="handleReview(0)"
              >
                <span v-if="submitting && submittingType === 0">处理中...</span>
                <span v-else>拒绝</span>
              </button>
              <button
                class="rounded-2xl bg-green-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                :disabled="submitting"
                @click="handleReview(1)"
              >
                <span v-if="submitting && submittingType === 1">处理中...</span>
                <span v-else>通过</span>
              </button>
            </footer>
          </section>
        </div>
      </main>

      <template #stateAction>
        <button class="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white" @click="loadPage">
          重新加载
        </button>
      </template>
    </WorkspaceDetailTemplate>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import WorkspaceDetailTemplate from "@/widgets/layout/WorkspaceDetailTemplate.vue";
import { fetchNotificationDetail } from "@/entities/notification/api";
import { fetchQuoteDetail, fetchQuoteUpdateDetail, verifyQuote } from "@/entities/quote/api";
import { useNotificationRead } from "@/features/notification-read/useNotificationRead";
import { formatDateTime } from "@/shared/lib/time";
import { showToast } from "@/shared/lib/toast";

const route = useRoute();
const router = useRouter();
const { readNotification } = useNotificationRead();

const loading = ref(false);
const error = ref("");
const submitting = ref(false);
const submittingType = ref(null);
const quote = ref(null);
const notification = ref({
  id: "",
  userId: "",
  title: "新引文待审核",
  action: "VERIFY_QUOTE",
  content: {
    quoteContent: "",
    quoteCreatedId: ""
  },
  status: "UNREAD",
  sourceId: "",
  sourceType: "quote",
  createdTime: ""
});

const pageState = computed(() => {
  if (loading.value) return "loading";
  if (error.value) return "error";
  if (!notification.value.sourceId) return "empty";
  return "ready";
});
const stateTitle = computed(() => (error.value ? error.value : "没有找到审核数据"));
const stateDescription = computed(() => (error.value ? "请稍后重试" : "当前通知不存在或已失效"));
const quoteStatus = computed(() => quote.value?.status);
const statusLabel = computed(() => (quoteStatus.value === 0 || quoteStatus.value == null ? "待审核" : "已审核"));
const statusClass = computed(() => (quoteStatus.value === 0 || quoteStatus.value == null ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"));
const canReview = computed(() => quoteStatus.value === 0 || quoteStatus.value == null);
const pageSubtitle = computed(() => statusLabel.value);
const displayContent = computed(() => notification.value.content?.quoteContent || quote.value?.content || "内容暂不可用");

const loadQuote = async (sourceId) => {
  try {
    quote.value = await fetchQuoteUpdateDetail(sourceId);
  } catch (updateError) {
    try {
      quote.value = await fetchQuoteDetail(sourceId, true);
    } catch (detailError) {
      quote.value = null;
    }
  }
};

const loadPage = async () => {
  const notificationId = route.params.id;
  if (!notificationId) {
    error.value = "缺少通知 ID";
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    const payload = await fetchNotificationDetail(notificationId);
    notification.value = payload;

    if (payload?.status === 0 || payload?.status === "UNREAD") {
      await readNotification(notificationId);
    }

    await loadQuote(payload.sourceId);
  } catch (requestError) {
    error.value = requestError?.message || "加载审核详情失败";
  } finally {
    loading.value = false;
  }
};

const handleReview = async (status) => {
  if (submitting.value) return;

  submitting.value = true;
  submittingType.value = status;
  try {
    await verifyQuote({
      id: notification.value.sourceId,
      status,
      createdId: notification.value.content?.quoteCreatedId,
      content: notification.value.content?.quoteContent
    });

    showToast(status === 1 ? "审核通过成功" : "审核拒绝成功");
    await loadPage();
    setTimeout(() => goBack(), 1200);
  } catch (reviewError) {
    showToast(reviewError?.message || "审核操作失败");
  } finally {
    submitting.value = false;
    submittingType.value = null;
  }
};

const goBack = () => router.back();

onMounted(() => {
  loadPage();
});
</script>
