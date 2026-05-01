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
        title="修改昵称"
        description="昵称会展示在你的主页、互动信息和作品卡片中，请保持简洁清晰。"
      />
      <ProfileEditSummaryCard :display-name="nickname || currentNickname" :signature="'当前正在编辑昵称'" />
    </template>

    <DsCard title="昵称" description="最多输入 16 个字符。">
      <DsInput
        :model-value="nickname"
        label="新的昵称"
        placeholder="请输入昵称"
        :hint="`${nickname.length}/16`"
        :invalid="Boolean(nicknameError)"
        :error-text="nicknameError"
        @update:modelValue="nickname = $event"
      />
    </DsCard>

    <DsCard title="修改建议" description="好的昵称应该易读、稳定并便于识别。">
      <div class="nickname-page__notes">
        <p>避免频繁变更昵称，以便读者在评论、通知和个人主页中持续识别你。</p>
        <p>尽量不要使用难以搜索的特殊符号，保持昵称在内容页和工作台中都清晰可读。</p>
      </div>
    </DsCard>

    <template #footer>
      <div class="nickname-page__footer">
        <DsButton label="返回上一页" variant="secondary" @click="router.back()" />
        <DsButton label="保存昵称" :busy="saving" :disabled="!canSave" @click="saveNickname" />
      </div>
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="loadProfile" />
    </template>
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { DsButton, DsCard, DsInput } from "@/design-system";
import { useNicknameEditState } from "@/features/profile-edit/useNicknameEditState";
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import ProfileEditSummaryCard from "@/widgets/profile/ProfileEditSummaryCard.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "NicknamePage"
});

const router = useRouter();
const { nickname, currentNickname, loading, saving, pageState, stateTitle, stateDescription, nicknameError, canSave, loadProfile, saveNickname } =
  useNicknameEditState();
</script>

<style scoped>
.nickname-page__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--ds-space-3);
}

.nickname-page__notes {
  display: grid;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.nickname-page__notes p {
  margin: 0;
}
</style>
