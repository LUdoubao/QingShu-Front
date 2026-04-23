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
        eyebrow="Workspace Settings"
        title="设置"
        description="统一管理账户入口、隐私规则和安全设置，保持工作台内一致的表单壳层。"
      />
    </template>

    <SettingsScene embedded />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import SettingsScene from "@/widgets/settings/SettingsScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "SettingsPage"
});
</script>
