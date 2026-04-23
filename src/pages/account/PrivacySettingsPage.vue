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
        eyebrow="Workspace Privacy"
        title="隐私设置"
        description="在统一表单模板下管理可见性、消息权限和黑名单入口。"
      />
    </template>

    <PrivacySettingsScene embedded />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import PrivacySettingsScene from "@/widgets/settings/PrivacySettingsScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "PrivacySettingsPage"
});
</script>
