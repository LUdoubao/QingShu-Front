<template>
  <DsModal :open="visible" title="分享内容" @close="$emit('close')">
    <div class="quote-share-dialog">
      <DsCard v-if="quote" class="quote-share-dialog__summary" title="当前内容">
        <p class="quote-share-dialog__quote">{{ quote.content || "暂无内容" }}</p>
        <p class="quote-share-dialog__meta">
          <span>{{ quote.author || "佚名" }}</span>
          <span v-if="quote.source"> · 《{{ quote.source }}》</span>
        </p>
      </DsCard>

      <section v-if="quote?.original" class="quote-share-dialog__section">
        <h3>分享权限</h3>
        <div class="quote-share-dialog__options">
          <button
            v-for="option in accessOptions"
            :key="option.value"
            type="button"
            class="quote-share-dialog__option"
            :class="{ 'quote-share-dialog__option--active': accessControl === option.value }"
            @click="accessControl = option.value"
          >
            <strong>{{ option.label }}</strong>
            <p>{{ option.description }}</p>
          </button>
        </div>

        <DsInput
          v-if="accessControl === 'PASSWORD'"
          v-model="password"
          label="访问密码"
          placeholder="至少 6 位"
          :error-text="passwordError"
        />

        <DsInput
          v-if="accessControl === 'SPECIFIED'"
          v-model="authorizedUsers"
          label="授权用户 ID"
          placeholder="多个用户 ID 用英文逗号分隔"
          :error-text="usersError"
        />

        <DsSelect v-model="expireDays" label="有效期">
          <option value="1">1 天</option>
          <option value="7">7 天</option>
          <option value="30">30 天</option>
          <option value="90">90 天</option>
          <option value="365">1 年</option>
          <option value="0">永久有效</option>
        </DsSelect>
      </section>

      <section class="quote-share-dialog__section">
        <div class="quote-share-dialog__section-head">
          <div>
            <h3>分享链接</h3>
            <p>{{ quote?.original ? "原创内容可按权限生成分享链接。" : "非原创内容会自动获取或创建公开链接。" }}</p>
          </div>
          <DsButton :label="primaryActionLabel" :busy="loading" @click="handlePrimaryAction" />
        </div>

        <div class="quote-share-dialog__link-row">
          <code class="quote-share-dialog__link">{{ shareLink || "生成后会显示在这里" }}</code>
          <DsButton label="复制链接" variant="secondary" :disabled="!shareLink" @click="copyLink" />
        </div>
      </section>

      <section class="quote-share-dialog__section">
        <div class="quote-share-dialog__section-head">
          <div>
            <h3>分享给最近聊天</h3>
            <p>直接将分享链接带入聊天输入框。</p>
          </div>
        </div>

        <div v-if="sessionLoading" class="quote-share-dialog__loading">
          <DsSkeleton height="4rem" />
          <DsSkeleton height="4rem" />
        </div>

        <DsEmptyState
          v-else-if="!chatSessions.length"
          title="暂无可分享的聊天会话"
          description="最近有过私信会话后，这里会出现快捷分享对象。"
        />

        <div v-else class="quote-share-dialog__session-list">
          <button
            v-for="session in chatSessions"
            :key="session.id"
            type="button"
            class="quote-share-dialog__session-item"
            @click="shareToSession(session)"
          >
            <img :src="session.targetAvatarUrl || defaultAvatar" :alt="session.targetNickname || '聊天对象'" />
            <div>
              <strong>{{ session.targetNickname || "未命名用户" }}</strong>
              <p>{{ session.lastMsgContent || "继续和这个用户分享内容" }}</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  </DsModal>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { DsButton, DsCard, DsEmptyState, DsInput, DsModal, DsSelect, DsSkeleton } from "@/design-system";
import { fetchDialogSessionList } from "@/entities/dialog/api";
import { createShareLink, fetchShareLinkByQuoteId } from "@/entities/share/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { isMobile } from "@/shared/lib/device";
import { copyToClipboard } from "@/shared/lib/clipboard";
import { recordShare, Scene } from "@/shared/lib/behavior-tracker";
import { showToast } from "@/shared/lib/toast";

type ShareQuote = {
  id?: number | string;
  content?: string;
  author?: string;
  source?: string;
  original?: number | boolean;
};

