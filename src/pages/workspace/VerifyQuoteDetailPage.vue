<template>
  <div class="verify-quote-detail-page">
    <WorkspaceDetailTemplate
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <template #summary>
        <DsCard class="verify-quote-detail-page__hero" variant="workspace">
          <div class="verify-quote-detail-page__hero-copy">
            <p class="verify-quote-detail-page__eyebrow">审核详情</p>
            <h1 class="verify-quote-detail-page__title">引文审核详情</h1>
            <p class="verify-quote-detail-page__description">
              审核结果会同步影响内容可见性与后续推荐分发，请在核对内容后完成处理。
            </p>
          </div>

          <div class="verify-quote-detail-page__metric-grid">
            <DsMetricCard label="当前状态" :value="statusLabel" />
            <DsMetricCard label="通知时间" :value="formatDateTime(notification.createdTime) || '暂无记录'" />
            <DsMetricCard label="内容类型" :value="notification.sourceType || 'quote'" />
          </div>
        </DsCard>
      </template>

      <DsCard v-if="pageState === 'ready'" title="引文内容" description="提交内容与通知信息会在此完整展示。">
        <div class="verify-quote-detail-page__content-card">
          <p>{{ displayContent }}</p>
        </div>

        <div class="verify-quote-detail-page__meta-grid">
          <div class="verify-quote-detail-page__meta-item">
            <span>引文 ID</span>
            <strong>{{ notification.sourceId }}</strong>
          </div>
          <div class="verify-quote-detail-page__meta-item">
            <span>通知 ID</span>
            <strong>{{ notification.id }}</strong>
          </div>
          <div class="verify-quote-detail-page__meta-item">
            <span>提交用户 ID</span>
            <strong>{{ notification.userId }}</strong>
          </div>
          <div class="verify-quote-detail-page__meta-item">
            <span>当前状态</span>
            <strong>{{ statusLabel }}</strong>
          </div>
        </div>
      </DsCard>

      <template v-if="pageState === 'ready' && canReview" #footer>
        <DsCard title="审核操作" description="审核操作提交后会立即生效。">
          <div class="verify-quote-detail-page__action-row">
            <DsButton
              :label="submitting && submittingType === 0 ? '处理中…' : '拒绝'"
              variant="secondary"
              :busy="submitting && submittingType === 0"
              @click="handleReview(0)"
            />
            <DsButton
              :label="submitting && submittingType === 1 ? '处理中…' : '通过'"
              :busy="submitting && submittingType === 1"
              @click="handleReview(1)"
            />
          </div>
        </DsCard>
      </template>

      <template #stateAction>
        <DsButton label="重新加载" @click="loadPage" />
      </template>
    </WorkspaceDetailTemplate>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { DsButton, DsCard, DsMetricCard } from "@/design-system";
import { fetchNotificationDetail } from "@/entities/notification/api";
import { fetchQuoteDetail, fetchQuoteUpdateDetail, verifyQuote } from "@/entities/quote/api";
import { useNotificationRead } from "@/features/notification-read/useNotificationRead";
import { formatDateTime } from "@/shared/lib/time";
import { showToast } from "@/shared/lib/toast";
import WorkspaceDetailTemplate from "@/widgets/layout/WorkspaceDetailTemplate.vue";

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
const canReview = computed(() => quoteStatus.value === 0 || quoteStatus.value == null);
const displayContent = computed(() => notification.value.content?.quoteContent || quote.value?.content || "内容暂不可用");

const loadQuote = async (sourceId) => {
  try {
    quote.value = await fetchQuoteUpdateDetail(sourceId);
  } catch (_updateError) {
    try {
      quote.value = await fetchQuoteDetail(sourceId, true);
    } catch (_detailError) {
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
    setTimeout(() => router.back(), 1200);
  } catch (reviewError) {
    showToast(reviewError?.message || "审核操作失败");
  } finally {
    submitting.value = false;
    submittingType.value = null;
  }
};

onMounted(() => {
  loadPage();
});
</script>

<style scoped>
.verify-quote-detail-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(251, 191, 36, 0.14), transparent 24rem),
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.08), transparent 28rem),
    var(--ds-color-bg-app);
}

.verify-quote-detail-page__hero,
.verify-quote-detail-page__metric-grid {
  display: grid;
  gap: var(--ds-space-4);
}

.verify-quote-detail-page__eyebrow {
  margin: 0;
  color: #c67a07;
  font-size: var(--ds-font-size-xs);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.verify-quote-detail-page__title {
  margin: 0;
  font-size: clamp(2rem, 4vw, 2.8rem);
  line-height: 1.06;
  letter-spacing: -0.03em;
}

.verify-quote-detail-page__description {
  margin: var(--ds-space-2) 0 0;
  max-width: 42rem;
  color: var(--ds-color-text-secondary);
  line-height: 1.8;
}

.verify-quote-detail-page__metric-grid,
.verify-quote-detail-page__meta-grid {
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
}

.verify-quote-detail-page__content-card {
  padding: clamp(1.25rem, 2vw, 1.5rem);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 90%, white);
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
}

.verify-quote-detail-page__content-card p {
  margin: 0;
  white-space: pre-wrap;
  font-size: 1.05rem;
  line-height: 1.95;
  color: var(--ds-color-text-primary);
}

.verify-quote-detail-page__meta-grid,
.verify-quote-detail-page__action-row {
  display: grid;
  gap: var(--ds-space-3);
  margin-top: var(--ds-space-4);
}

.verify-quote-detail-page__meta-item {
  display: grid;
  gap: 0.35rem;
  padding: var(--ds-space-4);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 90%, white);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.72);
}

.verify-quote-detail-page__meta-item span {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.verify-quote-detail-page__meta-item strong {
  color: var(--ds-color-text-primary);
}

@media (min-width: 768px) {
  .verify-quote-detail-page__hero {
    grid-template-columns: minmax(0, 1.3fr) minmax(18rem, 1fr);
    align-items: end;
  }

  .verify-quote-detail-page__action-row {
    grid-template-columns: repeat(2, auto);
    justify-content: end;
  }
}
</style>
