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
        eyebrow="Workspace Profile"
        title="修改昵称"
        description="昵称会展示在你的主页和作品中，提交成功后返回上一页。"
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
</style>