const props = defineProps<{
  visible: boolean;
  quote: ShareQuote | null;
  scene?: string;
}>();

const emit = defineEmits(["close"]);

const router = useRouter();
const route = useRoute();
const { user } = useAuthSession();

const defaultAvatar = "/images/default-avatar.jpg";
const loading = ref(false);
const sessionLoading = ref(false);
const shareLink = ref("");
const accessControl = ref("PUBLIC");
const password = ref("");
const authorizedUsers = ref("");
const expireDays = ref("7");
const passwordError = ref("");
const usersError = ref("");
const generatedConfigKey = ref("");
const chatSessions = ref<any[]>([]);

const accessOptions = [
  { value: "PUBLIC", label: "公开分享", description: "任何拿到链接的人都可以访问。" },
  { value: "PASSWORD", label: "密码保护", description: "访问链接时需要输入密码。" },
  { value: "SPECIFIED", label: "指定用户", description: "仅授权用户可以访问内容。" }
];

const currentScene = computed(() => props.scene || Scene.HOME);
const currentConfigKey = computed(() =>
  JSON.stringify({
    accessControl: accessControl.value,
    authorizedUsers: authorizedUsers.value,
    expireDays: expireDays.value,
    password: accessControl.value === "PASSWORD" ? password.value : ""
  })
);

const primaryActionLabel = computed(() => {
  if (!props.quote?.original) {
    return shareLink.value ? "刷新链接" : "生成链接";
  }

  return shareLink.value && generatedConfigKey.value === currentConfigKey.value ? "重新生成" : "生成链接";
});

const resetState = () => {
  loading.value = false;
  shareLink.value = "";
  accessControl.value = "PUBLIC";
  password.value = "";
  authorizedUsers.value = "";
  expireDays.value = "7";
  passwordError.value = "";
  usersError.value = "";
  generatedConfigKey.value = "";
};

const validateOriginalForm = () => {
  passwordError.value = "";
  usersError.value = "";

  if (accessControl.value === "PASSWORD" && password.value.trim().length < 6) {
    passwordError.value = "密码至少需要 6 位。";
    return false;
  }

  if (accessControl.value === "SPECIFIED") {
    const ids = authorizedUsers.value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!ids.length) {
      usersError.value = "请至少填写一个授权用户 ID。";
      return false;
    }
  }

  return true;
};

const calculateExpireTime = () => {
  if (expireDays.value === "0") return null;

  const next = new Date();
  next.setDate(next.getDate() + Number(expireDays.value));
  return next;
};

const buildSharePayload = () => ({
  quoteId: props.quote?.id,
  shareType: props.quote?.original ? "ORIGINAL" : "NON_ORIGINAL",
  accessControl: props.quote?.original ? accessControl.value : "PUBLIC",
  password: accessControl.value === "PASSWORD" ? password.value : null,
  authorizedUserIds:
    accessControl.value === "SPECIFIED"
      ? authorizedUsers.value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : null,
  expireTime: props.quote?.original ? calculateExpireTime() : null
});

const applyShareData = (payload: any) => {
  const nextLink = payload?.shareLink || payload?.shareUrl || "";
  if (!nextLink) return false;

  shareLink.value = nextLink;
  generatedConfigKey.value = currentConfigKey.value;
  return true;
};

const loadChatSessions = async () => {
  if (!user.value?.id) {
    chatSessions.value = [];
    return;
  }

  sessionLoading.value = true;
  try {
    chatSessions.value = await fetchDialogSessionList({
      userId: user.value.id,
      pageNo: 1,
      pageSize: 8
    });
  } catch (error) {
    console.error("loadChatSessions failed", error);
    chatSessions.value = [];
  } finally {
    sessionLoading.value = false;
  }
};

const ensureShareLink = async () => {
  if (!props.quote?.id) return;
  if (props.quote.original && !validateOriginalForm()) return;

  loading.value = true;

  try {
    if (!props.quote.original) {
      const existing = await fetchShareLinkByQuoteId(props.quote.id).catch(() => null);
      if (applyShareData(existing)) return;
    }

    const payload = await createShareLink(buildSharePayload());
    if (!applyShareData(payload)) {
      throw new Error("生成分享链接失败");
    }

    recordShare(Number(props.quote.id), currentScene.value, {
      accessControl: accessControl.value,
      shareType: props.quote.original ? "ORIGINAL" : "NON_ORIGINAL"
    });
  } catch (error: any) {
    showToast(error?.message || "生成分享链接失败，请稍后重试。");
  } finally {
    loading.value = false;
  }
};

