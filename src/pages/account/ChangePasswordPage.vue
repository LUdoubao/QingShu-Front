<template>
  <WorkspaceFormTemplate>
    <template #sidebar>
      <WorkspaceSidebar />
    </template>

    <template #header>
      <AppTopNav />
    </template>

    <template #summary>
      <WorkspacePageHeader
        eyebrow="Workspace Password"
        title="修改密码"
        description="更新登录密码，提交后会按现有业务逻辑清理当前会话。"
      />
    </template>

    <PasswordChangeScene />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import PasswordChangeScene from "@/widgets/auth/PasswordChangeScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "ChangePasswordPage"
});
</script>
