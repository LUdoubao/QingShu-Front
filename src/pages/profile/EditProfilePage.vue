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
        title="编辑资料"
        description="资料编辑页已经收敛为标准表单模式，不再使用旧的大图式编辑页结构。"
      />
      <ProfileEditSummaryCard
        v-if="profile"
        :bg-url="profile.bgUrl"
        :avatar-url="profile.avatarUrl"
        :display-name="nickname || profile.nickname || profile.username"
        :username="profile.username"
        :signature="signature"
      />
    </template>

    <template v-if="profile">
      <ProfileEditFormPanel
        :nickname="nickname"
        :signature="signature"
        :nickname-error="nicknameError"
        :signature-error="signatureError"
        @update:nickname="nickname = $event"
        @update:signature="signature = $event"
      >
        <template #avatarField>
          <ProfileAssetUploaderField
            title="头像"
            description="上传新头像后会立即同步到当前账号。"
            :image-url="avatarUpload.displayUrl"
            :selected-file="avatarUpload.selectedFile"
            :uploading="avatarUpload.uploading"
            :error="avatarUpload.error"
            fallback-text="未选择头像文件"
            @select="avatarUpload.selectFile"
            @clear="avatarUpload.clearSelection"
            @upload="avatarUpload.uploadSelected"
          />
        </template>

        <template #backgroundField>
          <ProfileAssetUploaderField
            title="背景图"
            description="背景图会展示在个人主页顶部。"
            :image-url="backgroundUpload.displayUrl"
            :selected-file="backgroundUpload.selectedFile"
            :uploading="backgroundUpload.uploading"
            :error="backgroundUpload.error"
            variant="background"
            fallback-text="未选择背景图文件"
            @select="backgroundUpload.selectFile"
            @clear="backgroundUpload.clearSelection"
            @upload="backgroundUpload.uploadSelected"
          />
        </template>
      </ProfileEditFormPanel>

      <ProfileReadonlyIdentityCard :username="profile.username" :email="profile.email" />
    </template>

    <template #footer>
      <div class="edit-profile-page__footer">
        <DsButton label="返回上一页" variant="secondary" @click="router.back()" />
        <DsButton label="保存资料" :busy="saving" :disabled="!canSave" @click="saveProfile" />
      </div>
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="loadProfile" />
    </template>
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { DsButton } from "@/design-system";
import { useEditableProfileState } from "@/features/profile-edit/useEditableProfileState";
import { useProfileAssetUploadState } from "@/features/profile-edit/useProfileAssetUploadState";
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import ProfileAssetUploaderField from "@/widgets/profile/ProfileAssetUploaderField.vue";
import ProfileEditFormPanel from "@/widgets/profile/ProfileEditFormPanel.vue";
import ProfileEditSummaryCard from "@/widgets/profile/ProfileEditSummaryCard.vue";
import ProfileReadonlyIdentityCard from "@/widgets/profile/ProfileReadonlyIdentityCard.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "EditProfilePage"
});

const router = useRouter();
const {
  profile,
  nickname,
  signature,
  loading,
  saving,
  pageState,
  stateTitle,
  stateDescription,
  nicknameError,
  signatureError,
  canSave,
  loadProfile,
  saveProfile,
  updateAvatarUrl,
  updateBackgroundUrl
} = useEditableProfileState();

const userIdRef = computed(() => profile.value?.id || null);
const avatarUrlRef = computed(() => profile.value?.avatarUrl || "/images/default-avatar.jpg");
const bgUrlRef = computed(() => profile.value?.bgUrl || "/images/default-avatar.jpg");

const avatarUpload = useProfileAssetUploadState({
  userId: userIdRef,
  currentUrl: avatarUrlRef,
  kind: "avatar",
  onUploaded: updateAvatarUrl
});

const backgroundUpload = useProfileAssetUploadState({
  userId: userIdRef,
  currentUrl: bgUrlRef,
  kind: "background",
  onUploaded: updateBackgroundUrl
});
</script>

<style scoped>
.edit-profile-page__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--ds-space-3);
}
</style>