const copyLink = async () => {
  if (!shareLink.value) {
    showToast("请先生成分享链接。");
    return;
  }

  const success = await copyToClipboard(shareLink.value);
  if (!success) {
    showToast("复制失败，请手动复制。");
    return;
  }

  if (props.quote?.id) {
    recordShare(Number(props.quote.id), currentScene.value, {
      shareMethod: "copy_link",
      shareChannel: "clipboard"
    });
  }
  showToast("链接已复制到剪贴板。");
};

const handlePrimaryAction = async () => {
  await ensureShareLink();
};

const shareToSession = async (session: any) => {
  if (!shareLink.value || !session?.id) {
    showToast("请先生成分享链接。");
    return;
  }

  if (props.quote?.id) {
    recordShare(Number(props.quote.id), currentScene.value, {
      shareMethod: "direct_message",
      shareChannel: "chat",
      targetUserId: session.targetUserId || session.targetId
    });
  }

  if (isMobile()) {
    await router.push({
      path: "/chat/detail",
      query: {
        sessionId: session.id,
        targetUserId: session.targetUserId || session.targetId,
        targetUserName: session.targetNickname,
        targetUserAvatar: session.targetAvatarUrl,
        defaultContent: shareLink.value
      }
    });
  } else {
    await router.push({
      path: "/chats",
      query: {
        shareSessionId: session.id,
        defaultContent: shareLink.value
      }
    });
  }

  emit("close");
};

watch(
  () => props.visible,
  async (visible) => {
    if (!visible) {
      resetState();
      return;
    }

    await loadChatSessions();
    if (props.quote && !props.quote.original) {
      await ensureShareLink();
    }
  }
);

watch(
  () => route.fullPath,
  () => {
    if (!props.visible) {
      resetState();
    }
  }
);

onMounted(() => {
  if (props.visible) {
    void loadChatSessions();
  }
});
</script>

<style scoped>
.quote-share-dialog,
.quote-share-dialog__section,
.quote-share-dialog__options,
.quote-share-dialog__session-list,
.quote-share-dialog__loading {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-share-dialog__summary :deep(.ds-card__body) {
  display: grid;
  gap: var(--ds-space-2);
}

.quote-share-dialog__quote,
.quote-share-dialog__meta,
.quote-share-dialog__section h3,
.quote-share-dialog__section p {
  margin: 0;
}

.quote-share-dialog__quote {
  color: var(--ds-color-text-primary);
  line-height: 1.8;
}

.quote-share-dialog__meta,
.quote-share-dialog__section p {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.quote-share-dialog__section-head,
.quote-share-dialog__link-row,
.quote-share-dialog__session-item {
  display: flex;
  gap: var(--ds-space-3);
}

.quote-share-dialog__section-head {
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}

.quote-share-dialog__options {
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
}

.quote-share-dialog__option {
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  text-align: left;
  cursor: pointer;
}

.quote-share-dialog__option strong {
  display: block;
  color: var(--ds-color-text-primary);
}

.quote-share-dialog__option p {
  margin-top: var(--ds-space-2);
}

.quote-share-dialog__option--active {
  border-color: var(--ds-color-brand-primary);
  box-shadow: 0 0 0 1px var(--ds-color-brand-primary);
}

.quote-share-dialog__link-row {
  align-items: center;
}

.quote-share-dialog__link {
  flex: 1;
  min-height: 2.75rem;
  padding: var(--ds-space-3);
  border-radius: var(--ds-radius-lg);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  word-break: break-all;
}

.quote-share-dialog__session-item {
  align-items: center;
  padding: var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  cursor: pointer;
  text-align: left;
}

.quote-share-dialog__session-item img {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
}

.quote-share-dialog__session-item strong {
  display: block;
  color: var(--ds-color-text-primary);
}

.quote-share-dialog__session-item p {
  margin-top: var(--ds-space-1);
}

@media (max-width: 767px) {
  .quote-share-dialog__link-row {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
