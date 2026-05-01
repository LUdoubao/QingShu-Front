<template>
  <WorkspaceFormTemplate
    :page-state="pageState"
    :state-title="stateTitle"
    :state-description="stateDescription"
  >
    <template #sidebar>
      <WorkspaceSidebar />
    </template>

    <template #header>
      <AppTopNav />
    </template>

    <template #summary>
      <WorkspacePageHeader
        eyebrow="个人资料"
        title="修改个性签名"
        description="个性签名会展示在个人主页摘要区，适合用一句话介绍你的阅读取向。"
      />
      <ProfileEditSummaryCard :display-name="'个性签名'" :signature="signature || currentSignature || '暂无个性签名'" />
    </template>

    <DsCard title="个性签名" description="支持多行文本，最长 100 个字符。">
      <DsTextarea
        :model-value="signature"
        label="新的个性签名"
        placeholder="介绍一下你自己"
        :hint="`${signature.length}/100`"
        :error="Boolean(signatureError)"
        @update:modelValue="signature = $event"
      />
      <p v-if="signatureError" class="signature-page__error">{{ signatureError }}</p>
    </DsCard>

    <DsCard title="展示建议" description="个性签名会直接影响主页第一印象。">
      <div class="signature-page__notes">
        <p>适合描述你的阅读偏好、写作方向或一句稳定的自我介绍，不建议堆叠过多标签。</p>
        <p>保持简洁会让个人主页在桌面端和移动端都更易读。</p>
      </div>
    </DsCard>

    <template #footer>
      <div class="signature-page__footer">
        <DsButton label="返回上一页" variant="secondary" @click="router.back()" />
        <DsButton label="保存签名" :busy="saving" :disabled="!canSave" @click="saveSignature" />
      </div>
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="loadProfile" />
    </template>
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { DsButton, DsCard, DsTextarea } from "@/design-system";
import { useSignatureEditState } from "@/features/profile-edit/useSignatureEditState";
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import ProfileEditSummaryCard from "@/widgets/profile/ProfileEditSummaryCard.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "SignaturePage"
});

const router = useRouter();
const {
  signature,
  currentSignature,
  loading,
  saving,
  pageState,
  stateTitle,
  stateDescription,
  signatureError,
  canSave,
  loadProfile,
  saveSignature
} = useSignatureEditState();
</script>

<style scoped>
.signature-page__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--ds-space-3);
}

.signature-page__error {
  margin: 0;
  color: var(--ds-color-danger);
  font-size: var(--ds-font-size-sm);
}

.signature-page__notes {
  display: grid;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.signature-page__notes p {
  margin: 0;
}
</style>
